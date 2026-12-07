import React, { useState } from 'react'
import Sidebar from '../components/Sidebar'
import { useNavigate } from 'react-router-dom'
import api from '../utils/axios'
import { motion } from "motion/react"
import { FiSidebar } from 'react-icons/fi'
import { useEffect } from 'react'
import { getAllInterviews } from '../apis/interview.api'
import Statbox from '../components/Statbox'
import InterviewGraph from '../components/InterviewGraph'
function Dashboard({ user, setUser }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [moblieOpen, setMoblieOpen] = useState(false)
  const [stats, setStats] = useState({

    totalInterviews: 0,

    totalQuestions: 0,

    completed: 0,

    averageScore: 0,

  });

  const [technicalData, setTechnicalData] = useState([]);

  const [hrData, setHrData] = useState([]);

  const [technicalCount, setTechnicalCount] = useState(0);

  const [hrCount, setHrCount] = useState(0);
  const [loadingStats, setLoadingStats] = useState(true);
  const [apiError, setApiError] = useState("");

  const navigate = useNavigate()

  useEffect(() => {
    let active = true;

    const fetchInterviews = async () => {
      try {
        setLoadingStats(true);
        setApiError("");
        const [interviewResult] = await Promise.allSettled([getAllInterviews()]);
        if (!active) return;

        if (interviewResult.status === "fulfilled" && interviewResult.value) {
          const response = interviewResult.value;
          if (response.stats) setStats(response.stats);
          setTechnicalData(response.technicalData || []);
          setHrData(response.hrData || []);
          setTechnicalCount(response.technicalCount || 0);
          setHrCount(response.hrCount || 0);
        } else {
          setApiError("Could not load interview analytics right now. Showing default values.");
        }
      } catch (err) {
        if (active) {
          setApiError("Could not load interview analytics right now. Showing default values.");
        }
      } finally {
        if (active) setLoadingStats(false);
      }
    }

    fetchInterviews()

    return () => {
      active = false;
    };
  }, [])

  const handleLogout = async () => {
    try {
      const response = await api.get("/api/auth/logout")

      if (response.data.success) {

        setUser(null)
        navigate("/")
      }
    } catch (error) {
      console.log(error)
    }
  }



  return (
    <div className='bg-[#F8FAFC] min-h-screen text-slate-900 font-sans flex'>
      <Sidebar
        user={user}
        onNewInterview={() => navigate("/interview")}
        onLogout={handleLogout}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        moblieOpen={moblieOpen}
        setMoblieOpen={setMoblieOpen}
      />

      <motion.main className={`flex-1 min-h-screen px-4 sm:px-6 lg:px-8 py-5 md:py-7 transition-all duration-300 ${sidebarOpen ? "md:ml-[260px]" : "md:ml-[72px]"
        }`}>

        {/* top Area */}
        <div className='flex items-center justify-between mb-6'>
          <div className='flex items-center gap-3'>

            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setMoblieOpen(true)}
              className='md:hidden w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:text-slate-950 transition-colors shadow-xs'>
              <FiSidebar size={17} />

            </motion.button>


            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <p className='text-violet-600 text-[11px] font-semibold uppercase tracking-wider mb-0.5'>Overview</p>

              <h2 className='text-xl md:text-2xl font-extrabold tracking-tight text-slate-950'>Hello, {user?.name?.split(" ")[0]} 👋 </h2>



            </motion.div>



          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/interview")}
            className='hidden sm:inline-flex items-center gap-2 rounded-xl bg-slate-950 text-white text-xs font-semibold px-4 py-2.5 shadow-[0_6px_18px_rgba(15,23,42,0.16)] hover:bg-slate-800 transition-all cursor-pointer'>
            New Interview
          </motion.button>
        </div>

        <div className='h-px bg-slate-200/80 mb-6' />

        {apiError && (
          <div className='mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800'>
            {apiError}
          </div>
        )}

        {loadingStats ? (
          <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 md:gap-4 mb-6'>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className='h-28 rounded-2xl bg-slate-200/70 animate-pulse border border-slate-200' />
            ))}
          </div>
        ) : (
        <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 md:gap-4'>

          <Statbox
            label="Total Interviews"

            value={stats?.totalInterviews}

            subHighlight="All Time"

            sub="Interviews Created"

            index={0}
          />

          <Statbox

            label="Questions Solved"

            value={stats?.totalQuestions}

            subHighlight="Answered"

            sub="Across All Interviews"

            index={1}

          />



          <Statbox

            label="Completed"

            value={stats?.completed}

            subHighlight={`${stats?.totalInterviews || 0} Total`}

            sub="Interviews Finished"

            index={2}

          />



          <Statbox

            label="Average Score"

            value={`${Math.round(stats?.averageScore || 0)}/100`}

            subHighlight="Completed Only"

            sub="Average Performance"

            index={3}

          />


        </div>
        )}

        <motion.div  
        initial={{ opacity: 0 }}

          animate={{ opacity: 1 }}

          transition={{ duration: 0.4, delay: 0.3 }}

          className="mb-3 md:mb-4">

            <p className='text-black/40 text-[10px] font-semibold uppercase tracking-widest mt-2.5 mb-1'>
            Performance</p>

            <h3 className='text-[#0A0A0A] font-bold text-sm md:text-base mb-3 md:mb-4'>Interview History</h3>

        </motion.div>

        

          <InterviewGraph
          technicalData={technicalData}
          technicalCount={technicalCount}
          hrData={hrData}
          hrCount={hrCount}
          />
        

      </motion.main>



    </div>
  )
}

export default Dashboard
