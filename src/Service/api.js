import axios from "axios";

const API_URL = "http://localhost:3000";

const api = axios.create({
  baseURL: API_URL,
});

export const authService = {
  async register(name, email, password) {
    // Check if user already exists using local filtering
    const response = await api.get("/users");
    const users = response.data || [];
    const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      throw new Error("Email already registered!");
    }
    
    // Create new user
    const newUser = {
      name,
      email,
      password,
      balance: 50000, // starting balance
      createdAt: new Date().toISOString(),
    };
    
    const res = await api.post("/users", newUser);
    return res.data;
  },

  async login(email, password) {
    const response = await api.get("/users");
    const users = response.data || [];
    const matchedUser = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && String(u.password) === String(password)
    );
    if (!matchedUser) {
      throw new Error("Invalid email or password!");
    }
    return matchedUser;
  },

  async getUser(id) {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  async getUserByEmail(email) {
    const response = await api.get("/users");
    const users = response.data || [];
    return users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) || null;
  },

  async updateBalance(id, newBalance) {
    const response = await api.patch(`/users/${id}`, { balance: newBalance });
    return response.data;
  },

  async getAllUsers() {
    const response = await api.get("/users");
    const users = response.data || [];
    return users.filter((u) => u.role !== "admin");
  },

  async adminCreateUser(user) {
    const response = await api.get("/users");
    const users = response.data || [];
    const exists = users.some((u) => u.email.toLowerCase() === user.email.toLowerCase());
    if (exists) {
      throw new Error("Email already registered!");
    }
    const res = await api.post("/users", {
      ...user,
      createdAt: new Date().toISOString(),
    });
    return res.data;
  },

  async adminUpdateUser(id, updatedData) {
    const response = await api.get("/users");
    const users = response.data || [];
    const exists = users.some((u) => u.id !== id && u.email.toLowerCase() === updatedData.email.toLowerCase());
    if (exists) {
      throw new Error("Email already registered by another user!");
    }
    const res = await api.patch(`/users/${id}`, updatedData);
    return res.data;
  },

  async adminDeleteUser(id) {
    const res = await api.delete(`/users/${id}`);
    return res.data;
  }
};

export const transactionService = {
  async create(transaction) {
    const response = await api.post("/transactions", {
      ...transaction,
      date: new Date().toISOString(),
    });
    return response.data;
  },

  async getForUser(userId) {
    // Get all transactions
    const response = await api.get("/transactions");
    // Filter transactions where user is sender or receiver using string-safe checks
    const allTransactions = response.data || [];
    return allTransactions.filter(
      (tx) => 
        (tx.userId && String(tx.userId) === String(userId)) || 
        (tx.senderId && String(tx.senderId) === String(userId)) || 
        (tx.receiverId && String(tx.receiverId) === String(userId))
    ).sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  async getAll() {
    const response = await api.get("/transactions");
    const allTransactions = response.data || [];
    return allTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));
  }
};

export default api;
