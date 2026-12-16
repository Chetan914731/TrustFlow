import api from "../services/api";

// Get sessions for a specific employee
export const getUserSessions = async (username) => {
    const response = await api.get(
        `/session/user/${encodeURIComponent(username)}`
    );
    return response.data;
};

// Get all sessions (Admin only)
export const getAllSessions = async () => {
    const response = await api.get("/session/all");
    return response.data;
};

// Get a particular session by ID
export const getSession = async (sessionId) => {
    const response = await api.get(`/session/${sessionId}`);
    return response.data;
};

// Get restrictions for a particular session
export const getSessionRestrictions = async (sessionId) => {
    const response = await api.get(
        `/session/${sessionId}/restrictions`
    );
    return response.data;
};

// Get the active session for a specific employee
export const getActiveSession = async (username) => {
    const response = await api.get(
        `/session/user/${encodeURIComponent(username)}/active`
    );
    return response.data;
};