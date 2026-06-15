import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import Navbar from "../Componanats/Navbar";
import Sidebar from "../Componanats/Sidebar";

function Profile() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/");
    }
  }, [user, loading, navigate]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <span className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col text-slate-100">
      <Navbar />

      <div className="flex flex-1 flex-col md:flex-row">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 space-y-6 overflow-y-auto pb-24 md:pb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">My Profile</h1>
            <p className="text-slate-400 text-sm mt-1">Manage your personal banking security settings.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Box - Profile Info Summary */}
            <div className="lg:col-span-1 bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 flex flex-col items-center text-center shadow-xl">
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-emerald-500 to-cyan-500 p-1 mb-4 shadow-lg shadow-emerald-500/10">
                <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center font-bold text-emerald-400 text-3xl">
                  {user.name ? user.name.substring(0, 2).toUpperCase() : "US"}
                </div>
              </div>
              <h2 className="text-xl font-bold text-slate-200">{user.name}</h2>
              <p className="text-xs text-slate-500 font-semibold mt-1">APEXTRUST USER</p>
              
              <div className="w-full border-t border-slate-800/80 my-6"></div>

              <div className="w-full space-y-4 text-left">
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider">Account Holder ID</p>
                  <p className="text-sm font-mono text-slate-300 mt-0.5">#APT-{String(user.id).padStart(6, "0")}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider">Creation Date</p>
                  <p className="text-sm text-slate-300 mt-0.5">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' }) : "June 15, 2026"}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Box - Settings & Credentials */}
            <div className="lg:col-span-2 bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
              <h3 className="text-lg font-bold text-slate-200 border-b border-slate-800/80 pb-3">Personal Credentials</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                  <input
                    type="text"
                    value={user.name}
                    disabled
                    className="w-full bg-slate-950/40 border border-slate-850 rounded-xl py-3 px-4 text-slate-400 cursor-not-allowed text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full bg-slate-950/40 border border-slate-850 rounded-xl py-3 px-4 text-slate-400 cursor-not-allowed text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Account Type</label>
                  <input
                    type="text"
                    value="Premium Savings Account"
                    disabled
                    className="w-full bg-slate-950/40 border border-slate-850 rounded-xl py-3 px-4 text-slate-400 cursor-not-allowed text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Daily Transfer Limit</label>
                  <input
                    type="text"
                    value="$100,000.00"
                    disabled
                    className="w-full bg-slate-950/40 border border-slate-850 rounded-xl py-3 px-4 text-slate-400 cursor-not-allowed text-sm"
                  />
                </div>
              </div>

              <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-4 flex items-start space-x-3 mt-4">
                <svg className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <div>
                  <h4 className="text-sm font-semibold text-slate-200">Security Shield Activated</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    All connection tokens are fully encrypted via TLS end-to-end routing. Your transaction histories cannot be altered.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Profile;