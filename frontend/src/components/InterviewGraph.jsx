import React from 'react'
import { motion } from "motion/react";
import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts';

function CustomTooltip({ active, payload }) {
    if (active && payload?.length) {
        return (
            <div className='bg-[#0A0A0A]/95 backdrop-blur-xl border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] text-white shadow-2xl'>
                <p className="text-white/40 mb-0.5">{payload[0]?.payload?.skill}</p>
                <p className="font-bold text-white">{payload[0]?.value}%</p>

            </div>
        )
    }
}
function RadarCard({ title, data, color, index }) {
    return (

        <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.2 + index * 0.1 }}
            whileHover={{ y: -4 }}
            className='relative overflow-hidden bg-[#0B0D14] border border-white/10 rounded-2xl p-4 md:p-5
                 flex flex-col shadow-[0_12px_32px_rgba(15,23,42,0.12)] hover:border-violet-400/30 hover:shadow-[0_16px_44px_rgba(99,102,241,0.18)] transition-all'>
            <div className='absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-500/40 to-transparent pointer-events-none' />
            <div className='absolute inset-0 bg-gradient-to-br from-violet-500/[0.07] via-transparent to-sky-500/[0.05] pointer-events-none' />

            <div className='relative'>
                <div className='flex items-center justify-between mb-2'>
                    <p className='text-white font-semibold text-xs md:text-sm tracking-tight'>
                        {title}
                    </p>
                    <span className='text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/8 text-slate-300 border border-white/10'>
                        Skill Radar
                    </span>
                </div>
                <ResponsiveContainer width="100%" height={220}>
                    <RadarChart data={data} cx="50%" cy="50%" outerRadius="68%">
                        <PolarGrid stroke="rgba(255,255,255,0.08)" gridType="circle" />
                        <PolarAngleAxis dataKey="skill"
                            tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 10, fontWeight: 500 }} />
                        <Radar
                            name={title}
                            dataKey="score"
                            stroke={color}
                            fill={color}
                            fillOpacity={0.22}
                            strokeWidth={2}
                            dot={{ r: 3, fill: color, strokeWidth: 0 }} />
                        <Tooltip content={<CustomTooltip/>}/>
                    </RadarChart>
                </ResponsiveContainer>
            </div>

        </motion.div>

    )
}

function InterviewGraph({ technicalData, hrData, technicalCount, hrCount }) {
    return (
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5'>
            <RadarCard title={`Technical Interviews (${technicalCount})`}
                data={technicalData} color="#8b5cf6" index={0}
            />
            <RadarCard title={`HR Interviews (${hrCount})`}
                data={hrData} color="#38bdf8" index={1}
            />

        </div>
    )
}

export default InterviewGraph
