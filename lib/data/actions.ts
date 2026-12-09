"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidateTag, revalidatePath } from "next/cache";
import { CACHE_TAGS } from "@/lib/constants";
import { requireAdmin } from "@/lib/auth";
import {
  homeContentSchema,
  aboutContentSchema,
  skillSchema,
  experienceSchema,
  projectSchema,
  socialLinkSchema,
  siteSettingsSchema,
  seoMetadataSchema,
  certificationSchema,
  testimonialSchema,
  serviceOfferingSchema,
  blogPostSchema,
  adminNoteSchema,
  publicNotificationSchema,
  profileRoleSchema,
} from "@/lib/validators";
import type {
  HomeContent,
  AboutContent,
  SiteSettings,
  SeoMetadata,
} from "@/types/database";

export async function updateHomeContent(data: Partial<HomeContent>) {
  await requireAdmin();
  const payload = homeContentSchema.partial().parse(data);
  const supabase = await createClient();
  const { error } = await supabase
    .from("home_content")
    .update(payload)
    .eq("id", 1);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.HOME);
  revalidatePath("/");
  revalidatePath("/dc/content");
  await logAuditAction("Updated Home Content", "content", "Updated hero / homepage copy");
}

export async function updateAboutContent(data: Partial<AboutContent>) {
  await requireAdmin();
  const payload = aboutContentSchema.partial().parse(data);
  const supabase = await createClient();
  const { error } = await supabase
    .from("about_content")
    .update(payload)
    .eq("id", 1);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.ABOUT);
  revalidatePath("/about");
  revalidatePath("/");
  revalidatePath("/llms-full.txt");
  revalidatePath("/dc/about");
  revalidatePath("/dc/content");
  await logAuditAction("Updated About Content", "content", "Updated biography & overview");
}

export async function createSkill(data: { name: string; category: string; proficiency: number | null; order: number }) {
  await requireAdmin();
  const payload = skillSchema.parse(data);
  const supabase = await createClient();
  const { data: row, error } = await supabase.from("skills").insert(payload).select().single();
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.SKILLS);
  revalidatePath("/dc/skills");
  revalidatePath("/skills");
  revalidatePath("/about");
  revalidatePath("/");
  revalidatePath("/llms-full.txt");
  await logAuditAction("Created Skill", "skills", `Added skill "${payload.name}"`);
  return row;
}

export async function updateSkill(id: string, data: { name?: string; category?: string; proficiency?: number | null; order?: number }) {
  await requireAdmin();
  const payload = skillSchema.partial().parse(data);
  const supabase = await createClient();
  const { error } = await supabase.from("skills").update(payload).eq("id", id);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.SKILLS);
  revalidatePath("/dc/skills");
  revalidatePath("/skills");
  revalidatePath("/about");
  revalidatePath("/");
  revalidatePath("/llms-full.txt");
  await logAuditAction("Updated Skill", "skills", `Updated skill ID ${id}`);
}

export async function deleteSkill(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("skills").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.SKILLS);
  revalidatePath("/dc/skills");
  revalidatePath("/skills");
  revalidatePath("/about");
  revalidatePath("/");
  revalidatePath("/llms-full.txt");
  await logAuditAction("Deleted Skill", "skills", `Deleted skill ID ${id}`);
}

export async function createExperience(data: {
  type: string; role: string; organization: string; location: string | null;
  start_date: string; end_date: string | null; current: boolean;
  description: string; url: string | null; order: number; published: boolean;
}) {
  await requireAdmin();
  const payload = experienceSchema.parse(data);
  const supabase = await createClient();
  const { data: row, error } = await supabase.from("experience").insert(payload).select().single();
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.EXPERIENCE);
  revalidatePath("/experience");
  revalidatePath("/about");
  revalidatePath("/");
  revalidatePath("/dc/experience");
  await logAuditAction("Created Experience", "content", `Added ${payload.role} at ${payload.organization}`);
  return row;
}

