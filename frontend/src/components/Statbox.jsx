import React from 'react'
import { motion } from "motion/react"
function Statbox({ label, value, sub, subHighlight, index = 0 }) {
  return (
    <motion.div 
    initial={{ opacity: 0, y: 20 }}

      animate={{ opacity: 1, y: 0 }}

      transition={{ duration: 0.4, delay: index * 0.08 }}

      whileHover={{ y: -4 }}
    className='group relative overflow-hidden bg-[#0B0D14] border border-white/10 rounded-2xl p-4 md:p-5 flex flex-col gap-1.5 shadow-[0_12px_32px_rgba(15,23,42,0.12)] hover:border-violet-400/30 hover:shadow-[0_16px_44px_rgba(99,102,241,0.18)] transition-all'>

        <div className='absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/40 to-transparent pointer-events-none' />
        <div className='absolute inset-0 bg-gradient-to-br from-violet-500/[0.08] via-transparent to-sky-500/[0.04] pointer-events-none'/>

        <p className='relative text-slate-400 text-[10px] md:text-[11px] font-semibold uppercase tracking-wider'>{label}</p>

        <p className='relative text-white text-2xl md:text-3xl font-extrabold tracking-tight'>{value}</p>

        {sub && (
            <div className='relative flex items-center gap-1.5 mt-1 flex-wrap'>
                {subHighlight && (
                    <div className='text-[10px] font-semibold bg-violet-500/15 text-violet-300 border border-violet-400/20 px-2 py-0.5 rounded-md'>{subHighlight}</div>
                )}

                <span className='text-slate-400 text-[10px] md:text-xs'>{sub}</span>

            </div>
        )}


    </motion.div>
  )
}

export default Statbox
