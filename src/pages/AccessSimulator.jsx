import { useState } from "react";

import {
    ShieldCheck,
    User,
    Server,
    MapPin,
    Clock,
    Activity,
    AlertTriangle,
    Play,
    CheckCircle,
    XCircle
} from "lucide-react";

import api from "../services/api";


export default function AccessSimulator() {

    const [form, setForm] = useState({
        username: "demo",
        resource: "Git Repository",
        action: "READ",

        deviceTrust: 0.9,
        locationRisk: 0.1,
        timeRisk: 0.1,

        requestsLastHour: 5,

        // Backend expects double
        severity: 0.1,

        unusualTime: false,

        location: "Bangalore",
        device: "Laptop",

        sessionId: ""
    });


    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");


    const handleChange = (e) => {

        const {
            name,
            value,
            type,
            checked
        } = e.target;

        setForm((prev) => ({
            ...prev,

            [name]:
                type === "checkbox"
                    ? checked
                    : value
        }));
    };


    const simulateAccess = async (e) => {

        e.preventDefault();

        setLoading(true);
        setError("");
        setResult(null);

        try {

            const payload = {

                username:
                    form.username,

                resource:
                    form.resource,

                action:
                    form.action,

                deviceTrust:
                    Number(form.deviceTrust),

                locationRisk:
                    Number(form.locationRisk),

                timeRisk:
                    Number(form.timeRisk),

                requestsLastHour:
                    Number(form.requestsLastHour),

                severity:
                    Number(form.severity),

                unusualTime:
                    Boolean(form.unusualTime),

                location:
                    form.location,

                device:
                    form.device,

                sessionId:
                    form.sessionId === ""
                        ? null
                        : Number(form.sessionId)
            };


            console.log(
                "TRUSTFLOW Access Request:",
                payload
            );


            /*
             * Backend:
             *
             * POST /api/access/evaluate
             */

            const response = await api.post(
                "/access/evaluate",
                payload
            );


            console.log(
                "TRUSTFLOW Access Response:",
                response.data
            );


            setResult(response.data);

        } catch (err) {

            console.error(
                "TRUSTFLOW Access Decision Error:",
                err
            );


            if (err.response) {

                console.error(
                    "Backend status:",
                    err.response.status
                );

                console.error(
                    "Backend response:",
                    err.response.data
                );


                if (
                    err.response.status === 401
                ) {

                    setError(
                        "Authentication expired. Please login again."
                    );

                } else if (
                    err.response.status === 403
                ) {

                    setError(
                        err.response.data?.message ||
                        "Access request was forbidden."
                    );

                } else if (
                    err.response.status === 400
                ) {

                    setError(
                        err.response.data?.message ||
                        "Invalid access request."
                    );

                } else {

                    setError(
                        err.response.data?.message ||
                        `Request failed (${err.response.status})`
                    );
                }

            } else if (err.request) {

                setError(
                    "Cannot connect to TRUSTFLOW backend."
                );

            } else {

                setError(
                    err.message ||
                    "Access simulation failed."
                );
            }

        } finally {

            setLoading(false);
        }
    };


    return (

        <div className="space-y-8">


            {/* =================================================
                HEADER
            ================================================= */}

            <div>

                <div className="flex items-center gap-3">

                    <div className="
                        p-3
                        rounded-xl
                        bg-cyan-500/10
                        border
                        border-cyan-500/20
                    ">

                        <ShieldCheck
                            className="text-cyan-400"
                            size={30}
                        />

                    </div>


                    <div>

                        <h1 className="
                            text-3xl
                            font-bold
                            text-white
                        ">
                            Access Decision Simulator
                        </h1>


                        <p className="
                            text-slate-400
                            mt-1
                        ">
                            Simulate a zero-trust access request and evaluate the resulting security decision.
                        </p>

                    </div>

                </div>

            </div>


            <div className="
                grid
                grid-cols-1
                xl:grid-cols-3
                gap-6
            ">


                {/* =================================================
                    FORM
                ================================================= */}

                <form
                    onSubmit={simulateAccess}
                    className="
                        xl:col-span-2
                        bg-slate-900
                        border
                        border-slate-800
                        rounded-2xl
                        p-6
                        space-y-6
                    "
                >


                    <h2 className="
                        text-lg
                        font-semibold
                        text-white
                    ">
                        Access Context
                    </h2>


                    {/* =================================================
                        USER / RESOURCE
                    ================================================= */}

                    <div className="
                        grid
                        grid-cols-1
                        md:grid-cols-2
                        gap-5
                    ">


                        <Field
                            label="Username"
                            icon={User}
                        >

                            <input
                                type="text"
                                name="username"
                                value={form.username}
                                onChange={handleChange}
                                className="input"
                            />

                        </Field>


                        <Field
                            label="Resource"
                            icon={Server}
                        >

                            <input
                                type="text"
                                name="resource"
                                value={form.resource}
                                onChange={handleChange}
                                className="input"
                            />

                        </Field>


                        <Field
                            label="Action"
                            icon={Activity}
                        >

                            <select
                                name="action"
                                value={form.action}
                                onChange={handleChange}
                                className="input"
                            >

                                <option value="READ">
                                    READ
                                </option>

                                <option value="WRITE">
                                    WRITE
                                </option>

                                <option value="EXPORT">
                                    EXPORT
                                </option>

                                <option value="DELETE">
                                    DELETE
                                </option>

                            </select>

                        </Field>


                        <Field
                            label="Location"
                            icon={MapPin}
                        >

                            <input
                                type="text"
                                name="location"
                                value={form.location}
                                onChange={handleChange}
                                className="input"
                            />

                        </Field>


                        <Field
                            label="Device"
                            icon={Server}
                        >

                            <input
                                type="text"
                                name="device"
                                value={form.device}
                                onChange={handleChange}
                                className="input"
                            />

                        </Field>


                        <Field
                            label="Session ID"
                            icon={Clock}
                        >

                            <input
                                type="number"
                                name="sessionId"
                                min="1"
                                value={form.sessionId}
                                onChange={handleChange}
                                placeholder="Optional"
                                className="input"
                            />

                        </Field>

                    </div>


                    {/* =================================================
                        RISK FACTORS
                    ================================================= */}

                    <div>

                        <h2 className="
                            text-lg
                            font-semibold
                            text-white
                            mb-4
                        ">
                            Risk Factors
                        </h2>


                        <div className="
                            grid
                            grid-cols-1
                            md:grid-cols-2
                            gap-5
                        ">


                            <RangeField
                                label="Device Trust"
                                name="deviceTrust"
                                value={form.deviceTrust}
                                min="0"
                                max="1"
                                step="0.1"
                                onChange={handleChange}
                            />


                            <RangeField
                                label="Location Risk"
                                name="locationRisk"
                                value={form.locationRisk}
                                min="0"
                                max="1"
                                step="0.1"
                                onChange={handleChange}
                            />


                            <RangeField
                                label="Time Risk"
                                name="timeRisk"
                                value={form.timeRisk}
                                min="0"
                                max="1"
                                step="0.1"
                                onChange={handleChange}
                            />


                            <Field
                                label="Requests Last Hour"
                                icon={Activity}
                            >

                                <input
                                    type="number"
                                    name="requestsLastHour"
                                    min="0"
                                    value={form.requestsLastHour}
                                    onChange={handleChange}
                                    className="input"
                                />

                            </Field>

                        </div>

                    </div>


                    {/* =================================================
                        BEHAVIOR
                    ================================================= */}

                    <div>

                        <h2 className="
                            text-lg
                            font-semibold
                            text-white
                            mb-4
                        ">
                            Behavioral Context
                        </h2>


                        <div className="
                            grid
                            grid-cols-1
                            md:grid-cols-2
                            gap-5
                        ">


                            {/* SEVERITY */}

                            <div>

                                <div className="
                                    flex
                                    justify-between
                                    mb-2
                                ">

                                    <label className="
                                        flex
                                        items-center
                                        gap-2
                                        text-sm
                                        text-slate-400
                                    ">

                                        <AlertTriangle
                                            size={15}
                                        />

                                        Event Severity

                                    </label>


                                    <span className="
                                        text-cyan-400
                                        font-semibold
                                    ">
                                        {Number(
                                            form.severity
                                        ).toFixed(2)}
                                    </span>

                                </div>


                                <input
                                    type="range"
                                    name="severity"
                                    value={form.severity}
                                    min="0"
                                    max="1"
                                    step="0.1"
                                    onChange={handleChange}
                                    className="
                                        w-full
                                        accent-cyan-400
                                    "
                                />


                                <div className="
                                    flex
                                    justify-between
                                    text-xs
                                    text-slate-600
                                    mt-1
                                ">

                                    <span>
                                        Low
                                    </span>

                                    <span>
                                        High
                                    </span>

                                </div>

                            </div>


                            {/* UNUSUAL TIME */}

                            <label className="
                                flex
                                items-center
                                gap-3
                                mt-8
                                cursor-pointer
                            ">

                                <input
                                    type="checkbox"
                                    name="unusualTime"
                                    checked={form.unusualTime}
                                    onChange={handleChange}
                                    className="
                                        w-4
                                        h-4
                                        accent-cyan-500
                                    "
                                />


                                <span className="
                                    text-sm
                                    text-slate-300
                                ">
                                    Unusual access time
                                </span>

                            </label>

                        </div>

                    </div>


                    {/* =================================================
                        ERROR
                    ================================================= */}

                    {error && (

                        <div className="
                            rounded-lg
                            border
                            border-red-500/20
                            bg-red-500/10
                            px-4
                            py-3
                        ">

                            <p className="
                                text-sm
                                text-red-400
                            ">
                                {error}
                            </p>

                        </div>

                    )}


                    {/* =================================================
                        BUTTON
                    ================================================= */}

                    <button
                        type="submit"
                        disabled={loading}
                        className="
                            w-full
                            flex
                            items-center
                            justify-center
                            gap-2
                            rounded-xl
                            bg-cyan-500
                            text-slate-950
                            font-bold
                            py-3
                            hover:bg-cyan-400
                            disabled:opacity-50
                            disabled:cursor-not-allowed
                            transition
                        "
                    >

                        <Play
                            size={18}
                        />

                        {loading
                            ? "Evaluating..."
                            : "Evaluate Access Request"
                        }

                    </button>

                </form>


                {/* =================================================
                    RESULT
                ================================================= */}

                <DecisionResult
                    result={result}
                />

            </div>

        </div>
    );
}


