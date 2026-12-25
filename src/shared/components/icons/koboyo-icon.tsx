import { cn } from "@/shared/lib/utils";

/**
 * Maps Caveman UI icon names to exact Koboyo illustration filenames.
 * Exact koboyo.com/icons URLs jo user ne diye hain, wohi use kiye hain.
 * Face wale SVG icons barabar rakhe hain.
 */
const KOBOYO_ICON_MAP: Record<string, string> = {
  // Navigation / actions — exact koboyo URLs
  "arrow-right": "arrow-right-3",      // https://koboyo.com/icons/arrow-right-3
  "chevron-down": "course-coding",
  "link": "link",                      // https://koboyo.com/icons/link
  "log-out": "log-out",                // https://koboyo.com/icons/log-out

  // Status / feedback — exact koboyo URLs
  "check": "tick",                     // https://koboyo.com/icons/tick
  "warning": "warning",                // https://koboyo.com/icons/warning
  "magnifying-glass": "eye",

  // File / code — exact koboyo URL
  "file-code": "inkbrush-code",        // https://koboyo.com/icons/inkbrush-code
  "code": "inkbrush-code",             // https://koboyo.com/icons/inkbrush-code
  "download": "download",              // https://koboyo.com/icons/download
  "copy": "full-tray",

  // View / edit — exact koboyo URLs
  "eye": "eye",                        // https://koboyo.com/icons/eye
  "pencil": "cartoon-pencil",          // https://koboyo.com/icons/cartoon-pencil
  "pickaxe": "loading-spinner-own",    // https://koboyo.com/icons/loading-spinner-own

  // Dashboard / system — exact koboyo URLs
  "monitor": "face-scan-frame-drawn",      // https://koboyo.com/icons/face-scan-frame-drawn
  "database": "database",              // https://koboyo.com/icons/database
  "books": "librarian-books",          // https://koboyo.com/icons/librarian-books
  "box": "full-tray",
  "architect": "cartoon-pencil",
  "person-selecting-card": "person-selecting-card", // https://koboyo.com/icons/person-selecting-card

  // HowItWorks custom icons
  "cloud-upload": "eye",
  "group-link": "link",
  "face-scan": "face-scan-frame-drawn", // https://koboyo.com/icons/face-scan-frame-drawn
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
