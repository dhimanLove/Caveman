import { cn } from "@/shared/lib/utils";

/**
 * Maps Caveman UI icon names to Koboyo illustration SVG filenames.
 * Koboyo provides hand-drawn illustrations (not monochrome UI icons),
 * so each UI concept is mapped to the closest matching illustration.
 */
const KOBOYO_ICON_MAP: Record<string, string> = {
  // Navigation / actions
  "arrow-right": "person-deploying-release",
  "chevron-down": "course-coding",
  "link": "person-demoing-integration",
  "log-out": "person-deploying-release",

  // Status / feedback
  "check": "person-designing-schema",
  "warning": "nervous-face",
  "magnifying-glass": "person-debugging-api",

  // File / code
  "file-code": "abstract-syntax-tree",
  "code": "abstract-syntax-tree",
  "download": "folder-down",
  "copy": "full-tray",

  // View / edit
  "eye": "person-demoing-api",
  "pencil": "person-designing-schema",
  "pickaxe": "course-coding",

  // Dashboard / system
  "monitor": "person-building-dashboard",
  "database": "person-configuring-server",
  "books": "face-behind-book",
  "box": "full-tray",
  "architect": "person-designing-schema",

  // HowItWorks custom icons
  "cloud-upload": "person-demoing-api",
  "group-link": "person-demoing-integration",
  "face-scan": "person-demoing-api",
} as const;

interface KoboyoIconProps {
  name: keyof typeof KOBOYO_ICON_MAP;
  size?: number;
  className?: string;
}

/**
 * Renders a Koboyo illustration (https://koboyo.com/icons) as an icon.
 * Centers the SVG inside the given size box with object-contain so it never
 * clips or slides to a corner — fully responsive across all devices.
 */
export function KoboyoIcon({ name, size = 24, className }: KoboyoIconProps) {
  const svgName = KOBOYO_ICON_MAP[name];
  const src = `https://koboyo.com/icons/svg/${svgName}.svg`;

  return (
    <span
      className={cn("inline-flex items-center justify-center", className)}
      style={{ width: size, height: size, display: "inline-block" }}
    >
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        className="max-w-full max-h-full object-contain block"
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        draggable="false"
      />
    </span>
  );
}
