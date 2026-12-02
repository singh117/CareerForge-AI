import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { FaArrowRight } from "react-icons/fa6";
import {
  FiBriefcase,
  FiCompass,
  FiFileText,
  FiMic,
  FiStar,
  FiTarget,
  FiUserCheck,
  FiZap,
} from "react-icons/fi";
import LoginModel from "../components/LoginModel";
import heroHub from "../assets/careerforge-hub.jpg";

const FEATURE_CARDS = [
  {
    icon: <FiFileText size={18} />,
    title: "AI Resume Builder",
    desc: "Build ATS-friendly resumes.",
    path: "/resume",
  },
  {
    icon: <FiStar size={18} />,
    title: "AI Resume Scorer",
    desc: "Analyze and improve your resume.",
    path: "/scorer",
  },
  {
    icon: <FiTarget size={18} />,
    title: "Job Match Analyzer",
    desc: "Find matching jobs and identify skill gaps.",
    path: "/job-match",
  },
  {
    icon: <FiBriefcase size={18} />,
    title: "Job Tracker",
    desc: "Track applications, interviews and offers.",
    path: "/job-tracker",
  },
  {
    icon: <FiCompass size={18} />,
    title: "AI Career Roadmap",
    desc: "Get a personalized learning path.",
    path: "/roadmap",
  },
  {
    icon: <FiMic size={18} />,
    title: "AI Mock Interview",
    desc: "Practice real-world interviews with AI.",
    path: "/interview",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    icon: <FiUserCheck size={18} />,
    title: "Create your profile.",
    desc: "Sign in with Google and upload or build your resume in minutes.",
  },
  {
    step: "02",
    icon: <FiZap size={18} />,
    title: "Practice and improve with AI.",
    desc: "Run AI mock interviews, score your resume, and close skill gaps.",
  },
  {
    step: "03",
    icon: <FiTarget size={18} />,
    title: "Get career-ready.",
    desc: "Track applications, refine weak areas, and walk into interviews confident.",
  },
];