export async function updateExperience(id: string, data: Record<string, unknown>) {
  await requireAdmin();
  const payload = experienceSchema.partial().parse(data);
  const supabase = await createClient();
  const { error } = await supabase.from("experience").update(payload).eq("id", id);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.EXPERIENCE);
  revalidatePath("/experience");
  revalidatePath("/about");
  revalidatePath("/");
  revalidatePath("/dc/experience");
  await logAuditAction("Updated Experience", "content", `Updated experience entry ID ${id}`);
}

export async function deleteExperience(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("experience").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.EXPERIENCE);
  revalidatePath("/experience");
  revalidatePath("/about");
  revalidatePath("/");
  revalidatePath("/dc/experience");
  await logAuditAction("Deleted Experience", "content", `Deleted experience entry ID ${id}`);
}

export async function createProject(data: {
  slug: string; title: string; summary: string; description: string;
  cover_url: string | null; gallery: string[]; tags: string[];
  live_url: string | null; source_url: string | null;
  featured: boolean; published: boolean; order: number;
}) {
  await requireAdmin();
  const payload = projectSchema.parse(data);
  const supabase = await createClient();
  const { data: row, error } = await supabase.from("projects").insert(payload).select().single();
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.PROJECTS);
  revalidatePath("/projects");
  revalidatePath(`/projects/${payload.slug}`);
  revalidatePath("/dc/projects");
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  revalidatePath("/llms-full.txt");
  await logAuditAction("Created Project", "projects", `Added project "${payload.title}"`);
  return row;
}

export async function updateProject(id: string, data: Record<string, unknown>) {
  await requireAdmin();
  const payload = projectSchema.partial().parse(data);
  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("projects")
    .update(payload)
    .eq("id", id)
    .select("slug")
    .maybeSingle();
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.PROJECTS);
  revalidatePath("/projects");
  if (row?.slug) revalidatePath(`/projects/${row.slug}`);
  revalidatePath("/dc/projects");
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  revalidatePath("/llms-full.txt");
  await logAuditAction("Updated Project", "projects", `Updated project ID ${id}`);
}

export async function deleteProject(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data: existing } = await supabase.from("projects").select("slug").eq("id", id).maybeSingle();
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.PROJECTS);
  revalidatePath("/projects");
  if (existing?.slug) revalidatePath(`/projects/${existing.slug}`);
  revalidatePath("/dc/projects");
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  revalidatePath("/llms-full.txt");
  await logAuditAction("Deleted Project", "projects", `Deleted project ID ${id}`);
}

export async function createSocialLink(data: { platform: string; label: string; url: string; order: number }) {
  await requireAdmin();
  const payload = socialLinkSchema.parse(data);
  const supabase = await createClient();
  const { data: row, error } = await supabase.from("social_links").insert(payload).select().single();
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.SOCIAL);
  revalidatePath("/contact");
  revalidatePath("/dc/settings");
  revalidatePath("/dc/content");
  revalidatePath("/", "layout");
  revalidatePath("/llms.txt");
  revalidatePath("/llms-full.txt");
  await logAuditAction("Created Social Link", "settings", `Added ${payload.platform} link`);
  return row;
}

export async function updateSocialLink(id: string, data: Record<string, unknown>) {
  await requireAdmin();
  const payload = socialLinkSchema.partial().parse(data);
  const supabase = await createClient();
  const { error } = await supabase.from("social_links").update(payload).eq("id", id);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.SOCIAL);
  revalidatePath("/contact");
  revalidatePath("/dc/settings");
  revalidatePath("/dc/content");
  revalidatePath("/", "layout");
  revalidatePath("/llms.txt");
  revalidatePath("/llms-full.txt");
  await logAuditAction("Updated Social Link", "settings", `Updated social link ID ${id}`);
}

export async function deleteSocialLink(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("social_links").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.SOCIAL);
  revalidatePath("/contact");
  revalidatePath("/dc/settings");
  revalidatePath("/dc/content");
  revalidatePath("/", "layout");
  revalidatePath("/llms.txt");
  revalidatePath("/llms-full.txt");
  await logAuditAction("Deleted Social Link", "settings", `Deleted social link ID ${id}`);
}

export async function markSubmissionRead(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("contact_submissions")
    .update({ is_read: true })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.SUBMISSIONS);
}

