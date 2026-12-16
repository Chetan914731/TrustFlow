import { useEffect, useMemo, useState } from "react";

import {
    Activity,
    AlertTriangle,
    Database,
    GitBranch,
    KeyRound,
    Network,
    RefreshCw,
    Shield,
    ShieldAlert,
    User,
    Users,
    Zap
} from "lucide-react";

import {
    getGraphUsers,
    getPermissionGraph,
    simulateBlastRadius,
    getAttackPaths
} from "../api/graphApi";


const NODE_COLORS = {
    USER: "#22d3ee",
    ROLE: "#818cf8",
    PERMISSION: "#a78bfa",
    RESOURCE: "#f59e0b",
    RESOURCE_TYPE: "#64748b"
};

const NODE_ICONS = {
    USER: User,
    ROLE: Shield,
    PERMISSION: KeyRound,
    RESOURCE: Database,
    RESOURCE_TYPE: Network
};


/* ============================================================= */
/* MAIN COMPONENT */
/* ============================================================= */

export default function PermissionGraph() {

    const [users, setUsers] = useState([]);
    const [username, setUsername] = useState("demo");

    const [graph, setGraph] = useState(null);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [error, setError] = useState("");

    const [selectedPermission, setSelectedPermission] =
        useState("");

    const [simulation, setSimulation] = useState(null);
    const [simulationLoading, setSimulationLoading] =
        useState(false);

    const [attackPaths, setAttackPaths] = useState(null);
    const [attackPathLoading, setAttackPathLoading] =
        useState(false);
    const [attackPathError, setAttackPathError] =
        useState("");


    /* ========================================================= */
    /* LOAD USERS */
    /* ========================================================= */

    const loadUsers = async () => {

        const data = await getGraphUsers();

        const userList = Array.isArray(data) ? data : [];

        setUsers(userList);

        return userList;
    };


    /* ========================================================= */
    /* LOAD ATTACK PATHS */
    /* ========================================================= */

    const loadAttackPaths = async (selectedUser) => {

        try {

            setAttackPathLoading(true);
            setAttackPathError("");

            const data = await getAttackPaths(selectedUser);

            setAttackPaths(data);

        } catch (err) {

            console.error(
                "TRUSTFLOW Attack Path Error:",
                err
            );

            setAttackPaths(null);

            if (err.response?.status === 401) {

                setAttackPathError(
                    "Session expired. Please login again."
                );

            } else if (err.response?.status === 403) {

                setAttackPathError(
                    "You do not have permission to view attack paths."
                );

            } else {

                setAttackPathError(
                    err.response?.data?.message ||
                    "Unable to load attack path analysis."
                );
            }

        } finally {

            setAttackPathLoading(false);

        }
    };


    /* ========================================================= */
    /* LOAD PERMISSION GRAPH */
    /* ========================================================= */

    const loadGraph = async (
        selectedUser = username,
        isRefresh = false
    ) => {

        try {

            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const data = await getPermissionGraph(selectedUser);

            setGraph(data);

            setSimulation(null);
            setSelectedPermission("");

            // Attack path loading is independent.
            await loadAttackPaths(selectedUser);

        } catch (err) {

            console.error(
                "TRUSTFLOW Permission Graph Error:",
                err
            );

            setGraph(null);

            if (err.response?.status === 401) {

                setError(
                    "Session expired. Please login again."
                );

            } else if (err.response?.status === 403) {

                setError(
                    "You do not have permission to view the permission graph."
                );

            } else {

                setError(
                    err.response?.data?.message ||
                    "Unable to load permission graph."
                );
            }

        } finally {

            setLoading(false);
            setRefreshing(false);

        }
    };


    /* ========================================================= */
    /* REFRESH USERS AND GRAPH */
    /* ========================================================= */

    const refreshGraph = async () => {

        try {

            setRefreshing(true);
            setError("");

            const latestUsers = await loadUsers();

            if (latestUsers.length === 0) {

                setGraph(null);
                setAttackPaths(null);

                setError(
                    "No users available for permission analysis."
                );

                return;
            }

            const selectedUser = latestUsers.includes(username)
                ? username
                : latestUsers.includes("demo")
                    ? "demo"
                    : latestUsers[0];

            setUsername(selectedUser);

            await loadGraph(selectedUser, true);

        } catch (err) {

            console.error(
                "Permission Graph Refresh Error:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Unable to refresh permission graph."
            );

        } finally {

            setRefreshing(false);

        }
    };


    /* ========================================================= */
    /* INITIALIZE */
    /* ========================================================= */

    useEffect(() => {

        const initialize = async () => {

            try {

                const loadedUsers = await loadUsers();

                const initialUser = loadedUsers.includes("demo")
                    ? "demo"
                    : loadedUsers[0];

                if (!initialUser) {

                    setError("No users found.");
                    setLoading(false);
                    return;
                }

                setUsername(initialUser);

                await loadGraph(initialUser);

            } catch (err) {

                console.error(
                    "TRUSTFLOW Graph Initialization Error:",
                    err
                );

                setError(
                    err.response?.data?.message ||
                    "Unable to initialize permission graph."
                );

                setLoading(false);
            }
        };

        initialize();

    }, []);


    /* ========================================================= */
    /* PERMISSION OPTIONS */
    /* ========================================================= */

    const permissionOptions = useMemo(() => {

        if (!graph?.nodes) {
            return [];
        }

        return graph.nodes
            .filter(node => node.type === "PERMISSION")
            .map(node => ({
                code: node.label,
                description: node.description
            }));

    }, [graph]);


    /* ========================================================= */
    /* BLAST RADIUS SIMULATION */
    /* ========================================================= */

    const runBlastRadiusSimulation = async () => {

        if (!selectedPermission) {
            return;
        }

        try {

            setSimulationLoading(true);
            setError("");

            const result = await simulateBlastRadius(
                username,
                selectedPermission
            );

            setSimulation(result);

        } catch (err) {

            console.error(
                "Blast radius simulation error:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Blast radius simulation failed."
            );

        } finally {

            setSimulationLoading(false);

        }
    };


    /* ========================================================= */
    /* LOADING STATE */
    /* ========================================================= */

    if (loading) {

        return (
            <div className="min-h-[70vh] flex items-center justify-center">

                <div className="flex flex-col items-center gap-4">

                    <div className="relative">

                        <div className="w-14 h-14 rounded-full border-2 border-cyan-500/20 border-t-cyan-400 animate-spin" />

                        <Network
                            size={22}
                            className="absolute inset-0 m-auto text-cyan-400"
                        />

                    </div>

                    <p className="text-sm text-slate-400">
                        Building authorization graph...
                    </p>

                </div>

            </div>
        );
    }


    /* ========================================================= */
    /* GRAPH ERROR */
    /* ========================================================= */

    if (error && !graph) {

        return (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6">

                <div className="flex items-start gap-4">

                    <AlertTriangle
                        className="text-red-400"
                        size={24}
                    />

                    <div>

                        <h2 className="font-semibold text-white">
                            Permission Graph unavailable
                        </h2>

                        <p className="text-sm text-red-300 mt-1">
                            {error}
                        </p>

                        <button
                            onClick={refreshGraph}
                            className="mt-4 rounded-lg bg-slate-800 px-4 py-2 text-sm text-white hover:bg-slate-700"
                        >
                            Try Again
                        </button>

                    </div>

                </div>

            </div>
        );
    }


    /* ========================================================= */
    /* SUMMARY */
    /* ========================================================= */

    const summary = graph?.summary || {
        roleCount: 0,
        permissionCount: 0,
        reachableResourceCount: 0,
        sensitiveResourceCount: 0,
        criticalResourceCount: 0,
        potentialPathCount: 0,
        blastRadius: "LOW"
    };


    const attackPathSummary = attackPaths || {
        username,
        totalPaths: 0,
        highRiskPaths: 0,
        criticalPaths: 0,
        overallRisk: "NONE",
        paths: []
    };


    return (

        <div className="space-y-7 pb-10">

            {/* ================================================= */}
            {/* HEADER */}
            {/* ================================================= */}

            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">

                <div>

                    <div className="flex items-center gap-2">

                        <span className="text-xs uppercase tracking-widest text-cyan-400 font-semibold">
                            Authorization Analysis
                        </span>

                        <span className="w-1 h-1 rounded-full bg-slate-700" />

                        <span className="text-xs text-slate-600">
                            GRAPH ENGINE
                        </span>

                    </div>

                    <h1 className="text-3xl font-bold text-white mt-2">
                        Permission Graph
                    </h1>

                    <p className="text-slate-400 text-sm mt-1">
                        Trace what an identity can reach through
                        roles and permissions.
                    </p>

                </div>


                <div className="flex flex-wrap items-center gap-3">

                    <select
                        value={username}
                        onChange={(e) => {

                            const value = e.target.value;

                            setUsername(value);

                            loadGraph(value);

                        }}
                        className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
                    >

                        {users.map(user => (

                            <option key={user} value={user}>
                                {user}
                            </option>

                        ))}

                    </select>


                    <button
                        onClick={refreshGraph}
                        disabled={refreshing}
                        className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 transition disabled:opacity-50"
                    >

                        <RefreshCw
                            size={16}
                            className={refreshing ? "animate-spin" : ""}
                        />

                        {refreshing ? "Refreshing..." : "Refresh"}

                    </button>

                </div>

            </div>


            {/* ================================================= */}
            {/* ERROR */}
            {/* ================================================= */}

            {error && (

                <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    {error}
                </div>

            )}


            {/* ================================================= */}
            {/* SUMMARY METRICS */}
            {/* ================================================= */}

            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">

                <GraphMetric
                    label="Roles"
                    value={summary.roleCount}
                    icon={Users}
                    color="indigo"
                />

                <GraphMetric
                    label="Permissions"
                    value={summary.permissionCount}
                    icon={KeyRound}
                    color="violet"
                />

                <GraphMetric
                    label="Reachable"
                    value={summary.reachableResourceCount}
                    icon={Database}
                    color="cyan"
                />

                <GraphMetric
                    label="Sensitive"
                    value={summary.sensitiveResourceCount}
                    icon={ShieldAlert}
                    color="orange"
                />

                <GraphMetric
                    label="Critical"
                    value={summary.criticalResourceCount}
                    icon={AlertTriangle}
                    color="red"
                />

                <GraphMetric
                    label="Paths"
                    value={summary.potentialPathCount}
                    icon={GitBranch}
                    color="blue"
                />

            </div>


            {/* ================================================= */}
            {/* MAIN PERMISSION GRAPH */}
            {/* ================================================= */}

            <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden">

                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 px-6 py-5 border-b border-slate-800">

                    <div>

                        <h2 className="text-lg font-semibold text-white">
                            Authorization Path
                        </h2>

                        <p className="text-xs text-slate-500 mt-1">
                            {username} → Role → Permission → Resource
                        </p>

                    </div>

                    <BlastBadge value={summary.blastRadius} />

                </div>


                <GraphCanvas graph={graph} />


                <div className="px-6 py-4 border-t border-slate-800 flex flex-wrap gap-5">

                    <Legend type="USER" label="User" />
                    <Legend type="ROLE" label="Role" />
                    <Legend type="PERMISSION" label="Permission" />
                    <Legend type="RESOURCE" label="Resource" />
                    <Legend type="RESOURCE_TYPE" label="Resource Type" />

                    <div className="flex items-center gap-2">

                        <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />

                        <span className="text-xs text-slate-500">
                            Inactive Resource
                        </span>

                    </div>

                </div>

            </div>


            {/* ================================================= */}
            {/* BLAST RADIUS */}
            {/* ================================================= */}

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

                <div className="xl:col-span-2 rounded-2xl border border-slate-800 bg-slate-900 p-6">

                    <div className="flex items-start gap-4">

                        <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/20">

                            <ShieldAlert
                                size={24}
                                className="text-orange-400"
                            />

                        </div>

                        <div>

                            <h2 className="text-lg font-semibold text-white">
                                Blast-Radius Simulation
                            </h2>

                            <p className="text-sm text-slate-500 mt-1">
                                Simulate removing a permission and
                                recalculate reachable resources.
                            </p>

                        </div>

                    </div>


                    <div className="mt-6 flex flex-col md:flex-row gap-3">

                        <select
                            value={selectedPermission}
                            onChange={(e) =>
                                setSelectedPermission(e.target.value)
                            }
                            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-orange-500"
                        >

                            <option value="">
                                Select permission to remove
                            </option>

                            {permissionOptions.map(permission => (

                                <option
                                    key={permission.code}
                                    value={permission.code}
                                >
                                    {permission.code}
                                </option>

                            ))}

                        </select>


                        <button
                            onClick={runBlastRadiusSimulation}
                            disabled={
                                !selectedPermission ||
                                simulationLoading
                            }
                            className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-orange-400 transition disabled:opacity-40 disabled:cursor-not-allowed"
                        >

                            <Zap size={16} />

                            {simulationLoading
                                ? "Simulating..."
                                : "Simulate Removal"}

                        </button>

                    </div>


                    {simulation && (

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">

                            <SimulationMetric
                                label="Before"
                                value={
                                    simulation.before.reachableResourceCount
                                }
                            />

                            <SimulationMetric
                                label="After"
                                value={
                                    simulation.after.reachableResourceCount
                                }
                            />

                            <SimulationMetric
                                label="Reduction"
                                value={`${simulation.reductionPercentage}%`}
                                highlight
                            />

                        </div>

                    )}

                </div>


                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

                    <p className="text-xs uppercase tracking-wider text-slate-500">
                        Compromised Identity
                    </p>

                    <p className="text-2xl font-bold text-white mt-2">
                        {username}
                    </p>

                    <div className="mt-6 space-y-4">

                        <SummaryRow
                            label="Reachable resources"
                            value={summary.reachableResourceCount}
                        />

                        <SummaryRow
                            label="Sensitive resources"
                            value={summary.sensitiveResourceCount}
                        />

                        <SummaryRow
                            label="Critical resources"
                            value={summary.criticalResourceCount}
                        />

                        <SummaryRow
                            label="Potential paths"
                            value={summary.potentialPathCount}
                        />

                    </div>

                </div>

            </div>


            {/* ================================================= */}
            {/* ATTACK PATH ANALYSIS */}
            {/* ================================================= */}

            <AttackPathSection
                data={attackPathSummary}
                loading={attackPathLoading}
                error={attackPathError}
            />

        </div>
    );
}


