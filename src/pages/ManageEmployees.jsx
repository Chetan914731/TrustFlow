
import { useState, useEffect, useCallback } from "react";

import {
    Users,
    UserPlus,
    Mail,
    Lock,
    User,
    Briefcase,
    Building2,
    CheckCircle,
    AlertCircle,
    Loader2,
    RefreshCw,
    Unlock
} from "lucide-react";

import api from "../services/api";

export default function ManageEmployees() {

    const initialForm = {
        username: "",
        email: "",
        displayName: "",
        password: "",
        jobTitle: "",
        department: ""
    };

    const [form, setForm] = useState(initialForm);

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    // Employee list states
    const [employees, setEmployees] = useState([]);
    const [employeesLoading, setEmployeesLoading] = useState(true);
    const [listError, setListError] = useState("");
    const [unblockingUser, setUnblockingUser] = useState(null);

    // Fetch employees
    const fetchEmployees = useCallback(async () => {

        setEmployeesLoading(true);
        setListError("");

        try {
            const response = await api.get("/admin/employees");

            setEmployees(
                Array.isArray(response.data) ? response.data : []
            );

        } catch (err) {

            setListError(
                err.response?.data?.message ||
                "Unable to load employees."
            );

        } finally {
            setEmployeesLoading(false);
        }

    }, []);

    useEffect(() => {
        fetchEmployees();
    }, [fetchEmployees]);

    // Handle form changes
    const handleChange = (e) => {

        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));

        setSuccess("");
        setError("");
    };

    // Create employee
    const handleSubmit = async (e) => {

        e.preventDefault();

        setLoading(true);
        setSuccess("");
        setError("");

        try {

            const response = await api.post(
                "/admin/employees",
                form
            );

            setSuccess(
                response.data.message ||
                "Employee created successfully!"
            );

            setForm(initialForm);

            // Refresh employee list
            await fetchEmployees();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to create employee. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    // Unblock employee
    const handleUnblock = async (username) => {

        const confirmed = window.confirm(
            `Are you sure you want to unblock ${username}?`
        );

        if (!confirmed) return;

        setUnblockingUser(username);
        setSuccess("");
        setError("");

        try {

            const response = await api.post(
                `/admin/employees/${encodeURIComponent(username)}/unblock`
            );

            setSuccess(
                response.data.message ||
                `${username} has been successfully unblocked.`
            );

            // Refresh list after successful unblock
            await fetchEmployees();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to unblock employee."
            );

        } finally {
            setUnblockingUser(null);
        }
    };

    const inputClass =
        "w-full bg-slate-950 border border-slate-700 rounded-lg py-3 px-4 text-white outline-none focus:border-cyan-400";

    const labelClass =
        "block text-sm text-slate-300 mb-2";

    const getStatusStyle = (status) => {

        switch (status) {

            case "ACTIVE":
                return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";

            case "BLOCKED":
                return "bg-red-500/10 text-red-400 border-red-500/20";

            case "SUSPENDED":
            case "LOCKED":
                return "bg-amber-500/10 text-amber-400 border-amber-500/20";

            default:
                return "bg-slate-700/40 text-slate-300 border-slate-600";
        }
    };

    return (

        <div className="max-w-6xl mx-auto text-slate-200">

            {/* Header */}
            <div className="mb-8">

                <div className="flex items-center gap-3 mb-2">

                    <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                        <Users size={28} className="text-cyan-400" />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            Manage Employees
                        </h1>

                        <p className="text-sm text-slate-400">
                            Create and manage employee accounts
                        </p>
                    </div>

                </div>

            </div>

            {/* Global Success Message */}
            {success && (
                <div className="flex items-center gap-2 p-3 mb-5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
                    <CheckCircle size={18} />
                    {success}
                </div>
            )}

            {/* Global Error Message */}
            {error && (
                <div className="flex items-center gap-2 p-3 mb-5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {/* CREATE EMPLOYEE */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 mb-8">

                <div className="flex items-center gap-3 mb-6">

                    <UserPlus size={22} className="text-cyan-400" />

                    <div>
                        <h2 className="text-lg font-semibold text-white">
                            Create New Employee
                        </h2>

                        <p className="text-xs text-slate-400">
                            Enter employee details below
                        </p>
                    </div>

                </div>

                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Username */}
                    <div>
                        <label className={labelClass}>
                            Username
                        </label>

                        <div className="relative">
                            <User size={18} className="absolute left-3 top-3.5 text-slate-500" />

                            <input
                                type="text"
                                name="username"
                                value={form.username}
                                onChange={handleChange}
                                placeholder="Enter username"
                                maxLength={80}
                                required
                                className={`${inputClass} pl-10`}
                            />
                        </div>
                    </div>

                    {/* Email */}
                    <div>
                        <label className={labelClass}>
                            Email Address
                        </label>

                        <div className="relative">
                            <Mail size={18} className="absolute left-3 top-3.5 text-slate-500" />

                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="employee@company.com"
                                maxLength={120}
                                required
                                className={`${inputClass} pl-10`}
                            />
                        </div>
                    </div>

                    {/* Display Name */}
                    <div>
                        <label className={labelClass}>
                            Display Name
                        </label>

                        <div className="relative">
                            <Users size={18} className="absolute left-3 top-3.5 text-slate-500" />

                            <input
                                type="text"
                                name="displayName"
                                value={form.displayName}
                                onChange={handleChange}
                                placeholder="Enter employee full name"
                                maxLength={120}
                                required
                                className={`${inputClass} pl-10`}
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label className={labelClass}>
                            Initial Password
                        </label>

                        <div className="relative">
                            <Lock size={18} className="absolute left-3 top-3.5 text-slate-500" />

                            <input
                                type="password"
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Minimum 8 characters"
                                minLength={8}
                                maxLength={100}
                                required
                                className={`${inputClass} pl-10`}
                            />
                        </div>

                        <p className="text-xs text-slate-500 mt-2">
                            The employee must change this password during their first login.
                        </p>
                    </div>

                    {/* Job Title */}
                    <div>
                        <label className={labelClass}>
                            Job Designation
                        </label>

                        <div className="relative">
                            <Briefcase size={18} className="absolute left-3 top-3.5 text-slate-500 pointer-events-none" />

                            <select
                                name="jobTitle"
                                value={form.jobTitle}
                                onChange={handleChange}
                                required
                                className={`${inputClass} pl-10`}
                            >
                                <option value="" disabled>
                                    Select job designation
                                </option>

                                <option value="Software Developer">
                                    Software Developer
                                </option>

                                <option value="Manager">
                                    Manager
                                </option>

                                <option value="Security Analyst">
                                    Security Analyst
                                </option>

                                <option value="HR Executive">
                                    HR Executive
                                </option>

                            </select>
                        </div>
                    </div>

                    {/* Department */}
                    <div>
                        <label className={labelClass}>
                            Department
                        </label>

                        <div className="relative">
                            <Building2 size={18} className="absolute left-3 top-3.5 text-slate-500 pointer-events-none" />

                            <select
                                name="department"
                                value={form.department}
                                onChange={handleChange}
                                required
                                className={`${inputClass} pl-10`}
                            >
                                <option value="" disabled>
                                    Select department
                                </option>

                                <option value="Engineering">Engineering</option>
                                <option value="Management">Management</option>
                                <option value="Security">Security</option>
                                <option value="Human Resources">Human Resources</option>
                                <option value="Finance">Finance</option>
                                <option value="Operations">Operations</option>

                            </select>
                        </div>
                    </div>

                    {/* Authentication Role */}
                    <div>
                        <label className={labelClass}>
                            Authentication Role
                        </label>

                        <div className="bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-cyan-400 text-sm">
                            EMPLOYEE
                        </div>

                        <p className="text-xs text-slate-500 mt-2">
                            Job designation and department determine functional access permissions.
                        </p>
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-semibold rounded-lg py-3 transition"
                    >

                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Creating Employee...
                            </>
                        ) : (
                            <>
                                <UserPlus size={18} />
                                Create Employee
                            </>
                        )}

                    </button>

                </form>

            </div>

            {/* EMPLOYEE ACCOUNT MANAGEMENT */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 mb-8">

                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">

                    <div className="flex items-center gap-3">

                        <Users size={22} className="text-cyan-400" />

                        <div>
                            <h2 className="text-lg font-semibold text-white">
                                Employee Account Management
                            </h2>

                            <p className="text-xs text-slate-400">
                                View account status and manage blocked employees
                            </p>
                        </div>

                    </div>

                    <button
                        onClick={fetchEmployees}
                        disabled={employeesLoading}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 transition disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={employeesLoading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>

                </div>

                {/* Employee Count */}
                <div className="flex flex-wrap gap-3 mb-6">

                    <div className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-3">
                        <p className="text-xs text-slate-500">
                            Total Employees
                        </p>
                        <p className="text-xl font-semibold text-white">
                            {employees.length}
                        </p>
                    </div>

                    <div className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-3">
                        <p className="text-xs text-slate-500">
                            Active
                        </p>
                        <p className="text-xl font-semibold text-emerald-400">
                            {employees.filter(e => e.status === "ACTIVE").length}
                        </p>
                    </div>

                    <div className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-3">
                        <p className="text-xs text-slate-500">
                            Blocked
                        </p>
                        <p className="text-xl font-semibold text-red-400">
                            {employees.filter(e => e.status === "BLOCKED").length}
                        </p>
                    </div>

                </div>

                {/* Employee Loading */}
                {employeesLoading && (
                    <div className="flex justify-center items-center gap-2 py-10 text-cyan-400">
                        <Loader2 size={22} className="animate-spin" />
                        Loading employees...
                    </div>
                )}

                {/* Employee List Error */}
                {!employeesLoading && listError && (
                    <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                        {listError}
                    </div>
                )}

                {/* Employee Table */}
                {!employeesLoading && !listError && (

                    <div className="overflow-x-auto">

                        <table className="w-full text-sm text-left">

                            <thead className="text-xs uppercase text-slate-500 bg-slate-950">
                                <tr>
                                    <th className="px-4 py-4">Employee</th>
                                    <th className="px-4 py-4">Email</th>
                                    <th className="px-4 py-4">Designation</th>
                                    <th className="px-4 py-4">Department</th>
                                    <th className="px-4 py-4">Status</th>
                                    <th className="px-4 py-4">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-800">

                                {employees.map((employee) => (

                                    <tr
                                        key={employee.username}
                                        className="hover:bg-slate-800/40 transition"
                                    >

                                        <td className="px-4 py-4">
                                            <div className="font-medium text-white">
                                                {employee.displayName}
                                            </div>
                                            <div className="text-xs text-slate-500">
                                                @{employee.username}
                                            </div>
                                        </td>

                                        <td className="px-4 py-4 text-slate-400">
                                            {employee.email}
                                        </td>

                                        <td className="px-4 py-4 text-slate-300">
                                            {employee.jobTitle || "-"}
                                        </td>

                                        <td className="px-4 py-4 text-slate-300">
                                            {employee.department || "-"}
                                        </td>

                                        <td className="px-4 py-4">

                                            <span className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-medium ${getStatusStyle(employee.status)}`}>
                                                {employee.status}
                                            </span>

                                        </td>

                                        <td className="px-4 py-4">

                                            {employee.status === "BLOCKED" ? (

                                                <button
                                                    onClick={() => handleUnblock(employee.username)}
                                                    disabled={unblockingUser === employee.username}
                                                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 disabled:opacity-50 transition"
                                                >

                                                    {unblockingUser === employee.username ? (
                                                        <>
                                                            <Loader2 size={15} className="animate-spin" />
                                                            Unblocking...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Unlock size={15} />
                                                            Unblock
                                                        </>
                                                    )}

                                                </button>

                                            ) : (

                                                <span className="text-xs text-slate-500">
                                                    No action required
                                                </span>

                                            )}

                                        </td>

                                    </tr>

                                ))}

                                {employees.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan="6"
                                            className="text-center py-10 text-slate-500"
                                        >
                                            No employee accounts found.
                                        </td>
                                    </tr>
                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

            {/* Account Information */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">

                <h3 className="text-sm font-semibold text-white mb-2">
                    Account Information
                </h3>

                <ul className="text-xs text-slate-400 space-y-2">
                    <li>• Employee accounts are created by Admin.</li>
                    <li>• Passwords are encrypted using BCrypt before storage.</li>
                    <li>• All employee accounts receive the EMPLOYEE authentication role.</li>
                    <li>• Job designation and department are stored separately.</li>
                    <li>• Newly created employees must change their password at first login.</li>
                    <li>• Blocked accounts can only be unblocked by an administrator.</li>
                    <li>• Employees must log in again after their account is unblocked.</li>
                </ul>

            </div>

        </div>
    );
}
