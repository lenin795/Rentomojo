import axios from "axios";

const API_BASE_URL = "http://localhost:2026";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

export const itemsAPI = {
  getItems: async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    const response = await api.get(`/db?${params}`);
    console.log("getItems response:", response.data);
    return response.data.data || response.data || [];
  },
  
  getItem: async (id) => {
    console.log("getItem - Fetching ID:", id);
    try {
      const response = await api.get(`/db/${id}`);
      console.log("getItem response:", response.data);
      return response.data.data || response.data;
    } catch (error) {
      console.error("getItem failed:", error);
      throw error;
    }
  },
  
  createItem: async (itemData) => {
    console.log("==================== CREATE ITEM ====================");
    console.log("createItem request - Data being sent:", itemData);
    
    try {
      const response = await api.post("/db", itemData);
      console.log("createItem response - Full response:", response);
      console.log("createItem response - response.data:", response.data);
      console.log("createItem response - response.status:", response.status);
      
      // Backend might return { data: item } or just { item } or just the item
      let createdItem = response.data.data || response.data.item || response.data;
      
      console.log("createItem - Extracted item:", createdItem);
      console.log("createItem - ID sent:", itemData.id);
      console.log("createItem - ID received:", createdItem.id);
      
      // CRITICAL: Check if backend changed the ID
      if (createdItem.id !== itemData.id) {
        console.warn("⚠️ WARNING: Backend changed the item ID!");
        console.warn("   Sent ID:", itemData.id);
        console.warn("   Received ID:", createdItem.id);
      }
      
      // Check if backend actually saved it
      if (!createdItem.id) {
        console.error("❌ ERROR: Backend didn't return an item with ID!");
        console.error("   Full response:", response.data);
        throw new Error("Backend returned success but no item ID");
      }
      
      console.log("====================================================");
      return createdItem;
    } catch (error) {
      console.error("❌ CREATE ITEM FAILED:", error);
      console.error("   Error response:", error.response?.data);
      throw error;
    }
  },
  
  // ✅ FIXED: Use PATCH instead of PUT to match backend
  updateItem: async (id, itemData) => {
    console.log("==================== UPDATE ITEM ====================");
    console.log("updateItem - ID:", id);
    console.log("updateItem - Data:", itemData);
    
    try {
      // ✅ CORRECT: Use PATCH with /:id endpoint
      const response = await api.patch(`/db/${id}`, itemData);
      console.log("✅ UPDATE SUCCESS:", response.data);
      console.log("====================================================");
      return response.data.data || response.data.item || response.data;
    } catch (error) {
      console.error("❌ UPDATE FAILED:", error);
      console.error("   Error status:", error.response?.status);
      console.error("   Error data:", error.response?.data);
      console.log("====================================================");
      throw error;
    }
  },
  
  deleteItem: async (id) => {
    console.log("deleteItem request:", id);
    const response = await api.delete(`/db/${id}`);
    console.log("deleteItem response:", response.data);
    return response.data.data || response.data;
  },
};

export const contractAPI = {
  getMyContracts: async () => {
    const { data } = await api.get('/contracts/my');
    return data;
  },
  getAllContracts: async () => {
    const { data } = await api.get('/contracts');
    return data;
  },
  createContract: async (data) => {
    const { data: result } = await api.post('/contracts', data);
    return result;
  },
  updateContract: async (id, data) => await api.put(`/contracts/${id}`, data),
  deleteContract: async (id) => await api.delete(`/contracts/${id}`)
};

export default api;