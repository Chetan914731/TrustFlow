
import { useMemo, useState } from "react";

import {
    Activity,
    CheckCircle2,
    Database,
    Download,
    FileText,
    Lock,
    RefreshCw,
    ShieldCheck,
    Trash2,
    Upload,
    XCircle,
    Pencil,
    Play,
    Shield,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const ALL_ACTIONS = [
    "READ",
    "WRITE",
    "UPDATE",
    "DELETE",
    "EXPORT",
    "DOWNLOAD",
    "EXECUTE",
    "ADMINISTER",
];

const RESOURCES = [
    {
        name: "Git Repository",
        description: "Source code and project repositories",
        category: "DEVELOPMENT",
        icon: FileText,
        actions: ALL_ACTIONS,
    },
    {
        name: "Production API",
        description: "Production service endpoints and configuration",
        category: "PRODUCTION",
        icon: Database,
        actions: ALL_ACTIONS,
    },
    {
        name: "Company Reports",
        description: "Internal reports and business documents",
        category: "DOCUMENTS",
        icon: FileText,
        actions: ALL_ACTIONS,
    },
];

const ACTION_META = {
    READ: { icon: FileText, label: "Read", severity: 0.1 },
    WRITE: { icon: Upload, label: "Write", severity: 0.2 },
    UPDATE: { icon: Pencil, label: "Update", severity: 0.25 },
    DELETE: { icon: Trash2, label: "Delete", severity: 0.5 },
    EXPORT: { icon: Download, label: "Export", severity: 0.35 },
    DOWNLOAD: { icon: Download, label: "Download", severity: 0.3 },
    EXECUTE: { icon: Play, label: "Execute", severity: 0.45 },
    ADMINISTER: { icon: Shield, label: "Administer", severity: 0.6 },
};

// Get the actual logged-in employee username.
function getStoredUsername() {
    const stored = localStorage.getItem("trustflow_user");

    if (!stored) return "Employee";

    try {
        const parsed = JSON.parse(stored);

        if (typeof parsed === "string") return parsed;

        return (
            parsed?.username ||
            parsed?.user?.username ||
            parsed?.name ||
            "Employee"
        );
    } catch {
        return stored;
    }
}

function decisionTone(value) {
    const decision = String(value || "").toUpperCase();

    if (decision.includes("DENY") || decision.includes("BLOCK")) {
        return "border-red-500/30 bg-red-500/10 text-red-300";
    }

    if (
        decision.includes("RESTRICT") ||
        decision.includes("MONITOR") ||
        decision.includes("STEP")
    ) {
        return "border-amber-500/30 bg-amber-500/10 text-amber-300";
    }

    if (decision.includes("ALLOW")) {
        return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
    }

    return "border-slate-700 bg-slate-800 text-slate-300";
}

function getDecision(result) {
    return (
        result?.finalDecision ||
        result?.recommendedDecision ||
        result?.decision ||
        result?.policyDecision ||
        "UNKNOWN"
    );
}

export default function EmployeeResources() {
    const username = useMemo(getStoredUsername, []);

    // Get session ID from the existing authentication context.
    const { sessionId } = useAuth();

    // Fallback to the session ID stored during employee login.
    const activeSessionId =
        sessionId ??
        Number(localStorage.getItem("trustflow_session_id"));

    const [busyKey, setBusyKey] = useState("");
    const [results, setResults] = useState({});
    const [error, setError] = useState("");

    const performAction = async (resource, action) => {
        const key = `${resource.name}:${action}`;

        setError("");

        // Do not send requests without a valid adaptive session.
        if (
            activeSessionId == null ||
            !Number.isSafeInteger(Number(activeSessionId)) ||
            Number(activeSessionId) <= 0
        ) {
            setError(
                "No valid adaptive session found. Please log out and log in again."
            );
            return;
        }

        setBusyKey(key);

        try {
            // Send every action through the existing TRUSTFLOW decision pipeline.
            const response = await api.post("/employee/activity", {
                username,
                resource: resource.name,
                action,
                sessionId: Number(activeSessionId),
                deviceTrust: 0.9,
                locationRisk: 0.1,
                timeRisk: 0.1,
                requestsLastHour: 1,
                severity: ACTION_META[action].severity,
                unusualTime: false,
                location: "Bangalore",
                device: "Browser",
            });

            setResults((current) => ({
                ...current,
                [key]: {
                    data: response.data,
                    checkedAt: new Date().toLocaleTimeString(),
                },
            }));

        } catch (err) {
            console.error("TRUSTFLOW employee activity failed:", err);

            if (err.response?.status === 401) {
                setError(
                    "Your login session has expired. Please log in again."
                );
            } else if (err.response?.status === 403) {
                setError(
                    err.response?.data?.message ||
                    "TRUSTFLOW blocked this activity or you do not have permission."
                );
            } else {
                setError(
                    err.response?.data?.message ||
                    "Unable to evaluate this activity. Check that the backend is running."
                );
            }
        } finally {
            setBusyKey("");
        }
    };

    return (
        <div className="space-y-8 pb-10">

            {/* Page Header */}
            <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="mb-3 flex items-center gap-2 text-sm text-cyan-300">
                        <ShieldCheck size={18} />
                        TRUSTFLOW EMPLOYEE PORTAL
                    </div>

                    <h1 className="text-3xl font-bold text-white">
                        Employee Resources
                    </h1>

                    <p className="mt-2 max-w-2xl text-sm text-slate-400">
                        Choose an action on a protected resource. TRUSTFLOW
                        evaluates the activity automatically before access
                        is approved or blocked.
                    </p>
                </div>

                {/* Logged-in Employee */}
                <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
                    <p className="text-xs uppercase tracking-wide text-slate-500">
                        Signed-in employee
                    </p>

                    <p className="mt-1 font-semibold text-white">
                        {username}
                    </p>
                </div>
            </header>

            {/* Information Banner */}
            <div className="flex items-start gap-3 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
                <Activity
                    className="mt-0.5 shrink-0 text-cyan-300"
                    size={19}
                />

                <p className="text-sm leading-6 text-slate-300">
                    Every action sends an activity request to the backend.
                    The Behavior Engine, Risk Engine, and Policy Engine
                    evaluate it and return a decision. This page demonstrates
                    authorization; it does not read, modify, export, execute,
                    or delete actual files or production data.
                </p>
            </div>

            {/* Error Message */}
            {error && (
                <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                    <XCircle
                        className="mt-0.5 shrink-0"
                        size={18}
                    />
                    {error}
                </div>
            )}

            {/* Protected Resources */}
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                {RESOURCES.map((resource) => {
                    const Icon = resource.icon;

                    return (
                        <article
                            key={resource.name}
                            className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6"
                        >
                            {/* Resource Information */}
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-start gap-4">
                                    <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/10 p-3">
                                        <Icon
                                            className="text-cyan-300"
                                            size={24}
                                        />
                                    </div>

                                    <div>
                                        <span className="text-xs font-medium tracking-wider text-cyan-400">
                                            {resource.category}
                                        </span>

                                        <h2 className="mt-1 text-lg font-semibold text-white">
                                            {resource.name}
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-400">
                                            {resource.description}
                                        </p>
                                    </div>
                                </div>

                                <Lock
                                    className="shrink-0 text-slate-500"
                                    size={18}
                                />
                            </div>

                            {/* All Eight Actions */}
                            <div className="mt-6 flex flex-wrap gap-2">
                                {resource.actions.map((action) => {
                                    const key = `${resource.name}:${action}`;
                                    const loading = busyKey === key;
                                    const ActionIcon = ACTION_META[action].icon;

                                    return (
                                        <button
                                            key={action}
                                            type="button"
                                            onClick={() =>
                                                performAction(resource, action)
                                            }
                                            disabled={Boolean(busyKey)}
                                            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {loading ? (
                                                <RefreshCw
                                                    className="animate-spin"
                                                    size={15}
                                                />
                                            ) : (
                                                <ActionIcon size={15} />
                                            )}

                                            {loading
                                                ? "Evaluating..."
                                                : ACTION_META[action].label}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Latest Decisions */}
                            {resource.actions.some(
                                (action) =>
                                    results[`${resource.name}:${action}`]
                            ) && (
                                <div className="mt-5 border-t border-slate-800 pt-4">
                                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Latest decisions
                                    </p>

                                    <div className="space-y-2">
                                        {resource.actions.map((action) => {
                                            const item =
                                                results[
                                                    `${resource.name}:${action}`
                                                ];

                                            if (!item) return null;

                                            const decision = getDecision(item.data);

                                            const risk =
                                                item.data?.riskScore ??
                                                item.data?.overallRiskScore;

                                            return (
                                                <div
                                                    key={action}
                                                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-950/70 px-3 py-2"
                                                >
                                                    <div className="flex items-center gap-2 text-sm text-slate-300">
                                                        <span>{action}</span>

                                                        <span className="text-xs text-slate-600">
                                                            {item.checkedAt}
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        {risk !== undefined && (
                                                            <span className="text-xs text-slate-400">
                                                                Risk{" "}
                                                                {Number(risk).toFixed(1)}
                                                            </span>
                                                        )}

                                                        <span
                                                            className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${decisionTone(decision)}`}
                                                        >
                                                            {decision}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </article>
                    );
                })}
            </section>

            {/* Footer */}
            <div className="flex items-center gap-2 text-xs text-slate-500">
                <CheckCircle2
                    size={15}
                    className="text-cyan-400"
                />
                Decisions are recorded by the existing TRUSTFLOW backend pipeline.
            </div>
        </div>
    );
}
