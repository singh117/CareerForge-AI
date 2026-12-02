import express from "express";
import {
  createApplication,
  deleteApplication,
  getApplications,
  updateApplication,
} from "../controllers/application.controller.js";

const applicationRouter = express.Router();

applicationRouter.post("/", createApplication);
applicationRouter.get("/", getApplications);
applicationRouter.put("/:id", updateApplication);
applicationRouter.delete("/:id", deleteApplication);

export default applicationRouter;