export async function deleteSubmission(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error, count } = await supabase
    .from("contact_submissions")
    .delete({ count: "exact" })
    .eq("id", id);
  if (error) throw new Error(error.message);
  if (count === 0) throw new Error("Could not delete message. Check RLS policies.");
  revalidateTag(CACHE_TAGS.SUBMISSIONS);
}

export async function updateSiteSettings(data: Partial<SiteSettings>) {
  await requireAdmin();
  const parsed = siteSettingsSchema.partial().parse(data);
  const supabase = await createClient();

  const payload = {
    ...parsed,
    ...(data.contact_email !== undefined
      ? { contact_email: data.contact_email ? data.contact_email.trim() || null : null }
      : {}),
  };

  const { error } = await supabase
    .from("site_settings")
    .upsert({ id: 1, ...payload }, { onConflict: "id" });

  if (error) {
    console.error("Error updating site_settings:", error);
    throw new Error(error.message);
  }

  revalidateTag(CACHE_TAGS.SETTINGS);
  revalidatePath("/", "layout");
  revalidatePath("/dc/settings");
  await logAuditAction("Updated Site Settings", "settings", "Updated global site settings");
}

export async function upsertSeoMetadata(data: Partial<SeoMetadata> & { page_key: string }) {
  await requireAdmin();
  const payload = seoMetadataSchema.parse(data);
  const supabase = await createClient();
  const { error } = await supabase
    .from("seo_metadata")
    .upsert(payload, { onConflict: "page_key" });
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.SEO);
  revalidatePath("/dc/seo");
  revalidatePath("/", "layout");
  const routeMap: Record<string, string> = {
    home: "/",
    about: "/about",
    skills: "/skills",
    services: "/services",
    projects: "/projects",
    experience: "/experience",
    certifications: "/certifications",
    blog: "/blog",
    contact: "/contact",
  };
  if (routeMap[payload.page_key]) {
    revalidatePath(routeMap[payload.page_key]);
  }
  await logAuditAction("Updated SEO Metadata", "settings", `Updated SEO metadata for "${payload.page_key}"`);
}

export async function updateResumeInSettings(url: string | null, filename: string | null) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("site_settings")
    .update({ resume_url: url, resume_filename: filename, resume_updated_at: url ? new Date().toISOString() : null })
    .eq("id", 1);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.SETTINGS);
  revalidatePath("/", "layout");
  revalidatePath("/contact");
  revalidatePath("/about");
  revalidatePath("/dc/content");
  await logAuditAction("Updated Resume", "content", url ? `Uploaded resume "${filename || "PDF"}"` : "Removed resume");
}

export async function createCertification(data: {
  title: string; issuer: string; issue_date: string | null;
  credential_link: string | null; certificate_path: string | null;
  published: boolean; order: number;
}) {
  await requireAdmin();
  const payload = certificationSchema.parse(data);
  const supabase = await createClient();
  const { data: row, error } = await supabase.from("certifications").insert(payload).select().single();
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.CERTIFICATIONS);
  revalidatePath("/certifications");
  revalidatePath("/dc/certifications");
  revalidatePath("/dc/content");
  revalidatePath("/");
  await logAuditAction("Created Certification", "content", `Added certification "${payload.title}"`);
  return row;
}

export async function updateCertification(id: string, data: Record<string, unknown>) {
  await requireAdmin();
  const payload = certificationSchema.partial().parse(data);
  const supabase = await createClient();
  const { error } = await supabase.from("certifications").update(payload).eq("id", id);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.CERTIFICATIONS);
  revalidatePath("/certifications");
  revalidatePath("/dc/certifications");
  revalidatePath("/dc/content");
  revalidatePath("/");
}

export async function deleteCertification(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("certifications").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.CERTIFICATIONS);
  revalidatePath("/certifications");
  revalidatePath("/dc/certifications");
  revalidatePath("/dc/content");
  revalidatePath("/");
}