/* ============================================================= */
/* ATTACK PATH SECTION */
/* ============================================================= */

function AttackPathSection({ data, loading, error }) {

    const paths = data?.paths || [];

    return (

        <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden">

            <div className="px-6 py-5 border-b border-slate-800">

                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

                    <div className="flex items-start gap-4">

                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20">

                            <Activity
                                size={24}
                                className="text-red-400"
                            />

                        </div>

                        <div>

                            <h2 className="text-lg font-semibold text-white">
                                Attack Path Analysis
                            </h2>

                            <p className="text-sm text-slate-500 mt-1">
                                Identify authorization paths that could
                                expose sensitive resources if an identity
                                is compromised.
                            </p>

                        </div>

                    </div>

                    {!loading && !error && (
                        <AttackRiskBadge
                            value={data?.overallRisk || "NONE"}
                        />
                    )}

                </div>

            </div>


            {loading && (

                <div className="px-6 py-10 flex items-center justify-center">

                    <div className="flex items-center gap-3 text-sm text-slate-500">

                        <RefreshCw
                            size={18}
                            className="animate-spin text-cyan-400"
                        />

                        Analyzing authorization attack paths...

                    </div>

                </div>

            )}


            {!loading && error && (

                <div className="m-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4">

                    <div className="flex items-center gap-3">

                        <AlertTriangle
                            size={20}
                            className="text-red-400"
                        />

                        <div>

                            <p className="text-sm font-semibold text-red-300">
                                Attack path analysis unavailable
                            </p>

                            <p className="text-xs text-red-400/80 mt-1">
                                {error}
                            </p>

                        </div>

                    </div>

                </div>

            )}


            {!loading && !error && (

                <>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6">

                        <AttackMetric
                            label="Total Paths"
                            value={data.totalPaths}
                            icon={GitBranch}
                            color="cyan"
                        />

                        <AttackMetric
                            label="High-Risk Paths"
                            value={data.highRiskPaths}
                            icon={ShieldAlert}
                            color="red"
                        />

                        <AttackMetric
                            label="Critical Paths"
                            value={data.criticalPaths}
                            icon={AlertTriangle}
                            color="purple"
                        />

                    </div>


                    {paths.length === 0 && (

                        <div className="mx-6 mb-6 rounded-xl border border-green-500/20 bg-green-500/5 p-6 text-center">

                            <Shield
                                size={30}
                                className="mx-auto text-green-400"
                            />

                            <p className="text-sm font-semibold text-green-300 mt-3">
                                No reachable attack paths detected
                            </p>

                            <p className="text-xs text-slate-500 mt-1">
                                This identity currently has no mapped
                                authorization paths.
                            </p>

                        </div>

                    )}


                    {paths.length > 0 && (

                        <div className="px-6 pb-6 space-y-3">

                            {paths.map((path, index) => (

                                <AttackPathCard
                                    key={`${path.permission}-${path.resource}-${index}`}
                                    path={path}
                                />

                            ))}

                        </div>

                    )}

                </>

            )}

        </div>
    );
}


