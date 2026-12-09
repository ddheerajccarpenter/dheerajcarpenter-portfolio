"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { CACHE_TAGS } from "@/lib/constants";
import { contactFormSchema } from "@/lib/validators";
import { ZodError } from "zod";

const recentSubmissions = new Map<string, number>();

export async function submitContactForm(formData: { name: string; email: string; subject?: string; message: string; hp?: string }) {
  try {
    // Validate inputs
    const validated = contactFormSchema.parse(formData);

    // Bot honeypot check: If the hidden honeypot field is filled, silently discard
    if (validated.hp && validated.hp.trim().length > 0) {
      return { success: true, error: null };
    }

    const emailKey = validated.email.trim().toLowerCase();
    const now = Date.now();
    const lastSentAt = recentSubmissions.get(emailKey);
    if (lastSentAt && now - lastSentAt < 60_000) {
      return { success: false, error: "Please wait a minute before sending another message." };
    }

    const supabase = await createClient();
    const { error } = await supabase
      .from("contact_submissions")
      .insert({
        name: validated.name,
        email: validated.email,
        subject: validated.subject || "",
        message: validated.message,
      });

    if (error) {
      console.error("Contact form submission error:", error.message);
      return { success: false, error: "Unable to send your message right now. Please try again later." };
    }

    recentSubmissions.set(emailKey, now);
    if (recentSubmissions.size > 200) {
      for (const [k, ts] of recentSubmissions.entries()) {
        if (now - ts >= 60_000) recentSubmissions.delete(k);
      }
    }

    revalidateTag(CACHE_TAGS.SUBMISSIONS);
    revalidatePath("/dc/messages");
    revalidatePath("/dc");

    return { success: true, error: null };
  } catch (err) {
    if (err instanceof ZodError) {
      return { success: false, error: err.errors[0]?.message || "Validation error" };
    }
    console.error("Unexpected contact form error:", err);
    return { success: false, error: "An unexpected error occurred" };
  }
}