function Home({ setUser }) {
  const [showLogin, setShowLogin] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  // Lightweight GPU-only mouse-hover parallax without React re-renders
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 20 });
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [2.5, -2.5]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-2.5, 2.5]);

  const handleHeroMouseMove = (e) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleHeroMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-[#F8FAFC] text-slate-900 font-sans min-h-screen overflow-x-hidden">
        {/* Sticky Glassmorphic Navbar */}
        <motion.nav
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-5 sm:px-8 lg:px-12 bg-white/80 backdrop-blur-xl border-b border-slate-200/75"
        >
          <a href="#top" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-950 flex items-center justify-center overflow-hidden shadow-[0_6px_18px_rgba(15,23,42,0.18)] ring-1 ring-slate-900/10">
              <img
                src="/logo.png"
                alt="CareerForge AI"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="font-extrabold text-base tracking-tight text-slate-950">
              CareerForge AI
            </span>
          </a>

          <div className="hidden md:flex items-center gap-7 text-xs font-semibold text-slate-600">
            <a href="#features" className="hover:text-slate-950 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-slate-950 transition-colors">
              How It Works
            </a>
          </div>

          <motion.button
            onClick={() => setShowLogin(true)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="bg-slate-950 text-white font-semibold border border-white/10 rounded-xl px-4 py-2 text-xs cursor-pointer transition-all hover:bg-slate-800 shadow-[0_6px_20px_rgba(15,23,42,0.18)] flex items-center gap-2"
          >
            Log In <FaArrowRight />
          </motion.button>
        </motion.nav>

        {/* Hero Section */}
        <section
          id="top"
          className="relative pt-28 pb-16 sm:pt-32 sm:pb-24 overflow-hidden bg-gradient-to-b from-white via-[#F8FAFC] to-[#F1F5F9]"
        >
          {/* Subtle ambient glows */}
          <div className="absolute top-16 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[460px] rounded-full bg-gradient-to-tr from-violet-500/16 via-indigo-500/12 to-sky-400/16 blur-[120px] pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:28px_28px] opacity-35 pointer-events-none" />

          <div className="relative max-w-5xl mx-auto px-5 sm:px-6 text-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-violet-200/90 bg-white/90 text-violet-700 text-xs font-semibold mb-6 shadow-xs backdrop-blur-sm"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-violet-600 animate-pulse" />
              AI-Powered Career Preparation Workspace
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-[1.08] tracking-tight mb-6 text-slate-950"
            >
              Build Your{" "}
              <span className="bg-gradient-to-r from-violet-600 via-indigo-600 to-sky-600 bg-clip-text text-transparent">
                Career.
              </span>
              <br />
              Master Every{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-500 bg-clip-text text-transparent">
                Interview.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.14 }}
              className="text-slate-600 text-sm sm:text-base md:text-lg leading-relaxed max-w-2xl mx-auto mb-9"
            >
              CareerForge AI brings together ATS resume building, intelligent resume
              scoring, realistic AI mock interviews, and personalized learning
              roadmaps in one focused platform.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3.5"
            >
              <motion.button
                onClick={() => setShowLogin(true)}
                whileHover={{ scale: 1.03, boxShadow: "0 16px 36px rgba(99,102,241,0.28)" }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto relative overflow-hidden bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white font-semibold px-7 py-3.5 rounded-xl text-sm cursor-pointer border border-white/15 shadow-[0_12px_32px_rgba(15,23,42,0.22)] transition-all flex items-center justify-center gap-2.5"
              >
                Get Started for Free <FaArrowRight size={13} />
              </motion.button>

              <motion.a
                href="#features"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300/80 bg-white/90 px-6 py-3.5 text-sm font-semibold text-slate-800 hover:border-slate-400 hover:bg-white shadow-xs transition-all"
              >
                Explore Features
              </motion.a>
            </motion.div>

            {/* Hero Illustration – Premium Glass Container with Subtle Float & Parallax */}
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: "easeOut" }}
              onMouseMove={handleHeroMouseMove}
              onMouseLeave={handleHeroMouseLeave}
              style={{ perspective: 1200 }}
              className="relative mt-14 sm:mt-16 max-w-5xl mx-auto"
            >
              <div className="absolute -inset-3 rounded-[28px] bg-gradient-to-r from-violet-500/25 via-indigo-500/20 to-sky-400/25 blur-2xl opacity-80 pointer-events-none" />

              <motion.div
                style={prefersReducedMotion ? undefined : { rotateX, rotateY }}
                animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
                transition={
                  prefersReducedMotion
                    ? undefined
                    : { duration: 5.5, repeat: Infinity, ease: "easeInOut" }
                }
                className="relative rounded-2xl sm:rounded-3xl border border-white/75 bg-white/65 p-2 sm:p-3 shadow-[0_28px_84px_rgba(15,23,42,0.2)] backdrop-blur-xl"
              >
                <div className="rounded-xl sm:rounded-2xl overflow-hidden ring-1 ring-slate-900/10">
                  <img
                    src={heroHub}
                    alt="CareerForge AI central hub connected to six career tools"
                    decoding="async"
                    fetchPriority="high"
                    className="w-full h-auto block"
                  />
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Six Premium Feature Cards */}
        <section id="features" className="py-20 sm:py-24 bg-[#F8FAFC]">
          <div className="max-w-6xl mx-auto px-5 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45 }}
              className="text-center mb-12 sm:mb-14"
            >
              <div className="inline-flex items-center px-3.5 py-1.5 rounded-full border border-slate-200 bg-white text-slate-700 text-xs font-semibold mb-4 shadow-xs">
                Core Capabilities
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-950">
                Everything You Need to{" "}
                <span className="bg-gradient-to-r from-violet-600 to-sky-600 bg-clip-text text-transparent">
                  Stand Out
                </span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto mt-3 leading-relaxed">
                Six focused AI tools working together from resume creation and job
                matching to interview mastery and application tracking.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {FEATURE_CARDS.map((card, i) => (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: i * 0.06 }}
                  whileHover={{ y: -6 }}
                  className="h-full"
                >
                  <Link
                    to={card.path}
                    className="group relative h-full flex flex-col justify-between overflow-hidden bg-[#0B0D14]/95 backdrop-blur-xl border border-white/10 hover:border-violet-400/40 rounded-2xl p-6 shadow-[0_14px_38px_rgba(15,23,42,0.14)] hover:shadow-[0_22px_52px_rgba(99,102,241,0.22)] transition-all duration-200"
                  >
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/60 to-transparent opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    <div className="absolute inset-0 bg-gradient-to-br from-violet-500/[0.08] via-transparent to-sky-500/[0.06] pointer-events-none" />

                    <div className="relative">
                      <div className="w-11 h-11 rounded-xl border border-violet-400/25 bg-gradient-to-br from-violet-500/20 to-sky-500/15 text-violet-200 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform duration-200">
                        {card.icon}
                      </div>
                      <h3 className="text-base font-bold text-white mb-2 tracking-tight">
                        {card.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {card.desc}
                      </p>
                    </div>

                    <div className="relative mt-6 pt-3.5 border-t border-white/10 flex items-center justify-between text-[11px] font-semibold text-slate-400 group-hover:text-violet-200 transition-colors">
                      <span>Open Tool</span>
                      <FaArrowRight
                        size={11}
                        className="transition-transform duration-200 group-hover:translate-x-1"
                      />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="py-20 sm:py-24 bg-white border-y border-slate-200/80"
        >
          <div className="max-w-5xl mx-auto px-5 sm:px-6">
            <div className="text-center mb-12 sm:mb-14">
              <div className="inline-flex items-center px-3.5 py-1.5 rounded-full border border-slate-200 bg-slate-50 text-slate-700 text-xs font-semibold mb-4">
                How It Works
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-950">
                From Setup to Offer-Ready in{" "}
                <span className="text-slate-400">Three Steps</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {WORKFLOW_STEPS.map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: idx * 0.1 }}
                  className="relative rounded-2xl border border-slate-200/90 bg-[#F8FAFC] p-6 hover:border-violet-300 hover:bg-white transition-all shadow-xs"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-10 h-10 rounded-xl bg-slate-950 text-white flex items-center justify-center shadow-xs">
                      {item.icon}
                    </div>
                    <span className="text-xs font-extrabold tracking-widest text-violet-600 bg-violet-50 border border-violet-200/70 px-2.5 py-1 rounded-lg">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-950 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA Section */}
        <section className="py-20 sm:py-24 bg-[#F8FAFC]">
          <div className="max-w-4xl mx-auto px-5 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="relative overflow-hidden rounded-3xl bg-[#0B0D14] border border-white/12 p-8 sm:p-12 text-center shadow-[0_24px_72px_rgba(15,23,42,0.22)]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 via-transparent to-sky-500/20 pointer-events-none" />
              <div className="relative">
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-4">
                  Ready to Level Up Your Next Interview?
                </h2>
                <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto mb-8 leading-relaxed">
                  Start building ATS-ready resumes, practicing realistic AI
                  interviews, and tracking every opportunity in one place.
                </p>
                <motion.button
                  onClick={() => setShowLogin(true)}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-white text-slate-950 font-semibold px-7 py-3.5 text-sm shadow-[0_12px_32px_rgba(255,255,255,0.16)] hover:bg-slate-100 transition-all cursor-pointer"
                >
                  Start Your Career Journey <FaArrowRight size={13} />
                </motion.button>
              </div>
            </motion.div>
          </div>
        </section>

        {showLogin && (
          <LoginModel onClose={() => setShowLogin(false)} setUser={setUser} />
        )}

        {/* Clean Footer */}
        <footer className="border-t border-slate-200/80 py-8 bg-white">
          <div className="max-w-6xl mx-auto px-5 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-slate-950 flex items-center justify-center overflow-hidden shadow-xs">
                <img
                  src="/logo.png"
                  alt="CareerForge AI"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="font-bold text-sm text-slate-900">
                CareerForge AI
              </span>
            </div>

            <div className="flex items-center gap-6 text-xs font-medium text-slate-500">
              <a href="#features" className="hover:text-slate-900 transition-colors">
                Features
              </a>
              <a
                href="#how-it-works"
                className="hover:text-slate-900 transition-colors"
              >
                How It Works
              </a>
              <button
                onClick={() => setShowLogin(true)}
                className="hover:text-slate-900 transition-colors cursor-pointer"
              >
                Sign In
              </button>
            </div>

            <div className="text-slate-500 text-xs">
              © {new Date().getFullYear()} CareerForge AI · All rights reserved
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default Home;
