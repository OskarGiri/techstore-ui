import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/components/Help.module.css";

export const metadata: Metadata = {
  title: "Help & Support — CoreVolt",
  description: "Compatibility, conditions, delivery, returns, payment and order help for CoreVolt.",
};

const SECTIONS = [
  { id: "compatibility", label: "Will it fit?" },
];

export default function HelpPage() {
  return (
    <main className={styles.main}>
      <div className={styles.header}>
        <div className={styles.eyebrow}>
          <span className={styles.eyebrowDot} />
          Support_centre
        </div>
        <h1 className={styles.title}>Help &amp; Support</h1>
        <p className={styles.lede}>
          Answers to the questions we are asked most — fitment, condition grades, delivery inside Nepal, returns and
          payment. If something here does not cover your situation, contact us and a human will pick it up.
        </p>
      </div>

      <div className={styles.layout}>
        <nav className={styles.nav} aria-label="Help topics">
          <span className={styles.navTitle}>Topics</span>
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className={styles.navLink}>
              {s.label}
            </a>
          ))}
        </nav>

        <div className={styles.sections}>
          {/* --------------------------------------------------- compatibility */}
          <section id="compatibility" className={styles.section}>
            <h2 className={styles.sectionTitle}>Will this part fit my laptop?</h2>
            <p className={styles.sectionSub}>The question worth answering before anything else.</p>

            <div className={styles.qa}>
              <p className={styles.question}>How do I check fitment properly?</p>
              <p className={styles.answer}>
                Enter your machine once on the{" "}
                <Link href="/" className={styles.inlineLink}>
                  home page
                </Link>{" "}
                and it stays with you across the catalogue. On any product page, open the{" "}
                <strong>Specifications</strong> tab and compare two rows against the part you are replacing:
              </p>
              <ol className={styles.steps}>
                <li>
                  <strong>Replaces</strong> — the manufacturer part numbers this item supersedes. If the number printed
                  on your existing part appears here, it is the right part.
                </li>
                <li>
                  <strong>Also fits</strong> — the machines the part is known to work in. Find your model in this list.
                </li>
              </ol>
              <p className={styles.answer}>
                The part number is usually printed on a label on the component itself. On a battery it sits on the flat
                face; on a keyboard or panel it is on the reverse.
              </p>
            </div>

            <div className={styles.qa}>
              <p className={styles.question}>My model is not in the &ldquo;Also fits&rdquo; list. Can I still order?</p>
              <p className={styles.answer}>
                Contact us first with your model number and the part number from your old component. The fitment lists
                cover the machines we have verified, not every machine a part can work in — but ordering on a guess is
                how people end up returning things.
              </p>
            </div>

            <div className={styles.callout}>
              <span className={styles.calloutTitle}>Fit guarantee</span>
              If a part we confirmed as compatible does not fit your machine, return it within 30 days and we cover the
              return shipping. Tell us your model when you order so we can check it against the listing.
            </div>
          </section>

        </div>
      </div>
    </main>
  );
}
