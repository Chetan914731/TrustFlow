import api from "../services/api";

export const getRiskSummary = async () => {
    const response = await api.get("/analytics/risk/summary");
    return response.data;
};

export const getRiskDistribution = async () => {
    const response = await api.get("/analytics/risk/distribution");
    return response.data;
};

export const getRiskUsers = async () => {
    const response = await api.get("/analytics/risk/users");
    return response.data;
};

export const getRiskHistory = async () => {
    const response = await api.get("/analytics/risk/history");
    return response.data;
};