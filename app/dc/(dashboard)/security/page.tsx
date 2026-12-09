"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button, Input, Card, Label } from "@/components/ui";
import { useAdminToast } from "@/components/admin/admin-toast";

export default function SecurityCenterPage() {
  const router = useRouter();
  const toast = useAdminToast();
  const [currentUser, setCurrentUser] = useState<{ id: string; email: string; lastSignIn: string } | null>(null);
  const [securityLogs, setSecurityLogs] = useState<Array<{ id: string; action: string; details: string; user_email: string; created_at: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Password reset fields
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const fetchSessionInfo = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const [{ data: { user } }, { data: logs }] = await Promise.all([
        supabase.auth.getUser(),
        supabase
          .from("audit_logs")
          .select("id, action, details, user_email, created_at")
          .eq("module", "security")
          .order("created_at", { ascending: false })
          .limit(20),
      ]);
      if (user) {
        setCurrentUser({
          id: user.id,
          email: user.email || "",
          lastSignIn: user.last_sign_in_at || new Date().toISOString(),
        });
      }
      setSecurityLogs(logs || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessionInfo();
  }, []);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    if (newPassword.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;

      setSuccessMsg("Your password has been changed successfully.");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      const error = err as Error;
      setErrorMsg(error.message || "Failed to update password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForceLogoutAll = async () => {
    const confirmed = await toast.confirm({
      title: "Sign Out All Sessions",
      message: "Are you sure you want to invalidate all active login sessions? You will be signed out of this browser as well.",
      confirmLabel: "Sign Out All",
    });
    if (!confirmed) {
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut({ scope: "global" });
      if (error) throw error;
      router.push("/dc/login");
      router.refresh();
    } catch (err) {
      const error = err as Error;
      toast.error("Failed to sign out all sessions", error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <i className="fa-solid fa-spinner h-8 w-8 animate-spin text-muted" aria-hidden="true" />
        <p className="text-caption text-muted mt-2">Loading security details...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[800px]">
      <div>
        <h1 className="text-h1 font-bold tracking-tight">Security Center</h1>
        <p className="text-small text-muted">
          Manage admin credentials, monitor session activities, and terminate device access.
        </p>
      </div>

      {successMsg && (
        <div className="border border-border p-4 rounded-sm bg-surface flex items-center space-x-3 text-small text-foreground">
          <i className="fa-solid fa-circle-check h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="border border-border p-4 rounded-sm bg-surface flex items-center space-x-3 text-small text-foreground">
          <i className="fa-solid fa-circle-exclamation h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Update Password */}
        <Card className="space-y-6">
          <div className="flex items-center space-x-2 border-b border-border pb-2">
            <i className="fa-solid fa-key h-4 w-4 text-muted" aria-hidden="true" />
            <h2 className="text-h3 font-bold">Update Password</h2>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new_password">New Password</Label>
              <Input
                id="new_password"
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm_password">Confirm New Password</Label>
              <Input
                id="confirm_password"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? (
                <>
                  <i className="fa-solid fa-spinner mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                  Updating...
                </>
              ) : (
                "Change Password"
              )}
            </Button>
          </form>
        </Card>

        {/* Session Management */}
        <Card className="space-y-6 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center space-x-2 border-b border-border pb-2">
              <i className="fa-solid fa-desktop h-4 w-4 text-muted" aria-hidden="true" />
              <h2 className="text-h3 font-bold">Active Session</h2>
            </div>

            {currentUser && (
              <div className="space-y-3 text-small">
                <p className="text-muted">
                  Logged in as: <span className="text-foreground font-semibold">{currentUser.email}</span>
                </p>
                <p className="text-muted">
                  Client ID: <span className="text-foreground font-mono text-caption">{currentUser.id}</span>
                </p>
                <p className="text-muted">
                  Last Authentication: <span className="text-foreground font-semibold">
                    {new Date(currentUser.lastSignIn).toLocaleString()}
                  </span>
                </p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-border mt-4">
            <Button
              onClick={handleForceLogoutAll}
              disabled={isSubmitting}
              className="w-full btn-primary bg-foreground text-background hover:opacity-90 flex items-center justify-center"
            >
              <i className="fa-solid fa-shield-halved mr-2 h-4 w-4" aria-hidden="true" />
              Sign Out All Devices
            </Button>
          </div>
        </Card>
      </div>

      {/* Security Logs */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-2">
          <div className="flex items-center space-x-2">
            <i className="fa-solid fa-arrows-rotate h-4 w-4 text-muted" aria-hidden="true" />
            <h2 className="text-h3 font-bold">Security Audit Log</h2>
          </div>
          <span className="text-[10px] font-bold bg-surface border border-border px-2 py-0.5 rounded-sm text-muted uppercase tracking-wider">
            Live
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-small">
            <thead>
              <tr className="border-b border-border text-muted font-bold text-[10px] uppercase tracking-wider">
                <th className="pb-3">Event</th>
                <th className="pb-3">Details</th>
                <th className="pb-3">Actor</th>
                <th className="pb-3 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {securityLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-caption text-muted">
                    No security audit events recorded yet.
                  </td>
                </tr>
              ) : (
                securityLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-surface/30 transition-colors">
                    <td className="py-3 font-semibold text-foreground">{log.action}</td>
                    <td className="py-3 text-muted">{log.details}</td>
                    <td className="py-3 text-muted font-mono text-caption">{log.user_email}</td>
                    <td className="py-3 text-right text-muted">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
