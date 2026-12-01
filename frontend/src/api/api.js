// Backend API URL - Port 8000
const API_BASE = "http://127.0.0.1:8000";

const getHeaders = () => {
  const headers = { "Content-Type": "application/json" };
  const token = localStorage.getItem("sg_token");
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errorMsg = data.detail || data.error || "An API error occurred";
    throw new Error(errorMsg);
  }
  return data;
};

export const api = {
  // Auth
  login: async (email, password) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    return handleResponse(res);
  },

  register: async (userData) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData)
    });
    return handleResponse(res);
  },

  getMe: async () => {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  // Students
  listStudents: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.risk) query.append("risk", params.risk);
    if (params.department) query.append("department", params.department);
    const res = await fetch(`${API_BASE}/students?${query.toString()}`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  getStudentProfile: async (studentId) => {
    const res = await fetch(`${API_BASE}/students/${studentId}`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  updateStudent: async (studentId, updates) => {
    const res = await fetch(`${API_BASE}/students/${studentId}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(updates)
    });
    return handleResponse(res);
  },

  getStudentBehavior: async (studentId) => {
    const res = await fetch(`${API_BASE}/students/${studentId}/behavior`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  // Predictions & SHAP
  predict: async (studentData) => {
    const res = await fetch(`${API_BASE}/predict`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(studentData)
    });
    return handleResponse(res);
  },

  getStudentPredictions: async (studentId) => {
    const res = await fetch(`${API_BASE}/students/${studentId}/predictions`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  getAllPredictions: async (limit = 100) => {
    const res = await fetch(`${API_BASE}/prediction-history?limit=${limit}`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  getPredictionDetail: async (id) => {
    const res = await fetch(`${API_BASE}/predictions/${id}`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  // Counselling
  createCounselling: async (sessionData) => {
    const res = await fetch(`${API_BASE}/counselling`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(sessionData)
    });
    return handleResponse(res);
  },

  listCounselling: async (studentId = null) => {
    const url = studentId ? `${API_BASE}/counselling?student_id=${studentId}` : `${API_BASE}/counselling`;
    const res = await fetch(url, { headers: getHeaders() });
    return handleResponse(res);
  },

  // Interventions
  createIntervention: async (interventionData) => {
    const res = await fetch(`${API_BASE}/interventions`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(interventionData)
    });
    return handleResponse(res);
  },

  listInterventions: async (studentId = null) => {
    const url = studentId ? `${API_BASE}/interventions?student_id=${studentId}` : `${API_BASE}/interventions`;
    const res = await fetch(url, { headers: getHeaders() });
    return handleResponse(res);
  },

  updateIntervention: async (interventionId, updates) => {
    const res = await fetch(`${API_BASE}/interventions/${interventionId}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(updates)
    });
    return handleResponse(res);
  },

  // Feedback
  createFeedback: async (feedbackData) => {
    const res = await fetch(`${API_BASE}/feedback`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(feedbackData)
    });
    return handleResponse(res);
  },

  listFeedback: async (studentId = null) => {
    const url = studentId ? `${API_BASE}/feedback?student_id=${studentId}` : `${API_BASE}/feedback`;
    const res = await fetch(url, { headers: getHeaders() });
    return handleResponse(res);
  },

  // Alerts
  listAlerts: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.student_id) query.append("student_id", params.student_id);
    if (params.status) query.append("status", params.status);
    const res = await fetch(`${API_BASE}/alerts?${query.toString()}`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  resolveAlert: async (alertId) => {
    const res = await fetch(`${API_BASE}/alerts/${alertId}/resolve`, {
      method: "PUT",
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  // Analytics & Seed
  getAnalytics: async () => {
    const res = await fetch(`${API_BASE}/analytics`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  getReports: async () => {
    const res = await fetch(`${API_BASE}/reports`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  seedDatabase: async () => {
    const res = await fetch(`${API_BASE}/seed`, {
      method: "POST",
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  // Research Experiments & Comparison
  getExperimentsComparison: async () => {
    const res = await fetch(`${API_BASE}/api/experiments/comparison`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  getExperimentsRocCurves: async () => {
    const res = await fetch(`${API_BASE}/api/experiments/roc-curves`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  getExperimentsAblation: async () => {
    const res = await fetch(`${API_BASE}/api/experiments/ablation`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  getYoudenAnalysis: async () => {
    const res = await fetch(`${API_BASE}/api/experiments/youden-j`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  // Mathematical Formulations & Allotment
  getMathFormulations: async () => {
    const res = await fetch(`${API_BASE}/api/math/formulations`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  calculatePriority: async (payload) => {
    const res = await fetch(`${API_BASE}/api/math/calculate-priority`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    return handleResponse(res);
  },

  getSensitivityAnalysis: async (payload) => {
    const res = await fetch(`${API_BASE}/api/math/sensitivity-analysis`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    return handleResponse(res);
  },

  getAllotmentQueue: async () => {
    const res = await fetch(`${API_BASE}/api/math/allotment-queue`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  }
};

