
import { createContext, useContext, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(
        localStorage.getItem("trustflow_user")
    );

    const [role, setRole] = useState(
        localStorage.getItem("trustflow_role")
    );

    const [sessionId, setSessionId] = useState(() => {
        const stored = localStorage.getItem("trustflow_session_id");
        return stored ? Number(stored) : null;
    });

    const [mustChangePassword, setMustChangePassword] = useState(
        localStorage.getItem("trustflow_must_change_password") === "true"
    );

    const login = async (username, password, loginType = "admin") => {
        const endpoint =
            loginType === "employee"
                ? "/auth/employee/login"
                : "/auth/admin/login";

        const response = await api.post(endpoint, {
            username,
            password,
        });

        const data = response.data;

        if (!data?.token) {
            throw new Error("Login failed: JWT not received");
        }

        const authenticatedRole = data.role;

        if (
            loginType === "employee" &&
            authenticatedRole !== "ROLE_EMPLOYEE"
        ) {
            throw new Error("Employee account required");
        }

        if (
            loginType === "admin" &&
            authenticatedRole !== "ROLE_ADMIN"
        ) {
            throw new Error("Admin account required");
        }

        // Employee login must return an adaptive session ID.
        if (
            loginType === "employee" &&
            data.sessionId == null
        ) {
            throw new Error("Login failed: Adaptive session ID not received");
        }

        const passwordChangeRequired =
            data.mustChangePassword === true;

        const newSessionId =
            loginType === "employee" ? Number(data.sessionId) : null;

        localStorage.setItem("trustflow_token", data.token);
        localStorage.setItem(
            "trustflow_user",
            data.username || username
        );
        localStorage.setItem("trustflow_role", authenticatedRole);
        localStorage.setItem(
            "trustflow_must_change_password",
            String(passwordChangeRequired)
        );

        if (newSessionId !== null) {
            localStorage.setItem(
                "trustflow_session_id",
                String(newSessionId)
            );
        } else {
            localStorage.removeItem("trustflow_session_id");
        }

        setUser(data.username || username);
        setRole(authenticatedRole);
        setSessionId(newSessionId);
        setMustChangePassword(passwordChangeRequired);

        return data;
    };

    const completePasswordChange = () => {
        localStorage.setItem("trustflow_must_change_password", "false");
        setMustChangePassword(false);
    };

    const logout = () => {
        localStorage.removeItem("trustflow_token");
        localStorage.removeItem("trustflow_user");
        localStorage.removeItem("trustflow_role");
        localStorage.removeItem("trustflow_session_id");
        localStorage.removeItem("trustflow_must_change_password");

        setUser(null);
        setRole(null);
        setSessionId(null);
        setMustChangePassword(false);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                role,
                sessionId,
                mustChangePassword,
                login,
                logout,
                completePasswordChange,
                isAdmin: role === "ROLE_ADMIN",
                isEmployee: role === "ROLE_EMPLOYEE",
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
