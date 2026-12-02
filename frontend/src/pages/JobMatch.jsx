import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { motion } from "motion/react";
import {
  FiAlertTriangle,
  FiArrowLeft,
  FiCheckCircle,
  FiFileText,
  FiHash,
  FiLayers,
  FiTarget,
  FiTrendingUp,
  FiZap,
} from "react-icons/fi";
import { PolarAngleAxis, RadialBar, RadialBarChart } from "recharts";
import { analyzeJobMatch } from "../apis/resume.api";

const MatchRing = ({ score }) => {
  const color = score >= 75 ? "#10b981" : score >= 50 ? "#8b5cf6" : "#f59e0b";
  return (
    <div className="relative flex items-center justify-center shrink-0">
      <RadialBarChart
        width={132}
        height={132}
        cx={66}
        cy={66}
        innerRadius={48}
        outerRadius={62}
        startAngle={90}
        endAngle={-270}
        data={[{ value: score, fill: color }]}
        barSize={10}
      >
        <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
        <RadialBar
          background={{ fill: "rgba(255,255,255,0.08)" }}
          dataKey="value"
          cornerRadius={8}
        />
      </RadialBarChart>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-extrabold text-white leading-none">
          {score}%
        </span>
        <span className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">
          Match
        </span>
      </div>
    </div>
  );
};

