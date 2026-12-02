import React from 'react'
import { FiX } from "react-icons/fi";
import { motion } from "motion/react"
import { FcGoogle } from "react-icons/fc";
import { signInWithPopup } from 'firebase/auth';
import { auth, provider } from '../utils/firebase';
import api from '../utils/axios';
function LoginModel({ onClose ,setUser}) {

    const handleGoogleAuth = async () => {
        try {
            const result = await signInWithPopup(auth , provider)
            const token = await result.user.getIdToken()

            const response = await api.post("/api/auth/login" , {token})
          
            setUser(response?.data?.user)
            onClose()
        } catch (error) {
            console.log(error)
        }
    }


    return (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-md px-4'>
            <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className='relative w-full max-w-sm
        bg-[#0B0D14]/95 backdrop-blur-2xl
        border border-white/12
        rounded-2xl
        overflow-hidden
        shadow-[0_24px_64px_rgba(0,0,0,0.45)]'>

                <div className='absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/70 to-transparent pointer-events-none' />
                <div className='absolute inset-0 bg-gradient-to-br from-violet-500/[0.08] via-transparent to-blue-500/[0.06] pointer-events-none' />

                <div className='relative p-7 sm:p-8'>
                    <button
                        onClick={onClose}
                        className='absolute top-4 right-4
              w-8 h-8 rounded-lg flex items-center justify-center
              text-white/40 hover:text-white hover:bg-white/10
              transition-all cursor-pointer'><FiX size={16} /></button>

                    <div className='mx-auto mb-4 w-11 h-11 rounded-xl bg-black border border-white/15 overflow-hidden shadow-[0_8px_24px_rgba(124,58,237,0.25)]'>
                        <img src="/logo.png" alt="CareerForge AI" className='w-full h-full object-cover' />
                    </div>

                    <h2 className='text-xl font-bold text-center mb-1.5 text-white tracking-tight'>
                        Sign in to{" "}
                        <span className='font-extrabold tracking-tight bg-gradient-to-r from-violet-300 to-sky-300 bg-clip-text text-transparent'>CareerForge AI</span>
                    </h2>
                    <p className='text-white/50 text-center text-xs leading-relaxed'>
                        Continue your AI-powered interview &amp; career journey
                    </p>

                    <div className='mt-7'>
                        <motion.button
                        onClick={handleGoogleAuth}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className='w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-white/15 bg-white text-slate-900 font-semibold text-sm shadow-[0_8px_24px_rgba(255,255,255,0.12)] hover:bg-slate-100 transition-all cursor-pointer'
                        >
                            <FcGoogle size={19}/>
                            <span>
                                Continue with Google
                            </span>


                        </motion.button>
                    </div>
                </div>

                <div className='relative border-t border-white/10 bg-black/40 px-6 py-3.5 text-center'>
                <p className='text-white/40 text-[11px]'>
                Secured with Firebase Authentication
                </p>
                </div>




            </motion.div>

        </div>
    )
}

export default LoginModel