/* ============================================================= */
/* ATTACK PATH CARD */
/* ============================================================= */

function AttackPathCard({ path }) {

    const riskStyles = {

        LOW: {
            container: "border-green-500/20 bg-green-500/5",
            badge: "text-green-400 bg-green-500/10 border-green-500/20",
            line: "bg-green-500/30"
        },

        MODERATE: {
            container: "border-yellow-500/20 bg-yellow-500/5",
            badge: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
            line: "bg-yellow-500/30"
        },

        HIGH: {
            container: "border-red-500/20 bg-red-500/5",
            badge: "text-red-400 bg-red-500/10 border-red-500/20",
            line: "bg-red-500/30"
        },

        CRITICAL: {
            container: "border-purple-500/20 bg-purple-500/5",
            badge: "text-purple-400 bg-purple-500/10 border-purple-500/20",
            line: "bg-purple-500/30"
        }

    };

    const style = riskStyles[path.risk] || riskStyles.LOW;

    return (

        <div className={`rounded-xl border p-4 ${style.container}`}>

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

                <div className="min-w-0">

                    <div className="flex flex-wrap items-center gap-2">

                        <PathNode
                            label={path.permission}
                            type="PERMISSION"
                        />

                        <span className={`w-7 h-px ${style.line}`} />

                        <PathNode
                            label={path.resource}
                            type="RESOURCE"
                        />

                    </div>

                    <p className="text-xs text-slate-500 mt-3 break-words">
                        {path.path}
                    </p>

                </div>


                <div className="flex items-center gap-3 shrink-0">

                    <div className="text-right">

                        <p className="text-[10px] uppercase tracking-wider text-slate-600">
                            Sensitivity
                        </p>

                        <p className="text-xs font-semibold text-slate-300 mt-1">
                            {path.sensitivity}
                        </p>

                    </div>

                    <span className={`px-3 py-1.5 rounded-full border text-xs font-bold ${style.badge}`}>
                        {path.risk}
                    </span>

                </div>

            </div>

        </div>
    );
}


