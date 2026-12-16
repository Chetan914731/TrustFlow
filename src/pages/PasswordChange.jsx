
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, LockKeyhole, Eye, EyeOff } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function PasswordChange() {
    const navigate = useNavigate();
    const { completePasswordChange } = useAuth();

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPasswords, setShowPasswords] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setError("");

        if (newPassword.length < 8 || newPassword.length > 100) {
            setError("New password must contain 8 to 100 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("New passwords do not match.");
            return;
        }

        if (currentPassword === newPassword) {
            setError("New password must be different from the current password.");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/auth/change-password", {
                currentPassword,
                newPassword
            });

            if (response.data?.mustChangePassword === false) {
                completePasswordChange();
                navigate("/employee-resources", { replace: true });
            } else {
                setError("Password change could not be confirmed. Please try again.");
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to change password. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">

            <form
                onSubmit={submit}
                className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl"
            >

                <div className="flex items-center gap-3 mb-7">
                    <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                        <ShieldCheck size={30} className="text-cyan-400" />
                    </div>

                    <div>
                        <h1 className="text-xl font-bold">TRUSTFLOW</h1>
                        <p className="text-xs text-slate-500">
                            Employee Security Portal
                        </p>
                    </div>
                </div>

                <div className="mb-6">
                    <div className="flex items-center gap-2 mb-2">
                        <LockKeyhole className="text-cyan-400" size={20} />
                        <h2 className="text-lg font-semibold">
                            Change Your Password
                        </h2>
                    </div>

                    <p className="text-sm text-slate-400">
                        For security reasons, you must change your initial
                        password before accessing employee resources.
                    </p>
                </div>

                {error && (
                    <div className="mb-5 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3">
                        <p className="text-sm text-red-400">{error}</p>
                    </div>
                )}

                <label className="text-sm text-slate-400">
                    Current Password
                </label>

                <input
                    type={showPasswords ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                    className="w-full mt-1 mb-4 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 outline-none focus:border-cyan-500"
                />

                <label className="text-sm text-slate-400">
                    New Password
                </label>

                <input
                    type={showPasswords ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={100}
                    required
                    className="w-full mt-1 mb-4 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 outline-none focus:border-cyan-500"
                />

                <label className="text-sm text-slate-400">
                    Confirm New Password
                </label>

                <input
                    type={showPasswords ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                    className="w-full mt-1 mb-3 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 outline-none focus:border-cyan-500"
                />

                <button
                    type="button"
                    onClick={() => setShowPasswords(!showPasswords)}
                    className="flex items-center gap-2 text-xs text-slate-400 hover:text-cyan-400 mb-6"
                >
                    {showPasswords ? <EyeOff size={15} /> : <Eye size={15} />}
                    {showPasswords ? "Hide passwords" : "Show passwords"}
                </button>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-cyan-500 text-slate-950 font-semibold py-3 hover:bg-cyan-400 disabled:opacity-50 transition"
                >
                    {loading ? "Updating Password..." : "Change Password"}
                </button>

                <p className="text-xs text-slate-600 text-center mt-5">
                    Your account security is protected by TRUSTFLOW.
                </p>

            </form>
        </div>
    );
}