export async function updateProfileRole(id: string, role: string) {
  const session = await requireAdmin();
  const validRole = profileRoleSchema.parse(role);
  if (session.id === id) {
    throw new Error("You cannot modify your own administrator role.");
  }
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ role: validRole }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/dc/users");
  await logAuditAction("Updated User Role", "security", `Updated user ${id} role to ${validRole}`);
}

export async function deleteProfile(id: string) {
  const session = await requireAdmin();
  if (session.id === id) {
    throw new Error("You cannot delete your own administrator account.");
  }
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/dc/users");
  await logAuditAction("Deleted User Profile", "security", `Deleted profile ID ${id}`);
}

export async function deleteStorageFile(bucket: string, filename: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.storage.from(bucket).remove([filename]);
  if (error) throw new Error(error.message);
}

export async function createTestimonial(data: {
  quote: string; author_name: string; author_role: string;
  company?: string | null; avatar_url?: string | null;
  featured: boolean; order: number;
}) {
  await requireAdmin();
  const payload = testimonialSchema.parse(data);
  const supabase = await createClient();
  const { data: row, error } = await supabase.from("testimonials").insert(payload).select().single();
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.TESTIMONIALS);
  revalidatePath("/testimonials");
  revalidatePath("/about");
  revalidatePath("/dc/testimonials");
  revalidatePath("/");
  await logAuditAction("Created Testimonial", "testimonials", `Added testimonial from ${payload.author_name}`);
  return row;
}

export async function updateTestimonial(id: string, data: Record<string, unknown>) {
  await requireAdmin();
  const payload = testimonialSchema.partial().parse(data);
  const supabase = await createClient();
  const { error } = await supabase.from("testimonials").update(payload).eq("id", id);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.TESTIMONIALS);
  revalidatePath("/testimonials");
  revalidatePath("/about");
  revalidatePath("/dc/testimonials");
  revalidatePath("/");
  await logAuditAction("Updated Testimonial", "testimonials", `Updated testimonial ID ${id}`);
}

export async function deleteTestimonial(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("testimonials").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.TESTIMONIALS);
  revalidatePath("/testimonials");
  revalidatePath("/about");
  revalidatePath("/dc/testimonials");
  revalidatePath("/");
  await logAuditAction("Deleted Testimonial", "testimonials", `Deleted testimonial ID ${id}`);
}

export async function createServiceOffering(data: {
  title: string; tagline: string; description: string;
  deliverables: string[]; price_range?: string | null;
  icon?: string | null; active: boolean; order: number;
}) {
  await requireAdmin();
  const payload = serviceOfferingSchema.parse(data);
  const supabase = await createClient();
  const { data: row, error } = await supabase.from("service_offerings").insert(payload).select().single();
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.SERVICES);
  revalidatePath("/services");
  revalidatePath("/dc/services");
  revalidatePath("/");
  await logAuditAction("Created Service Offering", "services", `Added service "${payload.title}"`);
  return row;
}

export async function updateServiceOffering(id: string, data: Record<string, unknown>) {
  await requireAdmin();
  const payload = serviceOfferingSchema.partial().parse(data);
  const supabase = await createClient();
  const { error } = await supabase.from("service_offerings").update(payload).eq("id", id);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.SERVICES);
  revalidatePath("/services");
  revalidatePath("/dc/services");
  revalidatePath("/");
  await logAuditAction("Updated Service Offering", "services", `Updated service ID ${id}`);
}

export async function deleteServiceOffering(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("service_offerings").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.SERVICES);
  revalidatePath("/services");
  revalidatePath("/dc/services");
  revalidatePath("/");
  await logAuditAction("Deleted Service Offering", "services", `Deleted service ID ${id}`);
}

export async function createBlogPost(data: {
  slug: string; title: string; excerpt: string; content: string;
  cover_url?: string | null; tags: string[]; reading_time_minutes: number;
  published: boolean; featured: boolean; published_at?: string | null;
}) {
  await requireAdmin();
  const payload = blogPostSchema.parse(data);
  const supabase = await createClient();
  const { data: row, error } = await supabase.from("blog_posts").insert(payload).select().single();
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.POSTS);
  revalidatePath("/blog");
  revalidatePath(`/blog/${payload.slug}`);
  revalidatePath("/dc/posts");
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms-full.txt");
  await logAuditAction("Created Blog Post", "posts", `Created post "${payload.title}"`);
  return row;
}

