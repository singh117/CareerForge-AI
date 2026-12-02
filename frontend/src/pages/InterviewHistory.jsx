import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  FiAlertCircle,
  FiArrowRight,
  FiAward,
  FiCalendar,
  FiClock,
  FiEye,
  FiMic,
  FiPlus,
  FiSearch,
  FiSidebar,
  FiTrash2,
  FiTrendingUp,
} from "react-icons/fi";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Sidebar from "../components/Sidebar";
import Statbox from "../components/Statbox";
import api from "../utils/axios";
import { deleteInterview, getInterviewHistory } from "../apis/interview.api";

const TYPE_FILTERS = [
  { key: "all", label: "All Interviews" },
  { key: "technical", label: "Technical" },
  { key: "hr", label: "HR" },
  { key: "behavioral", label: "Behavioral" },
];

const TYPE_BADGES = {
  technical: "bg-violet-500/15 text-violet-300 border-violet-400/30",
  hr: "bg-sky-500/15 text-sky-300 border-sky-400/30",
  behavioral: "bg-indigo-500/15 text-indigo-300 border-indigo-400/30",
};

const formatDuration = (seconds = 0) => {
  const s = Number(seconds) || 0;
  if (s <= 0) return "< 1m";
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return mins > 0 ? `${mins}m ${rem}s` : `${rem}s`;
};

const formatDate = (val) => {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0B0D14]/95 backdrop-blur-xl border border-white/15 rounded-lg px-3 py-2 text-xs text-white shadow-xl">
      <p className="text-slate-400 mb-0.5">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="font-semibold text-white">
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
}

