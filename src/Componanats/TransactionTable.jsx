import React from "react";

function TransactionTable({ transactions, currentUser, limit }) {
  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" };
    return new Date(dateString).toLocaleDateString("en-US", options);
  };

  const displayedTransactions = limit ? transactions.slice(0, limit) : transactions;

  if (!displayedTransactions || displayedTransactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-slate-900/50 rounded-2xl border border-slate-800 text-center">
        <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mb-4 text-slate-500">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <p className="text-slate-400 font-medium">No transactions found</p>
        <p className="text-xs text-slate-600 mt-1">Activity logs will appear here once you make transactions.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto w-full bg-slate-900/50 rounded-2xl border border-slate-800 shadow-xl">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider bg-slate-950/40">
            <th className="px-6 py-4">Transaction Date</th>
            <th className="px-6 py-4">Type</th>
            <th className="px-6 py-4">Description</th>
            <th className="px-6 py-4 text-right">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60 text-slate-300 text-sm">
          {displayedTransactions.map((tx) => {
            let typeLabel = tx.type;
            let typeColorClass = "";
            let amountPrefix = "";
            let amountColorClass = "";
            let description = tx.description || "";

            // Determine specific transaction styling based on sender/receiver
            if (tx.type === "deposit") {
              typeLabel = "Deposit";
              typeColorClass = "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
              amountPrefix = "+";
              amountColorClass = "text-emerald-400 font-semibold";
            } else if (tx.type === "withdraw") {
              typeLabel = "Withdrawal";
              typeColorClass = "bg-orange-500/10 text-orange-400 border border-orange-500/20";
              amountPrefix = "-";
              amountColorClass = "text-rose-400 font-semibold";
            } else if (tx.type === "transfer") {
              typeLabel = "Transfer";
              if (currentUser && String(tx.senderId) === String(currentUser.id)) {
                // Sent transfer
                typeColorClass = "bg-rose-500/10 text-rose-400 border border-rose-500/20";
                amountPrefix = "-";
                amountColorClass = "text-rose-400 font-semibold";
                description = `Sent to ${tx.receiverName || tx.receiverEmail}`;
              } else {
                // Received transfer
                typeColorClass = "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20";
                amountPrefix = "+";
                amountColorClass = "text-emerald-400 font-semibold";
                description = `Received from ${tx.senderName || tx.senderEmail}`;
              }
            }

            return (
              <tr key={tx.id} className="hover:bg-slate-800/20 transition-colors duration-200">
                <td className="px-6 py-4 whitespace-nowrap text-slate-400 text-xs">
                  {formatDate(tx.date)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium uppercase tracking-wide ${typeColorClass}`}>
                    {typeLabel}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-200">
                  {description}
                </td>
                <td className={`px-6 py-4 whitespace-nowrap text-right ${amountColorClass}`}>
                  {amountPrefix} {formatCurrency(tx.amount)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default TransactionTable;