import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import Navbar from "../Componanats/Navbar";
import Sidebar from "../Componanats/Sidebar";
import TransactionTable from "../Componanats/TransactionTable";
import { transactionService } from "../Service/api";
import { toast } from "react-toastify";

function History() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [fetchingTx, setFetchingTx] = useState(true);
  const [filterType, setFilterType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!loading && !user) {
      navigate("/");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    const fetchTransactions = async () => {
      if (!user) return;
      try {
        const txs = await transactionService.getForUser(user.id);
        setTransactions(txs);
        setFilteredTransactions(txs);
      } catch (error) {
        toast.error("Failed to load transaction statement");
      } finally {
        setFetchingTx(false);
      }
    };

    fetchTransactions();
  }, [user?.id]);

  useEffect(() => {
    let result = [...transactions];

    // Filter by type
    if (filterType !== "all") {
      if (filterType === "transfer") {
        result = result.filter((tx) => tx.type === "transfer");
      } else if (filterType === "deposit") {
        result = result.filter((tx) => tx.type === "deposit");
      } else if (filterType === "withdraw") {
        result = result.filter((tx) => tx.type === "withdraw");
      }
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (tx) =>
          (tx.description && tx.description.toLowerCase().includes(q)) ||
          (tx.senderName && tx.senderName.toLowerCase().includes(q)) ||
          (tx.receiverName && tx.receiverName.toLowerCase().includes(q)) ||
          (tx.senderEmail && tx.senderEmail.toLowerCase().includes(q)) ||
          (tx.receiverEmail && tx.receiverEmail.toLowerCase().includes(q))
      );
    }

    setFilteredTransactions(result);
  }, [filterType, searchQuery, transactions]);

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
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Account Statement</h1>
            <p className="text-slate-400 text-sm mt-1">
              View and filter your transactions history logs.
            </p>
          </div>

          {/* Filters Area */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
            
            {/* Search Box */}
            <div className="relative w-full md:max-w-xs">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950/60 border border-slate-850 rounded-xl py-2 pl-9 pr-4 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all text-xs"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {["all", "deposit", "withdraw", "transfer"].map((type) => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border transition-all duration-300 cursor-pointer ${
                    filterType === type
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                      : "bg-slate-950/40 text-slate-400 border-slate-850 hover:bg-slate-800/40 hover:text-slate-200"
                  }`}
                >
                  {type === "all" ? "All Activity" : type + "s"}
                </button>
              ))}
            </div>
          </div>

          {/* Table Container */}
          {fetchingTx ? (
            <div className="flex justify-center py-12">
              <span className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin"></span>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs text-slate-500 font-semibold px-2">
                <span>Showing {filteredTransactions.length} transaction(s)</span>
              </div>
              <TransactionTable transactions={filteredTransactions} currentUser={user} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default History;