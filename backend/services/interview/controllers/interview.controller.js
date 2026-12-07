import mongoose from "mongoose";
import redis, { safeRedisGet, safeRedisSet } from "../../../shared/redis/redis.js";
import graph from "../graph/graph.js";
import Interview from "../models/interview.model.js";


export const startInterview = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"]
        const {
            type,
            role,
            useResume = false,
            resume = {}, } = req.body;

        if (!type && !role) {
            return res.status(400).json({
                success: false,
                message: "Interview type and role are required",
            });
        }

        const result = await graph.invoke({
            action: "start",
            role,
            type,
            useResume,
            resume
        })

        const questions = result.questions;

        if (!questions || questions.length === 0) {
            return res.status(500).json({
                success: false,
                message: "Failed to generate interview questions",
            });
        }

        const interview = await Interview.create({
            userId,

            type,

            role,

            useResume,

            questions,

            currentQuestion: 0,

            status: "in-progress",

            startedAt: new Date(),
        })

        await redis.del(`interviews:${userId}`)

        return res.status(200).json({
            success: true,

            interviewId: interview._id,

            currentQuestion: 0,

            totalQuestions: interview.questions.length,

            question: interview.questions[0],
        })
    } catch (error) {

        console.log(error)

        return res.status(500).json({

            success: false,

            message: error.message,

        });
    }
}


export const submitAnswer = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"]
        const { interviewId, answer } = req.body

        if (!interviewId && !answer) {
            return res.status(400).json({
                success: false,
                message: "Interview Id and Answer are required",
            });
        }

        const interview = await Interview.findOne({
            _id: interviewId,
            userId
        })

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found",
            });
        }

        if (interview.status === "completed") {
            return res.status(400).json({
                success: false,
                message: "Interview already completed",
            });
        }

        const index = interview.currentQuestion
        const currentQuestion = interview.questions[index]

        if (!currentQuestion) {
            return res.status(400).json({
                success: false,
                message: "Invalid question index",
            });
        }

        currentQuestion.userAnswer = answer;

        const completed = interview.currentQuestion + 1 >=
            interview.questions.length;

        const result = await graph.invoke({
            action: "feedback",

            question: currentQuestion.question,

            answer,

            difficulty: currentQuestion.difficulty,

            completed,

            role: interview.role,

            type: interview.type,

            questions: interview.questions,
        })


        currentQuestion.feedback = result.feedback;

        interview.currentQuestion++;


        if (completed) {

            interview.status = "completed";

            interview.overallScore =
                result.report.overallScore;

            interview.summary =
                result.report.summary;

            interview.strengths =
                result.report.strengths;

            interview.weaknesses =
                result.report.weaknesses;

            interview.recommendations =
                result.report.recommendations;

            const completedAt = new Date();
            const startTime = interview.startedAt || interview.createdAt || completedAt;
            interview.completedAt = completedAt;
            interview.durationSeconds = Math.max(
                0,
                Math.round((completedAt.getTime() - new Date(startTime).getTime()) / 1000)
            );

            const qCount = interview.questions.length || 1;
            const avgField = (fn) =>
                Math.round(
                    interview.questions.reduce((sum, q) => sum + (Number(fn(q)) || 0), 0) / qCount
                );

            interview.technicalScore = avgField(
                (q) => q.feedback?.correctness ?? q.feedback?.score ?? 0
            );
            interview.communicationScore = avgField(
                (q) => q.feedback?.communication ?? 0
            );
            interview.confidenceScore = avgField(
                (q) =>
                    q.feedback?.clarity != null && q.feedback?.detail != null
                        ? (Number(q.feedback.clarity) + Number(q.feedback.detail)) / 2
                        : q.feedback?.clarity ?? q.feedback?.score ?? 0
            );

            await interview.save()

            await redis.del(`interviews:${userId}`)

            return res.status(200).json({

                success: true,

                completed: true,

                interview,

                feedback: result.feedback,

            });

        }


        await interview.save()

        await redis.del(`interviews:${userId}`)

        return res.status(200).json({

            success: true,

            completed: false,

            currentQuestion: interview.currentQuestion,

            question:
                interview.questions[
                interview.currentQuestion
                ],

            feedback: result.feedback,

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,

            message: error.message,

        });

    }
}


export const getInterview = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"]
        const { id } = req.params

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid interview ID" });
        }

        const interview = await Interview.findOne({
            _id: id,
            userId
        })
        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found",
            });
        }

        return res.status(200).json({
            success: true,
            interview,
        });
    } catch (error) {
        console.log(error);

        return res.status(500).json({

            success: false,

            message: error.message,

        });
    }
}


