import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { KoboyoIllustration } from "@/shared/components/illustrations/KoboyoIllustration";
import { KoboyoIcon } from "@/shared/components/icons/koboyo-icon";
gsap.registerPlugin(ScrollTrigger);

const steps = [
  {
    icon: <KoboyoIcon name="cloud-upload" size={40} />,
    art: "partyFace" as const,
    artAlt: "hand-drawn cheerful character face illustration",
    title: "Sign in & start",
    desc: "Continue with Google to open the README generator.",
    detail: "Your account tracks the early-access generation limit. No credit card is needed.",
  },
  {
    icon: <KoboyoIcon name="group-link" size={40} />,
    art: "personIntegration" as const,
    artAlt: "hand-drawn person demonstrating an integration",
    title: "Connect your project",
    desc: "Paste a GitHub URL or type a quick description. Zero setup.",
    detail:
      "Public repositories work by default. Private scans require a future user-scoped GitHub authorization flow.",
  },
  {
    icon: <KoboyoIcon name="face-scan" size={40} />,
    art: "werewolf" as const,
    artAlt: "hand-drawn werewolf character illustration",
    title: "Generate & refine",
    desc: "Caveman scans the project and writes a grounded README.",
    detail: "Preview, edit, copy, or download the generated Markdown before you ship it.",
  },
];

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!sectionRef.current) return;
      const cards = sectionRef.current.querySelectorAll(".step-card");
      gsap.from(cards, {
        opacity: 0,
        y: 50,
        duration: 0.7,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 82%" },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="how"
      ref={sectionRef}
      className="py-24 md:py-32 bg-paper relative overflow-hidden scroll-mt-20"
    >
      <div className="relative mx-auto max-w-[1200px] px-6">
        <div className="max-w-[768px] mx-auto text-center mb-16">
          <p className="text-sm text-fog uppercase tracking-[0.2em] mb-4">How it works</p>
          <h2
            className="editorial-display text-ink"
            style={{ fontSize: "clamp(32px, 5vw, 48px)", lineHeight: 1.15 }}
          >
            Three cave-simple steps
          </h2>
          <p className="mt-5 text-lg text-fog leading-relaxed max-w-[560px] mx-auto">
            From URL to polished README in under 90 seconds.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-px bg-bone">
          {steps.map((step, i) => (
            <div
              key={i}
              className="step-card group bg-paper p-10 relative transition-colors duration-300 hover:bg-cream"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="text-ink transition-colors duration-300 group-hover:text-electric-iris">
                  <KoboyoIllustration icon={step.art} alt={step.artAlt} fallback={step.icon} />
                </div>
                <span className="editorial-display text-5xl text-bone leading-none transition-colors duration-300 group-hover:text-electric-iris/40">
                  0{i + 1}
                </span>
              </div>

              <h3 className="text-xl font-light text-ink mb-2">{step.title}</h3>
              <p className="text-fog text-[15px] leading-relaxed mb-4">{step.desc}</p>
              <p className="text-sm text-iron leading-relaxed border-t border-bone pt-4">
                {step.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
