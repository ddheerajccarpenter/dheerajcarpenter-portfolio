import { getSettings, getSocialLinks } from "@/lib/data/public";
import { Container } from "@/components/layout/container";
import { ContactForm } from "@/components/public/contact-form";
import { Button, CopyEmailBadge } from "@/components/ui";
import { SkeletonWrapper } from "@/components/ui/skeleton-wrapper";
import { AnimateIn } from "@/components/ui/animate-in";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import type { Metadata } from "next";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Contact & Connect — Dheeraj Carpenter",
  description:
    "Get in touch with Dheeraj Carpenter for software development, project inquiries, engineering collaborations, or freelance opportunities.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact & Connect — Dheeraj Carpenter",
    description:
      "Get in touch with Dheeraj Carpenter for software development, project inquiries, engineering collaborations, or freelance opportunities.",
    url: "/contact",
    type: "website",
  },
};

const PLATFORM_ICONS: Record<string, string> = {
  github: "fa-brands fa-github",
  linkedin: "fa-brands fa-linkedin",
  twitter: "fa-brands fa-x-twitter",
  instagram: "fa-brands fa-instagram",
  youtube: "fa-brands fa-youtube",
  dribbble: "fa-brands fa-dribbble",
  behance: "fa-brands fa-behance",
  email: "fa-solid fa-envelope",
  website: "fa-solid fa-globe",
};

export default async function ContactPage() {
  const [settings, socialLinks] = await Promise.all([
    getSettings(),
    getSocialLinks(),
  ]);

  const contactEmail = settings?.contact_email || "dheerajcarpenter@gmail.com";
  const resumeUrl = settings?.resume_url;
  const resumeFilename = settings?.resume_filename || "Resume.pdf";

  return (
    <SkeletonWrapper pageType="contact">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Contact", url: "/contact" },
        ]}
      />
      <div className="py-16 md:py-24">
        <Container className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* Left Side: Header, Info & Channels */}
          <div className="space-y-8">
            <div className="space-y-3">
              <AnimateIn from="up" distance={16} duration={0.4} viewport={false}>
                <p className="mono-eyebrow text-muted mb-2">
                  Get In Touch
                </p>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground">
                  Contact
                </h1>
              </AnimateIn>
              <AnimateIn from="up" distance={12} delay={0.1} viewport={false}>
                <p className="prose-readable text-body sm:text-body-lg text-muted max-w-[640px] leading-relaxed">
                  Feel free to reach out for project inquiries, collaborations, or just to say hello.
                </p>
              </AnimateIn>
            </div>

            <div className="space-y-6 pt-2">
              {/* Direct Email & Resume */}
              <div className="space-y-6 pt-4 border-t border-border/80">
                {contactEmail && (
                  <div className="space-y-2">
                    <span className="text-caption font-semibold uppercase tracking-wider text-muted flex items-center gap-2">
                      <i className="fa-solid fa-envelope h-3.5 w-3.5 text-foreground opacity-80" aria-hidden="true" />
                      Direct Email
                    </span>
                    <div>
                      <CopyEmailBadge email={contactEmail} />
                    </div>
                  </div>
                )}

                {resumeUrl && (
                  <div className="space-y-3">
                    <span className="text-caption font-semibold uppercase tracking-wider text-muted flex items-center gap-2">
                      <i className="fa-solid fa-file-lines h-3.5 w-3.5 text-foreground opacity-80" aria-hidden="true" />
                      Curriculum Vitae
                    </span>
                    <Button asChild variant="secondary" size="md">
                      <a href={resumeUrl} download={resumeFilename} target="_blank" rel="noopener noreferrer">
                        Download Resume (PDF)
                        <i className="fa-solid fa-download h-4 w-4 ml-1.5 opacity-80" aria-hidden="true" />
                      </a>
                    </Button>
                  </div>
                )}
              </div>

              {/* Social Channels */}
              {socialLinks.length > 0 && (
                <div className="space-y-3 pt-6 border-t border-border/80">
                  <h3 className="mono-eyebrow text-muted">
                    Network & Profiles
                  </h3>
                  <div className="flex flex-col space-y-2.5 pt-1">
                    {socialLinks.map((link) => {
                      const iconClass = PLATFORM_ICONS[link.platform] || "fa-solid fa-globe";
                      return (
                        <a
                          key={link.id}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-small text-muted hover:text-foreground transition-all duration-180 gap-3 group px-3 py-2 rounded-xl hover:bg-surface/60 border border-transparent hover:border-border/60"
                        >
                          <i className={`${iconClass} h-4 w-4 text-muted group-hover:text-foreground shrink-0`} aria-hidden="true" />
                          <span className="font-medium group-hover:underline underline-offset-4">{link.label}</span>
                          <i className="fa-solid fa-up-right-from-square h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-foreground ml-auto" aria-hidden="true" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Side: Contact Form Framed in Geist Card */}
          <AnimateIn from="up" distance={16} delay={0.15}>
            <div className="geist-card p-6 md:p-8 rounded-2xl border border-border space-y-6">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-foreground">
                  Send a Message
                </h2>
                <p className="text-small text-muted mt-1">
                  Fill out the form below and I will respond within 24–48 hours.
                </p>
              </div>
              <ContactForm />
            </div>
          </AnimateIn>
        </Container>
      </div>
    </SkeletonWrapper>
  );
}
