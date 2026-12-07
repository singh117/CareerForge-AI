

// pdf  ---->  pdf Storage  ---> text ---> llm ---> agent ---> promt ---> data ---> save mongoDb ---> redis -->pdf delete ---> resume data ( score , missing skills , recommen.)

import mongoose from "mongoose";
import redis, { safeRedisGet, safeRedisSet } from "../../../shared/redis/redis.js";
import { resumeAgent } from "../agents/resume.agent.js";
import { jobMatchAgent } from "../agents/jobMatch.agent.js";
import extractText from "../config/pdf.js";
import Resume from "../models/resume.model.js";
import fs from "fs"


const toStringArray = (arr) => {
    if (!Array.isArray(arr)) return [];
    return arr
        .map((item) => {
            if (typeof item === "string") return item.trim();
            if (item && typeof item === "object") {
                return Object.values(item)
                    .flat()
                    .filter((v) => v !== null && v !== undefined && String(v).trim() !== "")
                    .map((v) => (typeof v === "object" ? JSON.stringify(v) : String(v).trim()))
                    .join(" - ");
            }
            return item !== null && item !== undefined ? String(item).trim() : "";
        })
        .filter(Boolean);
};

export const uploadResume = async (req,res) => {
    const file = req.file;
    try {
        if(!file){
            return res.status(400).json({
                success:false,
                message:"Resume PDF is required"
            })
        }
        const userId = req.headers["x-user-id"];

          if(!userId){
            return res.status(400).json({
                success:false,
                message:"UserId is required"
            })
        }

        const resumeText = await extractText(file.path)

        if (!resumeText || !resumeText.trim()) {
            if (file?.path && fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
            }
            return res.status(400).json({
                success: false,
                message: "Could not extract text from PDF. Please upload a text-based PDF.",
            });
        }

        const aiResponse = await resumeAgent(resumeText)

        const cleaned = aiResponse
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim()
        const raw = JSON.parse(cleaned)

        const resumeData = {
            name: typeof raw.name === "string" ? raw.name : String(raw.name || ""),
            email: typeof raw.email === "string" ? raw.email : String(raw.email || ""),
            phone: typeof raw.phone === "string" ? raw.phone : String(raw.phone || ""),
            summary: typeof raw.summary === "string" ? raw.summary : String(raw.summary || ""),
            suggestedRole: typeof raw.suggestedRole === "string" ? raw.suggestedRole : String(raw.suggestedRole || ""),
            score: Number(raw.score) || 0,
            skills: toStringArray(raw.skills),
            projects: toStringArray(raw.projects),
            education: toStringArray(raw.education),
            experience: toStringArray(raw.experience),
            strengths: toStringArray(raw.strengths),
            weaknesses: toStringArray(raw.weaknesses),
            missingSkills: toStringArray(raw.missingSkills),
            recommendations: toStringArray(raw.recommendations),
        };

        let resume = await Resume.findOne({userId})

        if(resume){
            Object.assign(resume,{
                ...resumeData,
                extractedText:resumeText

            }    
            )
            await resume.save()
        }else{
            resume = await Resume.create({
                userId,
                extractedText:resumeText,
                ...resumeData
            })
        }

        await redis.set(`resume:${userId}`,JSON.stringify(resume));

        if (file?.path && fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
        }

        return res.status(200).json({
            success:true,
            message:"Resume analyzed successfully",
            data:resume
        })

        
    } catch (error) {
        console.log(error)

        if(file?.path && fs.existsSync(file.path)){
            fs.unlinkSync(file.path);
        }
        return res.status(500).json({
            success:false,
            message:error.message,
        })
        
    }
}


export const getResume = async (req,res) => {
    try {
        const userId = req.headers["x-user-id"];
        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }

        const cache = await safeRedisGet(`resume:${userId}`)

        if(cache){
            return res.status(200).json({
                success:true,
                source:"redis",
                data:JSON.parse(cache)
            })
        }
        const resume = await Resume.findOne({userId}).lean()

        if(!resume){
            return res.status(200).json({
                success:true,
                data:null,
                message:"No resume uploaded yet"
            })
        }

        await safeRedisSet(`resume:${userId}`, JSON.stringify(resume), 3600);
   

         return res.status(200).json({
                success:true,
                source:"mongoDb",
                data:resume
            })
        
    } catch (error) {
        console.log(error)
         return res.status(500).json({
            success:false,
            message:error.message,
        })
    }
}

export const analyzeJobMatch = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"];
        const { jobDescription, resumeData } = req.body;

        if (!jobDescription || typeof jobDescription !== "string" || jobDescription.trim().length < 20) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid job description (at least 20 characters).",
            });
        }

        let resumeText = "";

        if (userId) {
            const savedResume = await Resume.findOne({ userId });
            if (savedResume?.extractedText) {
                resumeText = savedResume.extractedText;
            } else if (savedResume) {
                resumeText = JSON.stringify({
                    name: savedResume.name,
                    summary: savedResume.summary,
                    skills: savedResume.skills,
                    projects: savedResume.projects,
                    education: savedResume.education,
                    experience: savedResume.experience,
                });
            }
        }

        if (!resumeText && resumeData && typeof resumeData === "object") {
            resumeText = resumeData.extractedText || JSON.stringify(resumeData);
        }

        if (!resumeText || !resumeText.trim()) {
            return res.status(400).json({
                success: false,
                message: "No resume found. Please upload or build your resume first.",
            });
        }

        const aiResponse = await jobMatchAgent({
            resumeText,
            jobDescription: jobDescription.trim(),
        });

        const cleaned = aiResponse
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim();
        const raw = JSON.parse(cleaned);

        const score = Math.max(0, Math.min(100, Math.round(Number(raw.matchScore) || 0)));

        return res.status(200).json({
            success: true,
            data: {
                matchScore: score,
                roleTitle: typeof raw.roleTitle === "string" ? raw.roleTitle : String(raw.roleTitle || "Target Role"),
                summary: typeof raw.summary === "string" ? raw.summary : String(raw.summary || ""),
                matchingSkills: toStringArray(raw.matchingSkills),
                missingTechnicalSkills: toStringArray(raw.missingTechnicalSkills),
                missingKeywords: toStringArray(raw.missingKeywords),
                suggestions: toStringArray(raw.suggestions),
            },
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to analyze job match",
        });
    }
};