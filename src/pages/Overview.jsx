import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Activity,
    AlertTriangle,
    ArrowUpRight,
    Clock3,
    RefreshCw,
    Shield,
    ShieldAlert,
    ShieldCheck,
    Target,
    Users,
    Zap
} from "lucide-react";

import {
    getRiskSummary,
    getRiskDistribution,
    getRiskUsers,
    getRiskHistory
} from "../api/analyticsApi";

import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell
} from "recharts";


const RISK_CONFIG = {
    LOW: {
        label: "Low",
        color: "#22c55e",
        text: "text-green-400",
        bg: "bg-green-500/10",
        border: "border-green-500/20"
    },

    MODERATE: {
        label: "Moderate",
        color: "#eab308",
        text: "text-yellow-400",
        bg: "bg-yellow-500/10",
        border: "border-yellow-500/20"
    },

    ELEVATED: {
        label: "Elevated",
        color: "#f97316",
        text: "text-orange-400",
        bg: "bg-orange-500/10",
        border: "border-orange-500/20"
    },

    HIGH: {
        label: "High",
        color: "#ef4444",
        text: "text-red-400",
        bg: "bg-red-500/10",
        border: "border-red-500/20"
    },

    CRITICAL: {
        label: "Critical",
        color: "#a855f7",
        text: "text-purple-400",
        bg: "bg-purple-500/10",
        border: "border-purple-500/20"
    }
};


