import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import Navbar from "../Componanats/Navbar";
import Sidebar from "../Componanats/Sidebar";
import BalanceCard from "../Componanats/BalanceCard";
import TransactionTable from "../Componanats/TransactionTable";
import { transactionService } from "../Service/api";
import { toast } from "react-toastify";

function Dashboard() {
  const { user, refreshUser, loading } = useAuth();
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [fetchingTx, setFetchingTx] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user) return;
      try {
        await refreshUser();
        const txs = await transactionService.getForUser(user.id);
        setTransactions(txs);
      } catch (error) {
        toast.error("Failed to load dashboard data");
      } finally {
        setFetchingTx(false);
      }
    };

    fetchDashboardData();
  }, [user?.id]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <span className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></span>
      </div>
    );
  }

  // Calculate quick stats
  const totalDeposit = transactions
    .filter((tx) => tx.type === "deposit")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalWithdraw = transactions
    .filter((tx) => tx.type === "withdraw")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalTransferSent = transactions
    .filter((tx) => tx.type === "transfer" && tx.senderId === user.id)
    .reduce((sum, tx) => sum + tx.amount, 0);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col text-slate-100">
      <Navbar />

      <div className="flex flex-1 flex-col md:flex-row">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 space-y-8 overflow-y-auto pb-24 md:pb-8">
          {/* Welcome header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                Welcome back, <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent font-extrabold">{user.name}</span>!
              </h1>
              <p className="text-slate-400 text-sm mt-1">Here is your financial overview for today.</p>
            </div>
            <div className="text-slate-400 text-xs md:text-sm bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 self-start md:self-auto font-medium">
              {new Date().toLocaleDateString("en-US", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>

          {/* Cards & Stats Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Balance Card Component */}
            <div className="lg:col-span-1">
              <BalanceCard user={user} />
            </div>

            {/* Quick Stats Column */}
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Stat Card 1 */}
              <div className="bg-slate-900/50 backdrop-blur-xs border border-slate-800 rounded-2xl p-5 flex flex-col justify-between h-28 relative overflow-hidden group hover:border-emerald-500/25 transition-all">
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Total Deposits</p>
                  <h4 className="text-lg font-bold text-slate-200 mt-2">{formatCurrency(totalDeposit)}</h4>
                </div>
                <div className="absolute right-4 bottom-4 w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 11l3-3m0 0l3 3m-3-3v8m0-13a9 9 0 110 18 9 9 0 010-18z" />
                  </svg>
                </div>
              </div>

              {/* Stat Card 2 */}
              <div className="bg-slate-900/50 backdrop-blur-xs border border-slate-800 rounded-2xl p-5 flex flex-col justify-between h-28 relative overflow-hidden group hover:border-rose-500/25 transition-all">
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Total Withdrawals</p>
                  <h4 className="text-lg font-bold text-slate-200 mt-2">{formatCurrency(totalWithdraw)}</h4>
                </div>
                <div className="absolute right-4 bottom-4 w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-400">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13l-3 3m0 0l-3-3m3 3V8m0-13a9 9 0 110 18 9 9 0 010-18z" />
                  </svg>
                </div>
              </div>

              {/* Stat Card 3 */}
              <div className="bg-slate-900/50 backdrop-blur-xs border border-slate-800 rounded-2xl p-5 flex flex-col justify-between h-28 relative overflow-hidden group hover:border-cyan-500/25 transition-all">
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Sent Transfers</p>
                  <h4 className="text-lg font-bold text-slate-200 mt-2">{formatCurrency(totalTransferSent)}</h4>
                </div>
                <div className="absolute right-4 bottom-4 w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold tracking-tight">Quick Actions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                onClick={() => navigate("/deposit")}
                className="flex items-center justify-between p-4 bg-slate-900/40 hover:bg-slate-800/40 border border-slate-800/60 hover:border-emerald-500/25 rounded-2xl transition-all duration-300 group text-left cursor-pointer"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-200">Deposit Money</p>
                    <p className="text-xs text-slate-500">Fund your account instantly</p>
                  </div>
                </div>
                <svg className="w-5 h-5 text-slate-600 group-hover:text-emerald-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>

              <button
                onClick={() => navigate("/withdraw")}
                className="flex items-center justify-between p-4 bg-slate-900/40 hover:bg-slate-800/40 border border-slate-800/60 hover:border-rose-500/25 rounded-2xl transition-all duration-300 group text-left cursor-pointer"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-200">Withdraw Funds</p>
                    <p className="text-xs text-slate-500">Deduct balance securely</p>
                  </div>
                </div>
                <svg className="w-5 h-5 text-slate-600 group-hover:text-rose-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>

              <button
                onClick={() => navigate("/transfer")}
                className="flex items-center justify-between p-4 bg-slate-900/40 hover:bg-slate-800/40 border border-slate-800/60 hover:border-cyan-500/25 rounded-2xl transition-all duration-300 group text-left cursor-pointer"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-200">Transfer Funds</p>
                    <p className="text-xs text-slate-500">Send money to other users</p>
                  </div>
                </div>
                <svg className="w-5 h-5 text-slate-600 group-hover:text-cyan-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Recent Transactions Section */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold tracking-tight">Recent Activity</h3>
              <button
                onClick={() => navigate("/history")}
                className="text-xs md:text-sm font-semibold text-emerald-400 hover:text-emerald-355 transition-colors cursor-pointer"
              >
                View Statement
              </button>
            </div>

            {fetchingTx ? (
              <div className="flex justify-center py-8">
                <span className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></span>
              </div>
            ) : (
              <TransactionTable transactions={transactions} currentUser={user} limit={5} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;