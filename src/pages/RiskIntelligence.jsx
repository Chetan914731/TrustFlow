import { useEffect, useState } from "react";
import {
    AlertTriangle,
    ShieldCheck,
    TrendingUp,
    Activity
} from "lucide-react";

import {
    getRiskSummary,
    getRiskDistribution,
    getRiskUsers,
    getRiskHistory
} from "../api/analyticsApi";

import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid
} from "recharts";

const riskColors = {
    LOW: "#22c55e",
    MODERATE: "#eab308",
    ELEVATED: "#f97316",
    HIGH: "#ef4444",
    CRITICAL: "#a855f7"
};

export default function RiskIntelligence() {

    const [summary, setSummary] = useState(null);
    const [distribution, setDistribution] = useState([]);
    const [users, setUsers] = useState([]);
    const [history, setHistory] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);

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
                setDistribution(distributionData);
                setUsers(usersData);
                setHistory(historyData);

            } catch (err) {
                console.error("Risk analytics error:", err);

                if (err.response?.status === 401) {
                    setError("Session expired. Please login again.");
                } else {
                    setError("Unable to load risk analytics.");
                }

            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[70vh]">
                <div className="text-cyan-400 animate-pulse">
                    Loading risk intelligence...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-red-400">
                {error}
            </div>
        );
    }

    return (
        <div className="space-y-8">

            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white">
                    Risk Intelligence
                </h1>

                <p className="text-slate-400 mt-1">
                    Real-time analysis of TRUSTFLOW risk assessments
                </p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

                <Metric
                    title="Total Assessments"
                    value={summary?.totalAssessments ?? 0}
                    icon={Activity}
                    color="cyan"
                />

                <Metric
                    title="Average Risk"
                    value={`${summary?.averageRiskScore ?? 0}`}
                    icon={TrendingUp}
                    color="blue"
                />

                <Metric
                    title="Maximum Risk"
                    value={`${summary?.maximumRiskScore ?? 0}`}
                    icon={AlertTriangle}
                    color="red"
                />

                <Metric
                    title="Low Risk"
                    value={summary?.lowCount ?? 0}
                    icon={ShieldCheck}
                    color="green"
                />

            </div>

            {/* Risk Distribution + Trend */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                {/* Distribution */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                    <h2 className="text-lg font-semibold text-white mb-5">
                        Risk Distribution
                    </h2>

                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>

                                <Pie
                                    data={distribution}
                                    dataKey="count"
                                    nameKey="classification"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={105}
                                    innerRadius={60}
                                    paddingAngle={3}
                                >
                                    {distribution.map((entry) => (
                                        <Cell
                                            key={entry.classification}
                                            fill={
                                                riskColors[
                                                    entry.classification
                                                ]
                                            }
                                        />
                                    ))}
                                </Pie>

                                <Tooltip
                                    contentStyle={{
                                        background: "#0f172a",
                                        border: "1px solid #334155",
                                        borderRadius: "8px"
                                    }}
                                />

                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="flex flex-wrap justify-center gap-4">
                        {distribution.map((item) => (
                            <div
                                key={item.classification}
                                className="flex items-center gap-2 text-xs text-slate-300"
                            >
                                <span
                                    className="w-2.5 h-2.5 rounded-full"
                                    style={{
                                        background:
                                            riskColors[
                                                item.classification
                                            ]
                                    }}
                                />

                                {item.classification}

                                <span className="text-slate-500">
                                    {item.count}
                                </span>
                            </div>
                        ))}
                    </div>

                </div>

                {/* Trend */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                    <h2 className="text-lg font-semibold text-white mb-5">
                        Risk Score Trend
                    </h2>

                    <div className="h-80">

                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                                data={[...history].reverse()}
                            >

                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="#1e293b"
                                />

                                <XAxis
                                    dataKey="assessmentId"
                                    stroke="#64748b"
                                />

                                <YAxis
                                    domain={[0, 100]}
                                    stroke="#64748b"
                                />

                                <Tooltip
                                    contentStyle={{
                                        background: "#0f172a",
                                        border: "1px solid #334155",
                                        borderRadius: "8px"
                                    }}
                                />

                                <Line
                                    type="monotone"
                                    dataKey="riskScore"
                                    stroke="#22d3ee"
                                    strokeWidth={3}
                                    dot={{ r: 3 }}
                                    activeDot={{ r: 6 }}
                                />

                            </LineChart>
                        </ResponsiveContainer>

                    </div>

                </div>

            </div>

            {/* User Ranking */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                <h2 className="text-lg font-semibold text-white mb-5">
                    User Risk Ranking
                </h2>

                <div className="overflow-x-auto">

                    <table className="w-full text-sm">

                        <thead>
                            <tr className="border-b border-slate-800 text-slate-500">
                                <th className="text-left py-3">User</th>
                                <th className="text-left py-3">
                                    Assessments
                                </th>
                                <th className="text-left py-3">
                                    Average Risk
                                </th>
                                <th className="text-left py-3">
                                    Maximum Risk
                                </th>
                                <th className="text-left py-3">
                                    Latest
                                </th>
                            </tr>
                        </thead>

                        <tbody>

                            {users.map((user) => (
                                <tr
                                    key={user.username}
                                    className="border-b border-slate-800/60 hover:bg-slate-800/30"
                                >

                                    <td className="py-4 text-white font-medium">
                                        {user.username}
                                    </td>

                                    <td className="py-4 text-slate-300">
                                        {user.assessmentCount}
                                    </td>

                                    <td className="py-4 text-cyan-400 font-semibold">
                                        {user.averageRiskScore}
                                    </td>

                                    <td className="py-4 text-red-400 font-semibold">
                                        {user.maximumRiskScore}
                                    </td>

                                    <td className="py-4">
                                        <RiskBadge
                                            value={
                                                user.latestClassification
                                            }
                                        />
                                    </td>

                                </tr>
                            ))}

                        </tbody>

                    </table>

                </div>

            </div>

            {/* Recent History */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                <h2 className="text-lg font-semibold text-white mb-5">
                    Recent Risk Assessments
                </h2>

                <div className="space-y-3">

                    {history.slice(0, 8).map((item) => (
                        <div
                            key={item.assessmentId}
                            className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 rounded-xl bg-slate-950 border border-slate-800 p-4"
                        >

                            <div>
                                <p className="text-white font-medium">
                                    {item.username}
                                </p>

                                <p className="text-xs text-slate-500 mt-1">
                                    {item.resource}
                                </p>
                            </div>

                            <div className="flex items-center gap-6">

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Risk Score
                                    </p>

                                    <p className="text-cyan-400 font-bold">
                                        {item.riskScore}
                                    </p>
                                </div>

                                <RiskBadge
                                    value={item.classification}
                                />

                            </div>

                        </div>
                    ))}

                </div>

            </div>

        </div>
    );
}


function Metric({
    title,
    value,
    icon: Icon,
    color
}) {

    const colors = {
        cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
        blue: "text-blue-400 bg-blue-500/10 border-blue-500/20",
        red: "text-red-400 bg-red-500/10 border-red-500/20",
        green: "text-green-400 bg-green-500/10 border-green-500/20"
    };

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">

            <div className="flex items-center justify-between">

                <div>
                    <p className="text-sm text-slate-500">
                        {title}
                    </p>

                    <p className="text-3xl font-bold text-white mt-2">
                        {value}
                    </p>
                </div>

                <div
                    className={`p-3 rounded-xl border ${colors[color]}`}
                >
                    <Icon size={22} />
                </div>

            </div>

        </div>
    );
}


function RiskBadge({ value }) {

    const styles = {
        LOW: "bg-green-500/10 text-green-400 border-green-500/20",
        MODERATE: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
        ELEVATED: "bg-orange-500/10 text-orange-400 border-orange-500/20",
        HIGH: "bg-red-500/10 text-red-400 border-red-500/20",
        CRITICAL: "bg-purple-500/10 text-purple-400 border-purple-500/20"
    };

    return (
        <span
            className={`px-2.5 py-1 rounded-full border text-xs font-semibold ${
                styles[value] || styles.LOW
            }`}
        >
            {value}
        </span>
    );
}