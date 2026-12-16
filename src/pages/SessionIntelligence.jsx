
import { useEffect, useMemo, useState } from "react";
import {
    Activity,
    Clock3,
    Shield,
    ShieldAlert,
    ShieldCheck,
    Lock,
    RefreshCw,
    User,
    Smartphone,
    AlertTriangle,
    Timer,
    Eye,
    Ban
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
    getUserSessions,
    getAllSessions,
    getSessionRestrictions
} from "../api/sessionApi";

export default function SessionIntelligence() {
    const { user, isAdmin } = useAuth();
    const username = user;

    const [sessions, setSessions] = useState([]);
    const [selectedSession, setSelectedSession] = useState(null);
    const [restrictions, setRestrictions] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const loadSessions = async (showRefresh = false) => {
        if (!isAdmin && !username) {
            setSessions([]);
            setSelectedSession(null);
            setRestrictions([]);
            setLoading(false);
            setRefreshing(false);
            return;
        }

        try {
            if (showRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            // Admin sees all sessions.
            // Employee sees only their own sessions.
            const data = isAdmin
                ? await getAllSessions()
                : await getUserSessions(username);

            setSessions(Array.isArray(data) ? data : []);

            if (Array.isArray(data) && data.length > 0) {
                setSelectedSession((current) => {
                    if (!current) {
                        return data[0];
                    }

                    return (
                        data.find(
                            (session) =>
                                (session.sessionId ?? session.id) ===
                                (current.sessionId ?? current.id)
                        ) || data[0]
                    );
                });
            } else {
                setSelectedSession(null);
            }
        } catch (err) {
            console.error(err);

            if (err.response?.status === 401) {
                setError("Authentication expired. Please login again.");
            } else if (err.response?.status === 403) {
                setError("You are not authorized to view sessions.");
            } else {
                setError(
                    err.response?.data?.message ||
                    "Unable to load session intelligence."
                );
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const loadRestrictions = async (sessionId) => {
        if (!sessionId) {
            setRestrictions([]);
            return;
        }

        try {
            const data = await getSessionRestrictions(sessionId);
            setRestrictions(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Unable to load restrictions:", err);
            setRestrictions([]);
        }
    };

    useEffect(() => {
        loadSessions();
    }, [username, isAdmin]);

    useEffect(() => {
        const sessionId =
            selectedSession?.sessionId ?? selectedSession?.id;

        if (sessionId) {
            loadRestrictions(sessionId);
        }
    }, [selectedSession]);


    const stats = useMemo(() => {

        const result = {
            total: sessions.length,
            active: 0,
            monitored: 0,
            restricted: 0,
            revoked: 0,
            expired: 0
        };

        sessions.forEach((session) => {

            const status =
                String(session.status || "").toUpperCase();

            if (status === "ACTIVE") {
                result.active++;
            } else if (status === "MONITORED") {
                result.monitored++;
            } else if (status === "RESTRICTED") {
                result.restricted++;
            } else if (status === "REVOKED") {
                result.revoked++;
            } else if (status === "EXPIRED") {
                result.expired++;
            }
        });

        return result;

    }, [sessions]);

    const selectedRisk =
        selectedSession?.currentRisk ?? 0;

    const selectedConfidence =
        selectedSession?.currentConfidence ?? 0;

    const riskInfo =
        getRiskInfo(selectedRisk);

    const statusInfo =
        getStatusInfo(selectedSession?.status);

    const activeRestrictions =
        restrictions.filter(
            (restriction) =>
                restriction.active === true
        );

    return (
        <div className="space-y-8">

            {/* HEADER */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                <div>

                    <div className="flex items-center gap-3">

                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/10 border border-cyan-400/20">

                            <Activity
                                className="text-cyan-300"
                                size={24}
                            />

                        </div>

                        <div>

                            <h1 className="text-3xl font-bold text-white">
                                Session Intelligence
                            </h1>

                            <p className="mt-1 text-slate-400">
                                Adaptive trust monitoring and session
                                risk control
                            </p>

                        </div>

                    </div>

                </div>

                <button
                    onClick={() => loadSessions(true)}
                    disabled={refreshing}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-cyan-400/40 hover:bg-slate-800 disabled:opacity-50"
                >

                    <RefreshCw
                        size={17}
                        className={
                            refreshing
                                ? "animate-spin"
                                : ""
                        }
                    />

                    Refresh

                </button>

            </div>

            {/* ERROR */}
            {error && (
                <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                    <div className="flex items-center gap-2">
                        <AlertTriangle size={18} />
                        {error}
                    </div>
                </div>
            )}

            {/* STAT CARDS */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">

                <SessionMetric
                    title="Total Sessions"
                    value={stats.total}
                    icon={<Activity size={20} />}
                    iconClass="text-cyan-300"
                    bgClass="bg-cyan-500/10"
                />

                <SessionMetric
                    title="Active"
                    value={stats.active}
                    icon={<ShieldCheck size={20} />}
                    iconClass="text-emerald-300"
                    bgClass="bg-emerald-500/10"
                />

                <SessionMetric
                    title="Monitored"
                    value={stats.monitored}
                    icon={<Eye size={20} />}
                    iconClass="text-yellow-300"
                    bgClass="bg-yellow-500/10"
                />

                <SessionMetric
                    title="Restricted"
                    value={stats.restricted}
                    icon={<Lock size={20} />}
                    iconClass="text-orange-300"
                    bgClass="bg-orange-500/10"
                />

                <SessionMetric
                    title="Revoked"
                    value={stats.revoked}
                    icon={<Ban size={20} />}
                    iconClass="text-red-300"
                    bgClass="bg-red-500/10"
                />

            </div>

            {/* LOADING */}
            {loading ? (

                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-center">

                    <RefreshCw
                        className="mx-auto animate-spin text-cyan-300"
                        size={30}
                    />

                    <p className="mt-4 text-slate-400">
                        Loading session intelligence...
                    </p>

                </div>

            ) : sessions.length === 0 ? (

                <EmptyState />

            ) : (

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

                    {/* SESSION LIST */}
                    <div className="xl:col-span-1">

                        <div className="rounded-2xl border border-slate-800 bg-slate-900/70">

                            <div className="border-b border-slate-800 p-5">

                                <div className="flex items-center justify-between">

                                    <div>

                                        <h2 className="font-semibold text-white">
                                            Sessions
                                        </h2>

                                        <p className="mt-1 text-xs text-slate-500">
                                            Select a session to inspect
                                        </p>

                                    </div>

                                    <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs text-slate-400">
                                        {sessions.length}
                                    </span>

                                </div>

                            </div>

                            <div className="max-h-[560px] overflow-y-auto">

                                {sessions.map((session) => (

                                    <button
                                        key={session.id}
                                        onClick={() =>
                                            setSelectedSession(session)
                                        }
                                        className={`w-full border-b border-slate-800 p-5 text-left transition ${
                                            selectedSession?.id === session.id
                                                ? "bg-cyan-500/10"
                                                : "hover:bg-slate-800/50"
                                        }`}
                                    >

                                        <div className="flex items-start justify-between gap-3">

                                            <div className="flex items-center gap-3">

                                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800">

                                                    <Smartphone
                                                        size={18}
                                                        className="text-slate-400"
                                                    />

                                                </div>

                                                <div>

                                                    <p className="text-sm font-semibold text-white">
                                                        Session #{session.id}
                                                    </p>

                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {session.username}
                                                    </p>

                                                </div>

                                            </div>

                                            <StatusBadge
                                                status={session.status}
                                            />

                                        </div>

                                        <div className="mt-4">

                                            <div className="mb-1 flex justify-between text-xs">

                                                <span className="text-slate-500">
                                                    Risk
                                                </span>

                                                <span
                                                    className={
                                                        getRiskInfo(
                                                            session.currentRisk
                                                        ).text
                                                    }
                                                >
                                                    {session.currentRisk}
                                                </span>

                                            </div>

                                            <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">

                                                <div
                                                    className={`h-full rounded-full ${getRiskInfo(session.currentRisk).bar}`}
                                                    style={{
                                                        width: `${Math.min(
                                                            100,
                                                            Math.max(
                                                                0,
                                                                session.currentRisk || 0
                                                            )
                                                        )}%`
                                                    }}
                                                />

                                            </div>

                                        </div>

                                    </button>

                                ))}

                            </div>

                        </div>

                    </div>

                    {/* DETAILS */}
                    <div className="space-y-6 xl:col-span-2">

                        {/* RISK HERO */}
                        <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 p-6">

                            <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl" />

                            <div className="relative">

                                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

                                    <div>

                                        <div className="flex items-center gap-3">

                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10">

                                                <ShieldAlert
                                                    className="text-violet-300"
                                                    size={22}
                                                />

                                            </div>

                                            <div>

                                                <p className="text-xs uppercase tracking-widest text-slate-500">
                                                    Selected Session
                                                </p>

                                                <h2 className="text-xl font-bold text-white">
                                                    Session #{selectedSession?.id}
                                                </h2>

                                            </div>

                                        </div>

                                    </div>

                                    <StatusBadge
                                        status={
                                            selectedSession?.status
                                        }
                                        large
                                    />

                                </div>

                                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">

                                    <div>

                                        <div className="mb-2 flex items-end justify-between">

                                            <span className="text-sm text-slate-400">
                                                Current Risk
                                            </span>

                                            <span
                                                className={`text-4xl font-bold ${riskInfo.text}`}
                                            >
                                                {selectedRisk}
                                            </span>

                                        </div>

                                        <div className="h-3 overflow-hidden rounded-full bg-slate-800">

                                            <div
                                                className={`h-full rounded-full transition-all ${riskInfo.bar}`}
                                                style={{
                                                    width: `${selectedRisk}%`
                                                }}
                                            />

                                        </div>

                                        <div className="mt-2 flex justify-between text-xs text-slate-600">

                                            <span>LOW</span>
                                            <span>HIGH</span>
                                            <span>CRITICAL</span>

                                        </div>

                                    </div>

                                    <div>

                                        <div className="mb-2 flex items-end justify-between">

                                            <span className="text-sm text-slate-400">
                                                Trust Confidence
                                            </span>

                                            <span className="text-4xl font-bold text-cyan-300">
                                                {selectedConfidence}%
                                            </span>

                                        </div>

                                        <div className="h-3 overflow-hidden rounded-full bg-slate-800">

                                            <div
                                                className="h-full rounded-full bg-cyan-400"
                                                style={{
                                                    width: `${Math.min(
                                                        100,
                                                        Math.max(
                                                            0,
                                                            selectedConfidence
                                                        )
                                                    )}%`
                                                }}
                                            />

                                        </div>

                                        <p className="mt-2 text-xs text-slate-500">
                                            Confidence is calculated as
                                            100 − current risk.
                                        </p>

                                    </div>

                                </div>

                            </div>

                        </div>

                        {/* SESSION DETAILS */}
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                            <DetailCard
                                icon={<User size={18} />}
                                title="Identity"
                                value={
                                    selectedSession?.username ||
                                    "Unknown"
                                }
                                subtitle="Authenticated user"
                            />

                            <DetailCard
                                icon={<Smartphone size={18} />}
                                title="Device"
                                value={
                                    selectedSession?.deviceId
                                        ? `Device ${selectedSession.deviceId}`
                                        : "Not associated"
                                }
                                subtitle="Session device"
                            />

                            <DetailCard
                                icon={<Timer size={18} />}
                                title="Last Evaluation"
                                value={formatDate(
                                    selectedSession?.lastEvaluatedAt
                                )}
                                subtitle="Latest risk evaluation"
                            />

                            <DetailCard
                                icon={<Clock3 size={18} />}
                                title="Expires"
                                value={formatDate(
                                    selectedSession?.expiresAt
                                )}
                                subtitle="Session lifetime"
                            />

                        </div>

                        {/* ADAPTIVE ACTION */}
                        <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-r from-violet-500/10 to-cyan-500/5 p-6">

                            <div className="flex items-start gap-4">

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/10">

                                    <Shield
                                        className="text-violet-300"
                                        size={22}
                                    />

                                </div>

                                <div>

                                    <p className="text-xs uppercase tracking-widest text-violet-300">
                                        Adaptive Enforcement
                                    </p>

                                    <h3 className="mt-1 text-lg font-semibold text-white">
                                        {getAdaptiveAction(
                                            selectedRisk
                                        )}
                                    </h3>

                                    <p className="mt-2 text-sm leading-6 text-slate-400">
                                        {getAdaptiveExplanation(
                                            selectedRisk
                                        )}
                                    </p>

                                </div>

                            </div>

                        </div>

                        {/* RESTRICTIONS */}
                        <div className="rounded-2xl border border-slate-800 bg-slate-900/70">

                            <div className="border-b border-slate-800 p-5">

                                <div className="flex items-center justify-between">

                                    <div>

                                        <h2 className="font-semibold text-white">
                                            Session Restrictions
                                        </h2>

                                        <p className="mt-1 text-xs text-slate-500">
                                            Adaptive controls applied to this session
                                        </p>

                                    </div>

                                    <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs text-orange-300">
                                        {activeRestrictions.length} active
                                    </span>

                                </div>

                            </div>

                            <div className="p-5">

                                {restrictions.length === 0 ? (

                                    <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center">

                                        <ShieldCheck
                                            className="mx-auto text-emerald-300"
                                            size={26}
                                        />

                                        <p className="mt-3 text-sm text-slate-300">
                                            No restrictions recorded.
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            This session currently has no
                                            adaptive restrictions.
                                        </p>

                                    </div>

                                ) : (

                                    <div className="space-y-3">

                                        {restrictions.map(
                                            (restriction) => (

                                                <RestrictionRow
                                                    key={
                                                        restriction.id
                                                    }
                                                    restriction={
                                                        restriction
                                                    }
                                                />

                                            )
                                        )}

                                    </div>

                                )}

                            </div>

                        </div>

                        {/* REVOCATION REASON */}
                        {selectedSession?.revocationReason && (

                            <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-5">

                                <div className="flex gap-3">

                                    <Ban
                                        className="mt-0.5 shrink-0 text-red-300"
                                        size={20}
                                    />

                                    <div>

                                        <h3 className="font-semibold text-red-200">
                                            Session Enforcement Event
                                        </h3>

                                        <p className="mt-1 text-sm text-red-300/80">
                                            {
                                                selectedSession.revocationReason
                                            }
                                        </p>

                                        {selectedSession.revokedAt && (
                                            <p className="mt-2 text-xs text-red-400/70">
                                                {formatDate(
                                                    selectedSession.revokedAt
                                                )}
                                            </p>
                                        )}

                                    </div>

                                </div>

                            </div>

                        )}

                    </div>

                </div>

            )}

        </div>
    );
}


/* ============================================================
   COMPONENTS
============================================================ */

function SessionMetric({
    title,
    value,
    icon,
    iconClass,
    bgClass
}) {

    return (

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">

            <div className="flex items-center justify-between">

                <div>

                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                        {title}
                    </p>

                    <p className="mt-2 text-3xl font-bold text-white">
                        {value}
                    </p>

                </div>

                <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${bgClass} ${iconClass}`}
                >
                    {icon}
                </div>

            </div>

        </div>
    );
}


function DetailCard({
    icon,
    title,
    value,
    subtitle
}) {

    return (

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">

            <div className="flex items-start gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-cyan-300">
                    {icon}
                </div>

                <div className="min-w-0">

                    <p className="text-xs uppercase tracking-wider text-slate-500">
                        {title}
                    </p>

                    <p className="mt-1 truncate text-sm font-semibold text-white">
                        {value}
                    </p>

                    <p className="mt-1 text-xs text-slate-600">
                        {subtitle}
                    </p>

                </div>

            </div>

        </div>
    );
}


function StatusBadge({
    status,
    large = false
}) {

    const info = getStatusInfo(status);

    return (

        <span
            className={`inline-flex items-center gap-1.5 rounded-full border ${info.border} ${info.bg} ${info.text} ${
                large
                    ? "px-4 py-2 text-sm"
                    : "px-2.5 py-1 text-[11px]"
            } font-semibold`}
        >

            <span
                className={`h-1.5 w-1.5 rounded-full ${info.dot}`}
            />

            {status || "UNKNOWN"}

        </span>
    );
}


function RestrictionRow({
    restriction
}) {

    return (

        <div
            className={`rounded-xl border p-4 ${
                restriction.active
                    ? "border-orange-500/20 bg-orange-500/5"
                    : "border-slate-800 bg-slate-950/40"
            }`}
        >

            <div className="flex items-start justify-between gap-4">

                <div>

                    <div className="flex items-center gap-2">

                        {restriction.active ? (
                            <Lock
                                size={16}
                                className="text-orange-300"
                            />
                        ) : (
                            <ShieldCheck
                                size={16}
                                className="text-slate-500"
                            />
                        )}

                        <span className="text-sm font-semibold text-white">
                            {restriction.restrictionType}
                        </span>

                    </div>

                    <p className="mt-2 text-xs leading-5 text-slate-400">
                        {restriction.reason}
                    </p>

                </div>

                <span
                    className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                        restriction.active
                            ? "bg-orange-500/10 text-orange-300"
                            : "bg-slate-800 text-slate-500"
                    }`}
                >
                    {restriction.active
                        ? "ACTIVE"
                        : "INACTIVE"}
                </span>

            </div>

            <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-slate-600">

                <span>
                    Applied:{" "}
                    {formatDate(
                        restriction.appliedAt
                    )}
                </span>

                {restriction.expiresAt && (
                    <span>
                        Expires:{" "}
                        {formatDate(
                            restriction.expiresAt
                        )}
                    </span>
                )}

            </div>

        </div>
    );
}


function EmptyState() {

    return (

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-12 text-center">

            <ShieldCheck
                className="mx-auto text-emerald-300"
                size={40}
            />

            <h2 className="mt-4 text-lg font-semibold text-white">
                No sessions found
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                There are currently no adaptive sessions
                associated with this user.
            </p>

        </div>
    );
}


/* ============================================================
   HELPERS
============================================================ */

function getRiskInfo(score = 0) {

    if (score >= 80) {
        return {
            text: "text-purple-300",
            bar: "bg-purple-500",
            label: "CRITICAL"
        };
    }

    if (score >= 60) {
        return {
            text: "text-red-300",
            bar: "bg-red-500",
            label: "HIGH"
        };
    }

    if (score >= 40) {
        return {
            text: "text-orange-300",
            bar: "bg-orange-500",
            label: "ELEVATED"
        };
    }

    if (score >= 20) {
        return {
            text: "text-yellow-300",
            bar: "bg-yellow-400",
            label: "MODERATE"
        };
    }

    return {
        text: "text-emerald-300",
        bar: "bg-emerald-500",
        label: "LOW"
    };
}


function getStatusInfo(status) {

    const normalized =
        String(status || "").toUpperCase();

    if (normalized === "REVOKED") {

        return {
            text: "text-red-300",
            bg: "bg-red-500/10",
            border: "border-red-500/20",
            dot: "bg-red-400"
        };
    }

    if (normalized === "RESTRICTED") {

        return {
            text: "text-orange-300",
            bg: "bg-orange-500/10",
            border: "border-orange-500/20",
            dot: "bg-orange-400"
        };
    }

    if (normalized === "MONITORED") {

        return {
            text: "text-yellow-300",
            bg: "bg-yellow-500/10",
            border: "border-yellow-500/20",
            dot: "bg-yellow-400"
        };
    }

    if (normalized === "EXPIRED") {

        return {
            text: "text-slate-400",
            bg: "bg-slate-800",
            border: "border-slate-700",
            dot: "bg-slate-500"
        };
    }

    return {
        text: "text-emerald-300",
        bg: "bg-emerald-500/10",
        border: "border-emerald-500/20",
        dot: "bg-emerald-400"
    };
}


function getAdaptiveAction(score) {

    if (score >= 80) {
        return "REVOKE SESSION";
    }

    if (score >= 60) {
        return "RESTRICT SESSION";
    }

    if (score >= 40) {
        return "MONITOR SESSION";
    }

    return "ALLOW SESSION";
}


function getAdaptiveExplanation(score) {

    if (score >= 80) {
        return "Critical risk has been detected. The adaptive engine revokes the session and prevents automatic recovery.";
    }

    if (score >= 60) {
        return "High risk has been detected. The session remains available with restrictive controls applied.";
    }

    if (score >= 40) {
        return "Moderate or elevated risk has been detected. The session remains active under enhanced monitoring.";
    }

    return "Risk remains within the trusted range. The session can continue normally.";
}


function formatDate(value) {

    if (!value) {
        return "Not available";
    }

    try {

        return new Date(value).toLocaleString(
            undefined,
            {
                dateStyle: "medium",
                timeStyle: "short"
            }
        );

    } catch {
        return value;
    }
}