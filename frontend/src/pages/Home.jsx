import React from 'react'
import { motion } from "motion/react"
import { FaArrowRight } from "react-icons/fa6";
import LoginModel from '../components/LoginModel';
import { useState } from 'react';
import dashboard from "../assets/image.png"
import { FiMic, FiFileText, FiBarChart2, FiMap } from "react-icons/fi";
function Home({ setUser }) {
    const [showLogin, setShowLogin] = useState(false)
    return (
        <div className='bg-[#F8FAFC] text-slate-900 font-sans min-h-screen overflow-x-hidden'>

            {/* navbar */}

            <motion.nav
                initial={{ y: -60, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className='fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-6 md:px-10 bg-white/80 backdrop-blur-xl border-b border-slate-200/70'>

                <div className='flex items-center gap-2.5'>

                    <div className='w-8 h-8 rounded-xl bg-slate-950 flex items-center justify-center overflow-hidden shadow-[0_6px_18px_rgba(15,23,42,0.18)] ring-1 ring-slate-900/10'>
                        <img src="/logo.png" alt="CareerForge AI" className='w-full h-full object-cover' /></div>

                    <span className='font-extrabold text-base tracking-tight text-slate-950'>CareerForge AI</span>
                </div>

                <motion.button
                    onClick={() => setShowLogin(true)}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className='bg-slate-950 text-white font-semibold border border-white/10 rounded-xl px-4 py-2 text-xs cursor-pointer transition-all hover:bg-slate-800 shadow-[0_6px_20px_rgba(15,23,42,0.2)] flex items-center gap-2'>
                    Log In <FaArrowRight />

                </motion.button>

            </motion.nav>

            {/* main area */}
            <section className='relative pt-28 pb-20 overflow-hidden bg-gradient-to-b from-white via-[#F8FAFC] to-[#F1F5F9]'>
                <div className='absolute top-20 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[460px] rounded-full bg-gradient-to-tr from-violet-500/15 via-indigo-500/10 to-sky-400/15 blur-[110px] pointer-events-none' />

                <div className='relative max-w-4xl mx-auto px-6 text-center'>
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.05 }}
                        className='inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-violet-200 bg-violet-50/80 text-violet-700 text-xs font-semibold mb-6 shadow-xs'>
                        <span className='w-1.5 h-1.5 rounded-full bg-violet-600' />
                        Multi-Agent AI Interview Platform

                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.12 }}
                        className='text-4xl sm:text-5xl md:text-6xl font-extrabold leading-[1.08] tracking-tight mb-5 text-slate-950'>
                        Job Interviews<br />
                        <span className="bg-gradient-to-r from-violet-600 via-indigo-600 to-sky-600 bg-clip-text text-transparent">
                            Don't Have to Suck
                        </span><br />
                        Anymore!
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.2 }}
                        className='text-slate-600 text-sm sm:text-base leading-relaxed max-w-xl mx-auto mb-8'>
                        CareerForge AI is an innovative AI-powered interview preparation platform
                        designed to help job seekers excel in their interviews.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.28 }}>

                        <motion.button
                            onClick={() => setShowLogin(true)}
                            whileHover={{ scale: 1.04, boxShadow: "0 14px 36px rgba(99,102,241,0.28)" }}
                            whileTap={{ scale: 0.97 }}
                            className='relative overflow-hidden bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white font-semibold px-7 py-3.5 rounded-xl text-sm cursor-pointer border border-white/15 shadow-[0_12px_32px_rgba(15,23,42,0.25)] transition-all'>
                            <span className='flex items-center justify-center gap-2.5'> Get Started For Free <FaArrowRight /></span>
                            <span className='absolute inset-0 bg-gradient-to-br from-white/[0.12] via-transparent to-transparent pointer-events-none rounded-xl' />
                        </motion.button>
                    </motion.div>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -6, scale: 1.01 }}
                    transition={{ duration: 0.7, delay: 0.3 }}
                    className='relative mt-14 px-4 max-w-4xl mx-auto'>
                    <div className='rounded-2xl overflow-hidden border border-slate-200/80 bg-white p-2 shadow-[0_24px_80px_rgba(15,23,42,0.12)]'>
                        <img src={dashboard} alt='dashboard img' className='w-full h-auto object-cover block rounded-xl' />
                    </div>
                </motion.div>

            </section>

            {/* Agents */}
            <section className='py-20 bg-[#F8FAFC]'>
                <div className='max-w-6xl mx-auto px-6'>
                    <div className='text-center mb-12'>
                        <div className='inline-flex items-center px-3.5 py-1.5 rounded-full border border-slate-200 bg-white text-slate-700 text-xs font-semibold mb-4 shadow-xs'>
                            AI Powered Agents
                        </div>

                        <h2 className='text-3xl md:text-4xl font-extrabold tracking-tight text-slate-950'>
                            Specialized Agents For
                            <span className="block text-slate-400 mt-1">
                                Every Interview Stage
                            </span>
                        </h2>

                        <p className='text-slate-600 text-sm sm:text-base max-w-2xl mx-auto mt-4 leading-relaxed'>
                            CareerForge AI combines multiple AI agents that work together
                            to help you build your resume, practice interviews,
                            receive detailed feedback, and follow a personalized roadmap
                            to land your dream job.
                        </p>
                    </div>
                    <div className='grid sm:grid-cols-2 lg:grid-cols-4 gap-5'>
                        {
                            [
                                {
                                    icon: <FiFileText />,
                                    title: "Resume Agent",
                                    desc: "Create ATS-friendly resumes, improve profile strength and maximize interview opportunities.",
                                },
                                {
                                    icon: <FiMic />,
                                    title: "Interview Agent",
                                    desc: "Conduct realistic HR, Technical and Coding interviews with AI-powered simulations.",
                                },
                                {
                                    icon: <FiBarChart2 />,
                                    title: "Feedback Agent",
                                    desc: "Get detailed answer analysis, scoring reports and improvement recommendations.",
                                },
                                {
                                    icon: <FiMap />,
                                    title: "Roadmap Agent",
                                    desc: "Generate personalized learning roadmaps based on goals, skills and performance.",
                                },
                            ].map((agent, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 24 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.45, delay: i * 0.08 }}
                                    whileHover={{ y: -6, scale: 1.01 }}
                                    className='group relative overflow-hidden bg-[#0B0D14] border border-white/10 rounded-2xl p-6 shadow-[0_12px_36px_rgba(15,23,42,0.14)] hover:shadow-[0_20px_52px_rgba(99,102,241,0.2)] hover:border-violet-400/30 transition-all'>
                                        <div className='absolute inset-0 bg-gradient-to-br from-violet-500/[0.09] via-transparent to-sky-500/[0.05] pointer-events-none'/>

                                        <div className='absolute -top-10 -right-10 w-32 h-32 bg-violet-500/20 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500'/>

                                        <div className='relative'>
                                            <div className='w-11 h-11 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center justify-center text-violet-300 text-lg mb-5 shadow-inner group-hover:bg-violet-500/20 group-hover:border-violet-400/30 transition-colors'>{agent.icon}</div>

                                            <h2 className='text-base font-bold mb-2 text-white'>{agent.title}</h2>

                                            <p className='text-slate-400 text-xs leading-relaxed'>{agent.desc}</p>
                                        </div>

                                </motion.div>
                            ))
                        }
                    </div>
                </div>
            </section>

            {showLogin && <LoginModel onClose={() => setShowLogin(false)} setUser={setUser} />}

                <footer className='border-t border-slate-200/80 py-8 text-center bg-white'>
                <div className='flex items-center justify-center gap-2 mb-2'>
                    <div className='w-6 h-6 rounded-lg bg-slate-950 flex items-center justify-center overflow-hidden shadow-xs'>
                        <img src="/logo.png" alt="CareerForge AI" className='w-full h-full object-cover' />

                    </div>
                    <span className='font-bold text-sm text-slate-900'>CareerForge AI</span>
                </div>
                <div className='text-slate-500 text-xs'>
                © {new Date().getFullYear()} CareerForge AI · All rights reserved
                </div>

                </footer>


        </div>
    )
}

export default Home
