"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { markSubmissionRead, deleteSubmission } from "@/lib/data/actions";
import { Button } from "@/components/ui";
import { useAdminToast } from "@/components/admin/admin-toast";
import { cn } from "@/lib/utils";

interface Submission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export function SubmissionsTable({ submissions }: { submissions: Submission[] }) {
  const router = useRouter();
  const toast = useAdminToast();
  const [items, setItems] = useState<Submission[]>(submissions);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  useEffect(() => {
    setItems(submissions);
  }, [submissions]);

  const handleMarkRead = async (id: string) => {
    setLoadingId(id);
    try {
      await markSubmissionRead(id);
      setItems((prev) => prev.map((s) => (s.id === id ? { ...s, is_read: true } : s)));
      toast.success("Marked as read");
      router.refresh();
    } catch (err) {
      const error = err as Error;
      toast.error("Failed to mark as read", error.message);
    } finally {
      setLoadingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = await toast.confirm({
      title: "Delete Submission",
      message: "Are you sure you want to delete this submission?",
      confirmLabel: "Delete",
    });
    if (!confirmed) return;
    setLoadingId(id);
    try {
      await deleteSubmission(id);
      setItems((prev) => prev.filter((s) => s.id !== id));
      toast.success("Submission deleted");
      router.refresh();
    } catch (err) {
      const error = err as Error;
      toast.error("Failed to delete submission", error.message);
    } finally {
      setLoadingId(null);
    }
  };

  if (items.length === 0) {
    return (
      <div className="border border-dashed border-border p-12 text-center text-muted rounded-sm">
        No submissions received yet.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-border rounded-sm">
      <table className="w-full text-left border-collapse text-small">
        <thead>
          <tr className="border-b border-border bg-surface text-foreground font-semibold">
            <th className="p-4">Date</th>
            <th className="p-4">From</th>
            <th className="p-4">Subject</th>
            <th className="p-4">Message</th>
            <th className="p-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((sub) => {
            const isLoading = loadingId === sub.id;
            return (
              <tr
                key={sub.id}
                className={cn(
                  "hover:bg-surface/50 transition-colors",
                  !sub.is_read ? "font-semibold bg-surface/30" : "text-muted"
                )}
              >
                <td className="p-4 whitespace-nowrap">
                  {new Date(sub.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "2-digit",
                  })}
                </td>
                <td className="p-4">
                  <div className="text-foreground">{sub.name}</div>
                  <div className="text-caption text-muted font-normal">{sub.email}</div>
                </td>
                <td className="p-4 max-w-[200px] truncate text-foreground">
                  {sub.subject || "—"}
                </td>
                <td className="p-4 max-w-[300px] truncate" title={sub.message}>
                  {sub.message}
                </td>
                <td className="p-4 text-right space-x-2 whitespace-nowrap">
                  {!sub.is_read && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleMarkRead(sub.id)}
                      disabled={isLoading}
                      title="Mark as read"
                    >
                      {isLoading ? (
                        <i className="fa-solid fa-spinner h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <i className="fa-solid fa-envelope-open h-4 w-4 text-foreground" aria-hidden="true" />
                      )}
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(sub.id)}
                    disabled={isLoading}
                    title="Delete"
                  >
                    {isLoading ? (
                      <i className="fa-solid fa-spinner h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <i className="fa-solid fa-trash h-4 w-4 text-foreground" aria-hidden="true" />
                    )}
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}


