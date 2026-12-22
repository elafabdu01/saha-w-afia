import type { Metadata } from "next";

/**
 * Legal skeleton only: the real text must come from the owner or a lawyer (this
 * is health data). Every {{PLACEHOLDER}} marks a fact only the owner can state.
 * The page is marked noindex until the real text replaces the placeholders.
 */
export const metadata: Metadata = {
  title: "Privacy policy",
  alternates: { canonical: "/privacy" },
  robots: { index: false },
};

const FOCUS =
  "rounded-control outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

export default function PrivacyPage() {
  return (
    <main className="theme-paper min-h-svh bg-background text-foreground">
      <div className="mx-auto max-w-[680px] px-6 py-16">
        <a href="/" className={`caption-1 text-muted-foreground ${FOCUS}`}>
          ← Saha w Afia
        </a>
        <h1 className="heading-4 sm:heading-3 mt-6">Privacy policy</h1>
        <p className="body-3 mt-4 text-body">Last updated: {"{{DATE}}"}</p>

        <section className="mt-8">
          <h2 className="title-2">1. What we collect</h2>
          <p className="body-6 mt-2 text-body">
            {"{{LEGAL_TEXT_FROM_OWNER}}"} Account details, your role, state and city, records entered
            by doctors you approved, and vaccination dates.
          </p>
        </section>
        <section className="mt-6">
          <h2 className="title-2">2. Who can see it</h2>
          <p className="body-6 mt-2 text-body">
            {"{{LEGAL_TEXT_FROM_OWNER}}"} A doctor sees your records only after you approve the access
            request; you can deny or revoke from your notifications.
          </p>
        </section>
        <section className="mt-6">
          <h2 className="title-2">3. Where data is stored</h2>
          <p className="body-6 mt-2 text-body">{"{{DATA_LOCATION}}"}</p>
        </section>
        <section className="mt-6">
          <h2 className="title-2">4. Retention and deletion</h2>
          <p className="body-6 mt-2 text-body">{"{{RETENTION_AND_DELETION}}"}</p>
        </section>
        <section className="mt-6">
          <h2 className="title-2">5. Security measures</h2>
          <p className="body-6 mt-2 text-body">{"{{SECURITY_SUMMARY}}"}</p>
        </section>
        <section className="mt-6">
          <h2 className="title-2">6. Contact</h2>
          <p className="body-6 mt-2 text-body">{"{{CONTACT_EMAIL}}"}</p>
        </section>

        <section lang="ar" dir="rtl" className="mt-12 border-t pt-8">
          <h2 className="title-2">سياسة الخصوصية</h2>
          <p className="body-6 mt-2 text-body">
            هذه الصفحة هيكل فقط. النص القانوني النهائي يصدر عن مالك المنصة أو مستشار قانوني.
            {"{{LEGAL_TEXT_FROM_OWNER}}"}
          </p>
        </section>
      </div>
    </main>
  );
}