/* ============================================================= */
/* PATH NODE */
/* ============================================================= */

function PathNode({ label, type }) {

    const color = NODE_COLORS[type] || "#64748b";

    return (

        <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 max-w-full">

            <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: color }}
            />

            <span className="text-xs font-semibold text-slate-200 truncate max-w-[260px]">
                {label}
            </span>

        </div>
    );
}


/* ============================================================= */
/* ATTACK METRIC */
/* ============================================================= */

function AttackMetric({ label, value, icon: Icon, color }) {

    const styles = {

        cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
        red: "text-red-400 bg-red-500/10 border-red-500/20",
        purple: "text-purple-400 bg-purple-500/10 border-purple-500/20"

    };

    return (

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">

            <div className="flex items-center justify-between">

                <p className="text-xs text-slate-500">
                    {label}
                </p>

                <div className={`p-2 rounded-lg border ${styles[color]}`}>
                    <Icon size={16} />
                </div>

            </div>

            <p className="text-2xl font-bold text-white mt-3">
                {value}
            </p>

        </div>
    );
}


/* ============================================================= */
/* ATTACK RISK BADGE */
/* ============================================================= */

function AttackRiskBadge({ value }) {

    const styles = {

        NONE: "text-slate-400 bg-slate-500/10 border-slate-500/20",
        LOW: "text-green-400 bg-green-500/10 border-green-500/20",
        MODERATE: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
        HIGH: "text-red-400 bg-red-500/10 border-red-500/20",
        CRITICAL: "text-purple-400 bg-purple-500/10 border-purple-500/20"

    };

    return (

        <span className={`px-3 py-1.5 rounded-full border text-xs font-bold ${styles[value] || styles.NONE}`}>
            OVERALL ATTACK RISK: {value}
        </span>
    );
}