const SkillTag = ({ text, tone }) => {
  const styles = {
    emerald: "bg-emerald-500/15 text-emerald-300 border-emerald-400/25",
    rose: "bg-rose-500/15 text-rose-300 border-rose-400/25",
    amber: "bg-amber-500/15 text-amber-300 border-amber-400/25",
  };
  return (
    <span
      className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium ${styles[tone]}`}
    >
      {text}
    </span>
  );
};

function JobMatch() {
  const navigate = useNavigate();
  const { resume } = useSelector((state) => state.resume);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleAnalyze = async () => {
    setError("");
    if (!resume) {
      setError("Please upload a resume in Resume Scorer or create one in Resume Builder first.");
      return;
    }
    if (jobDescription.trim().length < 20) {
      setError("Please paste a complete job description (at least 20 characters).");
      return;
    }

    try {
      setLoading(true);
      const res = await analyzeJobMatch({
        jobDescription,
        resumeData: resume,
      });
      if (res?.success && res?.data) {
        setResult(res.data);
      } else {
        setError(res?.message || "Failed to analyze job match.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to analyze job match.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <motion.nav
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div
            onClick={() => navigate("/dashboard")}
            className="flex cursor-pointer items-center gap-2"
          >
            <div className="w-7 h-7 rounded-lg bg-slate-950 overflow-hidden shrink-0 shadow-xs">
              <img
                src="/logo.png"
                alt="CareerForge AI"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="text-sm font-extrabold sm:text-base text-slate-950 tracking-tight">
              CareerForge AI
            </span>
            <span className="hidden rounded-md bg-violet-50 border border-violet-200/70 px-2 py-0.5 text-[10px] font-semibold text-violet-700 sm:block">
              AI Job Match Analyzer
            </span>
          </div>

          <button
            onClick={() => navigate("/dashboard")}
            className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-950 cursor-pointer shadow-xs"
          >
            <FiArrowLeft size={13} />
            <span className="hidden sm:inline">Dashboard</span>
          </button>
        </div>
      </motion.nav>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Header & Resume Status */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-violet-600 mb-1">
              ATS Alignment
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
              AI Job Match Analyzer
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Compare your resume against any job description to uncover skill gaps and ATS keywords.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => navigate("/scorer")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:text-slate-950 transition cursor-pointer shadow-xs"
            >
              <FiFileText size={13} />
              Resume Scorer
            </button>
            <button
              onClick={() => navigate("/resume")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:text-slate-950 transition cursor-pointer shadow-xs"
            >
              <FiLayers size={13} />
              Resume Builder
            </button>
          </div>
        </div>

        {/* Resume Detection Card */}
        <div
          className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            resume
              ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
              : "border-amber-200 bg-amber-50/80 text-amber-900"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                resume
                  ? "bg-emerald-600 text-white"
                  : "bg-amber-500 text-white"
              }`}
            >
              {resume ? <FiCheckCircle size={17} /> : <FiAlertTriangle size={17} />}
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold">
                {resume
                  ? `Active Resume Loaded${resume?.name ? `: ${resume.name}` : ""}`
                  : "No Resume Detected"}
              </p>
              <p className="text-[11px] sm:text-xs opacity-80">
                {resume
                  ? `${resume?.skills?.length || 0} skills detected · Ready for Job Match analysis`
                  : "Upload a PDF in Resume Scorer or build one in Resume Builder to analyze job match."}
              </p>
            </div>
          </div>
          {!resume && (
            <button
              onClick={() => navigate("/scorer")}
              className="rounded-xl bg-slate-950 text-white px-4 py-2 text-xs font-semibold hover:bg-slate-800 transition cursor-pointer shrink-0"
            >
              Upload Resume
            </button>
          )}
        </div>

        {/* Job Description Input */}
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B0D14] p-5 sm:p-6 shadow-[0_16px_48px_rgba(15,23,42,0.16)]">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/60 to-transparent pointer-events-none" />
          <div className="relative space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FiTarget className="text-violet-400" size={16} />
                <h2 className="text-sm sm:text-base font-bold text-white">
                  Paste Job Description
                </h2>
              </div>
              <span className="text-[11px] text-slate-400">
                {jobDescription.trim().length} characters
              </span>
            </div>

            <textarea
              rows={7}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the full job description, required skills, responsibilities, and qualifications here..."
              className="w-full rounded-xl border border-white/12 bg-[#141722] p-4 text-xs sm:text-sm text-white placeholder:text-slate-500 outline-none focus:border-violet-400/60 transition resize-y"
            />

            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
                {error}
              </div>
            )}

            <div className="flex items-center justify-end gap-3">
              {result && (
                <button
                  onClick={() => {
                    setResult(null);
                    setError("");
                  }}
                  className="rounded-xl border border-white/15 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white hover:border-white/30 transition cursor-pointer"
                >
                  Clear Results
                </button>
              )}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAnalyze}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-[0_8px_24px_rgba(124,58,237,0.35)] hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 transition cursor-pointer"
              >
                <FiZap size={15} />
                {loading ? "Analyzing Match..." : "Analyze Job Match"}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Visual Results Dashboard */}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="space-y-4"
          >
            {/* Score Hero Card */}
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B0D14] p-5 sm:p-6 shadow-[0_16px_48px_rgba(15,23,42,0.16)]">
              <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 via-transparent to-sky-500/10 pointer-events-none" />
              <div className="relative flex flex-col sm:flex-row items-center gap-6">
                <MatchRing score={result.matchScore} />

                <div className="flex-1 text-center sm:text-left">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 border border-violet-400/25 px-2.5 py-0.5 text-[10px] font-semibold text-violet-300 mb-2">
                    {result.roleTitle || "Target Role"}
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-1.5">
                    {result.matchScore >= 75
                      ? "Strong Job Fit"
                      : result.matchScore >= 50
                      ? "Moderate Job Fit"
                      : "Needs Targeted Tailoring"}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {result.summary}
                  </p>
                </div>
              </div>
            </div>

            {/* Skills & Keywords Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Matching Skills */}
              <div className="rounded-2xl border border-white/10 bg-[#0B0D14] p-5 shadow-[0_12px_36px_rgba(15,23,42,0.14)]">
                <div className="flex items-center gap-2 mb-3">
                  <FiCheckCircle className="text-emerald-400" size={15} />
                  <h4 className="text-xs sm:text-sm font-bold text-white">
                    Matching Skills ({result.matchingSkills?.length || 0})
                  </h4>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {result.matchingSkills?.length ? (
                    result.matchingSkills.map((skill, idx) => (
                      <SkillTag key={idx} text={skill} tone="emerald" />
                    ))
                  ) : (
                    <p className="text-xs text-slate-400">
                      No direct skill matches detected.
                    </p>
                  )}
                </div>
              </div>

              {/* Missing Technical Skills */}
              <div className="rounded-2xl border border-white/10 bg-[#0B0D14] p-5 shadow-[0_12px_36px_rgba(15,23,42,0.14)]">
                <div className="flex items-center gap-2 mb-3">
                  <FiAlertTriangle className="text-rose-400" size={15} />
                  <h4 className="text-xs sm:text-sm font-bold text-white">
                    Missing Technical Skills ({result.missingTechnicalSkills?.length || 0})
                  </h4>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {result.missingTechnicalSkills?.length ? (
                    result.missingTechnicalSkills.map((skill, idx) => (
                      <SkillTag key={idx} text={skill} tone="rose" />
                    ))
                  ) : (
                    <p className="text-xs text-slate-400">
                      No missing technical skills found.
                    </p>
                  )}
                </div>
              </div>

              {/* Missing Keywords */}
              <div className="rounded-2xl border border-white/10 bg-[#0B0D14] p-5 shadow-[0_12px_36px_rgba(15,23,42,0.14)]">
                <div className="flex items-center gap-2 mb-3">
                  <FiHash className="text-amber-400" size={15} />
                  <h4 className="text-xs sm:text-sm font-bold text-white">
                    Missing Keywords ({result.missingKeywords?.length || 0})
                  </h4>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {result.missingKeywords?.length ? (
                    result.missingKeywords.map((kw, idx) => (
                      <SkillTag key={idx} text={kw} tone="amber" />
                    ))
                  ) : (
                    <p className="text-xs text-slate-400">
                      Great keyword coverage.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Personalized Suggestions */}
            <div className="rounded-2xl border border-white/10 bg-[#0B0D14] p-5 sm:p-6 shadow-[0_12px_36px_rgba(15,23,42,0.14)]">
              <div className="flex items-center gap-2 mb-4">
                <FiTrendingUp className="text-violet-400" size={16} />
                <h4 className="text-sm sm:text-base font-bold text-white">
                  Personalized Improvement Suggestions
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {result.suggestions?.map((tip, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                  >
                    <span className="w-6 h-6 rounded-lg bg-violet-500/20 border border-violet-400/25 text-violet-300 text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {tip}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}

export default JobMatch;
