import React from 'react'
import { AnimatePresence, motion } from "motion/react"
import { GiTwoCoins } from 'react-icons/gi'
import { FiBriefcase, FiClock, FiFileText, FiLogOut, FiMap, FiPlus, FiSidebar, FiStar, FiTarget } from 'react-icons/fi'
import { useLocation, useNavigate } from "react-router-dom"
import { FaCirclePlus } from "react-icons/fa6";

const NAV_ITEMS = [
    {
        icon: <FiFileText size={15} />,
        label: "Resume Builder",
        path: "/resume",
    },
    {
        icon: <FiStar size={15} />,
        label: "Resume Scorer",
        path: "/scorer",
    },
    {
        icon: <FiTarget size={15} />,
        label: "Job Match Analyzer",
        path: "/job-match",
    },
    {
        icon: <FiBriefcase size={15} />,
        label: "Job Tracker",
        path: "/job-tracker",
    },
    {
        icon: <FiMap size={15} />,
        label: "Roadmap Builder",
        path: "/roadmap",
    },
    {
        icon: <FiClock size={15} />,
        label: "Interview History",
        path: "/interview/history",
    },


];

function Sidebar({
    user,
    onNewInterview,
    onLogout,
    sidebarOpen,
    setSidebarOpen,
    moblieOpen,
    setMoblieOpen
}) {
    const navigate = useNavigate()
    const location = useLocation()
    const avatar = user?.name ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) : "U"


    const inner = (
        <div className='flex flex-col h-full bg-white'>
            <div className={`px-3.5 h-16 border-b border-slate-200/80 shrink-0 flex items-center ${sidebarOpen ? "justify-between" : "justify-center"
                }`}>
                {sidebarOpen && (
                    <div onClick={() => navigate("/dashboard")} className='flex items-center gap-2.5 cursor-pointer'>
                        <div className='w-8 h-8 rounded-xl bg-slate-950 flex items-center justify-center shrink-0 overflow-hidden shadow-[0_4px_14px_rgba(15,23,42,0.2)] ring-1 ring-slate-900/10'><img src="/logo.png" alt="CareerForge AI" className='w-full h-full object-cover' /></div>
                        <motion.span
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.15 }}
                            className='font-extrabold text-sm tracking-tight text-slate-950 whitespace-nowrap'>CareerForge AI</motion.span>

                    </div>
                )}
                <div className='flex items-center '>
                    <motion.button
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className='cursor-pointer hidden md:flex w-7 h-7 items-center justify-center rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0'>
                        <FiSidebar size={15} />

                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setMoblieOpen(!moblieOpen)}
                        className='cursor-pointer md:hidden w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0'>
                        <FiSidebar size={15} />

                    </motion.button>
                </div>

            </div>


            <div className='px-3 pt-4 pb-2 shrink-0'>
                <motion.button
                    onClick={onNewInterview}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`w-full flex items-center gap-2 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white font-semibold rounded-xl py-2.5 transition-all shadow-[0_8px_20px_rgba(15,23,42,0.22)] cursor-pointer hover:shadow-[0_10px_24px_rgba(99,102,241,0.25)] ${sidebarOpen ? "px-3.5 " : "justify-center px-0"
                        }`}>
                    <FiPlus size={15} className='shrink-0' />
                    <AnimatePresence>
                        {sidebarOpen &&
                            <motion.span
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.13 }}
                                className='text-xs whitespace-nowrap'>
                                Create Interview
                            </motion.span>}
                    </AnimatePresence>
                </motion.button>
            </div>
            <AnimatePresence>
                {sidebarOpen &&
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.13 }}
                        className='px-4 pt-3 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400'>
                        AI Workspace

                    </motion.p>}
            </AnimatePresence>

            <nav className='flex flex-col gap-1 px-3 flex-1'>
                {NAV_ITEMS.map((nav, i) => {
                    const isActive = location.pathname === nav.path;
                    return (
                    <motion.button key={i}
                        onClick={() => {
                            navigate(nav.path);
                            setMoblieOpen(false)
                        }}
                        whileHover={{ x: sidebarOpen ? 2 : 0 }}
                        transition={{ duration: 0.13 }}
                        className={`flex items-center gap-2.5 rounded-xl py-2.5 transition-all text-xs font-medium cursor-pointer ${sidebarOpen ? "px-3 " : "justify-center px-0"} ${isActive ? "bg-violet-50 text-violet-700 font-semibold border border-violet-200/70" : "text-slate-600 hover:text-slate-950 hover:bg-slate-100/80 border border-transparent"}`}>
                        <span className={`shrink-0 ${isActive ? "text-violet-600" : ""}`}>{nav.icon}</span>

                        {sidebarOpen &&
                            <span className='whitespace-nowrap'>{nav.label}
                            </span>}



                    </motion.button>
                    );
                })}

            </nav>

            {/* coins */}

            <div className='border-t border-slate-200/80 p-3 shrink-0'>
                <AnimatePresence>
                    {sidebarOpen &&
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.13 }}
                            onClick={() => navigate("/billing")}
                            className='group relative overflow-hidden flex cursor-pointer items-center justify-between gap-2.5 rounded-xl border border-white/10 bg-[#0B0D14] px-3 py-2.5 mb-3 transition-all hover:border-violet-400/30 shadow-[0_10px_28px_rgba(15,23,42,0.18)]'>
                            <div className='absolute inset-0 bg-gradient-to-br from-violet-500/10 via-transparent to-sky-500/10 pointer-events-none' />
                            <div className='relative flex items-center gap-2'>
                                <div className='w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-400/20 flex items-center justify-center shrink-0'>
                                    <GiTwoCoins size={15} className='text-amber-400 shrink-0' />
                                </div>

                                <div className='flex flex-col'>
                                    <span className='text-[9px] uppercase tracking-wider text-slate-400 font-semibold'>Interview Coins</span>
                                    <span className='text-sm font-bold text-white leading-tight'>{user?.interviewCoin}</span>
                                </div>
                            </div>

                            <div className='relative flex items-center justify-center'>
                                <FaCirclePlus size={16} className='text-white/75 transition-transform duration-200 group-hover:scale-110 group-hover:text-violet-300' />
                            </div>
                        </motion.div>}
                </AnimatePresence>

                <div className={`flex items-center gap-2.5 rounded-xl p-1.5 hover:bg-slate-50 transition-colors ${sidebarOpen ? "" : "justify-center"}`}>
                    <div className='w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shrink-0 shadow-xs'>
                        <span className='text-white font-bold text-[11px]'>
                            {avatar}

                        </span>
                    </div>

                    <AnimatePresence>
                        {sidebarOpen && (

                            <motion.div initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex-1 min-w-0">
                                <p className="text-slate-900 text-xs font-semibold truncate">
                                    {user?.name ?? "User"}
                                </p>
                                <p className="text-slate-400 text-[10px] truncate">
                                    {user?.email ?? "user@email.com"}
                                </p>
                            </motion.div>




                        )}
                    </AnimatePresence>

                    <AnimatePresence>
                        {sidebarOpen && (

                            <motion.button
                                onClick={onLogout}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                whileHover={{ scale: 1.12 }}
                                title="Log out"
                                className='w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors ml-auto cursor-pointer'>
                                <FiLogOut size={14} />
                            </motion.button>
                        )}
                    </AnimatePresence>
                </div>
            </div>



        </div>
    )
    return (
        <>
            <motion.aside
                animate={{ width: sidebarOpen ? 260 : 72 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}

                className='hidden md:flex fixed top-0 left-0 h-screen bg-white border-r border-black/8 flex-col z-40 overflow-hidden'>
                {inner}
            </motion.aside>

            <AnimatePresence>
                {moblieOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setMoblieOpen(false)}
                        className='fixed inset-0 bg-black/30 z-40 md:hidden backdrop-blur-sm' />
                )}
            </AnimatePresence>


            <AnimatePresence>
                {moblieOpen && (
                    <motion.aside
                        initial={{ x: -280 }}
                        animate={{ x: 0 }}
                        exit={{ x: -280 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className='fixed top-0 left-0 h-screen w-[280px] max-w-[85vw] bg-white border-r border-black/8 flex flex-col z-50 md:hidden overflow-hidden'>
                        {inner}
                    </motion.aside>
                )}
            </AnimatePresence>


        </>
    )
}

export default Sidebar
