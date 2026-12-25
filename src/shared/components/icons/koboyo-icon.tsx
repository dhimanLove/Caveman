import { cn } from "@/shared/lib/utils";

/**
 * Maps Caveman UI icon names to Koboyo illustration SVG filenames.
 * All icons use hand-drawn face / person illustrations so the UI stays
 * visually consistent across every device.
 */
const KOBOYO_ICON_MAP: Record<string, string> = {
  // Navigation / actions
  "arrow-right": "person-deploying-release",
  "chevron-down": "course-coding",
  "link": "person-integration",
  "log-out": "person-deploying-release",

  // Status / feedback
  "check": "face-behind-book",
  "warning": "nervous-face",
  "magnifying-glass": "person-demoing-api",

  // File / code
  "file-code": "person-documenting-api",
  "code": "person-documenting-api",
  "download": "folder-down",
  "copy": "full-tray",

  // View / edit
  "eye": "person-demoing-api",
  "pencil": "person-designing-schema",
  "pickaxe": "course-coding",

  // Dashboard / system
  "monitor": "person-building-dashboard",
  "database": "person-server",
  "books": "face-behind-book",
  "box": "full-tray",
  "architect": "person-designing-schema",

  // HowItWorks custom icons
  "cloud-upload": "person-demoing-api",
  "group-link": "person-integration",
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