export const getAllInterviews = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"]
        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        const cache = await safeRedisGet(`interviews:${userId}`)

        if (cache) {
            return res.status(200).json(JSON.parse(cache))
        }

        const interviews = await Interview.find({ userId }).sort({ createdAt: -1 }).lean()

        const completed = interviews.filter((item) => item.status === "completed")

        const totalQuestions = interviews.reduce((sum, item) => sum + item.questions.length, 0)

        const averageScore = completed.length > 0 ? Number(
            (completed.reduce((sum, item) => sum + item.overallScore, 0)) / completed.length).toFixed(1) : 0


        const stats = {
            totalInterviews: interviews.length,
            totalQuestions,
            completed: completed.length,
            averageScore
        }


        const getAverageData = (list) => {
            if (!list.length) {
                return [
                    { skill: "Correctness", score: 0 },
                    { skill: "Clarity", score: 0 },
                    { skill: "Relevance", score: 0 },
                    { skill: "Detail", score: 0 },
                    { skill: "Efficiency", score: 0 },
                    { skill: "Communication", score: 0 },
                    { skill: "Problem solving", score: 0 },
                    { skill: "Creativity", score: 0 },
                ];
            }

            const total = {
                correctness: 0,
                clarity: 0,
                relevance: 0,
                detail: 0,
                efficiency: 0,
                communication: 0,
                problemSolving: 0,
                creativity: 0,
            }

            list.forEach((interview) => {
                (interview.questions || []).forEach((q) => {
                    const fb = q.feedback || {};
                    total.correctness += fb.correctness || 0;
                    total.clarity += fb.clarity || 0;
                    total.relevance += fb.relevance || 0;
                    total.detail += fb.detail || 0;
                    total.efficiency += fb.efficiency || 0;
                    total.communication += fb.communication || 0;
                    total.problemSolving += fb.problemSolving || 0;
                    total.creativity += fb.creativity || 0;

                })
            })

            const count = list.reduce((sum, item) => sum + item.questions.length, 0)

            if (count === 0) {
                return [
                    { skill: "Correctness", score: 0 },
                    { skill: "Clarity", score: 0 },
                    { skill: "Relevance", score: 0 },
                    { skill: "Detail", score: 0 },
                    { skill: "Efficiency", score: 0 },
                    { skill: "Communication", score: 0 },
                    { skill: "Problem solving", score: 0 },
                    { skill: "Creativity", score: 0 },
                ];
            }


            return [
                {
                    skill: "Correctness",
                    score: Math.round(total.correctness / count)
                },
                {
                    skill: "Clarity",
                    score: Math.round(total.clarity / count),
                },

                {
                    skill: "Relevance",
                    score: Math.round(total.relevance / count),
                },

                {
                    skill: "Detail",
                    score: Math.round(total.detail / count),
                },

                {
                    skill: "Efficiency",
                    score: Math.round(total.efficiency / count),
                },

                {
                    skill: "Communication",
                    score: Math.round(total.communication / count),
                },

                {
                    skill: "Problem solving",
                    score: Math.round(total.problemSolving / count),
                },

                {
                    skill: "Creativity",
                    score: Math.round(total.creativity / count),
                },


            ]
        }

            const technicalInterviews = completed.filter((item) => item.type === "technical")

            const HrInterviews = completed.filter((item) => item.type === "hr")


            const technicalData = getAverageData(technicalInterviews)

            const hrData = getAverageData(HrInterviews)

            const technicalCount = technicalInterviews.length

            const hrCount = HrInterviews.length

            const payload = {
                success: true,
                interviews,
                stats,
                technicalData,
                hrData,
                technicalCount,
                hrCount,
            }

            await safeRedisSet(`interviews:${userId}`, JSON.stringify(payload), 600)


            return res.status(200).json(payload);

        


    } catch (error) {
        console.log(error)
        return res.status(500).json({

            success: false,

            message: error.message,

        });
    }
}

