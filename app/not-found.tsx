import Link from "next/link";
import { Button, Card, Badge } from "@/components/ui";
import { AnimateIn } from "@/components/ui/animate-in";

export default function NotFound() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 sm:px-6 py-16 sm:py-24 text-center">
      <div className="max-w-2xl w-full space-y-8">
        <AnimateIn variant="fade-rise" distance={16} duration={0.35} viewport={false}>
          <div className="relative mx-auto w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
            <div className="absolute inset-0 rounded-3xl bg-surface border border-border flex items-center justify-center shadow-sm">
              <i className="fa-solid fa-file-circle-question h-12 w-12 text-foreground/80" aria-hidden="true" />
            </div>
            <div className="absolute -top-2 -right-2">
              <Badge variant="pill" className="text-[11px] font-mono px-2.5 py-0.5 border border-border bg-foreground text-background font-bold shadow-xs">
                404
              </Badge>
            </div>
          </div>
        </AnimateIn>

        {/* Text Details */}
        <AnimateIn variant="fade-rise" distance={16} duration={0.35} delay={0.08} viewport={false}>
          <div className="space-y-3">
            <p className="font-mono text-xs uppercase tracking-widest text-muted">
              Error 404 — Page Not Found
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
              Page Not Found
            </h1>
            <p className="text-body text-muted max-w-[500px] mx-auto leading-relaxed">
              The page you are looking for has been moved, renamed, or does not exist.
            </p>
          </div>
        </AnimateIn>

        {/* Primary Action Buttons */}
        <AnimateIn variant="fade-rise" distance={16} duration={0.35} delay={0.16} viewport={false}>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button asChild variant="primary" size="lg" className="rounded-full px-6">
              <Link href="/">
                <i className="fa-solid fa-house h-4 w-4 mr-2" aria-hidden="true" />
                Return Home
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg" className="rounded-full px-6 border border-border">
              <Link href="/projects">
                <i className="fa-solid fa-briefcase h-4 w-4 mr-2" aria-hidden="true" />
                Explore Projects
              </Link>
            </Button>
          </div>
        </AnimateIn>

        {/* Helpful Destinations Grid */}
        <AnimateIn variant="fade-rise" distance={16} duration={0.35} delay={0.24} viewport={false}>
          <div className="pt-6 border-t border-border/80">
            <p className="text-caption font-semibold uppercase tracking-wider text-muted mb-4">
              Suggested Destinations
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
              <Link href="/projects" className="group">
                <Card className="p-4 bg-surface/70 hover:bg-surface border border-border hover:border-border-strong transition-all rounded-xl">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-small font-semibold text-foreground group-hover:underline">Projects</span>
                    <i className="fa-solid fa-arrow-right h-3.5 w-3.5 text-muted group-hover:text-foreground group-hover:translate-x-0.5 transition-all" aria-hidden="true" />
                  </div>
                  <p className="text-caption text-muted">Explore work, apps, and code demos.</p>
                </Card>
              </Link>

              <Link href="/blog" className="group">
                <Card className="p-4 bg-surface/70 hover:bg-surface border border-border hover:border-border-strong transition-all rounded-xl">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-small font-semibold text-foreground group-hover:underline">Articles</span>
                    <i className="fa-solid fa-book-open h-3.5 w-3.5 text-muted group-hover:text-foreground transition-colors" aria-hidden="true" />
                  </div>
                  <p className="text-caption text-muted">Engineering thoughts and notes.</p>
                </Card>
              </Link>

              <Link href="/contact" className="group">
                <Card className="p-4 bg-surface/70 hover:bg-surface border border-border hover:border-border-strong transition-all rounded-xl">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-small font-semibold text-foreground group-hover:underline">Contact</span>
                    <i className="fa-solid fa-envelope h-3.5 w-3.5 text-muted group-hover:text-foreground transition-colors" aria-hidden="true" />
                  </div>
                  <p className="text-caption text-muted">Reach out, collaborate, or say hello.</p>
                </Card>
              </Link>
            </div>
          </div>
        </AnimateIn>
      </div>
    </div>
  );
}
