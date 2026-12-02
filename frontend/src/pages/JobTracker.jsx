import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { AnimatePresence, motion } from "motion/react";
import {
  FiBriefcase,
  FiCalendar,
  FiEdit2,
  FiExternalLink,
  FiEye,
  FiMapPin,
  FiPlus,
  FiSearch,
  FiSidebar,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Sidebar from "../components/Sidebar";
import Statbox from "../components/Statbox";
import api from "../utils/axios";
import {
  createApplication,
  deleteApplication,
  getApplications,
  updateApplication,
} from "../apis/application.api";

const STATUS_OPTIONS = ["Applied", "Interview", "Selected", "Rejected"];
const JOB_TYPES = ["Full-time", "Internship", "Remote"];

const STATUS_STYLES = {
  Applied: "bg-sky-500/15 text-sky-300 border-sky-400/30",
  Interview: "bg-violet-500/15 text-violet-300 border-violet-400/30",
  Selected: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
  Rejected: "bg-rose-500/15 text-rose-300 border-rose-400/30",
};

const STATUS_BAR_COLORS = {
  Applied: "#38bdf8",
  Interview: "#8b5cf6",
  Selected: "#10b981",
  Rejected: "#f43f5e",
};

const todayInputValue = () => new Date().toISOString().slice(0, 10);

const formatDate = (val) => {
  if (!val) return "-";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getCompanyInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "CO";

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0B0D14]/95 backdrop-blur-xl border border-white/15 rounded-lg px-3 py-2 text-xs text-white shadow-xl">
      <p className="text-slate-400 mb-0.5">{label || payload[0]?.payload?.status || payload[0]?.payload?.company}</p>
      <p className="font-bold text-white">{payload[0]?.value}</p>
    </div>
  );
}

