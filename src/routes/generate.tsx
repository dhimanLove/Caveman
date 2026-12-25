import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState, useRef, type ReactNode } from "react";
import type { User } from "firebase/auth";
import { motion } from "framer-motion";
import {
  IconLink as LinkIcon,
  IconWarning as Warning,
  IconMagnifyingGlass as MagnifyingGlass,
  IconCheck as Check,
  IconArrowRight as ArrowRightIcon,
  IconDownload as Download,
  IconCopy as Copy,
  IconFileCode as FileCode,
  IconLogOut as SignOut,
  IconChevronDown as CaretDown,
  IconEye as Eye,
  IconCode as CodeIcon,
  IconPencil as PencilSimple,
  IconPickaxe as Pickaxe,
} from "@/shared/components/icons";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useGenerate } from "@/features/generation/hooks/useGenerate";
import { SignInScreen } from "@/features/auth/components/SignInScreen";
import { CooldownTimer } from "@/features/auth/components/CooldownTimer";
import { AutoDetectionPanel } from "@/features/generation/components/AutoDetectionPanel";
import { MarkdownPreview } from "@/features/generation/components/markdownpreview";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { CavemanMark } from "@/shared/components/layout/Logo";
import { ThemeToggle } from "@/shared/components/layout/ThemeToggle";
import { KoboyoIllustration } from "@/shared/components/illustrations/KoboyoIllustration";

const PAGE_URL = "https://caveman-lilac.vercel.app/generate";
const DESCRIPTION =
  "Paste a GitHub URL or describe your project. Caveman generates a polished README.md in seconds.";

export const Route = createFileRoute("/generate")({
  validateSearch: (search: Record<string, unknown>) => ({
    url: typeof search.url === "string" ? search.url : undefined,
  }),
  head: () => {
    const title = "Generate a README - Caveman";
    const image = "https://caveman-lilac.vercel.app/og-image.png";
    return {
      meta: [
        { title },
        { name: "description", content: DESCRIPTION },
        { property: "og:title", content: title },
        { property: "og:description", content: DESCRIPTION },
        { property: "og:type", content: "website" },
        { property: "og:url", content: PAGE_URL },
        { property: "og:image", content: image },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:site_name", content: "Caveman" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: DESCRIPTION },
        { name: "twitter:image", content: image },
        { name: "robots", content: "index, follow" },
      ],
      links: [{ rel: "canonical", href: PAGE_URL }],
    };
  },
  component: GeneratePage,
});

type Style = "minimal" | "standard" | "comprehensive";
type Tone = "technical" | "friendly" | "enterprise";
type Tab = "url" | "describe";
type View = "preview" | "raw" | "edit";

const ALL_SECTIONS = [
  "Installation",
  "Usage",
  "API Docs",
  "License",
  "Tech Stack",
  "Folder Structure",
  "Components",
  "Features",
  "Architecture",
  "Security",
  "Deployment",
  "Testing",
];

const PRESETS: Record<Style, string[]> = {
  minimal: ["Installation", "Usage", "License"],
  standard: ["Features", "Tech Stack", "Installation", "Usage", "Folder Structure", "License"],
  comprehensive: ALL_SECTIONS,
};

const STYLE_OPTIONS: { value: Style; label: string; desc: string }[] = [
  { value: "minimal", label: "Minimal", desc: "Quick start, bare essentials" },
  { value: "standard", label: "Standard", desc: "Balanced, good for most projects" },
  { value: "comprehensive", label: "Comprehensive", desc: "Full docs: all 12 sections" },
];

const TONE_OPTIONS: { value: Tone; label: string; desc: string }[] = [
  { value: "technical", label: "Technical", desc: "Precise, developer-focused" },
  { value: "friendly", label: "Friendly", desc: "Approachable, conversational" },
  { value: "enterprise", label: "Enterprise", desc: "Formal, operational, evidence-backed" },
];

const LOADING = [
  "Fetching repository file tree...",
  "Reading source files...",
  "Detecting tech stack...",
  "Writing sections...",
  "Checking the README...",
];

const VIEWS = [
  { value: "preview", label: "Preview", Icon: Eye },
  { value: "raw", label: "Raw", Icon: CodeIcon },
  { value: "edit", label: "Edit", Icon: PencilSimple },
] as const;

