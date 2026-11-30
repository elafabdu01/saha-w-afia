import { cn } from "@/lib/utils";

/**
 * Brand mark: the pulse-line glyph in one solid accent colour (no tile, no
 * gradient) followed by the wordmark in the main face. Shared by the app shell,
 * the auth pages, the landing nav and the QR health card.
 */
export function BrandGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("size-[18px] text-primary", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M2 12h4.5l2.5-6 4.5 12 2.5-6H22" />
    </svg>
  );
}

export function BrandMark({
  name,
  tagline,
  className,
  glyphClassName,
}: {
  name: string;
  tagline?: string;
  className?: string;
  glyphClassName?: string;
}) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <BrandGlyph className={glyphClassName} />
      <div className="leading-tight">
        <p className="text-sm font-medium leading-5">{name}</p>
        {tagline ? <p className="text-xs leading-4 text-muted-foreground">{tagline}</p> : null}
      </div>
    </div>
  );
}
