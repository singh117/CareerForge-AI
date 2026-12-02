import React from 'react'
import { FiCheck } from 'react-icons/fi'
import { GiTwoCoins } from 'react-icons/gi'

function PricingCard({
    title,
    price,
    coins,
    button,
    features,
    popular,
    disabled,
    onBuy,
}) {
    return (
        <div className={`relative w-full max-w-[340px] rounded-2xl overflow-hidden border p-6 transition-all duration-200 hover:-translate-y-1
        ${popular
                ? "border-violet-400/40 bg-[#0B0D14] backdrop-blur-2xl shadow-[0_16px_48px_rgba(124,58,237,0.22)]"
                : "border-white/10 bg-[#0B0D14] backdrop-blur-2xl shadow-[0_12px_36px_rgba(15,23,42,0.16)]"
            }`}>
            <div className='absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none' />

            {popular && (<div className='absolute -top-8 -right-8 w-28 h-28 bg-violet-500/20 rounded-full blur-3xl pointer-events-none' />)}

            {popular && (
                <div className='absolute right-3 top-3 rounded-full bg-violet-600 px-2 py-0.5 text-[10px] font-semibold text-white z-10'>Popular</div>
            )}

            <h2 className='relative text-base font-bold text-white'>{title}</h2>

            <div className='relative mt-2.5 flex items-end gap-1.5'>
                <span className='text-3xl font-extrabold text-white'>{price}</span>
                {price !== "Free" && (
                    <span className='pb-1 text-xs text-white/40'>
                        INR

                    </span>

                )}
            </div>

            <div className='relative mt-3.5 flex items-center gap-1.5 rounded-lg bg-white/5 border border-white/8 p-2.5'>
                <GiTwoCoins className="text-yellow-400" size={14} />
                <span className='text-sm font-semibold text-white'>
                    {coins} Interview Coins

                </span>
            </div>

            <div className='relative mt-3.5 space-y-1.5'>
                {features.map((f) => (
                    <div key={f} className='flex items-center gap-2 text-xs text-white/60'>
                        <FiCheck className="text-green-400 shrink-0" size={13} />
                        <span>{f}</span>
                    </div>
                ))}
            </div>

            <button disabled={disabled}
                onClick={onBuy}
                className={`relative mt-5 w-full rounded-lg py-2 text-sm font-semibold transition
    ${disabled
                        ? "cursor-not-allowed bg-gray-700 text-gray-400"
                        : popular
                            ? "bg-violet-600 hover:bg-violet-700 text-white shadow-[0_4px_14px_rgba(124,58,237,0.35)]"
                            : "bg-white/8 border border-white/15 text-white hover:border-white/30 hover:bg-white/12"
                    }`}>
                {button}
            </button>
        </div>
    )
}

export default PricingCard
