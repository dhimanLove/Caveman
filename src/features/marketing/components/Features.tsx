import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { KoboyoIllustration } from "@/shared/components/illustrations/KoboyoIllustration";
import { KoboyoIcon } from "@/shared/components/icons/koboyo-icon";

gsap.registerPlugin(ScrollTrigger);

const features = [
  {
    icon: <KoboyoIcon name="monitor" />,
    art: "personDebugApi" as const,
    artAlt: "hand-drawn person debugging an API",
    title: "Deep code analysis",
    desc: "Reads your actual source files - entry points, components, APIs, and config. Writes docs that match your real codebase.",
    tag: "Core",
  },
  {
    icon: <KoboyoIcon name="face-scan" />,
    art: "personApi" as const,
    artAlt: "hand-drawn person configuring an API",
    title: "Stack auto-detection",
    desc: "Detects React, Next.js, Tailwind, Prisma, tRPC, Express, Django, and more from your dependencies and file tree.",
    tag: "Detection",
  },
  {
    icon: <KoboyoIcon name="box" />,
    art: "personServer" as const,
    artAlt: "hand-drawn person configuring a server",
    title: "Package manager aware",
    desc: "Reads lockfiles to generate accurate install commands - npm, pnpm, yarn, bun. Even handles monorepo workspaces.",
    tag: "CLI",
  },
  {
    icon: <KoboyoIcon name="architect" />,
    art: "personDesignSchema" as const,
    artAlt: "hand-drawn person designing a data schema",
    title: "Architecture mapping",
    desc: "Identifies your project structure, component hierarchy, API routes, and data models. Generates accurate architecture diagrams.",
    tag: "Structure",
  },
  {
    icon: <KoboyoIcon name="database" />,
    art: "nervousFace" as const,
    artAlt: "hand-drawn expressive face for quality feedback",
    title: "Quality checks",
    desc: "Built-in README quality checker flags missing sections and suggests improvements so your docs stay complete.",
    tag: "Quality",
  },
  {
    icon: <KoboyoIcon name="face-scan" />,
    art: "faceBook" as const,
    artAlt: "hand-drawn face behind a book illustration",
    title: "12 sections",
    desc: "Installation, Usage, API Docs, License, Tech Stack, Folder Structure, Components, Features, Architecture, Security, Deployment, Testing - toggle any combination.",
    tag: "Flexible",
  },
  {
    icon: <KoboyoIcon name="architect" />,
    art: "faceTasting" as const,
    artAlt: "hand-drawn expressive face for tone and style",
    title: "Tone & style control",
    desc: "Switch between Technical, Friendly, or Enterprise tone. Choose Minimal, Standard, or Comprehensive depth. One click.",
    tag: "Custom",
  },
  {
    icon: <KoboyoIcon name="monitor" />,
    art: "personDeployRelease" as const,
    artAlt: "hand-drawn person deploying a release",
    title: "Under 90 seconds",
    desc: "Designed to turn a repository or project description into a polished README in under 90 seconds, with preview, editing, copy, and download.",
    tag: "Speed",
  },
  {
    icon: <KoboyoIcon name="database" />,
    art: "personBuildDashboard" as const,
    artAlt: "hand-drawn person building a dashboard",
    title: "GitHub deep scan",
    desc: "Traverses up to 3 directory levels and selects a bounded set of high-signal source files - components, API routes, config, and schemas - before writing.",
    tag: "Depth",
  },
];

export function Features() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!sectionRef.current) return;
      const cards = sectionRef.current.querySelectorAll(".feature-card");
      gsap.from(cards, {
        opacity: 0,
        y: 40,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 85%" },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-24 md:py-32 bg-cream relative overflow-hidden">
      <div className="relative mx-auto max-w-[1200px] px-6">
        <div className="max-w-[768px] mx-auto text-center mb-16">
          <p className="text-sm text-fog uppercase tracking-[0.2em] mb-4">Features</p>
          <h2
            className="editorial-display text-ink"
            style={{ fontSize: "clamp(32px, 5vw, 48px)", lineHeight: 1.15 }}
          >
            Every feature, no filler
          </h2>
          <p className="mt-5 text-lg text-fog leading-relaxed max-w-[600px] mx-auto">
            Template generators fill in your project name. Caveman reads your entire codebase.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-bone">
          {features.map((f, i) => (
            <div
              key={i}
              className="feature-card group bg-cream p-8 hover:bg-paper transition-colors duration-300 cursor-default relative"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="text-ink transition-colors duration-300 group-hover:text-electric-iris">
                  <KoboyoIllustration icon={f.art} alt={f.artAlt} fallback={f.icon} />
                </div>
                <span className="text-xs text-fog group-hover:text-electric-iris transition-colors duration-300">
                  {f.tag}
                </span>
              </div>
              <h3 className="text-lg font-light text-ink mb-2">{f.title}</h3>
              <p className="text-fog leading-relaxed text-[15px]">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