/* =========================================================
   FIELD COMPONENT
========================================================= */

function Field({
    label,
    icon: Icon,
    children
}) {

    return (

        <div>

            <label className="
                flex
                items-center
                gap-2
                text-sm
                text-slate-400
                mb-2
            ">

                <Icon
                    size={15}
                />

                {label}

            </label>


            {children}

        </div>
    );
}


/* =========================================================
   RANGE COMPONENT
========================================================= */

function RangeField({
    label,
    name,
    value,
    min,
    max,
    step,
    onChange
}) {

    return (

        <div>

            <div className="
                flex
                justify-between
                mb-2
            ">

                <label className="
                    text-sm
                    text-slate-400
                ">
                    {label}
                </label>


                <span className="
                    text-cyan-400
                    font-semibold
                ">
                    {Number(value).toFixed(2)}
                </span>

            </div>


            <input
                type="range"
                name={name}
                value={value}
                min={min}
                max={max}
                step={step}
                onChange={onChange}
                className="
                    w-full
                    accent-cyan-400
                "
            />

        </div>
    );
}


/* =========================================================
   RESULT COMPONENT
========================================================= */

function DecisionResult({
    result
}) {

    if (!result) {

        return (

            <div className="
                bg-slate-900
                border
                border-slate-800
                rounded-2xl
                p-6
                flex
                flex-col
                items-center
                justify-center
                min-h-[400px]
                text-center
            ">

                <ShieldCheck
                    size={55}
                    className="
                        text-slate-700
                        mb-4
                    "
                />


                <h2 className="
                    text-lg
                    font-semibold
                    text-slate-400
                ">
                    No Decision Yet
                </h2>


                <p className="
                    text-sm
                    text-slate-600
                    mt-2
                    max-w-xs
                ">
                    Configure the access context and evaluate the request to see the TRUSTFLOW decision.
                </p>

            </div>
        );
    }


    /* =====================================================
       EXACT BACKEND RESPONSE
       
       AccessDecisionResult:
       
       result.finalDecision
       result.explanation
       result.risk
       result.policy
       result.sessionId
       result.sessionStatus
       result.sessionPreviousRisk
       result.sessionCurrentRisk
       result.sessionConfidence
       result.sessionAction
       
       RiskEvaluationResult:
       
       result.risk.riskScore
       result.risk.classification
       result.risk.recommendedDecision
       result.risk.factors
    ===================================================== */


    const decision =
        result.finalDecision || "UNKNOWN";


    const risk =
        result.risk || {};


    const score =
        Number(
            risk.riskScore
        ) || 0;


    const classification =
        risk.classification ||
        "UNKNOWN";


    const recommendedDecision =
        risk.recommendedDecision ||
        "UNKNOWN";


    const factors =
        Array.isArray(
            risk.factors
        )
            ? risk.factors
            : [];


    const numericScore =
        Math.max(
            0,
            Math.min(
                score,
                100
            )
        );


    const styles =
        getDecisionStyle(
            decision
        );


    return (

        <div
            className={`
                rounded-2xl
                border
                p-6
                ${styles.container}
            `}
        >

            {/* =================================================
                DECISION
            ================================================= */}

            <div className="
                flex
                items-center
                justify-between
                gap-3
            ">

                <div>

                    <p className="
                        text-sm
                        text-slate-400
                    ">
                        TRUSTFLOW Decision
                    </p>


                    <p className="
                        text-xs
                        text-slate-600
                        mt-1
                    ">
                        Final engine decision
                    </p>

                </div>


                {isDenied(decision) ? (

                    <XCircle
                        size={28}
                        className="text-red-400"
                    />

                ) : (

                    <CheckCircle
                        size={28}
                        className="text-emerald-400"
                    />

                )}

            </div>


            <div className="mt-4">

                <span
                    className={`
                        inline-block
                        px-4
                        py-2
                        rounded-full
                        border
                        text-sm
                        font-bold
                        ${styles.badge}
                    `}
                >
                    {String(
                        decision
                    ).toUpperCase()}
                </span>

            </div>


            {/* =================================================
                RISK SCORE
            ================================================= */}

            <div className="mt-8">

                <div className="
                    flex
                    items-end
                    justify-between
                    gap-4
                ">

                    <div>

                        <p className="
                            text-sm
                            text-slate-500
                        ">
                            Risk Score
                        </p>


                        <p className="
                            text-5xl
                            font-bold
                            text-white
                            mt-1
                        ">
                            {score.toFixed(1)}
                        </p>

                    </div>


                    <div className="text-right">

                        <p className="
                            text-sm
                            text-slate-500
                        ">
                            Classification
                        </p>


                        <p
                            className={`
                                text-lg
                                font-bold
                                mt-1
                                ${getClassificationColor(
                                    classification
                                )}
                            `}
                        >
                            {String(
                                classification
                            ).toUpperCase()}
                        </p>

                    </div>

                </div>


                {/* RISK BAR */}

                <div className="
                    w-full
                    h-2
                    bg-slate-800
                    rounded-full
                    mt-5
                    overflow-hidden
                ">

                    <div
                        className={`
                            h-full
                            transition-all
                            duration-700
                            ${getRiskBarColor(
                                score
                            )}
                        `}
                        style={{
                            width:
                                `${numericScore}%`
                        }}
                    />

                </div>


                <div className="
                    flex
                    justify-between
                    text-[10px]
                    text-slate-600
                    mt-2
                ">

                    <span>0</span>
                    <span>20</span>
                    <span>40</span>
                    <span>60</span>
                    <span>80</span>
                    <span>100</span>

                </div>

            </div>


            {/* =================================================
                RISK RECOMMENDATION
            ================================================= */}

            <div className="
                mt-6
                rounded-xl
                bg-slate-950/50
                border
                border-slate-800
                p-4
            ">

                <p className="
                    text-xs
                    text-slate-500
                    uppercase
                    tracking-wider
                ">
                    Risk Engine Recommendation
                </p>


                <p className="
                    text-sm
                    text-cyan-300
                    font-semibold
                    mt-2
                ">
                    {String(
                        recommendedDecision
                    ).toUpperCase()}
                </p>

            </div>


            {/* =================================================
                EXPLANATION
            ================================================= */}

            {result.explanation && (

                <div className="
                    mt-6
                    border-t
                    border-slate-800
                    pt-5
                ">

                    <p className="
                        text-sm
                        text-slate-400
                    ">
                        Decision Explanation
                    </p>


                    <p className="
                        text-sm
                        text-slate-300
                        mt-2
                        leading-6
                    ">
                        {result.explanation}
                    </p>

                </div>

            )}


            {/* =================================================
                POLICY
            ================================================= */}

            {result.policy && (

                <PolicySection
                    policy={
                        result.policy
                    }
                />

            )}


            {/* =================================================
                RISK FACTORS
            ================================================= */}

            {factors.length > 0 && (

                <RiskFactors
                    factors={factors}
                />

            )}


            {/* =================================================
                ADAPTIVE SESSION
            ================================================= */}

            {result.sessionId !== null &&
                result.sessionId !== undefined && (

                    <div className="
                        mt-6
                        rounded-xl
                        bg-violet-500/5
                        border
                        border-violet-500/20
                        p-4
                    ">

                        <div className="
                            flex
                            items-center
                            gap-2
                            mb-4
                        ">

                            <Activity
                                size={17}
                                className="
                                    text-violet-400
                                "
                            />

                            <p className="
                                text-sm
                                font-semibold
                                text-violet-300
                            ">
                                Adaptive Session
                            </p>

                        </div>


                        <div className="
                            grid
                            grid-cols-2
                            gap-4
                        ">

                            <SessionValue
                                label="Session ID"
                                value={
                                    result.sessionId
                                }
                            />


                            <SessionValue
                                label="Status"
                                value={
                                    result.sessionStatus
                                }
                            />


                            <SessionValue
                                label="Previous Risk"
                                value={
                                    result.sessionPreviousRisk
                                }
                            />


                            <SessionValue
                                label="Current Risk"
                                value={
                                    result.sessionCurrentRisk
                                }
                            />


                            <SessionValue
                                label="Confidence"
                                value={
                                    result.sessionConfidence
                                }
                            />


                            <SessionValue
                                label="Session Action"
                                value={
                                    result.sessionAction
                                }
                            />

                        </div>

                    </div>
                )}


            {/* =================================================
                RAW RESPONSE
            ================================================= */}

            <details className="
                mt-6
                border
                border-slate-800
                rounded-lg
                p-3
            ">

                <summary className="
                    cursor-pointer
                    text-xs
                    text-slate-500
                    hover:text-slate-300
                ">
                    View raw engine response
                </summary>


                <pre className="
                    mt-3
                    text-xs
                    text-cyan-300
                    overflow-auto
                    whitespace-pre-wrap
                    max-h-72
                ">
                    {JSON.stringify(
                        result,
                        null,
                        2
                    )}
                </pre>

            </details>

        </div>
    );
}


