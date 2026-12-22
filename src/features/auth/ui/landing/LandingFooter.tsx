import type { TFn } from "@/core/i18n";

const FOCUS =
  "rounded-control outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function LandingFooter({ t }: { t: TFn }) {
  const year = new Date().getFullYear();
  const link = `caption-1 px-2 py-2 text-foreground transition-colors duration-300 hover:text-muted-foreground ${FOCUS}`;
  return (
    <footer className="border-t">
      <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-8 lg:px-8">
        <p className="caption-2 text-muted-foreground">
          © {year} {t("common.appName")}. {t("landing.footerRights")}
        </p>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-1">
          <a href="/privacy" className={link}>{t("landing.footerPrivacy")}</a>
          <a href="/terms" className={link}>{t("landing.footerTerms")}</a>
          <a href="#/login" className={link}>{t("landing.signIn")}</a>
          <a href="#/register" className={link}>{t("landing.navCreate")}</a>
        </nav>
      </div>
    </footer>
  );
}