function JobTracker({ user, setUser }) {
  const navigate = useNavigate();
  const { resume } = useSelector((state) => state.resume);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [moblieOpen, setMoblieOpen] = useState(false);

  const [applications, setApplications] = useState([]);
  const [analytics, setAnalytics] = useState({
    stats: {
      total: 0,
      applied: 0,
      interview: 0,
      selected: 0,
      rejected: 0,
      interviewRate: 0,
      selectionRate: 0,
    },
    byStatus: [],
    overTime: [],
    byCompany: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [viewingApp, setViewingApp] = useState(null);

  const emptyForm = {
    companyName: "",
    role: "",
    location: "",
    jobType: "Full-time",
    applicationDate: todayInputValue(),
    jobLink: "",
    salary: "",
    resumeUsed: resume?.name ? `${resume.name} Resume` : "",
    notes: "",
    status: "Applied",
  };
  const [form, setForm] = useState(emptyForm);

  const showNotice = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback((prev) => (prev.text === text ? { type: "", text: "" } : prev));
    }, 4000);
  };

  const fetchAll = async () => {
    try {
      setLoading(true);
      const res = await getApplications();
      if (res?.success) {
        setApplications(res.data || []);
        if (res.analytics) setAnalytics(res.analytics);
      }
    } catch (err) {
      showNotice("error", err?.response?.data?.message || "Failed to load applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleLogout = async () => {
    try {
      const response = await api.get("/api/auth/logout");
      if (response.data.success) {
        setUser(null);
        navigate("/");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const openAddModal = () => {
    setEditingApp(null);
    setForm({
      ...emptyForm,
      resumeUsed: resume?.name ? `${resume.name} Resume` : "",
    });
    setModalOpen(true);
  };

  const openEditModal = (app) => {
    setEditingApp(app);
    setForm({
      companyName: app.companyName || "",
      role: app.role || "",
      location: app.location || "",
      jobType: app.jobType || "Full-time",
      applicationDate: app.applicationDate
        ? new Date(app.applicationDate).toISOString().slice(0, 10)
        : todayInputValue(),
      jobLink: app.jobLink || "",
      salary: app.salary || "",
      resumeUsed: app.resumeUsed || "",
      notes: app.notes || "",
      status: app.status || "Applied",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.companyName.trim() || !form.role.trim()) {
      showNotice("error", "Company name and job role are required.");
      return;
    }

    try {
      setSaving(true);
      if (editingApp) {
        const res = await updateApplication(editingApp._id, form);
        if (res?.success) {
          showNotice("success", "Application updated successfully.");
          setModalOpen(false);
          await fetchAll();
        }
      } else {
        const res = await createApplication(form);
        if (res?.success) {
          showNotice("success", "Application added successfully.");
          setModalOpen(false);
          await fetchAll();
        }
      }
    } catch (err) {
      showNotice("error", err?.response?.data?.message || "Failed to save application.");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (app, newStatus) => {
    try {
      const res = await updateApplication(app._id, { status: newStatus });
      if (res?.success) {
        showNotice("success", `${app.companyName} status updated to ${newStatus}.`);
        await fetchAll();
      }
    } catch (err) {
      showNotice("error", err?.response?.data?.message || "Failed to update status.");
    }
  };

  const handleDelete = async (app) => {
    if (!window.confirm(`Delete application for ${app.role} at ${app.companyName}?`)) {
      return;
    }
    try {
      const res = await deleteApplication(app._id);
      if (res?.success) {
        showNotice("success", "Application deleted.");
        if (viewingApp?._id === app._id) setViewingApp(null);
        await fetchAll();
      }
    } catch (err) {
      showNotice("error", err?.response?.data?.message || "Failed to delete application.");
    }
  };

  const filteredApplications = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = applications.filter((app) => {
      const matchesQuery =
        !q ||
        app.companyName?.toLowerCase().includes(q) ||
        app.role?.toLowerCase().includes(q) ||
        app.location?.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "All" || app.status === statusFilter;
      const matchesType = typeFilter === "All" || app.jobType === typeFilter;
      return matchesQuery && matchesStatus && matchesType;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "oldest") {
        return new Date(a.applicationDate) - new Date(b.applicationDate);
      }
      if (sortBy === "updated") {
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      }
      if (sortBy === "company") {
        return (a.companyName || "").localeCompare(b.companyName || "");
      }
      return new Date(b.applicationDate) - new Date(a.applicationDate);
    });
  }, [applications, search, statusFilter, typeFilter, sortBy]);

  const { stats, byStatus, overTime, byCompany } = analytics;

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
        {/* Top Bar */}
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
                Career Pipeline
              </p>
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-950">
                Job Application Tracker
              </h1>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 shadow-[0_8px_24px_rgba(124,58,237,0.28)] hover:from-violet-500 hover:to-indigo-500 transition-all cursor-pointer"
          >
            <FiPlus size={15} />
            Add Application
          </motion.button>
        </div>

        {/* Feedback Banner */}
        <AnimatePresence>
          {feedback.text && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className={`mb-5 rounded-xl border px-4 py-3 text-xs sm:text-sm font-medium ${
                feedback.type === "error"
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
              }`}
            >
              {feedback.text}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Overview KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 mb-6">
          <Statbox label="Total Applications" value={stats.total} index={0} />
          <Statbox label="Applied" value={stats.applied} subHighlight="In Review" index={1} />
          <Statbox label="Interviews" value={stats.interview} subHighlight={`${stats.interviewRate}% Conv.`} index={2} />
          <Statbox label="Selected" value={stats.selected} subHighlight="Offers" index={3} />
          <Statbox label="Rejected" value={stats.rejected} index={4} />
          <Statbox
            label="Selection Rate"
            value={`${stats.selectionRate}%`}
            subHighlight="Overall"
            index={5}
          />
        </div>

        {/* Visual Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          {/* Applications by Status */}
          <div className="relative overflow-hidden bg-[#0B0D14] border border-white/10 rounded-2xl p-4 md:p-5 shadow-[0_12px_32px_rgba(15,23,42,0.12)]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-semibold text-xs md:text-sm">Applications by Status</h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/8 text-slate-300 border border-white/10">
                Pipeline
              </span>
            </div>
            <ResponsiveContainer width="100%" height={190}>
              <BarChart data={byStatus} margin={{ top: 5, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="status" tick={{ fill: "rgba(255,255,255,0.6)", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: "rgba(255,255,255,0.45)", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {byStatus.map((entry) => (
                    <Cell key={entry.status} fill={STATUS_BAR_COLORS[entry.status] || "#8b5cf6"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Applications Over Time */}
          <div className="relative overflow-hidden bg-[#0B0D14] border border-white/10 rounded-2xl p-4 md:p-5 shadow-[0_12px_32px_rgba(15,23,42,0.12)]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-semibold text-xs md:text-sm">Applications Over Time</h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/8 text-slate-300 border border-white/10">
                Trend
              </span>
            </div>
            {overTime.length > 0 ? (
              <ResponsiveContainer width="100%" height={190}>
                <AreaChart data={overTime} margin={{ top: 5, right: 8, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="appAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="period" tick={{ fill: "rgba(255,255,255,0.6)", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: "rgba(255,255,255,0.45)", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="applications" stroke="#8b5cf6" strokeWidth={2} fill="url(#appAreaGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[190px] flex items-center justify-center text-xs text-slate-400">
                Add applications to view timeline trends.
              </div>
            )}
          </div>

          {/* Company-wise & Conversion */}
          <div className="relative overflow-hidden bg-[#0B0D14] border border-white/10 rounded-2xl p-4 md:p-5 shadow-[0_12px_32px_rgba(15,23,42,0.12)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-white font-semibold text-xs md:text-sm">Top Companies &amp; Rates</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/8 text-slate-300 border border-white/10">
                  Conversion
                </span>
              </div>

              <div className="space-y-2.5 mb-4">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                    <span>Interview Conversion Rate</span>
                    <span className="font-bold text-violet-300">{stats.interviewRate}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-violet-500 transition-all duration-500"
                      style={{ width: `${Math.min(100, stats.interviewRate)}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                    <span>Selection Rate</span>
                    <span className="font-bold text-emerald-300">{stats.selectionRate}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                      style={{ width: `${Math.min(100, stats.selectionRate)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {byCompany.length > 0 ? (
              <div className="space-y-1.5 max-h-[96px] overflow-y-auto pr-1">
                {byCompany.map((item) => (
                  <div
                    key={item.company}
                    className="flex items-center justify-between text-xs rounded-lg bg-white/[0.04] border border-white/8 px-2.5 py-1.5"
                  >
                    <span className="text-slate-200 truncate">{item.company}</span>
                    <span className="text-sky-300 font-bold shrink-0 ml-2">{item.count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">No company data yet.</p>
            )}
          </div>
        </div>

        {/* Search, Filter & Sort Controls */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 mb-5 shadow-xs flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by company, role, or location..."
              className="w-full h-10 rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-violet-400 focus:bg-white transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 outline-none focus:border-violet-400"
            >
              <option value="All">All Statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 outline-none focus:border-violet-400"
            >
              <option value="All">All Job Types</option>
              {JOB_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 outline-none focus:border-violet-400"
            >
              <option value="newest">Newest Applied</option>
              <option value="oldest">Oldest Applied</option>
              <option value="updated">Last Updated</option>
              <option value="company">Company (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Applications List / Table */}
        <div className="rounded-2xl border border-white/10 bg-[#0B0D14] shadow-[0_16px_48px_rgba(15,23,42,0.16)] overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-sm text-slate-400">
              Loading your applications...
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-white/8 border border-white/10 flex items-center justify-center text-violet-300">
                <FiBriefcase size={20} />
              </div>
              <p className="text-sm font-semibold text-white">
                {applications.length === 0
                  ? "No job applications tracked yet"
                  : "No applications match your filters"}
              </p>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                {applications.length === 0
                  ? "Start tracking your job search by adding your first application."
                  : "Try adjusting your search query, status, or job type filter."}
              </p>
              {applications.length === 0 && (
                <button
                  onClick={openAddModal}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold px-4 py-2 transition cursor-pointer"
                >
                  <FiPlus size={14} /> Add First Application
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-400 bg-white/[0.02]">
                    <th className="py-3.5 px-4 font-semibold">Company</th>
                    <th className="py-3.5 px-4 font-semibold">Position</th>
                    <th className="py-3.5 px-4 font-semibold hidden md:table-cell">Applied</th>
                    <th className="py-3.5 px-4 font-semibold">Status</th>
                    <th className="py-3.5 px-4 font-semibold hidden lg:table-cell">Last Updated</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8 text-xs sm:text-sm">
                  {filteredApplications.map((app) => (
                    <tr key={app._id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600/30 to-sky-500/30 border border-white/15 flex items-center justify-center text-white font-bold text-xs shrink-0">
                            {getCompanyInitials(app.companyName)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-white truncate">{app.companyName}</p>
                            <p className="text-[11px] text-slate-400 truncate">
                              {app.location || "Location N/A"} · {app.jobType}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-medium text-slate-200">{app.role}</p>
                        {app.salary && (
                          <p className="text-[11px] text-emerald-400">{app.salary}</p>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-300 hidden md:table-cell">
                        {formatDate(app.applicationDate)}
                      </td>

                      <td className="py-3.5 px-4">
                        <select
                          value={app.status}
                          onChange={(e) => handleStatusChange(app, e.target.value)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-semibold outline-none cursor-pointer bg-[#141722] ${
                            STATUS_STYLES[app.status] || STATUS_STYLES.Applied
                          }`}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s} className="bg-[#0B0D14] text-white">
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-400 hidden lg:table-cell">
                        {formatDate(app.updatedAt)}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setViewingApp(app)}
                            title="View details"
                            className="w-8 h-8 rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-white hover:border-white/25 flex items-center justify-center transition cursor-pointer"
                          >
                            <FiEye size={14} />
                          </button>
                          <button
                            onClick={() => openEditModal(app)}
                            title="Edit application"
                            className="w-8 h-8 rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-violet-300 hover:border-violet-400/30 flex items-center justify-center transition cursor-pointer"
                          >
                            <FiEdit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(app)}
                            title="Delete application"
                            className="w-8 h-8 rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-rose-400 hover:border-rose-400/30 flex items-center justify-center transition cursor-pointer"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </motion.main>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/12 bg-[#0B0D14] p-6 text-white shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold">
                  {editingApp ? "Edit Job Application" : "Add Job Application"}
                </h2>
                <button
                  onClick={() => setModalOpen(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                >
                  <FiX size={16} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Company Name *</label>
                    <input
                      type="text"
                      required
                      value={form.companyName}
                      onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                      placeholder="e.g. Google"
                      className="w-full h-10 rounded-xl border border-white/12 bg-[#141722] px-3.5 text-white outline-none focus:border-violet-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Job Role / Position *</label>
                    <input
                      type="text"
                      required
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      placeholder="e.g. Backend Engineer"
                      className="w-full h-10 rounded-xl border border-white/12 bg-[#141722] px-3.5 text-white outline-none focus:border-violet-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Job Location</label>
                    <input
                      type="text"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      placeholder="Bengaluru / Remote"
                      className="w-full h-10 rounded-xl border border-white/12 bg-[#141722] px-3.5 text-white outline-none focus:border-violet-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Job Type</label>
                    <select
                      value={form.jobType}
                      onChange={(e) => setForm({ ...form, jobType: e.target.value })}
                      className="w-full h-10 rounded-xl border border-white/12 bg-[#141722] px-3 text-white outline-none focus:border-violet-400"
                    >
                      {JOB_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Application Date</label>
                    <input
                      type="date"
                      value={form.applicationDate}
                      onChange={(e) => setForm({ ...form, applicationDate: e.target.value })}
                      className="w-full h-10 rounded-xl border border-white/12 bg-[#141722] px-3 text-white outline-none focus:border-violet-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Job Application Link</label>
                    <input
                      type="url"
                      value={form.jobLink}
                      onChange={(e) => setForm({ ...form, jobLink: e.target.value })}
                      placeholder="https://careers.company.com/..."
                      className="w-full h-10 rounded-xl border border-white/12 bg-[#141722] px-3.5 text-white outline-none focus:border-violet-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Salary / Package (Optional)</label>
                    <input
                      type="text"
                      value={form.salary}
                      onChange={(e) => setForm({ ...form, salary: e.target.value })}
                      placeholder="e.g. 12 LPA"
                      className="w-full h-10 rounded-xl border border-white/12 bg-[#141722] px-3.5 text-white outline-none focus:border-violet-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Resume Used</label>
                    <input
                      type="text"
                      value={form.resumeUsed}
                      onChange={(e) => setForm({ ...form, resumeUsed: e.target.value })}
                      placeholder="e.g. Backend_Resume_v2.pdf"
                      className="w-full h-10 rounded-xl border border-white/12 bg-[#141722] px-3.5 text-white outline-none focus:border-violet-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Status</label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="w-full h-10 rounded-xl border border-white/12 bg-[#141722] px-3 text-white outline-none focus:border-violet-400"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Notes</label>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Interview rounds, referral details, follow-up dates..."
                    className="w-full rounded-xl border border-white/12 bg-[#141722] p-3 text-white outline-none focus:border-violet-400 resize-y"
                  />
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 transition cursor-pointer"
                  >
                    {saving ? "Saving..." : editingApp ? "Save Changes" : "Add Application"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* View Details Modal */}
      <AnimatePresence>
        {viewingApp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative w-full max-w-lg rounded-2xl border border-white/12 bg-[#0B0D14] p-6 text-white shadow-2xl space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-600/30 to-sky-500/30 border border-white/15 flex items-center justify-center font-bold text-sm">
                    {getCompanyInitials(viewingApp.companyName)}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">{viewingApp.role}</h3>
                    <p className="text-xs text-slate-400">{viewingApp.companyName}</p>
                  </div>
                </div>
                <button
                  onClick={() => setViewingApp(null)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                >
                  <FiX size={16} />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <span
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                    STATUS_STYLES[viewingApp.status] || STATUS_STYLES.Applied
                  }`}
                >
                  {viewingApp.status}
                </span>
                <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300">
                  {viewingApp.jobType}
                </span>
                {viewingApp.salary && (
                  <span className="rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300">
                    {viewingApp.salary}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300 bg-white/[0.03] border border-white/8 rounded-xl p-3.5">
                <div className="flex items-center gap-2">
                  <FiMapPin className="text-slate-400 shrink-0" />
                  <span>{viewingApp.location || "Location not specified"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FiCalendar className="text-slate-400 shrink-0" />
                  <span>Applied: {formatDate(viewingApp.applicationDate)}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-400">Resume Used: </span>
                  <span>{viewingApp.resumeUsed || "Not specified"}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-400">Last Updated: </span>
                  <span>{formatDate(viewingApp.updatedAt)}</span>
                </div>
              </div>

              {viewingApp.notes && (
                <div>
                  <p className="text-xs font-semibold text-slate-400 mb-1">Notes</p>
                  <p className="text-xs sm:text-sm text-slate-200 bg-white/[0.03] border border-white/8 rounded-xl p-3 whitespace-pre-wrap">
                    {viewingApp.notes}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                {viewingApp.jobLink ? (
                  <a
                    href={viewingApp.jobLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 hover:text-violet-200"
                  >
                    Open Job Link <FiExternalLink size={13} />
                  </a>
                ) : (
                  <span />
                )}
                <button
                  onClick={() => {
                    const app = viewingApp;
                    setViewingApp(null);
                    openEditModal(app);
                  }}
                  className="rounded-xl bg-white text-slate-950 px-4 py-2 text-xs font-semibold hover:bg-slate-200 transition cursor-pointer"
                >
                  Edit Application
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default JobTracker;
