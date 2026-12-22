import type { Metadata } from "next";

/**
 * Legal skeleton only: the real text must come from the owner or a lawyer.
 * Marked noindex until the real text replaces the placeholders.
 */
export const metadata: Metadata = {
  title: "Terms of use",
  alternates: { canonical: "/terms" },
  robots: { index: false },
};

const FOCUS =
  "rounded-control outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

export default function TermsPage() {
  return (
    <main className="theme-paper min-h-svh bg-background text-foreground">
      <div className="mx-auto max-w-[680px] px-6 py-16">
        <a href="/" className={`caption-1 text-muted-foreground ${FOCUS}`}>
          ← Saha w Afia
        </a>
        <h1 className="heading-4 sm:heading-3 mt-6">Terms of use</h1>
        <p className="body-3 mt-4 text-body">Last updated: {"{{DATE}}"}</p>

        <section className="mt-8">
          <h2 className="title-2">1. The service</h2>
          <p className="body-6 mt-2 text-body">{"{{LEGAL_TEXT_FROM_OWNER}}"}</p>
        </section>
        <section className="mt-6">
          <h2 className="title-2">2. Accounts and roles</h2>
          <p className="body-6 mt-2 text-body">{"{{LEGAL_TEXT_FROM_OWNER}}"}</p>
        </section>
        <section className="mt-6">
          <h2 className="title-2">3. Medical records</h2>
          <p className="body-6 mt-2 text-body">
            {"{{LEGAL_TEXT_FROM_OWNER}}"} The platform stores records; it does not replace medical advice.
          </p>
        </section>
        <section className="mt-6">
          <h2 className="title-2">4. Contact</h2>
          <p className="body-6 mt-2 text-body">{"{{CONTACT_EMAIL}}"}</p>
        </section>

        <section lang="ar" dir="rtl" className="mt-12 border-t pt-8">
          <h2 className="title-2">شروط الاستخدام</h2>
          <p className="body-6 mt-2 text-body">
            هذه الصفحة هيكل فقط. النص القانوني النهائي يصدر عن مالك المنصة أو مستشار قانوني.
            {"{{LEGAL_TEXT_FROM_OWNER}}"}
          </p>
        </section>
      </div>
    </main>
  );
}
