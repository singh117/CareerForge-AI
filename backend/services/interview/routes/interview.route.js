import express from "express"
import { deleteInterview, getAllInterviews, getInterview, getInterviewHistory, startInterview, submitAnswer } from "../controllers/interview.controller.js"

const interviewRouter = express.Router()

interviewRouter.post("/start",startInterview)

interviewRouter.post("/answer",submitAnswer)

interviewRouter.get("/all",getAllInterviews)

interviewRouter.get("/history",getInterviewHistory)

interviewRouter.get("/:id",getInterview)

interviewRouter.delete("/:id",deleteInterview)


export default interviewRouter