const TAB_CLASS =
  "text-xs data-[state=active]:bg-electric-iris data-[state=active]:text-white data-[state=active]:shadow-none";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="generate-control-group space-y-1.5">
      <label className="generate-control-label text-[10px] font-medium uppercase tracking-[0.286em]">
        {label}
      </label>
      {children}
    </div>
  );
}

function OptionList<T extends string>({
  options,
  value,
  onSelect,
}: {
  options: { value: T; label: string; desc: string }[];
  value: T;
  onSelect: (value: T) => void;
}) {
  return (
    <div className="space-y-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onSelect(o.value)}
          className={`generate-style-option w-full rounded-[4px] border px-3 py-2 text-left transition-all ${value === o.value ? "is-selected bg-electric-iris text-white border-electric-iris" : "bg-paper text-ink border-bone hover:border-ink/30"}`}
        >
          <span className="block truncate text-xs font-medium">{o.label}</span>
          <span className="generate-style-description block truncate text-[10px]">{o.desc}</span>
        </button>
      ))}
    </div>
  );
}

function SectionPicker({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (sections: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const all = selected.length === ALL_SECTIONS.length;

  // Keep the canonical order so the README order never depends on click order.
  const toggle = (name: string) =>
    onChange(
      ALL_SECTIONS.filter((s) => (s === name ? !selected.includes(s) : selected.includes(s))),
    );

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="btn-ghost w-full justify-between text-xs !rounded-full !py-2"
      >
        <span>{all ? `All ${ALL_SECTIONS.length} sections` : `${selected.length} selected`}</span>
        <CaretDown size={10} className={open ? "rotate-180" : ""} />
      </button>
      {open && (
        <div className="mt-2 rounded-lg border border-bone bg-paper p-1">
          {ALL_SECTIONS.map((s) => (
            <label
              key={s}
              className="flex cursor-pointer items-center gap-2 px-3 py-1.5 text-xs text-ink hover:bg-cream"
            >
              <input type="checkbox" checked={selected.includes(s)} onChange={() => toggle(s)} />
              {s}
            </label>
          ))}
          <button
            type="button"
            onClick={() => onChange(all ? [] : ALL_SECTIONS)}
            className="generate-helper-text w-full border-t border-bone py-1.5 text-[10px] font-medium"
          >
            {all ? "Deselect all" : "Select all"}
          </button>
        </div>
      )}
    </div>
  );
}

function GeneratePage() {
  const { user, loading, error, signIn, signOut } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-6">
        <CavemanMark className="h-12 w-12" iconClassName="w-7 h-7" />
        <h1 className="mt-5 text-center text-2xl font-light text-ink">
          Generate a README from any GitHub repo
        </h1>
        <div className="mt-8 flex items-center gap-2 text-xs text-fog">
          <Pickaxe size={15} className="animate-pulse text-electric-iris" /> Loading generator…
        </div>
      </div>
    );
  }
  if (!user) return <SignInScreen onSignIn={signIn} error={error} />;
  return <Workspace user={user} onSignOut={signOut} />;
}