export async function updateBlogPost(id: string, data: Record<string, unknown>) {
  await requireAdmin();
  const payload = blogPostSchema.partial().parse(data);
  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("blog_posts")
    .update(payload)
    .eq("id", id)
    .select("slug")
    .maybeSingle();
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.POSTS);
  revalidatePath("/blog");
  if (row?.slug) revalidatePath(`/blog/${row.slug}`);
  revalidatePath("/dc/posts");
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms-full.txt");
  await logAuditAction("Updated Blog Post", "posts", `Updated blog post ID ${id}`);
}

export async function deleteBlogPost(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data: existing } = await supabase.from("blog_posts").select("slug").eq("id", id).maybeSingle();
  const { error } = await supabase.from("blog_posts").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.POSTS);
  revalidatePath("/blog");
  if (existing?.slug) revalidatePath(`/blog/${existing.slug}`);
  revalidatePath("/dc/posts");
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms-full.txt");
  await logAuditAction("Deleted Blog Post", "posts", `Deleted blog post ID ${id}`);
}

export async function logAuditAction(
  action: string,
  module: "projects" | "content" | "settings" | "security" | "messages" | "testimonials" | "services" | "posts" | "notes" | "skills",
  details: string
) {
  try {
    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();
    const userEmail = userData?.user?.email || "admin@system.local";
    await supabase.from("audit_logs").insert({
      action,
      module,
      details,
      user_email: userEmail,
    });
    revalidateTag(CACHE_TAGS.AUDIT_LOGS);
  } catch (err) {
    console.error("Failed to log audit action:", err);
  }
}

export async function clearAuditLogs() {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("audit_logs").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.AUDIT_LOGS);
}

export async function createAdminNote(data: {
  title: string; content: string; pinned: boolean; completed: boolean; color?: string | null; image_url?: string | null;
}) {
  await requireAdmin();
  const payload = adminNoteSchema.parse(data);
  const supabase = await createClient();
  const { data: row, error } = await supabase.from("admin_notes").insert(payload).select().single();
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.NOTES);
  revalidatePath("/notes");
  revalidatePath("/dc/notes");
  revalidatePath("/dc");
  await logAuditAction("Created Admin Note", "notes", `Added note "${payload.title}"`);
  return row;
}

export async function updateAdminNote(id: string, data: Record<string, unknown>) {
  await requireAdmin();
  const payload = adminNoteSchema.partial().parse(data);
  const supabase = await createClient();
  const { error } = await supabase.from("admin_notes").update(payload).eq("id", id);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.NOTES);
  revalidatePath("/notes");
  revalidatePath("/dc/notes");
  revalidatePath("/dc");
}

export async function deleteAdminNote(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("admin_notes").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidateTag(CACHE_TAGS.NOTES);
  revalidatePath("/notes");
  revalidatePath("/dc/notes");
  revalidatePath("/dc");
}

export async function exportDatabaseContent() {
  await requireAdmin();
  const supabase = await createClient();

  const [
    { data: siteSettings },
    { data: homeContent },
    { data: aboutContent },
    { data: skills },
    { data: experience },
    { data: projects },
    { data: socialLinks },
    { data: certifications },
    { data: seoMetadata },
    { data: testimonials },
    { data: services },
    { data: posts },
    { data: notes },
  ] = await Promise.all([
    supabase.from("site_settings").select("*"),
    supabase.from("home_content").select("*"),
    supabase.from("about_content").select("*"),
    supabase.from("skills").select("*"),
    supabase.from("experience").select("*"),
    supabase.from("projects").select("*"),
    supabase.from("social_links").select("*"),
    supabase.from("certifications").select("*"),
    supabase.from("seo_metadata").select("*"),
    supabase.from("testimonials").select("*"),
    supabase.from("service_offerings").select("*"),
    supabase.from("blog_posts").select("*"),
    supabase.from("admin_notes").select("*"),
  ]);

  return {
    exported_at: new Date().toISOString(),
    site_settings: siteSettings || [],
    home_content: homeContent || [],
    about_content: aboutContent || [],
    skills: skills || [],
    experience: experience || [],
    projects: projects || [],
    social_links: socialLinks || [],
    certifications: certifications || [],
    seo_metadata: seoMetadata || [],
    testimonials: testimonials || [],
    services: services || [],
    blog_posts: posts || [],
    admin_notes: notes || [],
  };
}

