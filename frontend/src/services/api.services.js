import api from "../lib/axios";


export const wakeBackend = async () => {
  const res = await api.get("/health", { timeout: 15000 });
  return res.data;
};

export const signUp = async (data) => {
  const res = await api.post("/auth/signUp", data);
  return res.data;
};

export const verifyOtp = async (data) => {
  const res = await api.post("/auth/otpVerification", data);
  return res.data;
};

export const signIn = async (data) => {
  const res = await api.post("/auth/signIn", data);
  return res.data;
};

export const signOut = async () => {
  const res = await api.post("/auth/signOut");
  return res.data;
};

export const resendOtp = async (data) => {
  const res = await api.post("/auth/resendOtp", data);
  return res.data;
};

export const forgetPassword1 = async (data) => {
  const res = await api.post("/auth/forgetPassword1", data);
  return res.data;
};

export const forgetPassword2 = async (data) => {
  const res = await api.post("/auth/forgetPassword2", data);
  return res.data;
};

export const resetPassword = async (data) => {
  const res = await api.post("/auth/resetPassword", data);
  return res.data;
}

export const dpfRegistration = async (data) => {
  const res = await api.post("/dpf/reg", data);
  return res.data;
}

export const fetchTodayDpfStatus = async () => {
  const res = await api.get("/dpf/today");
  return res.data;
}

export const fetchDpfAnalytics = async () => {
  const res = await api.get("/dpf/analytics");
  return res.data;
}

export const fetchAdminDpfAnalytics = async () => {
  const res = await api.get("/dpf/admin/analytics");
  return res.data;
}

export const fetchAdminMembers = async () => {
  const res = await api.get("/dpf/admin/members");
  return res.data;
}

export const deleteAdminMember = async (id, confirmation) => {
  const res = await api.delete(`/dpf/admin/members/${id}`, {
    data: { confirmation },
  });
  return res.data;
};

export const fetchLeaderboardEntries = async ({ signal } = {}) => {
  const res = await api.get("/dpf/fetchLeaderboard", { signal });
  return res.data;
}

export const fetchUserData = async () => {
  const res = await api.get("/dashboard/member/fetchUserData");
  return res.data;
}

export const uploadDocument = async (formData) => {
  const res = await api.post("/document/uploadFile", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const fetchMaterials = async () => {
  const res = await api.get("/document/materials");
  return res.data;
};

export const deleteMaterial = async (id) => {
  const res = await api.delete(`/document/materials/${id}`);
  return res.data;
};

export const fetchTutorials = async () => {
    const res = await api.get("/tutorials/fetchTutorial");
  return res.data;
};

export const createTutorial = async (data) => {
  const res = await api.post("/tutorials/createTutorial", data);
  return res.data;
};

export const updateTutorial = async (id, data) => {
  const res = await api.patch(`/tutorials/updateTutorial/${id}`, data);
  return res.data;
};

export const removeTutorial = async (id) => {
  const res = await api.delete(`/tutorials/deleteTutorial/${id}`);
  return res.data;
};