function Workspace({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  const search = Route.useSearch();
  const [tab, setTab] = useState<Tab>("url");
  const [url, setUrl] = useState(search.url ?? "");
  const [description, setDescription] = useState("");
  const [style, setStyle] = useState<Style>("comprehensive");
  const [tone, setTone] = useState<Tone>("technical");
  const [sections, setSections] = useState(PRESETS.comprehensive);
  const [custom, setCustom] = useState(false);
  const [view, setView] = useState<View>("preview");
  const [readme, setReadme] = useState("");
  const [sourceUrl, setSourceUrl] = useState<string>();
  const [copied, setCopied] = useState(false);
  const [step, setStep] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const startTimeRef = useRef<number>(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const { isPending, data, error, cooldownExpiry, localRemaining, generate } = useGenerate();

  // Keyed on the result object, so regenerating always discards old edits.
  useEffect(() => {
    if (data?.readme) setReadme(data.readme);
  }, [data]);

  // Time-based generation progress (honest: reflects actual elapsed time, not
  // fake rotating messages). 120s is the expected upper bound for most repos.
  useEffect(() => {
    setStep(0);
    setElapsedMs(0);
    if (!isPending) return;
    startTimeRef.current = Date.now();
    const id = window.setInterval(() => setElapsedMs(Date.now() - startTimeRef.current), 1000);
    return () => window.clearInterval(id);
  }, [isPending]);

  const progressPct = isPending ? Math.min(95, Math.floor((elapsedMs / 120_000) * 100)) : 0;
  const currentSection = isPending ? Math.min(12, Math.max(1, Math.floor((progressPct / 100) * 12))) : 0;
  const sectionEnd = isPending ? Math.min(12, currentSection + 2) : 0;

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(id);
  }, [copied]);

  const source = (tab === "url" ? url : description).trim();
  const disabled = isPending || !source || sections.length === 0;

  const submit = () => {
    if (disabled) return;
    setMobileOpen(false);
    setSourceUrl(tab === "url" ? source : undefined);
    generate({
      projectUrl: tab === "url" ? source : "",
      description: tab === "describe" ? source : "",
      style,
      tone,
      sections,
    });
  };

  const selectStyle = (next: Style) => {
    setStyle(next);
    if (!custom) setSections(PRESETS[next]);
  };

  const copy = useCallback(async () => {
    if (!readme) return;
    try {
      await navigator.clipboard.writeText(readme);
      setCopied(true);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  }, [readme]);

  const download = useCallback(() => {
    if (!readme) return;
    const href = URL.createObjectURL(new Blob([readme], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = href;
    a.download = "README.md";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(href), 100);
  }, [readme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      const key = e.key.toLowerCase();
      if (key === "s") download();
      else if (key === "e") setView((v) => (v === "edit" ? "preview" : "edit"));
      else if (e.shiftKey && key === "c") void copy();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [copy, download]);

  const stats = useMemo(
    () => ({
      words: readme.split(/\s+/).filter(Boolean).length,
      lines: readme ? readme.split("\n").length : 0,
      truncated: (readme.match(/^```/gm)?.length ?? 0) % 2 === 1,
    }),
    [readme],
  );

  const sidebar = (
    <div className="flex flex-col h-full">
      {/* 1. Source */}
      <div className="space-y-3 p-4">
        <Field label="Source">
          <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
            <TabsList className="grid h-9 w-full grid-cols-2 bg-cream">
              <TabsTrigger value="url" className={TAB_CLASS}>
                URL
              </TabsTrigger>
              <TabsTrigger value="describe" className={TAB_CLASS}>
                Describe
              </TabsTrigger>
            </TabsList>
          </Tabs>
          {tab === "url" ? (
            <div className="relative">
              <LinkIcon
                size={12}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-fog"
              />
              <Input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                placeholder="github.com/user/repo"
                className="h-9 border-bone bg-paper pl-9 text-xs text-ink shadow-none"
              />
              <button
                type="button"
                onClick={() => setUrl("https://github.com/facebook/create-react-app")}
                className="mt-2 w-full flex items-center justify-center gap-1 text-[10px] text-fog hover:text-ink transition-colors"
              >
                <ArrowRightIcon size={10} />
                Try example repo
              </button>
            </div>
          ) : (
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your project..."
              rows={3}
              maxLength={2000}
              className="w-full resize-none rounded-lg border border-bone bg-paper px-3 py-2 text-xs text-ink outline-none focus:border-ink"
            />
          )}
          <p className="generate-helper-text text-[10px]">Only public GitHub repositories work.</p>
        </Field>
      </div>

      {/* 2. Documentation Style */}
      <div className="space-y-3 p-4 border-t border-bone">
        <Field label="Documentation Style">
          <OptionList options={STYLE_OPTIONS} value={style} onSelect={selectStyle} />
        </Field>
      </div>

      {/* 3. Sections */}
      <div className="space-y-3 p-4 border-t border-bone">
        <Field label="Sections">
          <SectionPicker
            selected={sections}
            onChange={(next) => {
              setCustom(true);
              setSections(next);
            }}
          />
        </Field>
      </div>

      {/* 4. Tone */}
      <div className="space-y-3 p-4 border-t border-bone">
        <Field label="Tone">
          <OptionList options={TONE_OPTIONS} value={tone} onSelect={setTone} />
        </Field>
      </div>

      {/* 5. Generate README */}
      <div className="space-y-3 p-4 border-t border-bone">
        <Button
          onClick={submit}
          disabled={disabled}
          className="h-10 w-full justify-center text-xs disabled:opacity-40"
        >
          {isPending ? (
            <span className="flex items-center gap-2">
              <Pickaxe size={13} />
              {progressPct < 30 ? "Fetching repository file tree…" :
               progressPct < 50 ? "Reading source files…" :
               progressPct < 70 ? "Detecting tech stack…" :
               `Writing sections ${currentSection}–${sectionEnd} of 12…`}
              <span className="text-[10px] text-ink/40 ml-1">({progressPct}%)</span>
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <MagnifyingGlass size={13} /> Generate README <ArrowRightIcon size={11} />
            </span>
          )}
        </Button>
        {isPending && elapsedMs > 0 && (
          <p className="mt-2 text-[10px] text-fog">
            Generation time: {(elapsedMs / 1000).toFixed(0)}s
          </p>
        )}
        <p className="mt-2 text-[10px] text-fog">
          Remaining quota: {data?.remaining ?? localRemaining}/8
        </p>
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-err/30 bg-err/5 p-3 text-xs text-err"
          >
            <Warning size={13} className="mt-0.5 shrink-0" /> {error}
          </div>
        )}
      </div>

      {/* 6. Auto-detected Stack (collapsible section) */}
      {data?.discovery && (
        <div className="space-y-3 p-4 border-t border-bone">
          <AutoDetectionPanel discovery={data.discovery} />
        </div>
      )}
    </div>
  );

  let main: ReactNode;
  if (isPending) {
    main = (
      <div className="generation-illustration-loader flex flex-1 flex-col items-center justify-center px-6 text-center">
        <KoboyoIllustration
          icon="personDocumentingApi"
          alt="Character writing documentation"
          className="mb-6 h-28 w-28"
          fallback={<CavemanMark className="h-24 w-24" iconClassName="h-16 w-16" />}
        />
        <h3 className="text-base font-medium text-ink">Building your README</h3>
        <p className="mt-2 text-xs text-ink/50">
          {progressPct < 30 ? "Fetching repository file tree…" :
           progressPct < 50 ? "Reading source files…" :
           progressPct < 70 ? "Detecting tech stack…" :
           `Writing sections ${currentSection}–${sectionEnd} of 12…`}
          <span className="text-[10px] text-ink/40 ml-1">({progressPct}%)</span>
        </p>
      </div>
    );
  } else if (!data?.readme) {
    main = (
      <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
        <FileCode size={20} className="mb-3 text-ink/60" />
        <h3 className="text-sm font-medium text-ink">Ready to Generate</h3>
        <p className="mt-1 text-xs text-ink/40">Choose your options, then click generate.</p>
      </div>
    );
  } else {
    main = (
      <div className="flex min-h-0 flex-1 overflow-hidden bg-paper">
        {/* Unified workspace toolbar */}
        <div className="flex items-center justify-between border-b border-bone px-5 py-3 shrink-0 bg-paper">
          <div className="flex items-center gap-2 text-xs font-medium text-ink">
            <FileCode size={14} /> README.md
            {stats.truncated && <span className="text-err">Output may be truncated</span>}
          </div>
          <div className="flex items-center gap-2">
            <Tabs value={view} onValueChange={(v) => setView(v as View)}>
              <TabsList className="h-8 bg-cream">
                {VIEWS.map(({ value, label, Icon }) => (
                  <TabsTrigger
                    key={value}
                    value={value}
                    className={`h-6 gap-1 px-2.5 ${TAB_CLASS}`}
                  >
                    <Icon size={10} /> {label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <div className="flex items-center gap-2">
              <Button
                onClick={copy}
                variant="outline"
                size="sm"
                className="h-7 gap-1 px-3 text-[10px]"
              >
                {copied ? <Check size={10} /> : <Copy size={10} />} {copied ? "Copied" : "Copy"}
              </Button>
              <Button
                onClick={download}
                variant="outline"
                size="sm"
                className="h-7 gap-1 px-3 text-[10px]"
              >
                <Download size={10} /> Download
              </Button>
            </div>
          </div>
        </div>

        {/* Two equally distributed panels (Editor + Live Preview) */}
        <div className="grid grid-cols-2 min-w-0 min-h-0 overflow-hidden">
          {/* Editor panel */}
          <div className="min-w-0 flex flex-col overflow-hidden border-r border-bone">
            <div className="px-6 py-3 border-b border-bone bg-cream shrink-0">
              <p className="text-[10px] text-fog uppercase tracking-[0.15em] font-medium">
                Edit Markdown
              </p>
            </div>
            <textarea
              value={readme}
              onChange={(e) => setReadme(e.target.value)}
              spellCheck={false}
              className="flex-1 w-full resize-none bg-paper font-mono text-[14px] text-ink outline-none p-6 overflow-y-auto leading-[1.65]"
            />
          </div>

          {/* Preview panel */}
          <div className="min-w-0 flex flex-col overflow-hidden">
            <div className="px-6 py-3 border-b border-bone bg-cream shrink-0">
              <p className="text-[10px] text-fog uppercase tracking-[0.15em] font-medium">
                Live Preview
              </p>
            </div>
            <div className="flex-1 overflow-y-auto p-8 lg:p-10 bg-paper">
              <MarkdownPreview text={readme} sourceUrl={sourceUrl} />
            </div>
          </div>
        </div>

        {/* Secondary info row */}
        <div className="flex gap-4 border-t border-bone px-5 py-3 text-[10px] text-fog shrink-0 bg-paper">
          <span>{stats.words} words</span>
          <span>{readme.length} chars</span>
          <span>{stats.lines} lines</span>
          <span className="ml-auto">Ctrl+E: Edit · Ctrl+S: Download</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-paper">
      <header className="flex h-11 shrink-0 items-center justify-between border-b border-bone px-4">
        <Link to="/" aria-label="Go to Caveman home" className="flex items-center gap-2.5">
          <CavemanMark className="h-6 w-6" iconClassName="w-4 h-4" />
          <span className="text-[10px] font-medium uppercase tracking-[0.286em] text-ink">
            Caveman
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-[10px] tabular-nums text-ink/60">
            {data?.remaining ?? localRemaining}/8 remaining
          </span>
          <Button
            onClick={() => setMobileOpen(true)}
            variant="outline"
            size="sm"
            className="h-7 px-3 text-[10px] lg:hidden"
          >
            Options
          </Button>
          {user.photoURL && (
            <img
              src={user.photoURL}
              alt=""
              referrerPolicy="no-referrer"
              className="h-5 w-5 rounded-full"
            />
          )}
          <Button
            onClick={onSignOut}
            variant="outline"
            size="sm"
            className="h-7 gap-1 px-3 text-[10px]"
          >
            <SignOut size={10} /> <span className="hidden sm:inline">Sign out</span>
          </Button>
          <ThemeToggle />
        </div>
      </header>

      {isPending && (
        <div className="generation-top-loader" role="status" aria-label="Generating README" />
      )}

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          className="flex w-[260px] max-w-[85vw] flex-col gap-0 bg-paper p-0 lg:hidden"
        >
          <SheetHeader className="border-b border-bone px-4 py-3 text-left">
            <SheetTitle className="text-[10px] uppercase tracking-[0.286em]">Options</SheetTitle>
          </SheetHeader>
          <div className="generate-sidebar-scroll min-h-0 flex-1 overflow-y-auto">
            {sidebar}
          </div>
        </SheetContent>
      </Sheet>

      {cooldownExpiry > Date.now() ? (
        <div className="flex flex-1 items-center justify-center">
          <CooldownTimer cooldownEnd={cooldownExpiry} />
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex min-h-0 flex-1"
        >
          <aside
            className="generate-sidebar-scroll hidden w-[260px] shrink-0 overflow-y-auto border-r border-bone lg:block"
          >
            {sidebar}
          </aside>
          <main className="flex min-h-0 min-w-0 flex-1 flex-col">{main}</main>
        </motion.div>
      )}
    </div>
  );
}
