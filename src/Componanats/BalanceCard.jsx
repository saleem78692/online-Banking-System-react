import React from "react";

function BalanceCard({ user }) {
  if (!user) return null;

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <div className="relative overflow-hidden w-full max-w-md h-56 rounded-2xl bg-gradient-to-tr from-slate-900 via-slate-800 to-emerald-950 p-6 shadow-2xl border border-slate-700/50 flex flex-col justify-between group">
      {/* Background decorations / glow */}
      <div className="absolute -right-20 -top-20 w-48 h-48 rounded-full bg-emerald-500/10 blur-3xl group-hover:bg-emerald-500/20 transition-all duration-500"></div>
      <div className="absolute -left-20 -bottom-20 w-48 h-48 rounded-full bg-cyan-500/10 blur-3xl group-hover:bg-cyan-500/20 transition-all duration-500"></div>

      {/* Top row */}
      <div className="flex justify-between items-start z-10">
        <div>
          <p className="text-xs font-semibold text-emerald-400 uppercase tracking-widest">
            Available Balance
          </p>
          <h3 className="text-3xl font-extrabold text-white mt-1 tracking-tight drop-shadow-sm">
            {formatCurrency(user.balance)}
          </h3>
        </div>
        
        {/* Contactless symbol and chip */}
        <div className="flex flex-col items-end space-y-2">
          <div className="w-10 h-7 rounded bg-amber-400/80 backdrop-blur-sm border border-amber-300/40 relative overflow-hidden flex items-center justify-center">
            {/* Grid details on chip */}
            <div className="absolute inset-0 grid grid-cols-3 gap-0.5 opacity-30">
              <div className="border border-slate-900"></div>
              <div className="border border-slate-900"></div>
              <div className="border border-slate-900"></div>
            </div>
          </div>
          <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
      </div>

      {/* Card Number */}
      <div className="z-10">
        <p className="text-lg font-mono text-slate-300 tracking-[0.25em] drop-shadow-md">
          4532 •••• •••• {user.id ? String(user.id).padStart(4, "0") : "8824"}
        </p>
      </div>

      {/* Bottom row */}
      <div className="flex justify-between items-end z-10">
        <div>
          <p className="text-[10px] text-slate-500 uppercase tracking-wider">
            Card Holder
          </p>
          <p className="text-sm font-semibold text-slate-200 tracking-wide">
            {user.name}
          </p>
        </div>
        <div className="flex space-x-6">
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider">
              Expires
            </p>
            <p className="text-sm font-semibold text-slate-200">
              12/30
            </p>
          </div>
          {/* Card network badge */}
          <div className="flex items-center space-x-1">
            <div className="w-5 h-5 rounded-full bg-rose-500/80 backdrop-blur-xs"></div>
            <div className="w-5 h-5 rounded-full bg-amber-500/80 backdrop-blur-xs -ml-3"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BalanceCard;