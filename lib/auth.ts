import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/**
 * Auth + role-checking helpers.
 *
 * Security model:
 *  - Public content is readable by anyone (RLS SELECT policy).
 *  - Admin mutations require an authenticated session whose profile row has
 *    role = 'admin'. RLS enforces this at the database; these helpers enforce
 *    it at the route boundary so unauthenticated users never reach admin UI.
 */

export type UserRole = "super_admin" | "admin" | "editor";

export interface SessionUser {
  id: string;
  email: string;
}

export interface AdminSession extends SessionUser {
  role: UserRole;
  name: string | null;
}

/**
 * Return the authenticated user, or null when there is no session.
 * Safe to call in any Server Component / Route Handler / Server Action.
 */
export const getSession = cache(async (): Promise<SessionUser | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;
  return { id: user.id, email: user.email ?? "" };
});

const ADMIN_ROLES = new Set<UserRole>(["super_admin", "admin"]);

/**
 * Return the session only if the user has a verified admin or super_admin role.
 * Cached per-request to avoid redundant network roundtrips.
 */
export const getAdminSession = cache(async (): Promise<AdminSession | null> => {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role, name")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || !profile) {
      return null;
    }

    const role = profile.role as UserRole;
    if (!ADMIN_ROLES.has(role)) {
      return null;
    }

    return {
      id: user.id,
      email: user.email ?? "",
      role,
      name: profile.name || user.email?.split("@")[0] || "Admin",
    };
  } catch (err) {
    console.error("Error in getAdminSession:", err);
    return null;
  }
});

/**
 * Guard for admin Server Components and layouts.
 * Redirects to /dc/login when the request is not from an admin.
 */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/dc/login");
  }
  return session;
}
