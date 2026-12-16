
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
    ShieldCheck,
    UserRound,
    BriefcaseBusiness
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [loginType, setLoginType] = useState("admin");
    const [username, setUsername] = useState("demo");
    const [password, setPassword] = useState("Trustflow@123");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const submit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const data = await login(
                username,
                password,
                loginType
            );
            console.log("LOGIN RESPONSE:", data);
console.log("MUST CHANGE PASSWORD:", data?.mustChangePassword);

            if (loginType === "employee") {

                if (data.mustChangePassword === true) {
                    navigate("/change-password", {
                        replace: true
                    });
                } else {
                    navigate("/employee-resources", {
                        replace: true
                    });
                }

            } else {
                navigate("/", { replace: true });
            }

        } catch (error) {
            console.error("TRUSTFLOW Login Error:", error);

            if (error.response) {
                console.error(
                    "Backend response:",
                    error.response.status,
                    error.response.data
                );

                setError(
                    error.response.data?.message ||
                    `Authentication failed (${error.response.status})`
                );

            } else if (error.request) {
                setError("Cannot connect to TRUSTFLOW backend");

            } else {
                setError(error.message || "Authentication failed");
            }

        } finally {
            setLoading(false);
        }
    };

    const changeLoginType = (type) => {
        setLoginType(type);
        setError("");
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white grid place-items-center p-6">

            <form
                onSubmit={submit}
                className="w-full max-w-md border border-slate-800 bg-slate-900 rounded-2xl p-8 shadow-2xl"
            >

                {/* Logo / Header */}
                <div className="flex items-center gap-3 mb-8">

                    <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                        <ShieldCheck
                            className="text-cyan-400"
                            size={32}
                        />
                    </div>

                    <div>
                        <h1 className="font-bold text-xl">
                            TRUSTFLOW
                        </h1>

                        <p className="text-xs text-slate-500">
                            Adaptive Zero-Trust Decision Engine
                        </p>
                    </div>

                </div>

                {/* Login Type Selection */}
                <h2 className="text-sm text-slate-400 mb-3">
                    Select Login Type
                </h2>

                <div className="grid grid-cols-2 gap-3 mb-6">

                    <button
                        type="button"
                        onClick={() => changeLoginType("admin")}
                        className={`flex items-center justify-center gap-2 rounded-lg py-3 border transition ${
                            loginType === "admin"
                                ? "bg-cyan-500/10 border-cyan-500 text-cyan-400"
                                : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600"
                        }`}
                    >
                        <ShieldCheck size={18} />
                        Admin
                    </button>

                    <button
                        type="button"
                        onClick={() => changeLoginType("employee")}
                        className={`flex items-center justify-center gap-2 rounded-lg py-3 border transition ${
                            loginType === "employee"
                                ? "bg-cyan-500/10 border-cyan-500 text-cyan-400"
                                : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600"
                        }`}
                    >
                        <BriefcaseBusiness size={18} />
                        Employee
                    </button>

                </div>

                {/* Selected Login Heading */}
                <div className="flex items-center gap-2 mb-5">
                    <UserRound
                        size={18}
                        className="text-cyan-400"
                    />

                    <h2 className="font-semibold">
                        {loginType === "admin"
                            ? "Admin Login"
                            : "Employee Login"}
                    </h2>
                </div>

                {/* Error */}
                {error && (
                    <div className="mb-5 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3">
                        <p className="text-red-400 text-sm">
                            {error}
                        </p>
                    </div>
                )}

                {/* Username */}
                <label className="text-sm text-slate-400">
                    Username
                </label>

                <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                    required
                    className="w-full mt-1 mb-4 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
                />

                {/* Password */}
                <label className="text-sm text-slate-400">
                    Password
                </label>

                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                    className="w-full mt-1 mb-6 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
                />

                {/* Authenticate */}
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-cyan-500 text-slate-950 font-semibold py-2.5 hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                    {loading
                        ? "Authenticating..."
                        : loginType === "admin"
                            ? "Login as Admin"
                            : "Login as Employee"}
                </button>

                {/* Footer */}
                <p className="text-xs text-slate-600 mt-5 text-center">
                    Secure authentication powered by TRUSTFLOW.
                </p>

            </form>

        </div>
    );
}
