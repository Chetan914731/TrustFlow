
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    useNavigate
} from "react-router-dom";

import {
    ShieldCheck,
    LogOut,
    UserRound
} from "lucide-react";

import Sidebar from "./components/Sidebar";

import Login from "./pages/Login";
import Overview from "./pages/Overview";
import RiskIntelligence from "./pages/RiskIntelligence";
import AccessSimulator from "./pages/AccessSimulator";
import EmployeeResources from "./pages/EmployeeResources";
import ManageEmployees from "./pages/ManageEmployees";
import PermissionGraph from "./pages/PermissionGraph";
import SessionIntelligence from "./pages/SessionIntelligence";
import AuditTrail from "./pages/AuditTrail";
import PasswordChange from "./pages/PasswordChange";

import { useAuth } from "./context/AuthContext";

function Protected() {
    const {
        user,
        role,
        logout,
        mustChangePassword
    } = useAuth();

    const navigate = useNavigate();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // EMPLOYEE LAYOUT
    if (role === "ROLE_EMPLOYEE") {

        const handleLogout = () => {
            logout();
            navigate("/login", { replace: true });
        };

        // Employees must change their initial password first
        if (mustChangePassword) {
            return (
                <Routes>
                    <Route
                        path="/change-password"
                        element={<PasswordChange />}
                    />

                    <Route
                        path="*"
                        element={
                            <Navigate
                                to="/change-password"
                                replace
                            />
                        }
                    />
                </Routes>
            );
        }

        return (
            <div className="min-h-screen bg-slate-950 text-slate-200">

                {/* Employee Header */}
                <header className="h-16 border-b border-slate-800 bg-slate-950 px-6 flex items-center justify-between">

                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
                            <ShieldCheck
                                size={23}
                                className="text-cyan-400"
                            />
                        </div>

                        <div>
                            <h1 className="font-bold tracking-wide text-white">
                                TRUSTFLOW
                            </h1>

                            <p className="text-[10px] text-slate-500">
                                EMPLOYEE PORTAL
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">

                        <div className="hidden sm:flex items-center gap-2">
                            <UserRound
                                size={18}
                                className="text-cyan-400"
                            />

                            <div>
                                <p className="text-sm text-white">
                                    {user}
                                </p>

                                <p className="text-xs text-slate-500">
                                    Employee
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition"
                        >
                            <LogOut size={17} />
                            <span>Sign Out</span>
                        </button>

                    </div>
                </header>

                {/* Employee Content */}
                <main className="p-6 md:p-8">
                    <Routes>
                        <Route
                            path="/employee-resources"
                            element={<EmployeeResources />}
                        />

                        <Route
                            path="*"
                            element={
                                <Navigate
                                    to="/employee-resources"
                                    replace
                                />
                            }
                        />
                    </Routes>
                </main>

            </div>
        );
    }

    // ADMIN LAYOUT
    if (role === "ROLE_ADMIN") {
        return (
            <div className="min-h-screen bg-slate-950 flex">

                <Sidebar />

                <main className="min-w-0 flex-1 p-8">
                    <Routes>

                        <Route path="/" element={<Overview />} />

                        <Route
                            path="/risk"
                            element={<RiskIntelligence />}
                        />

                        <Route
                            path="/access"
                            element={<AccessSimulator />}
                        />

                        <Route
                            path="/manage-employees"
                            element={<ManageEmployees />}
                        />

                        <Route
                            path="/graph"
                            element={<PermissionGraph />}
                        />

                        <Route
                            path="/sessions"
                            element={<SessionIntelligence />}
                        />

                        <Route
                            path="/audit"
                            element={<AuditTrail />}
                        />

                        <Route
                            path="*"
                            element={<Navigate to="/" replace />}
                        />

                    </Routes>
                </main>

            </div>
        );
    }

    return <Navigate to="/login" replace />;
}

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />

                <Route path="*" element={<Protected />} />
            </Routes>
        </BrowserRouter>
    );
}