export async function createPublicNotification(data: {
  title: string;
  message: string;
  type: "info" | "announcement" | "alert" | "success";
  active: boolean;
}) {
  await requireAdmin();
  const payload = publicNotificationSchema.parse(data);
  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("public_notifications")
    .insert(payload)
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidateTag(CACHE_TAGS.NOTIFICATIONS);
  revalidatePath("/", "layout");
  revalidatePath("/dc/notifications");
  await logAuditAction("Created Notification", "content", `Broadcasted: "${payload.title}"`);
  return row;
}

export async function updatePublicNotification(id: string, data: Record<string, unknown>) {
  await requireAdmin();
  const payload = publicNotificationSchema.partial().parse(data);
  const supabase = await createClient();
  const { error } = await supabase
    .from("public_notifications")
    .update(payload)
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidateTag(CACHE_TAGS.NOTIFICATIONS);
  revalidatePath("/", "layout");
  revalidatePath("/dc/notifications");
  await logAuditAction("Updated Notification", "content", `Updated notification ID ${id}`);
}

export async function deletePublicNotification(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("public_notifications")
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidateTag(CACHE_TAGS.NOTIFICATIONS);
  revalidatePath("/", "layout");
  revalidatePath("/dc/notifications");
  await logAuditAction("Deleted Notification", "content", `Deleted notification ID ${id}`);
}

export async function purgeAllCache() {
  await requireAdmin();
  try {
    // Purge every cache tag across the application
    Object.values(CACHE_TAGS).forEach((tag) => {
      try {
        revalidateTag(tag);
      } catch (err) {
        console.warn(`Could not revalidate tag ${tag}:`, err);
      }
    });

    // Revalidate all key paths
    revalidatePath("/", "layout");
    revalidatePath("/about");
    revalidatePath("/projects");
    revalidatePath("/blog");
    revalidatePath("/experience");
    revalidatePath("/skills");
    revalidatePath("/services");
    revalidatePath("/certifications");
    revalidatePath("/testimonials");
    revalidatePath("/notes");
    revalidatePath("/faq");
    revalidatePath("/contact");
    revalidatePath("/sitemap.xml");
    revalidatePath("/llms.txt");
    revalidatePath("/llms-full.txt");
    revalidatePath("/dc");

    await logAuditAction("Purged System Cache", "settings", "Executed global edge & ISR cache purge");
    return { success: true, timestamp: new Date().toISOString() };
  } catch (err) {
    console.error("Failed to purge cache:", err);
    throw new Error("Failed to purge system cache");
  }
}

export async function testDatabaseHealth() {
  await requireAdmin();
  const startTime = performance.now();
  try {
    const supabase = await createClient();
    const { count: projectCount, error: projErr } = await supabase
      .from("projects")
      .select("*", { count: "exact", head: true });

    if (projErr) throw new Error(projErr.message);

    const latency = Math.round(performance.now() - startTime);

    return {
      status: "healthy" as const,
      latencyMs: latency,
      timestamp: new Date().toISOString(),
      projectCount: projectCount ?? 0,
      supabaseConnected: true,
    };
  } catch (err) {
    const latency = Math.round(performance.now() - startTime);
    return {
      status: "degraded" as const,
      latencyMs: latency,
      timestamp: new Date().toISOString(),
      error: err instanceof Error ? err.message : "Unknown database error",
      supabaseConnected: false,
    };
  }
}

export async function toggleNoteStatus(id: string, completed: boolean) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("admin_notes")
    .update({ completed, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidateTag(CACHE_TAGS.NOTES);
  revalidatePath("/dc");
  revalidatePath("/dc/notes");
  revalidatePath("/notes");
}