/* ============================================================= */
/* GRAPH CANVAS */
/* ============================================================= */

function GraphCanvas({ graph }) {

    if (!graph?.nodes?.length) {

        return (

            <div className="h-96 flex items-center justify-center">

                <div className="text-center">

                    <Network
                        size={32}
                        className="mx-auto text-slate-700"
                    />

                    <p className="text-sm text-slate-500 mt-3">
                        No authorization relationships found.
                    </p>

                </div>

            </div>
        );
    }


    const layers = {
        USER: [],
        ROLE: [],
        PERMISSION: [],
        RESOURCE: [],
        RESOURCE_TYPE: []
    };


    graph.nodes.forEach(node => {

        if (layers[node.type]) {
            layers[node.type].push(node);
        }

    });


    Object.values(layers).forEach(nodes => {

        nodes.sort((a, b) =>
            a.label.localeCompare(b.label)
        );

    });


    const layerTypes = [
        "USER",
        "ROLE",
        "PERMISSION",
        "RESOURCE",
        "RESOURCE_TYPE"
    ];


    const width = 1250;

    const layerX = {
        USER: 100,
        ROLE: 340,
        PERMISSION: 600,
        RESOURCE: 880,
        RESOURCE_TYPE: 1130
    };


    const positions = {};


    layerTypes.forEach(type => {

        const nodes = layers[type];
        const spacing = 92;

        const totalHeight = Math.max(
            300,
            nodes.length * spacing
        );

        nodes.forEach((node, index) => {

            positions[node.id] = {

                x: layerX[type],

                y:
                    80 +
                    (index * spacing) +
                    Math.max(
                        0,
                        (totalHeight - nodes.length * spacing) / 2
                    )

            };

        });

    });


    const maxNodes = Math.max(
        ...layerTypes.map(type => layers[type].length),
        4
    );

    const height = Math.max(
        480,
        maxNodes * 92 + 100
    );


    return (

        <div className="w-full overflow-x-auto">

            <svg
                viewBox={`0 0 ${width} ${height}`}
                width="100%"
                height={Math.max(480, height * 0.72)}
                className="min-w-[900px]"
            >

                <defs>

                    <marker
                        id="graph-arrow"
                        markerWidth="8"
                        markerHeight="8"
                        refX="7"
                        refY="4"
                        orient="auto"
                    >

                        <path
                            d="M0,0 L8,4 L0,8 Z"
                            fill="#475569"
                        />

                    </marker>

                </defs>


                {/* EDGES */}

                {graph.edges.map((edge, index) => {

                    const source = positions[edge.source];
                    const target = positions[edge.target];

                    if (!source || !target) {
                        return null;
                    }

                    const startX = source.x + 72;
                    const endX = target.x - 72;
                    const midX = (startX + endX) / 2;

                    return (

                        <g key={`${edge.source}-${edge.target}-${index}`}>

                            <path
                                d={`
                                    M ${startX} ${source.y}
                                    C ${midX} ${source.y},
                                      ${midX} ${target.y},
                                      ${endX} ${target.y}
                                `}
                                fill="none"
                                stroke="#334155"
                                strokeWidth="1.5"
                                markerEnd="url(#graph-arrow)"
                            />

                            <text
                                x={midX}
                                y={(source.y + target.y) / 2 - 6}
                                textAnchor="middle"
                                fill="#475569"
                                fontSize="9"
                            >
                                {edge.relation}
                            </text>

                        </g>
                    );

                })}


                {/* NODES */}

                {graph.nodes.map(node => {

                    const position = positions[node.id];

                    if (!position) {
                        return null;
                    }


                    const isInactive =
                        node.type === "RESOURCE" &&
                        node.active === false;


                    const color = isInactive
                        ? "#64748b"
                        : NODE_COLORS[node.type] || "#64748b";


                    const Icon =
                        NODE_ICONS[node.type] || Network;


                    return (

                        <g
                            key={node.id}
                            transform={`translate(${position.x - 72}, ${position.y - 27})`}
                            opacity={isInactive ? 0.65 : 1}
                        >

                            <rect
                                width="144"
                                height="54"
                                rx="12"
                                fill={isInactive ? "#1e293b" : "#020617"}
                                stroke={color}
                                strokeOpacity={isInactive ? "0.8" : "0.45"}
                                strokeDasharray={isInactive ? "5 3" : "none"}
                            />


                            <circle
                                cx="24"
                                cy="27"
                                r="14"
                                fill={color}
                                fillOpacity="0.12"
                            />


                            <foreignObject
                                x="13"
                                y="16"
                                width="22"
                                height="22"
                            >

                                <Icon
                                    size={17}
                                    color={color}
                                />

                            </foreignObject>


                            <text
                                x="45"
                                y="23"
                                fill={isInactive ? "#94a3b8" : "#e2e8f0"}
                                fontSize="11"
                                fontWeight="600"
                            >
                                {truncate(node.label, 15)}
                            </text>


                            <text
                                x="45"
                                y="39"
                                fill={color}
                                fontSize="8"
                                fontWeight="600"
                            >
                                {isInactive ? "INACTIVE" : node.type}
                            </text>

                        </g>
                    );

                })}

            </svg>

        </div>
    );
}