export default function Overview() {

    const [summary, setSummary] = useState(null);
    const [distribution, setDistribution] = useState([]);
    const [users, setUsers] = useState([]);
    const [history, setHistory] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const loadDashboard = useCallback(async (isRefresh = false) => {

        try {

            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const [
                summaryData,
                distributionData,
                usersData,
                historyData
            ] = await Promise.all([
                getRiskSummary(),
                getRiskDistribution(),
                getRiskUsers(),
                getRiskHistory()
            ]);

            setSummary(summaryData);
            setDistribution(distributionData || []);
            setUsers(usersData || []);
            setHistory(historyData || []);

        } catch (err) {

            console.error("TRUSTFLOW Dashboard Error:", err);

            if (err.response?.status === 401) {
                setError("Your session has expired. Please login again.");
            } else if (err.response?.status === 403) {
                setError("You do not have permission to view dashboard analytics.");
            } else {
                setError("Unable to load TRUSTFLOW dashboard data.");
            }

        } finally {

            setLoading(false);
            setRefreshing(false);
        }

    }, []);


    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);


    const trendData = useMemo(() => {

        return [...history]
            .reverse()
            .map((item, index) => ({
                ...item,
                index: index + 1,
                label: `#${index + 1}`,
                score: Number(item.riskScore || 0)
            }));

    }, [history]);


    const securityPosture = useMemo(() => {

        if (!summary || !summary.totalAssessments) {
            return 100;
        }

        const total = Number(summary.totalAssessments);

        const critical = Number(summary.criticalCount || 0);
        const high = Number(summary.highCount || 0);
        const elevated = Number(summary.elevatedCount || 0);

        const weightedRisk =
            ((critical * 5) +
                (high * 3) +
                (elevated * 2)) /
            total;

        return Math.max(
            0,
            Math.min(
                100,
                Math.round(100 - weightedRisk * 20)
            )
        );

    }, [summary]);


    const latestRisk = history.length > 0
        ? Number(history[0].riskScore || 0)
        : 0;


    const latestClassification = history.length > 0
        ? history[0].classification
        : "LOW";


    if (loading) {

        return (
            <div className="min-h-[70vh] flex items-center justify-center">

                <div className="flex flex-col items-center gap-4">

                    <div className="relative">

                        <div className="w-14 h-14 rounded-full border-2 border-cyan-500/20 border-t-cyan-400 animate-spin" />

                        <ShieldCheck
                            size={22}
                            className="absolute inset-0 m-auto text-cyan-400"
                        />

                    </div>

                    <p className="text-sm text-slate-400">
                        Loading TRUSTFLOW security posture...
                    </p>

                </div>

            </div>
        );
    }


    if (error) {

        return (
            <div className="space-y-6">

                <DashboardHeader
                    onRefresh={() => loadDashboard(true)}
                    refreshing={refreshing}
                />

                <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6">

                    <div className="flex items-start gap-4">

                        <div className="p-3 rounded-xl bg-red-500/10">
                            <AlertTriangle
                                className="text-red-400"
                                size={24}
                            />
                        </div>

                        <div>
                            <h2 className="text-white font-semibold">
                                Dashboard unavailable
                            </h2>

                            <p className="text-red-300/80 text-sm mt-1">
                                {error}
                            </p>
                        </div>

                    </div>

                </div>

            </div>
        );
    }


    return (
        <div className="space-y-7 pb-10">

            {/* ===================================================== */}
            {/* HEADER */}
            {/* ===================================================== */}

            <DashboardHeader
                onRefresh={() => loadDashboard(true)}
                refreshing={refreshing}
            />


            {/* ===================================================== */}
            {/* SECURITY STATUS */}
            {/* ===================================================== */}

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

                <div className="xl:col-span-2 relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 via-slate-900 to-blue-500/5 p-6">

                    <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full bg-cyan-400/10 blur-3xl" />

                    <div className="relative">

                        <div className="flex items-start justify-between">

                            <div>

                                <div className="flex items-center gap-2">

                                    <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />

                                    <span className="text-xs uppercase tracking-wider text-green-400 font-semibold">
                                        Engine Operational
                                    </span>

                                </div>

                                <h2 className="text-2xl font-bold text-white mt-3">
                                    Zero-Trust Security Posture
                                </h2>

                                <p className="text-slate-400 text-sm mt-2 max-w-xl">
                                    TRUSTFLOW continuously evaluates access
                                    context, behavioral signals, risk factors
                                    and policy decisions before granting access.
                                </p>

                            </div>

                            <div className="hidden sm:flex p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20">

                                <ShieldCheck
                                    size={30}
                                    className="text-cyan-400"
                                />

                            </div>

                        </div>


                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-7">

                            <MiniStat
                                label="Assessments"
                                value={summary?.totalAssessments ?? 0}
                                icon={Activity}
                            />

                            <MiniStat
                                label="Avg Risk"
                                value={Number(
                                    summary?.averageRiskScore ?? 0
                                ).toFixed(2)}
                                icon={Target}
                            />

                            <MiniStat
                                label="Latest Risk"
                                value={latestRisk.toFixed(1)}
                                icon={Zap}
                            />

                            <MiniStat
                                label="Users"
                                value={users.length}
                                icon={Users}
                            />

                        </div>

                    </div>

                </div>


                {/* Security posture score */}

                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm text-slate-500">
                                Security Posture
                            </p>

                            <h3 className="text-lg font-semibold text-white mt-1">
                                Current Protection
                            </h3>

                        </div>

                        <Shield
                            size={22}
                            className="text-cyan-400"
                        />

                    </div>


                    <div className="flex items-end gap-2 mt-7">

                        <span className="text-5xl font-bold text-white">
                            {securityPosture}
                        </span>

                        <span className="text-slate-500 mb-2">
                            / 100
                        </span>

                    </div>


                    <div className="mt-5 h-2 rounded-full bg-slate-800 overflow-hidden">

                        <div
                            className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-700"
                            style={{
                                width: `${securityPosture}%`
                            }}
                        />

                    </div>


                    <div className="flex items-center justify-between mt-3">

                        <span className="text-xs text-slate-500">
                            Protection level
                        </span>

                        <span className="text-xs font-semibold text-cyan-400">
                            {securityPosture >= 80
                                ? "STRONG"
                                : securityPosture >= 60
                                    ? "MODERATE"
                                    : "AT RISK"}
                        </span>

                    </div>

                </div>

            </div>


            {/* ===================================================== */}
            {/* RISK SUMMARY */}
            {/* ===================================================== */}

            <div>

                <div className="flex items-center justify-between mb-4">

                    <div>

                        <h2 className="text-lg font-semibold text-white">
                            Risk Overview
                        </h2>

                        <p className="text-xs text-slate-500 mt-1">
                            Distribution of evaluated access requests
                        </p>

                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Clock3 size={14} />
                        Live analytics
                    </div>

                </div>


                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">

                    <RiskCard
                        classification="LOW"
                        count={summary?.lowCount ?? 0}
                    />

                    <RiskCard
                        classification="MODERATE"
                        count={summary?.moderateCount ?? 0}
                    />

                    <RiskCard
                        classification="ELEVATED"
                        count={summary?.elevatedCount ?? 0}
                    />

                    <RiskCard
                        classification="HIGH"
                        count={summary?.highCount ?? 0}
                    />

                    <RiskCard
                        classification="CRITICAL"
                        count={summary?.criticalCount ?? 0}
                    />

                </div>

            </div>


            {/* ===================================================== */}
            {/* CHARTS */}
            {/* ===================================================== */}

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

                {/* Risk trend */}

                <div className="xl:col-span-2 rounded-2xl border border-slate-800 bg-slate-900 p-6">

                    <div className="flex items-center justify-between mb-6">

                        <div>

                            <h2 className="text-lg font-semibold text-white">
                                Risk Activity
                            </h2>

                            <p className="text-xs text-slate-500 mt-1">
                                Risk score across recent assessments
                            </p>

                        </div>

                        <div className="flex items-center gap-2 text-xs text-cyan-400">

                            <span className="w-2 h-2 rounded-full bg-cyan-400" />

                            Risk Score

                        </div>

                    </div>


                    <div className="h-72">

                        {trendData.length > 0 ? (

                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                            >

                                <AreaChart data={trendData}>

                                    <defs>

                                        <linearGradient
                                            id="riskGradient"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >

                                            <stop
                                                offset="0%"
                                                stopColor="#22d3ee"
                                                stopOpacity={0.35}
                                            />

                                            <stop
                                                offset="100%"
                                                stopColor="#22d3ee"
                                                stopOpacity={0}
                                            />

                                        </linearGradient>

                                    </defs>


                                    <CartesianGrid
                                        stroke="#1e293b"
                                        strokeDasharray="3 3"
                                        vertical={false}
                                    />

                                    <XAxis
                                        dataKey="label"
                                        stroke="#64748b"
                                        tickLine={false}
                                        axisLine={false}
                                    />

                                    <YAxis
                                        domain={[0, 100]}
                                        stroke="#64748b"
                                        tickLine={false}
                                        axisLine={false}
                                    />

                                    <Tooltip
                                        contentStyle={{
                                            background: "#0f172a",
                                            border: "1px solid #334155",
                                            borderRadius: "10px",
                                            color: "#fff"
                                        }}
                                        labelStyle={{
                                            color: "#94a3b8"
                                        }}
                                        formatter={(value) => [
                                            `${value}`,
                                            "Risk Score"
                                        ]}
                                    />

                                    <Area
                                        type="monotone"
                                        dataKey="score"
                                        stroke="#22d3ee"
                                        strokeWidth={3}
                                        fill="url(#riskGradient)"
                                    />

                                </AreaChart>

                            </ResponsiveContainer>

                        ) : (

                            <EmptyState message="No risk history available." />

                        )}

                    </div>

                </div>


                {/* Distribution */}

                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

                    <div>

                        <h2 className="text-lg font-semibold text-white">
                            Risk Distribution
                        </h2>

                        <p className="text-xs text-slate-500 mt-1">
                            Current classification mix
                        </p>

                    </div>


                    <div className="h-52 mt-2">

                        {distribution.length > 0 ? (

                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                            >

                                <PieChart>

                                    <Pie
                                        data={distribution}
                                        dataKey="count"
                                        nameKey="classification"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={55}
                                        outerRadius={82}
                                        paddingAngle={3}
                                    >

                                        {distribution.map((entry) => (

                                            <Cell
                                                key={entry.classification}
                                                fill={
                                                    RISK_CONFIG[
                                                        entry.classification
                                                    ]?.color || "#64748b"
                                                }
                                            />

                                        ))}

                                    </Pie>


                                    <Tooltip
                                        contentStyle={{
                                            background: "#0f172a",
                                            border: "1px solid #334155",
                                            borderRadius: "10px"
                                        }}
                                    />

                                </PieChart>

                            </ResponsiveContainer>

                        ) : (

                            <EmptyState message="No distribution data." />

                        )}

                    </div>


                    <div className="space-y-2">

                        {distribution.map((item) => {

                            const config =
                                RISK_CONFIG[item.classification] ||
                                RISK_CONFIG.LOW;

                            return (
                                <div
                                    key={item.classification}
                                    className="flex items-center justify-between"
                                >

                                    <div className="flex items-center gap-2">

                                        <span
                                            className="w-2.5 h-2.5 rounded-full"
                                            style={{
                                                backgroundColor:
                                                    config.color
                                            }}
                                        />

                                        <span className="text-xs text-slate-300">
                                            {config.label}
                                        </span>

                                    </div>

                                    <span className="text-xs font-semibold text-slate-400">
                                        {item.count}
                                    </span>

                                </div>
                            );

                        })}

                    </div>

                </div>

            </div>


            {/* ===================================================== */}
            {/* LATEST DECISION + USER RANKING */}
            {/* ===================================================== */}

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

                {/* Latest decision */}

                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

                    <div className="flex items-center gap-3">

                        <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20">

                            <ShieldAlert
                                size={21}
                                className="text-cyan-400"
                            />

                        </div>

                        <div>

                            <h2 className="text-lg font-semibold text-white">
                                Latest Assessment
                            </h2>

                            <p className="text-xs text-slate-500">
                                Most recent engine evaluation
                            </p>

                        </div>

                    </div>


                    {history.length > 0 ? (

                        <div className="mt-6">

                            <div className="flex items-center justify-between">

                                <div>

                                    <p className="text-xs text-slate-500">
                                        User
                                    </p>

                                    <p className="text-white font-semibold mt-1">
                                        {history[0].username}
                                    </p>

                                </div>

                                <RiskBadge
                                    value={latestClassification}
                                />

                            </div>


                            <div className="grid grid-cols-2 gap-3 mt-5">

                                <div className="rounded-xl bg-slate-950 border border-slate-800 p-4">

                                    <p className="text-xs text-slate-500">
                                        Risk Score
                                    </p>

                                    <p className="text-2xl font-bold text-cyan-400 mt-1">
                                        {latestRisk.toFixed(1)}
                                    </p>

                                </div>


                                <div className="rounded-xl bg-slate-950 border border-slate-800 p-4">

                                    <p className="text-xs text-slate-500">
                                        Resource
                                    </p>

                                    <p className="text-sm font-semibold text-white mt-2 truncate">
                                        {history[0].resource}
                                    </p>

                                </div>

                            </div>


                            <div className="mt-5 flex items-center justify-between text-xs">

                                <span className="text-slate-500">
                                    Assessment ID
                                </span>

                                <span className="text-slate-300">
                                    #{history[0].assessmentId}
                                </span>

                            </div>

                        </div>

                    ) : (

                        <EmptyState message="No assessments recorded." />

                    )}

                </div>


                {/* User ranking */}

                <div className="xl:col-span-2 rounded-2xl border border-slate-800 bg-slate-900 p-6">

                    <div className="flex items-center justify-between mb-5">

                        <div>

                            <h2 className="text-lg font-semibold text-white">
                                User Risk Ranking
                            </h2>

                            <p className="text-xs text-slate-500 mt-1">
                                Users ranked by average assessed risk
                            </p>

                        </div>

                        <Users
                            size={20}
                            className="text-slate-500"
                        />

                    </div>


                    {users.length > 0 ? (

                        <div className="space-y-3">

                            {users.slice(0, 5).map((user, index) => {

                                const config =
                                    RISK_CONFIG[
                                        user.latestClassification
                                    ] || RISK_CONFIG.LOW;

                                return (
                                    <div
                                        key={user.username}
                                        className="flex items-center gap-4 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3"
                                    >

                                        <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-400">
                                            {index + 1}
                                        </div>


                                        <div className="flex-1 min-w-0">

                                            <div className="flex items-center justify-between gap-3">

                                                <p className="text-sm font-semibold text-white truncate">
                                                    {user.username}
                                                </p>

                                                <RiskBadge
                                                    value={
                                                        user.latestClassification
                                                    }
                                                />

                                            </div>


                                            <div className="flex items-center gap-3 mt-2">

                                                <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">

                                                    <div
                                                        className="h-full rounded-full"
                                                        style={{
                                                            width: `${Math.min(
                                                                100,
                                                                Number(
                                                                    user.averageRiskScore || 0
                                                                )
                                                            )}%`,
                                                            backgroundColor:
                                                                config.color
                                                        }}
                                                    />

                                                </div>

                                                <span className="text-xs text-slate-500">
                                                    {Number(
                                                        user.averageRiskScore || 0
                                                    ).toFixed(2)}
                                                </span>

                                            </div>

                                        </div>

                                    </div>
                                );

                            })}

                        </div>

                    ) : (

                        <EmptyState message="No user risk data available." />

                    )}

                </div>

            </div>


            {/* ===================================================== */}
            {/* RECENT ACTIVITY */}
            {/* ===================================================== */}

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

                <div className="flex items-center justify-between mb-5">

                    <div>

                        <h2 className="text-lg font-semibold text-white">
                            Recent Security Activity
                        </h2>

                        <p className="text-xs text-slate-500 mt-1">
                            Latest access evaluations processed by TRUSTFLOW
                        </p>

                    </div>

                    <Activity
                        size={20}
                        className="text-slate-500"
                    />

                </div>


                {history.length > 0 ? (

                    <div className="space-y-2">

                        {history.slice(0, 6).map((item) => (

                            <div
                                key={item.assessmentId}
                                className="group flex items-center gap-4 rounded-xl border border-transparent hover:border-slate-800 hover:bg-slate-950/70 px-3 py-3 transition"
                            >

                                <div className="p-2 rounded-lg bg-cyan-500/10">

                                    <ArrowUpRight
                                        size={16}
                                        className="text-cyan-400"
                                    />

                                </div>


                                <div className="flex-1 min-w-0">

                                    <div className="flex items-center gap-2 flex-wrap">

                                        <span className="text-sm font-medium text-white">
                                            {item.username}
                                        </span>

                                        <span className="text-slate-600">
                                            →
                                        </span>

                                        <span className="text-sm text-slate-300 truncate">
                                            {item.resource}
                                        </span>

                                    </div>

                                    <p className="text-xs text-slate-600 mt-1">
                                        Assessment #{item.assessmentId}
                                    </p>

                                </div>


                                <div className="text-right">

                                    <p className="text-sm font-bold text-cyan-400">
                                        {Number(item.riskScore || 0).toFixed(1)}
                                    </p>

                                    <p className="text-[10px] text-slate-600 uppercase">
                                        risk score
                                    </p>

                                </div>


                                <RiskBadge
                                    value={item.classification}
                                />

                            </div>

                        ))}

                    </div>

                ) : (

                    <EmptyState message="No recent activity." />

                )}

            </div>

        </div>
    );
}


