import {
  getAboutContent,
  getSkills,
  getPublishedExperience,
  getFeaturedTestimonials,
  getActiveServices,
} from "@/lib/data/public";
import { Container } from "@/components/layout/container";
import { Badge, Card } from "@/components/ui";
import { Markdown } from "@/components/ui/markdown";
import { SkeletonWrapper } from "@/components/ui/skeleton-wrapper";
import { AnimateIn } from "@/components/ui/animate-in";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import type { Metadata } from "next";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "About Me — Dheeraj Carpenter | Engineering Student & Full-Stack Developer",
  description:
    "Learn about Dheeraj Carpenter, an engineering student passionate about software development, web engineering, video editing, and creative design based in India.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Dheeraj Carpenter — Engineering Student & Full-Stack Developer",
    description:
      "Learn about Dheeraj Carpenter, an engineering student passionate about software development, web engineering, video editing, and creative design.",
    url: "/about",
    type: "profile",
  },
};

export default async function AboutPage() {
  const [aboutContent, skills, experience, testimonials] = await Promise.all([
    getAboutContent(),
    getSkills(),
    getPublishedExperience(),
    getFeaturedTestimonials(),
    getActiveServices(),
  ]);

  const headline = aboutContent?.headline || "About Me";
  const bio =
    aboutContent?.bio ||
    `I am an engineering student with a deep passion for technology, coding, video editing, and creative design. I specialize in building fast, accessible web applications using TypeScript, Next.js, and modern CSS architectures.\n\nMy focus is on creating clean, intuitive interfaces that balance aesthetic restraint with high performance. Outside of writing code, I explore creative video editing, user experience design, and open-source software.`;
  const overview = aboutContent?.overview || "";
  const photoUrl = aboutContent?.photo_url;

  const skillsByCategory = skills.reduce<Record<string, typeof skills>>((acc, skill) => {
    const cat = skill.category || "General";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  const education = experience.filter((exp) => exp.type === "education");

  return (
    <SkeletonWrapper pageType="about">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "About", url: "/about" },
        ]}
      />
      <div className="py-16 md:py-24 space-y-20">
        <section aria-labelledby="about-headline">
          <Container>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-start">
              <div className="space-y-4 md:col-span-2">
                <AnimateIn from="up" distance={16} duration={0.4} viewport={false}>
                  <p className="mono-eyebrow text-muted mb-2">
                    About
                  </p>
                  <h1 id="about-headline" className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground">
                    {headline}
                  </h1>
                </AnimateIn>
                <AnimateIn from="up" distance={12} delay={0.1} viewport={false}>
                  <div className="pt-4 prose-readable leading-relaxed">
                    <Markdown content={bio} />
                  </div>
                </AnimateIn>
              </div>

              {photoUrl ? (
                <AnimateIn from="right" distance={16} delay={0.15} viewport={false}>
                  <div className="relative border border-border p-2 bg-surface rounded-2xl aspect-[4/5] w-full max-w-[320px] mx-auto md:mx-0 overflow-hidden shadow-xs">
                    <div className="relative w-full h-full overflow-hidden rounded-xl animate-grayscale-hover">
                      <img
                        src={photoUrl}
                        alt="Profile Photo"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </AnimateIn>
              ) : (
                <AnimateIn from="right" distance={16} delay={0.15} viewport={false}>
                  <div className="relative border border-border p-6 bg-surface/60 rounded-2xl aspect-[4/5] w-full max-w-[320px] mx-auto md:mx-0 flex flex-col justify-between overflow-hidden shadow-xs">
                    <div className="w-16 h-16 rounded-2xl bg-foreground text-background flex items-center justify-center font-bold text-2xl tracking-tight shadow-md">
                      DC
                    </div>
                    <div className="space-y-1">
                      <p className="font-anak-manja text-xl font-normal text-foreground">Dheeraj Carpenter</p>
                      <p className="text-caption font-mono text-muted">Engineering Student &amp; Developer</p>
                      <p className="text-[11px] text-muted/70 flex items-center gap-1 pt-1">
                        <i className="fa-solid fa-location-dot h-3 w-3" aria-hidden="true" /> India
                      </p>
                    </div>
                  </div>
                </AnimateIn>
              )}
            </div>
          </Container>
        </section>

        {overview && (
          <section className="border-t border-border/80 pt-16" aria-labelledby="personal-overview-title">
            <Container className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <AnimateIn from="up" distance={12}>
                <div className="space-y-1">
                  <p className="mono-eyebrow text-muted">
                    Overview
                  </p>
                  <h2 id="personal-overview-title" className="text-h2 font-bold tracking-tight">
                    Overview
                  </h2>
                </div>
              </AnimateIn>
              <AnimateIn from="up" distance={12} delay={0.08} className="md:col-span-2">
                <div className="notion-callout">
                  <Markdown content={overview} />
                </div>
              </AnimateIn>
            </Container>
          </section>
        )}

        <section id="skills" className="border-t border-border/80 pt-20" aria-labelledby="skills-title">
          <Container>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
              <div className="md:col-span-4 md:sticky md:top-28">
                <AnimateIn variant="slide-right" distance={20} duration={0.4} viewport>
                  <div className="space-y-1">
                    <p className="mono-eyebrow text-muted">
                      Skills &amp; Tools
                    </p>
                    <h2 id="skills-title" className="text-h2 font-bold tracking-tight">
                      Technologies
                    </h2>
                  </div>
                </AnimateIn>
              </div>
              <div className="md:col-span-8 space-y-10">
                {Object.keys(skillsByCategory).length === 0 ? (
                  <div className="border border-dashed border-border p-8 text-center text-muted rounded-2xl bg-surface/30">
                    No skills entered yet.
                  </div>
                ) : (
                  Object.entries(skillsByCategory).map(([category, items], catIndex) => (
                    <AnimateIn key={category} variant="fade-rise" distance={20} duration={0.38} staggerIndex={catIndex} viewport viewportAmount={0.05}>
                      <div className="space-y-4">
                        <h3 className="mono-eyebrow text-foreground border-b border-border/80 pb-2">
                          {category}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {items.map((skill) => (
                            <Badge key={skill.id} variant="pill" className="text-small py-1.5 px-4 badge-breathe">
                              {skill.name}
                              {skill.proficiency !== null && (
                                <span className="ml-1.5 text-caption opacity-60 font-mono">{skill.proficiency}%</span>
                              )}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </AnimateIn>
                  ))
                )}
              </div>
            </div>
          </Container>
        </section>

        {testimonials.length > 0 && (
          <section className="border-t border-border/80 pt-16" aria-labelledby="about-testimonials-title">
            <Container className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <AnimateIn from="up" distance={12}>
                <div className="space-y-1">
                  <p className="mono-eyebrow text-muted">
                    Testimonials
                  </p>
                  <h2 id="about-testimonials-title" className="text-h2 font-bold tracking-tight">
                    What People Say
                  </h2>
                </div>
              </AnimateIn>
              <div className="md:col-span-2 space-y-6">
                {testimonials.map((t, index) => (
                  <AnimateIn key={t.id} from="up" distance={14} staggerIndex={index}>
                    <Card className="p-6 md:p-7 flex flex-col justify-between space-y-4">
                      <p className="text-body-lg italic text-muted prose-readable leading-relaxed">
                        &ldquo;{t.quote}&rdquo;
                      </p>
                      <div className="flex items-center space-x-3.5 pt-4 border-t border-border">
                        {t.avatar_url ? (
                          <img
                            src={t.avatar_url}
                            alt={t.author_name}
                            className="h-9 w-9 rounded-full object-cover border border-border shrink-0"
                          />
                        ) : (
                          <div className="h-9 w-9 rounded-full bg-surface-overlay border border-border flex items-center justify-center font-bold text-caption text-foreground shrink-0">
                            {t.author_name.charAt(0)}
                          </div>
                        )}
                        <div>
                          <p className="text-small font-bold text-foreground">{t.author_name}</p>
                          <p className="text-caption text-muted">{t.company ? `${t.author_role} @ ${t.company}` : t.author_role}</p>
                        </div>
                      </div>
                    </Card>
                  </AnimateIn>
                ))}
              </div>
            </Container>
          </section>
        )}

        <section className="border-t border-border/80 pt-16" aria-labelledby="education-title">
          <Container className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <AnimateIn from="up" distance={12}>
              <div className="space-y-1">
                <p className="mono-eyebrow text-muted">
                  Academic History
                </p>
                <h2 id="education-title" className="text-h2 font-bold tracking-tight">
                  Education
                </h2>
              </div>
            </AnimateIn>
            <div className="md:col-span-2 space-y-8">
              {education.length === 0 ? (
                <div className="space-y-8 border-l border-border/80 pl-6 relative">
                  <AnimateIn from="up" distance={14}>
                    <div className="relative">
                      <span className="absolute -left-[38px] top-1 bg-surface p-1.5 border border-border rounded-full shadow-xs timeline-dot">
                        <i className="fa-solid fa-graduation-cap h-3.5 w-3.5 text-foreground opacity-80" aria-hidden="true" />
                      </span>
                      <div className="space-y-1.5">
                        <span className="text-caption font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5 font-mono">
                          <i className="fa-solid fa-calendar h-3 w-3" aria-hidden="true" />
                          Undergraduate Degree — Present
                        </span>
                        <h3 className="text-h3 font-bold tracking-tight">
                          Bachelor of Technology (B.Tech)
                        </h3>
                        <p className="text-body font-medium text-foreground">
                          Engineering College
                        </p>
                        <p className="text-caption text-muted flex items-center gap-1">
                          <i className="fa-solid fa-location-dot h-3 w-3" aria-hidden="true" />
                          India
                        </p>
                        <p className="text-small text-muted prose-readable pt-1 leading-relaxed">
                          Pursuing undergraduate studies with an emphasis on computer engineering, full-stack software development, data structures, and modern web application architecture.
                        </p>
                      </div>
                    </div>
                  </AnimateIn>
                </div>
              ) : (
                <div className="space-y-8 border-l border-border/80 pl-6 relative">
                  {education.map((edu, index) => (
                    <AnimateIn key={edu.id} from="up" distance={14} staggerIndex={index}>
                      <div className="relative">
                        <span className="absolute -left-[38px] top-1 bg-surface p-1.5 border border-border rounded-full shadow-xs timeline-dot">
                          <i className="fa-solid fa-graduation-cap h-3.5 w-3.5 text-foreground opacity-80" aria-hidden="true" />
                        </span>
                        <div className="space-y-1.5">
                          <span className="text-caption font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5 font-mono">
                            <i className="fa-solid fa-calendar h-3 w-3" aria-hidden="true" />
                            {edu.start_date ? new Date(edu.start_date).toLocaleDateString("en-US", { year: "numeric", month: "short" }) : ""}
                            {" – "}
                            {edu.current
                              ? "Present"
                              : edu.end_date
                              ? new Date(edu.end_date).toLocaleDateString("en-US", { year: "numeric", month: "short" })
                              : ""}
                          </span>
                          <h3 className="text-h3 font-bold tracking-tight">
                            {edu.role}
                          </h3>
                          <p className="text-body font-medium text-foreground">
                            {edu.organization}
                          </p>
                          {edu.location && (
                            <p className="text-caption text-muted flex items-center gap-1">
                              <i className="fa-solid fa-location-dot h-3 w-3" aria-hidden="true" />
                              {edu.location}
                            </p>
                          )}
                          {edu.description && (
                            <p className="text-small text-muted prose-readable pt-1">
                              {edu.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </AnimateIn>
                  ))}
                </div>
              )}
            </div>
          </Container>
        </section>
      </div>
    </SkeletonWrapper>
  );
}