/* ============================================================= */
/* GRAPH METRIC */
/* ============================================================= */

function GraphMetric({ label, value, icon: Icon, color }) {

    const styles = {

        indigo: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
        violet: "text-violet-400 bg-violet-500/10 border-violet-500/20",
        cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
        orange: "text-orange-400 bg-orange-500/10 border-orange-500/20",
        red: "text-red-400 bg-red-500/10 border-red-500/20",
        blue: "text-blue-400 bg-blue-500/10 border-blue-500/20"

    };

    return (

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">

            <div className="flex items-center justify-between">

                <p className="text-xs text-slate-500">
                    {label}
                </p>

                <div className={`p-2 rounded-lg border ${styles[color]}`}>
                    <Icon size={16} />
                </div>

            </div>

            <p className="text-2xl font-bold text-white mt-3">
                {value}
            </p>

        </div>
    );
}


/* ============================================================= */
/* SIMULATION METRIC */
/* ============================================================= */

function SimulationMetric({ label, value, highlight }) {

    return (

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">

            <p className="text-xs text-slate-500">
                {label}
            </p>

            <p className={`text-2xl font-bold mt-2 ${
                highlight ? "text-green-400" : "text-white"
            }`}>
                {value}
            </p>

        </div>
    );
}


/* ============================================================= */
/* SUMMARY ROW */
/* ============================================================= */

