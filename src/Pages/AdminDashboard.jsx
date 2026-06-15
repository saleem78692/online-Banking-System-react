import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { authService, transactionService } from "../Service/api";
import { toast } from "react-toastify";

function AdminDashboard() {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();
  const [usersList, setUsersList] = useState([]);
  const [transactionsList, setTransactionsList] = useState([]);
  const [fetchingData, setFetchingData] = useState(true);
  const [activeTab, setActiveTab] = useState("users"); // "users" or "transactions"

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      toast.error("Unauthorized access!");
      navigate("/");
    }
  }, [user, loading, navigate]);

  const fetchAdminData = async () => {
    try {
      const allUsers = await authService.getAllUsers();
      const allTransactions = await transactionService.getAll();
      setUsersList(allUsers);
      setTransactionsList(allTransactions);
    } catch (error) {
      toast.error("Failed to load admin logs.");
    } finally {
      setFetchingData(false);
    }
  };

  useEffect(() => {
    if (user && user.role === "admin") {
      fetchAdminData();
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // CRUD states
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("create"); // "create" or "edit"
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    balance: 50000,
    role: "user"
  });

  const handleOpenCreateModal = () => {
    setModalType("create");
    setSelectedUserId(null);
    setFormData({
      name: "",
      email: "",
      password: "",
      balance: 50000,
      role: "user"
    });
    setShowModal(true);
  };

  const handleOpenEditModal = (client) => {
    setModalType("edit");
    setSelectedUserId(client.id);
    setFormData({
      name: client.name || "",
      email: client.email || "",
      password: client.password || "",
      balance: client.balance !== undefined ? client.balance : 0,
      role: client.role || "user"
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedUserId(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "balance" ? parseFloat(value) || 0 : value
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      toast.error("Please fill in all required fields.");
      return;
    }

    try {
      if (modalType === "create") {
        await authService.adminCreateUser(formData);
        toast.success("Client account created successfully!");
      } else {
        await authService.adminUpdateUser(selectedUserId, formData);
        toast.success("Client account updated successfully!");
      }
      handleCloseModal();
      fetchAdminData();
    } catch (error) {
      toast.error(error.message || "Operation failed.");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm("Are you sure you want to delete this client? This action cannot be undone.")) {
      try {
        await authService.adminDeleteUser(userId);
        toast.success("Client account deleted successfully!");
        fetchAdminData();
      } catch (error) {
        toast.error(error.message || "Failed to delete client.");
      }
    }
  };


  // Calculations for Admin Stats
  const totalSystemBalance = usersList.reduce((sum, u) => sum + (u.balance || 0), 0);
  const totalUsersCount = usersList.length;
  const totalTransactionsCount = transactionsList.length;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" };
    return new Date(dateString).toLocaleDateString("en-US", options);
  };

  if (loading || !user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <span className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <svg className="w-6 h-6 text-slate-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <div>
            <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent tracking-wide">
              ApexTrust Admin
            </span>
            <span className="ml-2 text-[10px] bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
              Control Panel
            </span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-slate-800/50 hover:bg-rose-500/10 text-slate-300 hover:text-rose-400 border border-slate-700/50 hover:border-rose-500/20 transition-all duration-300 text-sm font-medium cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span>Sign Out</span>
        </button>
      </header>

      {/* Main Admin Content */}
      <main className="flex-1 p-6 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">System Metrics Overview</h1>
          <p className="text-slate-400 text-sm mt-1">Live tracking of total registered client balances and transactions logs.</p>
        </div>

        {/* Admin Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Stat 1 */}
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-6 relative overflow-hidden group">
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Registered Clients</p>
            <h3 className="text-3xl font-black text-white mt-3">{totalUsersCount}</h3>
            <div className="absolute right-4 bottom-4 w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>

          {/* Stat 2 */}
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-6 relative overflow-hidden group">
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Vault Reserves</p>
            <h3 className="text-3xl font-black text-emerald-400 mt-3">{formatCurrency(totalSystemBalance)}</h3>
            <div className="absolute right-4 bottom-4 w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>

          {/* Stat 3 */}
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-6 relative overflow-hidden group">
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total System Transactions</p>
            <h3 className="text-3xl font-black text-white mt-3">{totalTransactionsCount}</h3>
            <div className="absolute right-4 bottom-4 w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
            </div>
          </div>
        </div>

        {/* Tabs and Data Tables */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 gap-4">
            <div className="flex">
              <button
                onClick={() => setActiveTab("users")}
                className={`px-6 py-3 font-semibold text-sm transition-all border-b-2 cursor-pointer ${
                  activeTab === "users"
                    ? "border-cyan-500 text-cyan-400"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                System Clients ({totalUsersCount})
              </button>
              <button
                onClick={() => setActiveTab("transactions")}
                className={`px-6 py-3 font-semibold text-sm transition-all border-b-2 cursor-pointer ${
                  activeTab === "transactions"
                    ? "border-cyan-500 text-cyan-400"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                System Transactions ({totalTransactionsCount})
              </button>
            </div>

            {activeTab === "users" && (
              <button
                onClick={handleOpenCreateModal}
                className="mb-2 sm:mb-0 flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-900 font-bold text-sm tracking-wide shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/30 transition-all duration-300 cursor-pointer"
              >
                <svg className="w-4 h-4 text-slate-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                <span>Add New Client</span>
              </button>
            )}
          </div>

          {fetchingData ? (
            <div className="flex justify-center py-12">
              <span className="w-8 h-8 border-3 border-cyan-500 border-t-transparent rounded-full animate-spin"></span>
            </div>
          ) : activeTab === "users" ? (
            /* Users Table */
            <div className="overflow-x-auto w-full bg-slate-900/40 rounded-2xl border border-slate-800 shadow-xl">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider bg-slate-950/40">
                    <th className="px-6 py-4">Client Name</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Account ID</th>
                    <th className="px-6 py-4">Registration Date</th>
                    <th className="px-6 py-4 text-right">Balance</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300 text-sm">
                  {usersList.map((client) => (
                    <tr key={client.id} className="hover:bg-slate-800/20 transition-colors">
                      <td className="px-6 py-4 font-semibold text-slate-200">{client.name}</td>
                      <td className="px-6 py-4 text-slate-400">{client.email}</td>
                      <td className="px-6 py-4 font-mono text-xs text-slate-500">
                        #APT-{String(client.id).substring(0, 8)}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400">
                        {client.createdAt ? formatDate(client.createdAt) : "N/A"}
                      </td>
                      <td className="px-6 py-4 text-right text-emerald-400 font-bold">
                        {formatCurrency(client.balance || 0)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-center space-x-2">
                          <button
                            onClick={() => handleOpenEditModal(client)}
                            className="text-cyan-400 hover:text-cyan-300 font-semibold text-xs bg-cyan-500/10 hover:bg-cyan-500/25 px-2.5 py-1.5 rounded-lg border border-cyan-500/20 transition-all cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteUser(client.id)}
                            className="text-rose-400 hover:text-rose-300 font-semibold text-xs bg-rose-500/10 hover:bg-rose-500/25 px-2.5 py-1.5 rounded-lg border border-rose-500/20 transition-all cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {usersList.length === 0 && (
                    <tr>
                      <td colSpan="6" className="text-center py-8 text-slate-500">
                        No clients registered in the system.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            /* System-Wide Transactions Table */
            <div className="overflow-x-auto w-full bg-slate-900/40 rounded-2xl border border-slate-800 shadow-xl">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider bg-slate-950/40">
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Sender</th>
                    <th className="px-6 py-4">Receiver</th>
                    <th className="px-6 py-4">Details</th>
                    <th className="px-6 py-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300 text-sm">
                  {transactionsList.map((tx) => {
                    let typeBadge = "";
                    let amountColor = "";
                    
                    if (tx.type === "deposit") {
                      typeBadge = "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
                      amountColor = "text-emerald-400";
                    } else if (tx.type === "withdraw") {
                      typeBadge = "bg-orange-500/10 text-orange-400 border border-orange-500/20";
                      amountColor = "text-orange-400";
                    } else {
                      typeBadge = "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20";
                      amountColor = "text-cyan-400";
                    }

                    return (
                      <tr key={tx.id} className="hover:bg-slate-800/20 transition-colors">
                        <td className="px-6 py-4 text-xs text-slate-400 whitespace-nowrap">
                          {formatDate(tx.date)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium uppercase ${typeBadge}`}>
                            {tx.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-300 text-xs max-w-[150px] truncate">
                          {tx.senderEmail || "System (ATM)"}
                        </td>
                        <td className="px-6 py-4 text-slate-300 text-xs max-w-[150px] truncate">
                          {tx.receiverEmail || "System (ATM)"}
                        </td>
                        <td className="px-6 py-4 text-slate-400 text-xs max-w-[200px] truncate">
                          {tx.description}
                        </td>
                        <td className={`px-6 py-4 text-right font-semibold ${amountColor}`}>
                          {formatCurrency(tx.amount)}
                        </td>
                      </tr>
                    );
                  })}
                  {transactionsList.length === 0 && (
                    <tr>
                      <td colSpan="6" className="text-center py-8 text-slate-500">
                        No transactions registered in the system.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* CRUD Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl relative">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
              <h2 className="text-lg font-bold text-white">
                {modalType === "create" ? "Create New Client Account" : "Edit Client Account"}
              </h2>
              <button
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. John Doe"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. john@example.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  placeholder="Min 6 characters"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Account Balance (USD)
                </label>
                <input
                  type="number"
                  name="balance"
                  value={formData.balance}
                  onChange={handleInputChange}
                  required
                  min="0"
                  placeholder="Starting balance e.g. 50000"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end space-x-3 bg-slate-950/20 -mx-6 -mb-6 p-6">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-900 font-bold text-sm tracking-wide shadow-lg shadow-cyan-500/25 transition-all cursor-pointer"
                >
                  {modalType === "create" ? "Create Account" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
