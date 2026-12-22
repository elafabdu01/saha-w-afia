import { CaretDown } from "@phosphor-icons/react";
import type { TFn } from "@/core/i18n";

/** Add 5, 6, 7, 8 only after the owner has confirmed the answers (spec section 9). */
export const FAQ_IDS = [1, 2, 3, 4] as const;

export function faqJsonLd(t: TFn) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_IDS.map((n) => ({
      "@type": "Question",
      name: t(`landing.faq${n}q`),
      acceptedAnswer: { "@type": "Answer", text: t(`landing.faq${n}a`) },
    })),
  };
}

/** Native <details>: no height animation, no JS, all answers in the HTML (SEO). */
export function FaqSection({ t }: { t: TFn }) {
  return (
    <section aria-labelledby="faq-heading" className="border-t py-16 lg:py-24">
      <h2 id="faq-heading" className="heading-5 md:heading-3">
        {t("landing.faqTitle")}
      </h2>
      <ul className="mt-8 max-w-[680px] divide-y border-y">
        {FAQ_IDS.map((n) => (
          <li key={n}>
            <details name="faq" className="group">
              <summary
                className="title-3 flex cursor-pointer list-none items-center justify-between gap-4 rounded-control py-4 outline-none marker:hidden focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden"
              >
                {t(`landing.faq${n}q`)}
                <CaretDown
                  aria-hidden
                  className="size-5 shrink-0 text-muted-foreground transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-180"
                />
              </summary>
              <p className="body-3 pb-4 text-body">{t(`landing.faq${n}a`)}</p>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