function SummaryRow({ label, value }) {

    return (

        <div className="flex items-center justify-between border-b border-slate-800/70 pb-3">

            <span className="text-sm text-slate-500">
                {label}
            </span>

            <span className="text-sm font-bold text-white">
                {value}
            </span>

        </div>
    );
}


/* ============================================================= */
/* LEGEND */
/* ============================================================= */

function Legend({ type, label }) {

    return (

        <div className="flex items-center gap-2">

            <span
                className="w-2.5 h-2.5 rounded-full"
                style={{
                    backgroundColor: NODE_COLORS[type]
                }}
            />

            <span className="text-xs text-slate-500">
                {label}
            </span>

        </div>
    );
}


/* ============================================================= */
/* BLAST BADGE */
/* ============================================================= */

function BlastBadge({ value }) {

    const styles = {

        LOW: "text-green-400 bg-green-500/10 border-green-500/20",
        MODERATE: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
        HIGH: "text-red-400 bg-red-500/10 border-red-500/20",
        CRITICAL: "text-purple-400 bg-purple-500/10 border-purple-500/20"

    };

    return (

        <span className={`px-3 py-1.5 rounded-full border text-xs font-bold ${styles[value] || styles.LOW}`}>
            BLAST RADIUS: {value}
        </span>
    );
}


/* ============================================================= */
/* UTILITY */
/* ============================================================= */

function truncate(value, length) {

    if (!value) {
        return "";
    }

    return value.length > length
        ? `${value.slice(0, length - 1)}…`
        : value;
}