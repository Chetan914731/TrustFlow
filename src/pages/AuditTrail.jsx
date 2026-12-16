
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Activity,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  FileSearch,
  Fingerprint,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  ShieldAlert,
  XCircle,
} from "lucide-react";

import {
  getAuditLogs,
  verifyAuditLog,
  verifyAllAuditLogs,
} from "../services/auditApi";

const statusStyles = {
  VALID: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  TAMPERED: "border-red-500/30 bg-red-500/10 text-red-400",
  INCOMPLETE: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  LEGACY_UNVERIFIABLE:
    "border-slate-500/30 bg-slate-500/10 text-slate-400",
};

function StatusBadge({ status }) {
  const normalized = status || "UNKNOWN";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${
        statusStyles[normalized] ||
        "border-slate-600 bg-slate-800 text-slate-300"
      }`}
    >
      {normalized.replaceAll("_", " ")}
    </span>
  );
}

function ResultBadge({ result }) {
  const allowed = result === "ALLOWED";

  return (
    <span
      className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
        allowed
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
          : "border-red-500/30 bg-red-500/10 text-red-400"
      }`}
    >
      {result || "UNKNOWN"}
    </span>
  );
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleString();
}

function MetricCard({ label, value, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{label}</p>
        <Icon className={`h-5 w-5 ${color}`} />
      </div>
      <p className="mt-3 text-3xl font-bold text-white">{value}</p>
    </div>
  );
}

function DateField({ id, label, value, onChange, min, max }) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-slate-300"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          name={id}
          type="date"
          value={value}
          min={min || undefined}
          max={max || undefined}
          onChange={(event) => onChange(event.target.value)}
          className="block h-12 w-full min-w-0 cursor-pointer rounded-lg border border-slate-600 bg-slate-950 px-3 text-sm text-white outline-none [color-scheme:dark] focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
        />
      </div>
    </div>
  );
}

