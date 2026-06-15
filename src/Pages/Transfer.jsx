import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import Navbar from "../Componanats/Navbar";
import Sidebar from "../Componanats/Sidebar";
import { authService, transactionService } from "../Service/api";
import { toast } from "react-toastify";

function Transfer() {
  const { user, refreshUser, loading } = useAuth();
  const navigate = useNavigate();
  const [recipientEmail, setRecipientEmail] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [transferring, setTransferring] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/");
    }
  }, [user, loading, navigate]);

  const handleTransfer = async (e) => {
    e.preventDefault();
    const transferAmt = parseFloat(amount);
    const targetEmail = recipientEmail.trim().toLowerCase();

    if (!targetEmail || isNaN(transferAmt) || transferAmt <= 0) {
      toast.warning("Please fill in valid recipient email and transfer amount");
      return;
    }

    if (targetEmail === user.email.toLowerCase()) {
      toast.error("You cannot transfer money to yourself!");
      return;
    }

    if (transferAmt > user.balance) {
      toast.error("Insufficient balance for this transfer!");
      return;
    }

    setTransferring(true);
    try {
      // Find recipient
      const recipient = await authService.getUserByEmail(targetEmail);
      if (!recipient) {
        toast.error(`Recipient with email '${targetEmail}' not found.`);
        setTransferring(false);
        return;
      }

      // Deduct from sender
      const updatedSenderBalance = user.balance - transferAmt;
      await authService.updateBalance(user.id, updatedSenderBalance);

      // Add to receiver
      const updatedReceiverBalance = recipient.balance + transferAmt;
      await authService.updateBalance(recipient.id, updatedReceiverBalance);

      // Create transaction log
      await transactionService.create({
        userId: user.id, // linked to sender
        senderId: user.id,
        senderName: user.name,
        senderEmail: user.email,
        receiverId: recipient.id,
        receiverName: recipient.name,
        receiverEmail: recipient.email,
        type: "transfer",
        amount: transferAmt,
        description: description.trim() || `Transfer to ${recipient.name}`,
      });

      await refreshUser();
      toast.success(`Successfully sent $${transferAmt.toLocaleString()} to ${recipient.name}`);
      setRecipientEmail("");
      setAmount("");
      setDescription("");
      setTimeout(() => {
        navigate("/dashboard");
      }, 150);
    } catch (error) {
      toast.error("Transfer transaction failed. Try again.");
    } finally {
      setTransferring(false);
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
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center shadow-lg mb-3">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-slate-100">Transfer Funds</h2>
              <p className="text-slate-400 text-xs mt-1">Send money directly to friends and family accounts</p>
            </div>

            {/* Current Balance Indicator */}
            <div className="bg-slate-950/40 border border-slate-850 rounded-2xl p-4 mb-6 flex justify-between items-center">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Available Balance</span>
              <span className="text-lg font-bold text-cyan-400">
                {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(user.balance)}
              </span>
            </div>

            {/* Transfer Form */}
            <form onSubmit={handleTransfer} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Recipient Email
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                    </svg>
                  </span>
                  <input
                    type="email"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="recipient@email.com"
                    className="w-full bg-slate-950/50 border border-slate-850 rounded-xl py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all duration-300 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Amount to Transfer ($)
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
                    placeholder="Enter transfer amount"
                    className="w-full bg-slate-950/50 border border-slate-850 rounded-xl py-3 pl-8 pr-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all duration-300 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Note / Description
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Rent Payment / Gift"
                  className="w-full bg-slate-950/50 border border-slate-850 rounded-xl py-3 px-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all duration-300 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={transferring}
                className="w-full bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold py-3 px-4 rounded-xl shadow-lg shadow-cyan-500/10 hover:shadow-cyan-500/25 transition-all duration-300 flex items-center justify-center space-x-2 text-sm disabled:opacity-50 mt-4 cursor-pointer"
              >
                {transferring ? (
                  <span className="inline-block w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <span>Confirm Transfer</span>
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

export default Transfer;