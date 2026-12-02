import mongoose from "mongoose";
import Application from "../models/application.model.js";

const VALID_STATUSES = ["Applied", "Interview", "Selected", "Rejected"];
const VALID_JOB_TYPES = ["Full-time", "Internship", "Remote"];

const buildAnalytics = (applications) => {
  const total = applications.length;
  const applied = applications.filter((a) => a.status === "Applied").length;
  const interview = applications.filter((a) => a.status === "Interview").length;
  const selected = applications.filter((a) => a.status === "Selected").length;
  const rejected = applications.filter((a) => a.status === "Rejected").length;

  const reachedInterview = interview + selected;
  const interviewRate = total > 0 ? Number(((reachedInterview / total) * 100).toFixed(1)) : 0;
  const selectionRate = total > 0 ? Number(((selected / total) * 100).toFixed(1)) : 0;

  const byStatus = [
    { status: "Applied", count: applied },
    { status: "Interview", count: interview },
    { status: "Selected", count: selected },
    { status: "Rejected", count: rejected },
  ];

  const timeMap = new Map();
  const sortedAsc = [...applications].sort(
    (a, b) => new Date(a.applicationDate) - new Date(b.applicationDate)
  );
  for (const app of sortedAsc) {
    const d = new Date(app.applicationDate);
    if (Number.isNaN(d.getTime())) continue;
    const key = d.toISOString().slice(0, 7);
    const label = d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
    const prev = timeMap.get(key) || { period: label, applications: 0 };
    prev.applications += 1;
    timeMap.set(key, prev);
  }
  const overTime = Array.from(timeMap.values());

  const companyMap = new Map();
  for (const app of applications) {
    const name = app.companyName.trim();
    companyMap.set(name, (companyMap.get(name) || 0) + 1);
  }
  const byCompany = Array.from(companyMap.entries())
    .map(([company, count]) => ({ company, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return {
    stats: {
      total,
      applied,
      interview,
      selected,
      rejected,
      interviewRate,
      selectionRate,
    },
    byStatus,
    overTime,
    byCompany,
  };
};

export const createApplication = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const {
      companyName,
      role,
      location = "",
      jobType = "Full-time",
      applicationDate,
      jobLink = "",
      salary = "",
      resumeUsed = "",
      notes = "",
      status = "Applied",
    } = req.body;

    if (!companyName?.trim() || !role?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Company name and job role are required.",
      });
    }

    if (!VALID_JOB_TYPES.includes(jobType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job type.",
      });
    }

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status.",
      });
    }

    const parsedDate = applicationDate ? new Date(applicationDate) : new Date();
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid application date.",
      });
    }

    const application = await Application.create({
      userId,
      companyName: companyName.trim(),
      role: role.trim(),
      location: String(location || "").trim(),
      jobType,
      applicationDate: parsedDate,
      jobLink: String(jobLink || "").trim(),
      salary: String(salary || "").trim(),
      resumeUsed: String(resumeUsed || "").trim(),
      notes: String(notes || "").trim(),
      status,
    });

    return res.status(201).json({
      success: true,
      data: application,
      message: "Application added successfully.",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create application.",
    });
  }
};

export const getApplications = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const applications = await Application.find({ userId }).sort({
      applicationDate: -1,
      createdAt: -1,
    });

    const analytics = buildAnalytics(applications);

    return res.status(200).json({
      success: true,
      data: applications,
      analytics,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch applications.",
    });
  }
};

export const updateApplication = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    const { id } = req.params;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid application ID." });
    }

    const updates = {};
    const {
      companyName,
      role,
      location,
      jobType,
      applicationDate,
      jobLink,
      salary,
      resumeUsed,
      notes,
      status,
    } = req.body;

    if (companyName !== undefined) {
      if (!String(companyName).trim()) {
        return res.status(400).json({ success: false, message: "Company name cannot be empty." });
      }
      updates.companyName = String(companyName).trim();
    }
    if (role !== undefined) {
      if (!String(role).trim()) {
        return res.status(400).json({ success: false, message: "Job role cannot be empty." });
      }
      updates.role = String(role).trim();
    }
    if (location !== undefined) updates.location = String(location).trim();
    if (jobType !== undefined) {
      if (!VALID_JOB_TYPES.includes(jobType)) {
        return res.status(400).json({ success: false, message: "Invalid job type." });
      }
      updates.jobType = jobType;
    }
    if (applicationDate !== undefined) {
      const parsedDate = new Date(applicationDate);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ success: false, message: "Invalid application date." });
      }
      updates.applicationDate = parsedDate;
    }
    if (jobLink !== undefined) updates.jobLink = String(jobLink).trim();
    if (salary !== undefined) updates.salary = String(salary).trim();
    if (resumeUsed !== undefined) updates.resumeUsed = String(resumeUsed).trim();
    if (notes !== undefined) updates.notes = String(notes).trim();
    if (status !== undefined) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: "Invalid application status." });
      }
      updates.status = status;
    }

    const updated = await Application.findOneAndUpdate(
      { _id: id, userId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: updated,
      message: "Application updated successfully.",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update application.",
    });
  }
};

export const deleteApplication = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    const { id } = req.params;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid application ID." });
    }

    const deleted = await Application.findOneAndDelete({ _id: id, userId });
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application deleted successfully.",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete application.",
    });
  }
};