export default function AuditTrail() {
  const [logs, setLogs] = useState([]);
  const [verification, setVerification] = useState({});
  const [selectedId, setSelectedId] = useState(null);

  const [search, setSearch] = useState("");
  const [resultFilter, setResultFilter] = useState("ALL");
  const [eventFilter, setEventFilter] = useState("ALL");
  const [integrityFilter, setIntegrityFilter] = useState("ALL");

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [loading, setLoading] = useState(true);
  const [verifyingAll, setVerifyingAll] = useState(false);
  const [verifyingId, setVerifyingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotice("");

    try {
      const data = await getAuditLogs();
      setLogs(Array.isArray(data) ? data : []);
      setVerification({});
    } catch (err) {
      setError(
        err.response?.status === 401 || err.response?.status === 403
          ? "Your session may have expired or you may not have permission to view audit logs. Log in again and retry."
          : err.response?.data?.message ||
              "Unable to load audit records. Check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const verifyOne = async (id) => {
    setVerifyingId(id);
    setError("");
    setNotice("");

    try {
      const data = await verifyAuditLog(id);

      setVerification((current) => ({
        ...current,
        [id]: data,
      }));

      setSelectedId(id);
      setNotice(`Audit record #${id}: ${data.status}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Unable to verify audit record #${id}.`
      );
    } finally {
      setVerifyingId(null);
    }
  };

  const verifyAll = async () => {
    setVerifyingAll(true);
    setError("");
    setNotice("");

    try {
      const data = await verifyAllAuditLogs();

      if (!Array.isArray(data)) {
        throw new Error("Unexpected verification response.");
      }

      const next = {};

      data.forEach((item) => {
        next[item.auditId] = item;
      });

      setVerification((current) => ({
        ...current,
        ...next,
      }));

      setNotice(`Verification completed for ${data.length} audit records.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to verify all audit records."
      );
    } finally {
      setVerifyingAll(false);
    }
  };

  const eventTypes = useMemo(
    () =>
      [...new Set(logs.map((log) => log.eventType).filter(Boolean))].sort(),
    [logs]
  );

  const filteredLogs = useMemo(() => {
    const query = search.trim().toLowerCase();

    // Compare local calendar dates, including the full end date.
    const start = fromDate ? new Date(`${fromDate}T00:00:00`) : null;
    const endExclusive = toDate ? new Date(`${toDate}T00:00:00`) : null;

    if (endExclusive) {
      endExclusive.setDate(endExclusive.getDate() + 1);
    }

    return logs.filter((log) => {
      const matchesSearch =
        !query ||
        [
          log.id,
          log.actorUsername,
          log.eventType,
          log.targetType,
          log.targetId,
          log.result,
          log.details,
        ].some((value) =>
          String(value ?? "").toLowerCase().includes(query)
        );

      const matchesResult =
        resultFilter === "ALL" || log.result === resultFilter;

      const matchesEvent =
        eventFilter === "ALL" || log.eventType === eventFilter;

      const status = verification[log.id]?.status;

      const matchesIntegrity =
        integrityFilter === "ALL" || status === integrityFilter;

      const timestamp = log.createdAt ? new Date(log.createdAt) : null;
      const validTimestamp =
        timestamp !== null && !Number.isNaN(timestamp.getTime());

      const matchesFromDate =
        !start || (validTimestamp && timestamp >= start);

      const matchesToDate =
        !endExclusive ||
        (validTimestamp && timestamp < endExclusive);

      return (
        matchesSearch &&
        matchesResult &&
        matchesEvent &&
        matchesIntegrity &&
        matchesFromDate &&
        matchesToDate
      );
    });
  }, [
    logs,
    search,
    resultFilter,
    eventFilter,
    integrityFilter,
    verification,
    fromDate,
    toDate,
  ]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    search,
    resultFilter,
    eventFilter,
    integrityFilter,
    fromDate,
    toDate,
    pageSize,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredLogs.length / pageSize)
  );

  const paginatedLogs = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredLogs.slice(startIndex, startIndex + pageSize);
  }, [filteredLogs, currentPage, pageSize]);

  const validCount = Object.values(verification).filter(
    (item) => item.status === "VALID"
  ).length;

  const tamperedCount = Object.values(verification).filter(
    (item) => item.status === "TAMPERED"
  ).length;

  const selectedLog = logs.find((log) => log.id === selectedId);
  const selectedVerification = verification[selectedId];

  const firstVisible =
    filteredLogs.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;

  const lastVisible = Math.min(
    currentPage * pageSize,
    filteredLogs.length
  );

  const clearFilters = () => {
    setSearch("");
    setResultFilter("ALL");
    setEventFilter("ALL");
    setIntegrityFilter("ALL");
    setFromDate("");
    setToDate("");
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 text-slate-100">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-cyan-400">
            <ShieldCheck className="h-4 w-4" />
            TRUSTFLOW / SECURITY OPERATIONS
          </div>

          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Audit Trail
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Review access decisions and verify audit integrity.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadLogs}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>

          <button
            onClick={verifyAll}
            disabled={verifyingAll || loading || logs.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {verifyingAll ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <Fingerprint className="h-4 w-4" />
            )}
            {verifyingAll ? "Verifying..." : "Verify all"}
          </button>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="flex-1">{error}</div>
          <button
            onClick={() => setError("")}
            aria-label="Dismiss error"
            className="text-red-300 hover:text-white"
          >
            <XCircle className="h-4 w-4" />
          </button>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 p-3 text-sm text-cyan-200"
        >
          {notice}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Audit records" value={logs.length} icon={Activity} color="text-cyan-400" />
        <MetricCard label="Currently verified" value={validCount} icon={CheckCircle2} color="text-emerald-400" />
        <MetricCard label="Hash mismatches" value={tamperedCount} icon={ShieldAlert} color="text-red-400" />
        <MetricCard label="Visible records" value={filteredLogs.length} icon={FileSearch} color="text-violet-400" />
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="mb-4 flex items-center gap-2">
          <FileSearch className="h-5 w-5 text-cyan-400" />
          <h2 className="font-semibold">Search and filters</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search actor, ID, details..."
            aria-label="Search audit records"
            className="h-12 min-w-0 rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm outline-none focus:border-cyan-500"
          />

          <select
            value={resultFilter}
            onChange={(event) => setResultFilter(event.target.value)}
            aria-label="Filter by decision result"
            className="h-12 min-w-0 rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm outline-none focus:border-cyan-500"
          >
            <option value="ALL">All decision results</option>
            <option value="ALLOWED">Allowed</option>
            <option value="DENIED">Denied</option>
          </select>

          <select
            value={eventFilter}
            onChange={(event) => setEventFilter(event.target.value)}
            aria-label="Filter by event type"
            className="h-12 min-w-0 rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm outline-none focus:border-cyan-500"
          >
            <option value="ALL">All event types</option>
            {eventTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <select
            value={integrityFilter}
            onChange={(event) => setIntegrityFilter(event.target.value)}
            aria-label="Filter by integrity status"
            className="h-12 min-w-0 rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm outline-none focus:border-cyan-500"
          >
            <option value="ALL">All integrity states</option>
            <option value="VALID">Valid</option>
            <option value="TAMPERED">Tampered</option>
            <option value="INCOMPLETE">Incomplete</option>
            <option value="LEGACY_UNVERIFIABLE">Legacy unverifiable</option>
          </select>

          <DateField
            id="audit-from-date"
            label="From date"
            value={fromDate}
            onChange={(value) => {
              setFromDate(value);
              if (toDate && value && toDate < value) setToDate("");
            }}
            max={toDate}
          />

          <DateField
            id="audit-to-date"
            label="To date"
            value={toDate}
            onChange={(value) => {
              setToDate(value);
              if (fromDate && value && value < fromDate) setFromDate("");
            }}
            min={fromDate}
          />
        </div>

        {(search ||
          resultFilter !== "ALL" ||
          eventFilter !== "ALL" ||
          integrityFilter !== "ALL" ||
          fromDate ||
          toDate) && (
          <button
            onClick={clearFilters}
            className="mt-4 text-sm text-cyan-400 hover:text-cyan-300"
          >
            Clear all filters
          </button>
        )}
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div>
            <h2 className="font-semibold">Recorded events</h2>
            <p className="mt-1 text-xs text-slate-400">
              Select a record to inspect its details.
            </p>
          </div>
          <span className="text-sm text-slate-400">
            {filteredLogs.length} records
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12 text-slate-400">
            <LoaderCircle className="h-5 w-5 animate-spin" />
            Loading audit records...
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-12 text-center">
            <FileSearch className="mx-auto h-8 w-8 text-slate-600" />
            <p className="mt-3 font-medium">No matching audit records</p>
            <p className="mt-1 text-sm text-slate-400">
              Try changing your filters or refreshing the data.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-950/70 text-xs uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Record</th>
                    <th className="px-5 py-3">Actor / Event</th>
                    <th className="px-5 py-3">Decision</th>
                    <th className="px-5 py-3">Risk</th>
                    <th className="px-5 py-3">Timestamp</th>
                    <th className="px-5 py-3">Integrity</th>
                    <th className="px-5 py-3">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-800">
                  {paginatedLogs.map((log) => {
                    const result = verification[log.id];

                    return (
                      <tr
                        key={log.id}
                        className={`transition hover:bg-slate-800/50 ${
                          selectedId === log.id ? "bg-cyan-500/5" : ""
                        }`}
                      >
                        <td className="px-5 py-4 font-mono text-cyan-300">
                          #{log.id}
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-slate-200">
                            {log.actorUsername || "System"}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {log.eventType || "Unknown event"}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <ResultBadge result={log.result} />
                        </td>
                        <td className="px-5 py-4 tabular-nums">
                          {log.riskScore ?? "—"}
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-400">
                          <div className="flex items-center gap-2">
                            <Clock className="h-3.5 w-3.5 shrink-0" />
                            {formatDate(log.createdAt)}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          {result ? (
                            <StatusBadge status={result.status} />
                          ) : (
                            <span className="text-xs text-slate-500">
                              Not checked
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => verifyOne(log.id)}
                              disabled={verifyingId === log.id || verifyingAll}
                              className="rounded-md border border-slate-700 px-3 py-2 text-xs font-medium hover:border-cyan-500 hover:text-cyan-300 disabled:opacity-50"
                            >
                              {verifyingId === log.id ? "Checking..." : "Verify"}
                            </button>
                            <button
                              onClick={() =>
                                setSelectedId((current) =>
                                  current === log.id ? null : log.id
                                )
                              }
                              aria-label={`Toggle details for record ${log.id}`}
                              className="rounded-md border border-slate-700 p-2 hover:border-slate-500"
                            >
                              {selectedId === log.id ? (
                                <ChevronUp className="h-4 w-4" />
                              ) : (
                                <ChevronDown className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-800 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <span>
                  Showing {firstVisible}–{lastVisible} of {filteredLogs.length}
                </span>

                <select
                  value={pageSize}
                  onChange={(event) => setPageSize(Number(event.target.value))}
                  aria-label="Records per page"
                  className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-200"
                >
                  <option value={10}>10 / page</option>
                  <option value={25}>25 / page</option>
                  <option value={50}>50 / page</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={currentPage <= 1}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>

                <span className="px-2 text-sm text-slate-300">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  disabled={currentPage >= totalPages}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {selectedLog && (
        <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wider text-cyan-400">
                Audit record details
              </p>
              <h2 className="mt-1 text-xl font-bold">
                Record #{selectedLog.id}
              </h2>
            </div>
            {selectedVerification && (
              <StatusBadge status={selectedVerification.status} />
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["Actor", selectedLog.actorUsername],
              ["Event type", selectedLog.eventType],
              ["Target type", selectedLog.targetType],
              ["Target ID", selectedLog.targetId],
              ["Result", selectedLog.result],
              ["Risk score", selectedLog.riskScore],
              ["Policy version", selectedLog.policyVersion],
              ["Created at", formatDate(selectedLog.createdAt)],
              ["Integrity timestamp", formatDate(selectedLog.integrityEvaluatedAt)],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-lg border border-slate-800 bg-slate-950 p-3"
              >
                <p className="text-xs text-slate-400">{label}</p>
                <p className="mt-2 break-words text-sm font-medium">
                  {value ?? "—"}
                </p>
              </div>
            ))}
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold">Event details</h3>
            <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-slate-800 bg-slate-950 p-4 text-xs leading-6 text-slate-300">
              {selectedLog.details || "No details recorded."}
            </pre>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold">Stored integrity hash</h3>
            <code className="block break-all rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs leading-6 text-cyan-300">
              {selectedLog.integrityHash || "No stored hash"}
            </code>
          </div>

          {selectedVerification && (
            <div className="space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4">
              <div className="flex items-center gap-2">
                {selectedVerification.status === "VALID" ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                ) : selectedVerification.status === "TAMPERED" ? (
                  <ShieldAlert className="h-5 w-5 text-red-400" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-amber-400" />
                )}
                <h3 className="font-semibold">Integrity verification result</h3>
              </div>

              <StatusBadge status={selectedVerification.status} />

              <p className="text-sm leading-6 text-slate-300">
                {selectedVerification.message}
              </p>

              <div>
                <p className="mb-2 text-xs text-slate-400">Calculated hash</p>
                <code className="block break-all text-xs leading-6 text-slate-300">
                  {selectedVerification.calculatedHash || "Not available"}
                </code>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
