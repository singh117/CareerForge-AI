import express from "express"

import { analyzeJobMatch, getResume, uploadResume } from "../controllers/resume.controller.js"
import { upload } from "../middleware/multer.js"

const resumeRouter = express.Router()


const handleUpload = (req, res, next) => {
    upload.single("resume")(req, res, (err) => {
        if (!err) return next();
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({
                success: false,
                message: "File size exceeds 10 MB limit",
            });
        }
        return res.status(400).json({
            success: false,
            message: err.message || "Invalid file upload",
        });
    });
};

resumeRouter.post("/upload", handleUpload, uploadResume)

resumeRouter.get("/get-resume",getResume)

resumeRouter.post("/job-match", analyzeJobMatch)

export default resumeRouter;