/* =========================================================
   POLICY SECTION
========================================================= */

function PolicySection({
    policy
}) {

    const policyDecision =
        policy.decision ||
        policy.result ||
        policy.action ||
        policy.finalDecision ||
        null;


    return (

        <div className="
            mt-6
            rounded-xl
            bg-slate-950/50
            border
            border-slate-800
            p-4
        ">

            <p className="
                text-xs
                text-slate-500
                uppercase
                tracking-wider
                mb-3
            ">
                Policy Evaluation
            </p>


            {policyDecision && (

                <div className="
                    flex
                    items-center
                    justify-between
                    gap-3
                ">

                    <span className="
                        text-sm
                        text-slate-400
                    ">
                        Policy Decision
                    </span>


                    <span className="
                        text-sm
                        text-cyan-300
                        font-semibold
                    ">
                        {String(
                            policyDecision
                        ).toUpperCase()}
                    </span>

                </div>

            )}

        </div>
    );
}


/* =========================================================
   RISK FACTORS
========================================================= */

function RiskFactors({
    factors
}) {

    return (

        <div className="
            mt-6
            rounded-xl
            bg-slate-950/50
            border
            border-slate-800
            p-4
        ">

            <p className="
                text-sm
                font-semibold
                text-white
                mb-4
            ">
                Risk Factors
            </p>


            <div className="
                space-y-3
            ">

                {factors.map(
                    (factor, index) => (

                        <div
                            key={index}
                            className="
                                flex
                                items-center
                                justify-between
                                gap-4
                                border-b
                                border-slate-800/60
                                last:border-0
                                pb-3
                                last:pb-0
                            "
                        >

                            <div>

                                <p className="
                                    text-sm
                                    text-slate-300
                                ">
                                    {factor.name ||
                                        factor.factor ||
                                        factor.type ||
                                        `Factor ${index + 1}`}
                                </p>

                            </div>


                            <div className="
                                text-right
                            ">

                                {factor.score !==
                                    undefined && (

                                    <p className="
                                        text-sm
                                        text-cyan-400
                                        font-semibold
                                    ">
                                        {Number(
                                            factor.score
                                        ).toFixed(2)}
                                    </p>

                                )}


                                {factor.contribution !==
                                    undefined && (

                                    <p className="
                                        text-xs
                                        text-slate-500
                                    ">
                                        Contribution:{" "}
                                        {
                                            factor.contribution
                                        }
                                    </p>

                                )}

                            </div>

                        </div>

                    )
                )}

            </div>

        </div>
    );
}


