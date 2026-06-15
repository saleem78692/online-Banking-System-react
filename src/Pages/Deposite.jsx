import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import Navbar from "../Componanats/Navbar";
import Sidebar from "../Componanats/Sidebar";
import { authService, transactionService } from "../Service/api";
import { toast } from "react-toastify";

function Deposite() {
  const { user, refreshUser, loading } = useAuth();
  const navigate = useNavigate();
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [depositing, setDepositing] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/");
    }
  }, [user, loading, navigate]);

  const handleDeposit = async (e) => {
    e.preventDefault();
    const depositAmt = parseFloat(amount);
    
    if (isNaN(depositAmt) || depositAmt <= 0) {
      toast.warning("Please enter a valid deposit amount");
      return;
    }

    setDepositing(true);
    try {
      const newBalance = user.balance + depositAmt;
      // Update balance
      await authService.updateBalance(user.id, newBalance);
      
      // Log transaction
      await transactionService.create({
        userId: user.id,
        type: "deposit",
        amount: depositAmt,
        description: description.trim() || "Deposit to account",
      });

      await refreshUser();
      toast.success(`Successfully deposited $${depositAmt.toLocaleString()}`);
      setAmount("");
      setDescription("");
      setTimeout(() => {
        navigate("/dashboard");
      }, 150);
    } catch (error) {
      toast.error("Deposit transaction failed. Try again.");
    } finally {
      setDepositing(false);
    }
  };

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

        <main className="flex-1 p-6 md:p-8 flex items-center justify-center pb-24 md:pb-8">
          <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-8 shadow-2xl relative">
            
            {/* Header */}
            <div className="flex flex-col items-center mb-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shadow-lg mb-3">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 11l3-3m0 0l3 3m-3-3v8m0-13a9 9 0 110 18 9 9 0 010-18z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-slate-100">Deposit Money</h2>
              <p className="text-slate-400 text-xs mt-1">Add funds securely to your digital card account</p>
            </div>

            {/* Current Balance Indicator */}
            <div className="bg-slate-950/40 border border-slate-850 rounded-2xl p-4 mb-6 flex justify-between items-center">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Current Account Balance</span>
              <span className="text-lg font-bold text-emerald-400">
                {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(user.balance)}
              </span>
            </div>

            {/* Deposit Form */}
            <form onSubmit={handleDeposit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Amount to Deposit ($)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 font-semibold">
                    $
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter deposit amount"
                    className="w-full bg-slate-950/50 border border-slate-850 rounded-xl py-3 pl-8 pr-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all duration-300 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Description / Note (Optional)
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Monthly Savings"
                  className="w-full bg-slate-950/50 border border-slate-850 rounded-xl py-3 px-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all duration-300 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={depositing}
                className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold py-3 px-4 rounded-xl shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/25 transition-all duration-300 flex items-center justify-center space-x-2 text-sm disabled:opacity-50 mt-4 cursor-pointer"
              >
                {depositing ? (
                  <span className="inline-block w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <span>Confirm Deposit</span>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </>
                )}
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Deposite;