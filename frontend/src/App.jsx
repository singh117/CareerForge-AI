import React, { Suspense, lazy, useEffect, useState } from 'react'
import { Routes , Route, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import { getCurrentUser } from './apis/user.api'
import { getResume } from './apis/resume.api'
import { useDispatch } from 'react-redux'
import { setResume } from './redux/resumeSlice'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Scorer = lazy(() => import('./pages/Scorer'))
const ResumeBuilder = lazy(() => import('./pages/ResumeBuilder'))
const InterviewStart = lazy(() => import('./pages/InterviewStart'))
const InterviewPage = lazy(() => import('./pages/InterviewPage'))
const InterviewReport = lazy(() => import('./pages/InterviewReport'))
const Roadmap = lazy(() => import('./pages/Roadmap'))
const Billing = lazy(() => import('./pages/Billing'))
const JobMatch = lazy(() => import('./pages/JobMatch'))
const JobTracker = lazy(() => import('./pages/JobTracker'))
const InterviewHistory = lazy(() => import('./pages/InterviewHistory'))

const PageLoader = () => (
  <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
    <div className="w-8 h-8 rounded-full border-2 border-slate-300 border-t-violet-600 animate-spin" />
  </div>
)

function App() {
  const [user,setUser]= useState(null)
  const [loading , setLoading] = useState(true)
  const dispatch = useDispatch()


  useEffect(()=>{

    const getUser = async () => {
      const data = await getCurrentUser()
      setUser(data?.user)
      setLoading(false)
    }

    getUser()

  },[])

  useEffect(()=>{
    if(!user) return;

    const getResumeData = async()=>{
      const result = await getResume()
      dispatch(setResume(result?.data))
    }

    getResumeData()

  },[user, dispatch])


  if(loading){
    return(
      <div className="fixed top-0 left-0 w-full z-[9999]">
        <div className="h-1 bg-black animate-pulse w-full" />
      </div>
    )
  }

  return (
   <Suspense fallback={<PageLoader />}>

   <Routes>
    <Route path='/' element={
      user ? <Navigate to="/dashboard" replace/> : <Home setUser={setUser}/>
      }/>

    <Route path='/dashboard' element={
      user ? <Dashboard user={user} setUser={setUser}/> 
      : <Navigate to="/" replace/> }/>

      <Route path='/scorer' element={
      user ? <Scorer user={user} setUser={setUser}/> 
      : <Navigate to="/" replace/> }/>

      <Route path='/job-match' element={
      user ? <JobMatch user={user} setUser={setUser}/> 
      : <Navigate to="/" replace/> }/>

      <Route path='/job-tracker' element={
      user ? <JobTracker user={user} setUser={setUser}/> 
      : <Navigate to="/" replace/> }/>

      <Route path='/resume' element={
      user ? <ResumeBuilder user={user} setUser={setUser}/> 
      : <Navigate to="/" replace/> }/>

      <Route path='/interview' element={
      user ? <InterviewStart user={user} setUser={setUser}/> 
      : <Navigate to="/" replace/> }/>

      <Route path='/interview/history' element={
      user ? <InterviewHistory user={user} setUser={setUser}/> 
      : <Navigate to="/" replace/> }/>

      <Route path='/interview/:id' element={
      user ? <InterviewPage user={user} setUser={setUser}/> 
      : <Navigate to="/" replace/> }/>

      <Route path='/interview/:id/report' element={
      user ? <InterviewReport user={user} setUser={setUser}/> 
      : <Navigate to="/" replace/> }/>

      <Route path='/roadmap' element={
      user ? <Roadmap user={user} setUser={setUser}/> 
      : <Navigate to="/" replace/> }/>

      <Route path='/billing' element={
      user ? <Billing user={user} setUser={setUser}/> 
      : <Navigate to="/" replace/> }/>


   </Routes>
   </Suspense>
  )
}

export default App