/* =========================================================
   SESSION VALUE
========================================================= */

function SessionValue({
    label,
    value
}) {

    return (

        <div>

            <p className="
                text-xs
                text-slate-500
            ">
                {label}
            </p>


            <p className="
                text-sm
                text-white
                font-semibold
                mt-1
                break-words
            ">
                {value ??
                    "N/A"}
            </p>

        </div>
    );
}


/* =========================================================
   CHECK DENIED
========================================================= */

function isDenied(
    decision
) {

    const value =
        String(decision)
            .toUpperCase();


    return (
        value.includes("DENY") ||
        value.includes("DENIED") ||
        value.includes("BLOCK")
    );
}


/* =========================================================
   CLASSIFICATION COLOR
========================================================= */

function getClassificationColor(
    classification
) {

    const value =
        String(classification)
            .toUpperCase();


    if (value === "LOW") {

        return "text-emerald-400";
    }


    if (value === "MODERATE") {

        return "text-yellow-400";
    }


    if (value === "ELEVATED") {

        return "text-orange-400";
    }


    if (value === "HIGH") {

        return "text-red-400";
    }


    if (value === "CRITICAL") {

        return "text-purple-400";
    }


    return "text-slate-300";
}


/* =========================================================
   RISK BAR COLOR
========================================================= */