export const getInterviewHistory = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"];
        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        const {
            type = "all",
            role = "",
            date = "all",
            page = "1",
            limit = "10",
        } = req.query;

        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

        const filter = { userId };
        if (type && type !== "all") {
            filter.type = String(type).toLowerCase();
        }
        if (role && String(role).trim()) {
            filter.role = { $regex: String(role).trim(), $options: "i" };
        }
        if (date && date !== "all") {
            const now = new Date();
            if (date === "7d") {
                filter.createdAt = { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) };
            } else if (date === "30d") {
                filter.createdAt = { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) };
            } else {
                const start = new Date(`${date}T00:00:00.000Z`);
                const end = new Date(`${date}T23:59:59.999Z`);
                if (!Number.isNaN(start.getTime())) {
                    filter.createdAt = { $gte: start, $lte: end };
                }
            }
        }

        const total = await Interview.countDocuments(filter);
        const totalPages = Math.max(1, Math.ceil(total / limitNum));
        const skip = (pageNum - 1) * limitNum;

        const interviews = await Interview.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum)
            .select("-__v");

        // Compute analytics across all completed interviews for this user
        const allCompleted = await Interview.find({
            userId,
            status: "completed",
        })
            .sort({ createdAt: 1 })
            .select("role type overallScore technicalScore communicationScore confidenceScore weaknesses questions createdAt completedAt durationSeconds");

        const totalCompleted = allCompleted.length;
        const scores = allCompleted.map((item) => Number(item.overallScore) || 0);
        const averageScore =
            totalCompleted > 0
                ? Math.round(scores.reduce((a, b) => a + b, 0) / totalCompleted)
                : 0;
        const bestScore = totalCompleted > 0 ? Math.max(...scores) : 0;
        const latestDate =
            totalCompleted > 0
                ? allCompleted[totalCompleted - 1].completedAt ||
                  allCompleted[totalCompleted - 1].createdAt
                : null;

        const improvementDelta =
            totalCompleted >= 2
                ? (allCompleted[totalCompleted - 1].overallScore || 0) -
                  (allCompleted[totalCompleted - 2].overallScore || 0)
                : 0;

        const getSkillAvg = (item, field, qFallback) => {
            if (item[field] && item[field] > 0) return item[field];
            const qs = item.questions || [];
            if (!qs.length) return 0;
            return Math.round(
                qs.reduce((sum, q) => sum + (Number(qFallback(q)) || 0), 0) / qs.length
            );
        };

        const scoreProgression = allCompleted.map((item, idx) => ({
            attempt: `#${idx + 1}`,
            date: new Date(item.completedAt || item.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
            }),
            role: item.role,
            type: item.type,
            overallScore: item.overallScore || 0,
            technicalScore: getSkillAvg(
                item,
                "technicalScore",
                (q) => q.feedback?.correctness ?? q.feedback?.score ?? 0
            ),
            communicationScore: getSkillAvg(
                item,
                "communicationScore",
                (q) => q.feedback?.communication ?? 0
            ),
        }));

        const technicalAvg =
            totalCompleted > 0
                ? Math.round(
                      scoreProgression.reduce((s, p) => s + p.technicalScore, 0) /
                          totalCompleted
                  )
                : 0;
        const communicationAvg =
            totalCompleted > 0
                ? Math.round(
                      scoreProgression.reduce((s, p) => s + p.communicationScore, 0) /
                          totalCompleted
                  )
                : 0;
        const confidenceAvg =
            totalCompleted > 0
                ? Math.round(
                      allCompleted.reduce(
                          (s, item) =>
                              s +
                              getSkillAvg(
                                  item,
                                  "confidenceScore",
                                  (q) => q.feedback?.clarity ?? q.feedback?.score ?? 0
                              ),
                          0
                      ) / totalCompleted
                  )
                : 0;

        const weakMap = new Map();
        for (const item of allCompleted) {
            for (const w of item.weaknesses || []) {
                const key = String(w).trim();
                if (key) weakMap.set(key, (weakMap.get(key) || 0) + 1);
            }
        }
        const weakTopics = Array.from(weakMap.entries())
            .map(([topic, count]) => ({ topic, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 6);

        return res.status(200).json({
            success: true,
            data: interviews,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages,
            },
            analytics: {
                summary: {
                    totalCompleted,
                    averageScore,
                    bestScore,
                    latestDate,
                    improvementDelta,
                },
                scoreProgression,
                techVsComm: {
                    technicalAvg,
                    communicationAvg,
                    confidenceAvg,
                },
                weakTopics,
            },
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch interview history",
        });
    }
};

export const deleteInterview = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"];
        const { id } = req.params;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid interview ID" });
        }

        const deleted = await Interview.findOneAndDelete({ _id: id, userId });
        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Interview not found",
            });
        }

        await redis.del(`interviews:${userId}`);

        return res.status(200).json({
            success: true,
            message: "Interview deleted successfully",
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to delete interview",
        });
    }
};


