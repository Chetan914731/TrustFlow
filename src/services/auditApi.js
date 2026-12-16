
import api from "./api";

export const getAuditLogs = async () => {
  const response = await api.get("/audit");
  return response.data;
};

export const verifyAuditLog = async (id) => {
  const response = await api.get(`/audit/${id}/verify`);
  return response.data;
};

export const verifyAllAuditLogs = async () => {
  const response = await api.get("/audit/verify-all");
  return response.data;
};
