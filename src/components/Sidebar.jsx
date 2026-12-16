
import {
    ShieldCheck,
    LayoutDashboard,
    Gauge,
    Zap,
    Network,
    Activity,
    ScrollText,
    LogOut,
    Users
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import {
    useNavigate,
    useLocation
} from "react-router-dom";

const items = [
    ["/", "Overview", LayoutDashboard],
    ["/risk", "Risk Intelligence", Gauge],
    ["/access", "Access Simulator", Zap],
    ["/manage-employees", "Manage Employees", Users],
    ["/graph", "Permission Graph", Network],
    ["/sessions", "Session Intelligence", Activity],
    ["/audit", "Audit Trail", ScrollText]
];

export default function Sidebar() {

    const { logout } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();

        navigate("/login", {
            replace: true
        });
    };

    return (
        <aside className="
            w-64
            min-h-screen
            border-r
            border-slate-800
            bg-slate-950
            text-slate-200
            p-5
            flex
            flex-col
        ">

            {/* Logo */}
            <div className="flex items-center gap-3 mb-10">

                <div className="
                    p-2
                    rounded-xl
                    bg-cyan-500/10
                    border
                    border-cyan-500/20
                ">
                    <ShieldCheck
                        className="text-cyan-400"
                        size={28}
                    />
                </div>

                <div>
                    <div className="font-bold tracking-wide">
                        TRUSTFLOW
                    </div>

                    <div className="text-[10px] text-slate-500">
                        ZERO-TRUST ENGINE
                    </div>
                </div>

            </div>

            {/* Navigation */}
            <nav className="space-y-2">

                {items.map(([href, label, Icon]) => {

                    const active = location.pathname === href;

                    return (
                        <button
                            key={href}
                            onClick={() => navigate(href)}
                            className={`
                                w-full
                                flex
                                items-center
                                gap-3
                                rounded-lg
                                px-3
                                py-2.5
                                text-sm
                                transition
                                ${
                                    active
                                        ? "bg-cyan-500/10 text-cyan-300 border border-cyan-500/20"
                                        : "text-slate-400 hover:bg-slate-900 hover:text-cyan-300"
                                }
                            `}
                        >
                            <Icon size={18} />
                            {label}
                        </button>
                    );

                })}

            </nav>

            {/* Sign Out */}
            <button
                onClick={handleLogout}
                className="
                    mt-auto
                    flex
                    items-center
                    gap-3
                    text-sm
                    text-slate-400
                    hover:text-red-400
                    hover:bg-red-500/5
                    rounded-lg
                    px-3
                    py-2.5
                    transition
                "
            >
                <LogOut size={18} />
                Sign out
            </button>

        </aside>
    );
}
