import api from "../services/api";

export const getGraphUsers = async () => {
    const response = await api.get("/graph/users");
    return response.data;
};

export const getPermissionGraph = async (username) => {
    const response = await api.get(
        `/graph/user/${encodeURIComponent(username)}`
    );

    return response.data;
};

export const simulateBlastRadius = async (
    username,
    excludedPermissionCode
) => {
    const response = await api.post(
        "/graph/blast-radius",
        {
            username,
            excludedPermissionCode
        }
    );

    return response.data;
};

export const getAttackPaths = async (username) => {
    const response = await api.get(
        `/graph/attack-paths/${encodeURIComponent(username)}`
    );

    return response.data;
};