function getRiskBarColor(
    score
) {

    if (score < 20) {

        return "bg-emerald-400";
    }


    if (score < 40) {

        return "bg-yellow-400";
    }


    if (score < 60) {

        return "bg-orange-400";
    }


    if (score < 80) {

        return "bg-red-400";
    }


    return "bg-purple-500";
}


/* =========================================================
   DECISION STYLES
========================================================= */

function getDecisionStyle(
    decision
) {

    const value =
        String(decision)
            .toUpperCase();


    if (
        value.includes("DENY") ||
        value.includes("DENIED") ||
        value.includes("BLOCK")
    ) {

        return {

            container:
                "bg-red-500/5 border-red-500/20",

            badge:
                "bg-red-500/10 text-red-400 border-red-500/30",

            bar:
                "bg-red-500"
        };
    }


    if (
        value.includes("RESTRICT") ||
        value.includes("MFA") ||
        value.includes("STEP")
    ) {

        return {

            container:
                "bg-orange-500/5 border-orange-500/20",

            badge:
                "bg-orange-500/10 text-orange-400 border-orange-500/30",

            bar:
                "bg-orange-500"
        };
    }


    if (
        value.includes("MONITOR")
    ) {

        return {

            container:
                "bg-yellow-500/5 border-yellow-500/20",

            badge:
                "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",

            bar:
                "bg-yellow-500"
        };
    }


    return {

        container:
            "bg-green-500/5 border-green-500/20",

        badge:
            "bg-green-500/10 text-green-400 border-green-500/30",

        bar:
            "bg-green-500"
    };
}