function InterviewHistory({ user, setUser }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [moblieOpen, setMoblieOpen] = useState(false);

  const [interviews, setInterviews] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 6,
    total: 0,
    totalPages: 1,
  });
  const [analytics, setAnalytics] = useState({
    summary: {
      totalCompleted: 0,
      averageScore: 0,
      bestScore: 0,
      latestDate: null,
      improvementDelta: 0,
    },
    scoreProgression: [],
    techVsComm: {
      technicalAvg: 0,
      communicationAvg: 0,
      confidenceAvg: 0,
    },
    weakTopics: [],
  });

  const [typeFilter, setTypeFilter] = useState("all");
  const [roleSearch, setRoleSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchHistory = async (targetPage = page) => {
    try {
      setLoading(true);
      setError("");
      const res = await getInterviewHistory({
        type: typeFilter,
        role: roleSearch.trim(),
        date: dateFilter,
        page: targetPage,
        limit: 6,
      });
      if (res?.success) {
        setInterviews(res.data || []);
        if (res.pagination) setPagination(res.pagination);
        if (res.analytics) setAnalytics(res.analytics);
      } else {
        setError(res?.message || "Failed to load interview history.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load interview history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory(page);
  }, [typeFilter, dateFilter, page]);

  const handleRoleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchHistory(1);
  };

  const handleDelete = async (item) => {
    if (
      !window.confirm(
        `Delete ${item.type.toUpperCase()} interview for "${item.role}"? This cannot be undone.`
      )
    ) {
      return;
    }
    try {
      const res = await deleteInterview(item._id);
      if (res?.success) {
        setNotice("Interview deleted successfully.");
        setTimeout(() => setNotice(""), 3500);
        const nextPage =
          interviews.length === 1 && page > 1 ? page - 1 : page;
        setPage(nextPage);
        fetchHistory(nextPage);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to delete interview.");
    }
  };

  const handleLogout = async () => {
    try {
      const response = await api.get("/api/auth/logout");
      if (response.data.success) {
        setUser(null);
        navigate("/");
      }
    } catch (err) {
      console.log(err);
    }
  };

  const { summary, scoreProgression, techVsComm, weakTopics } = analytics;
  const techVsCommData = [
    { metric: "Technical", score: techVsComm.technicalAvg },
    { metric: "Communication", score: techVsComm.communicationAvg },
    { metric: "Confidence", score: techVsComm.confidenceAvg },
  ];

  return (
    <div className="bg-[#F8FAFC] min-h-screen text-slate-900 font-sans flex">
      <Sidebar
        user={user}
        onNewInterview={() => navigate("/interview")}
        onLogout={handleLogout}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        moblieOpen={moblieOpen}
        setMoblieOpen={setMoblieOpen}
      />

      <motion.main
        className={`flex-1 min-h-screen px-4 sm:px-6 lg:px-8 py-5 md:py-7 transition-all duration-300 ${
          sidebarOpen ? "md:ml-[260px]" : "md:ml-[72px]"
        }`}
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setMoblieOpen(true)}
              className="md:hidden w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:text-slate-950 transition-colors shadow-xs"
            >
              <FiSidebar size={17} />
            </motion.button>
            <div>
              <p className="text-violet-600 text-[11px] font-semibold uppercase tracking-wider mb-0.5">
                Performance Archive
              </p>
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-950">
                Interview History
              </h1>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/interview")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 shadow-[0_8px_24px_rgba(124,58,237,0.28)] hover:from-violet-500 hover:to-indigo-500 transition-all cursor-pointer"
          >
            <FiPlus size={15} />
            New Mock Interview
          </motion.button>
        </div>

        {/* Alerts */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-700"
            >
              {error}
            </motion.div>
          )}
          {notice && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm text-emerald-700"
            >
              {notice}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 md:gap-4 mb-6">
          <Statbox
            label="Completed Interviews"
            value={summary.totalCompleted}
            subHighlight="All Time"
            sub="Finished Sessions"
            index={0}
          />
          <Statbox
            label="Average Score"
            value={`${summary.averageScore}/100`}
            subHighlight={
              summary.improvementDelta > 0
                ? `+${summary.improvementDelta} vs prev`
                : summary.improvementDelta < 0
                ? `${summary.improvementDelta} vs prev`
                : "Steady"
            }
            sub="Across Completed"
            index={1}
          />
          <Statbox
            label="Best Score"
            value={`${summary.bestScore}/100`}
            subHighlight="Personal Best"
            sub="Peak Performance"
            index={2}
          />
          <Statbox
            label="Latest Interview"
            value={formatDate(summary.latestDate)}
            subHighlight="Most Recent"
            sub="Completed Date"
            index={3}
          />
        </div>

        {/* Progress Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          {/* Score Progression */}
          <div className="relative overflow-hidden bg-[#0B0D14] border border-white/10 rounded-2xl p-4 md:p-5 shadow-[0_12px_32px_rgba(15,23,42,0.12)]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-semibold text-xs md:text-sm">
                Score Progression Over Time
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/8 text-slate-300 border border-white/10">
                Trend
              </span>
            </div>
            {scoreProgression.length > 0 ? (
              <ResponsiveContainer width="100%" height={190}>
                <AreaChart
                  data={scoreProgression}
                  margin={{ top: 5, right: 8, left: -24, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "rgba(255,255,255,0.6)", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: "rgba(255,255,255,0.45)", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="overallScore"
                    name="Score"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    fill="url(#scoreGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[190px] flex items-center justify-center text-xs text-slate-400 text-center px-4">
                Complete your first interview to see score progression over time.
              </div>
            )}
          </div>

          {/* Technical vs Communication */}
          <div className="relative overflow-hidden bg-[#0B0D14] border border-white/10 rounded-2xl p-4 md:p-5 shadow-[0_12px_32px_rgba(15,23,42,0.12)]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-semibold text-xs md:text-sm">
                Technical vs Communication
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/8 text-slate-300 border border-white/10">
                Averages
              </span>
            </div>
            {summary.totalCompleted > 0 ? (
              <ResponsiveContainer width="100%" height={190}>
                <BarChart
                  data={techVsCommData}
                  margin={{ top: 5, right: 8, left: -24, bottom: 0 }}
                >
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis
                    dataKey="metric"
                    tick={{ fill: "rgba(255,255,255,0.6)", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: "rgba(255,255,255,0.45)", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar
                    dataKey="score"
                    name="Avg Score"
                    fill="#38bdf8"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[190px] flex items-center justify-center text-xs text-slate-400 text-center px-4">
                Technical, communication, and confidence averages appear after your first completed interview.
              </div>
            )}
          </div>

          {/* Frequently Weak Topics */}
          <div className="relative overflow-hidden bg-[#0B0D14] border border-white/10 rounded-2xl p-4 md:p-5 shadow-[0_12px_32px_rgba(15,23,42,0.12)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-white font-semibold text-xs md:text-sm">
                  Frequently Weak Topics
                </h3>
                <FiAlertCircle className="text-amber-400" size={14} />
              </div>

              {weakTopics.length > 0 ? (
                <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                  {weakTopics.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-2 rounded-xl bg-white/[0.04] border border-white/8 px-3 py-2 text-xs"
                    >
                      <span className="text-slate-300 leading-snug">{item.topic}</span>
                      <span className="shrink-0 rounded-md bg-rose-500/15 border border-rose-400/25 px-1.5 py-0.5 text-[10px] font-bold text-rose-300">
                        {item.count}x
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-[150px] flex items-center justify-center text-xs text-slate-400 text-center px-3">
                  Recurring improvement areas across interviews will be highlighted here.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 mb-5 shadow-xs flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="flex flex-wrap gap-1.5">
            {TYPE_FILTERS.map((t) => (
              <button
                key={t.key}
                onClick={() => {
                  setTypeFilter(t.key);
                  setPage(1);
                }}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                  typeFilter === t.key
                    ? "bg-slate-950 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <form onSubmit={handleRoleSearchSubmit} className="relative flex-1">
              <FiSearch
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={14}
              />
              <input
                type="text"
                value={roleSearch}
                onChange={(e) => setRoleSearch(e.target.value)}
                placeholder="Filter by job role..."
                className="w-full sm:w-56 h-9 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-violet-400 focus:bg-white transition"
              />
            </form>

            <select
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 outline-none focus:border-violet-400"
            >
              <option value="all">All Dates</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>
        </div>

        {/* History List */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-44 rounded-2xl bg-slate-200/70 animate-pulse border border-slate-200"
              />
            ))}
          </div>
        ) : interviews.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0B0D14] p-10 text-center space-y-3 shadow-[0_16px_48px_rgba(15,23,42,0.16)]">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-white/8 border border-white/10 flex items-center justify-center text-violet-300">
              <FiMic size={20} />
            </div>
            <h3 className="text-base font-bold text-white">
              No Interviews Found
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
              {summary.totalCompleted === 0
                ? "You haven't completed any AI mock interviews yet. Start your first session to build your history and analytics."
                : "No interviews match your selected filters. Try clearing your role or date filter."}
            </p>
            <button
              onClick={() => navigate("/interview")}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold px-4 py-2.5 transition cursor-pointer"
            >
              Start Mock Interview <FiArrowRight size={13} />
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {interviews.map((item, idx) => (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.04 }}
                  className="rounded-2xl border border-white/10 bg-[#0B0D14] p-5 shadow-[0_12px_36px_rgba(15,23,42,0.14)] hover:border-violet-400/35 transition-all flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1.5">
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                              TYPE_BADGES[item.type] || TYPE_BADGES.technical
                            }`}
                          >
                            {item.type}
                          </span>
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                              item.status === "completed"
                                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/25"
                                : "bg-amber-500/15 text-amber-300 border border-amber-400/25"
                            }`}
                          >
                            {item.status === "completed" ? "Completed" : "In Progress"}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-white truncate">
                          {item.role}
                        </h3>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider">
                          Score
                        </p>
                        <p className="text-xl font-extrabold text-white">
                          {item.status === "completed" ? `${item.overallScore}` : "—"}
                          {item.status === "completed" && (
                            <span className="text-xs text-slate-400">/100</span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <FiCalendar size={12} />
                        {formatDate(item.completedAt || item.createdAt)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <FiClock size={12} />
                        {formatDuration(item.durationSeconds)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <FiAward size={12} />
                        {item.questions?.length || 0} Questions
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    <button
                      onClick={() =>
                        navigate(
                          item.status === "completed"
                            ? `/interview/${item._id}/report`
                            : `/interview/${item._id}`
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white text-slate-950 px-3.5 py-2 text-xs font-semibold hover:bg-slate-200 transition cursor-pointer"
                    >
                      <FiEye size={13} />
                      {item.status === "completed" ? "View Report" : "Resume Interview"}
                    </button>

                    <button
                      onClick={() => handleDelete(item)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-rose-400 hover:border-rose-400/30 transition cursor-pointer"
                    >
                      <FiTrash2 size={13} />
                      Delete
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between">
                <p className="text-xs text-slate-500">
                  Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
                </p>
                <div className="flex items-center gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 hover:border-slate-300 cursor-pointer"
                  >
                    Previous
                  </button>
                  <button
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 hover:border-slate-300 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </motion.main>
    </div>
  );
}

export default InterviewHistory;