/* ============================================================= */
/* HEADER */
/* ============================================================= */

function DashboardHeader({
    onRefresh,
    refreshing
}) {

    return (
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

            <div>

                <div className="flex items-center gap-2">

                    <span className="text-xs font-semibold tracking-widest uppercase text-cyan-400">
                        Security Operations
                    </span>

                    <span className="w-1 h-1 rounded-full bg-slate-700" />

                    <span className="text-xs text-slate-600">
                        TRUSTFLOW
                    </span>

                </div>

                <h1 className="text-3xl font-bold text-white mt-2">
                    Security Overview
                </h1>

                <p className="text-slate-400 text-sm mt-1">
                    Adaptive zero-trust security posture and risk analytics.
                </p>

            </div>


            <button
                onClick={onRefresh}
                disabled={refreshing}
                className="self-start md:self-auto flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-slate-300 hover:border-cyan-500/40 hover:text-cyan-300 transition disabled:opacity-50"
            >

                <RefreshCw
                    size={16}
                    className={
                        refreshing
                            ? "animate-spin"
                            : ""
                    }
                />

                {refreshing
                    ? "Refreshing..."
                    : "Refresh Analytics"}

            </button>

        </div>
    );
}


/* ============================================================= */
/* MINI STAT */
/* ============================================================= */

function MiniStat({
    label,
    value,
    icon: Icon
}) {

    return (
        <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">

            <div className="flex items-center gap-2">

                <Icon
                    size={14}
                    className="text-cyan-400"
                />

                <span className="text-[11px] text-slate-500">
                    {label}
                </span>

            </div>

            <p className="text-xl font-bold text-white mt-2">
                {value}
            </p>

        </div>
    );
}


/* ============================================================= */
/* RISK CARD */
/* ============================================================= */

function RiskCard({
    classification,
    count
}) {

    const config =
        RISK_CONFIG[classification] ||
        RISK_CONFIG.LOW;

    return (
        <div
            className={`relative overflow-hidden rounded-2xl border ${config.border} ${config.bg} p-5`}
        >

            <div
                className="absolute -right-5 -top-5 w-20 h-20 rounded-full blur-2xl opacity-30"
                style={{
                    backgroundColor: config.color
                }}
            />

            <div className="relative">

                <div className="flex items-center justify-between">

                    <p
                        className={`text-xs font-semibold uppercase tracking-wider ${config.text}`}
                    >
                        {config.label}
                    </p>

                    <span
                        className="w-2 h-2 rounded-full"
                        style={{
                            backgroundColor: config.color
                        }}
                    />

                </div>

                <p className="text-3xl font-bold text-white mt-3">
                    {count}
                </p>

                <p className="text-xs text-slate-500 mt-1">
                    assessments
                </p>

            </div>

        </div>
    );
}


/* ============================================================= */
/* RISK BADGE */
/* ============================================================= */

function RiskBadge({
    value
}) {

    const config =
        RISK_CONFIG[value] ||
        RISK_CONFIG.LOW;

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${config.border} ${config.bg} ${config.text} text-[10px] font-bold tracking-wide`}
        >

            <span
                className="w-1.5 h-1.5 rounded-full"
                style={{
                    backgroundColor: config.color
                }}
            />

            {config.label.toUpperCase()}

        </span>
    );
}


/* ============================================================= */
/* EMPTY STATE */
/* ============================================================= */

function EmptyState({
    message
}) {

    return (
        <div className="h-full min-h-32 flex items-center justify-center">

            <div className="text-center">

                <Activity
                    size={24}
                    className="mx-auto text-slate-700"
                />

                <p className="text-xs text-slate-600 mt-2">
                    {message}
                </p>

            </div>

        </div>
    );
}