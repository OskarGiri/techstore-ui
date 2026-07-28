import type { Metadata } from "next";
import Link from "next/link";
import { CONDITIONS, CONDITION_WARRANTY, type Condition } from "@/lib/categories";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/shipping";
import { formatNPR } from "@/lib/currency";
import styles from "@/components/Help.module.css";

export const metadata: Metadata = {
  title: "Help & Support — CoreVolt",
  description: "Compatibility, conditions, delivery, returns, payment and order help for CoreVolt.",
};

// Contact details are placeholders until the store has real ones. They are kept
// here rather than inline so there is one obvious place to change them.
const CONTACT = {
  email: "support@corevolt.example",
  phone: "+977 —",
  hours: "Sunday to Friday, 10:00–18:00 NPT",
  address: "Kathmandu, Nepal",
};

const SECTIONS = [
  { id: "compatibility", label: "Will it fit?" },
  { id: "conditions", label: "Conditions & warranty" },
  { id: "delivery", label: "Delivery" },
  { id: "returns", label: "Returns" },
  { id: "payments", label: "Payment" },
  { id: "orders", label: "Orders & tracking" },
  { id: "account", label: "Your account" },
  { id: "contact", label: "Contact us" },
];

const CONDITION_BADGE: Record<Condition, string> = {
  New: styles.badgeNew,
  Refurbished: styles.badgeRefurb,
  Used: styles.badgeUsed,
};

const CONDITION_BLURB: Record<Condition, string> = {
  New: "Sealed stock, never installed. Sold in original packaging where the manufacturer supplies it.",
  Refurbished: "Tested and reconditioned. Batteries in this tier hold at least 90% of their rated capacity.",
  Used: "Working pulls from serviceable machines. Cosmetic marks are normal; function is tested before listing.",
};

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

          {/* ------------------------------------------------------- conditions */}
          <section id="conditions" className={styles.section}>
            <h2 className={styles.sectionTitle}>Conditions &amp; warranty</h2>
            <p className={styles.sectionSub}>
              Most parts are sold in three tiers. The tier sets the price and the warranty.
            </p>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Condition</th>
                    <th>What it means</th>
                    <th>Warranty</th>
                  </tr>
                </thead>
                <tbody>
                  {CONDITIONS.map((c) => (
                    <tr key={c}>
                      <td className={styles.tdStrong}>
                        <span className={`${styles.badge} ${CONDITION_BADGE[c]}`}>{c}</span>
                      </td>
                      <td>{CONDITION_BLURB[c]}</td>
                      <td className={styles.tdStrong}>{CONDITION_WARRANTY[c]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className={styles.qa}>
              <p className={styles.question}>How do I make a warranty claim?</p>
              <p className={styles.answer}>
                Contact us with your order number and a short description of the fault. Warranty covers failure in
                normal use. It does not cover physical damage, liquid damage, or damage caused during installation.
              </p>
            </div>

            <div className={styles.qa}>
              <p className={styles.question}>Are refurbished batteries safe?</p>
              <p className={styles.answer}>
                Cells are tested for capacity and charge behaviour before listing, and anything below the stated health
                threshold is not sold. If a battery swells, stop using it immediately and contact us — that is a
                warranty case regardless of tier.
              </p>
            </div>
          </section>

          {/* --------------------------------------------------------- delivery */}
          <section id="delivery" className={styles.section}>
            <h2 className={styles.sectionTitle}>Delivery</h2>
            <p className={styles.sectionSub}>Shipping inside Nepal.</p>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Order value</th>
                    <th>Shipping</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className={styles.tdStrong}>{formatNPR(FREE_SHIPPING_THRESHOLD)} and above</td>
                    <td>Free</td>
                  </tr>
                  <tr>
                    <td className={styles.tdStrong}>Below {formatNPR(FREE_SHIPPING_THRESHOLD)}</td>
                    <td>{formatNPR(SHIPPING_FEE)} flat</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className={styles.qa}>
              <p className={styles.question}>When will my order be dispatched?</p>
              <p className={styles.answer}>
                Orders confirmed before the end of the working day are dispatched the next working day. Inside the
                Kathmandu valley delivery is usually one to two days after dispatch; elsewhere in Nepal allow three to
                five.
              </p>
            </div>

            <div className={styles.qa}>
              <p className={styles.question}>Do you ship outside Nepal?</p>
              <p className={styles.answer}>Not at present. All delivery addresses must be inside Nepal.</p>
            </div>

            <div className={styles.qa}>
              <p className={styles.question}>The shipping cost changed when I added an item.</p>
              <p className={styles.answer}>
                Shipping is recalculated against your basket total, so adding an item can take you over the free
                threshold. The figure shown in your{" "}
                <Link href="/cart" className={styles.inlineLink}>
                  cart
                </Link>{" "}
                is the figure you pay — nothing is added later at checkout.
              </p>
            </div>
          </section>

          {/* ---------------------------------------------------------- returns */}
          <section id="returns" className={styles.section}>
            <h2 className={styles.sectionTitle}>Returns</h2>
            <p className={styles.sectionSub}>30 days on every part.</p>

            <div className={styles.qa}>
              <p className={styles.question}>How do I return something?</p>
              <ol className={styles.steps}>
                <li>Contact us within 30 days of delivery with your order number.</li>
                <li>Repack the part with everything it arrived with, including any tools or install guide.</li>
                <li>We confirm the return address and, where the return is our error, arrange collection.</li>
                <li>Refunds are issued to the original payment method once the part has been inspected.</li>
              </ol>
            </div>

            <div className={styles.qa}>
              <p className={styles.question}>What cannot be returned?</p>
              <p className={styles.answer}>
                Parts damaged during installation, parts with removed or defaced serial labels, and consumables such as
                thermal paste once opened.
              </p>
            </div>

            <div className={styles.qa}>
              <p className={styles.question}>Who pays return shipping?</p>
              <p className={styles.answer}>
                We do, if the part was faulty, incorrectly described, or confirmed compatible and did not fit. For a
                change of mind, return shipping is yours.
              </p>
            </div>
          </section>

          {/* ---------------------------------------------------------- payment */}
          <section id="payments" className={styles.section}>
            <h2 className={styles.sectionTitle}>Payment</h2>
            <p className={styles.sectionSub}>What you can pay with, and what happens when it goes wrong.</p>

            <div className={styles.qa}>
              <p className={styles.question}>Which methods can I use?</p>
              <p className={styles.answer}>
                <strong>eSewa</strong> — you are taken to eSewa to authorise the payment and returned here once it
                completes. <strong>Cash on delivery</strong> — pay the courier when the parcel arrives; have the exact
                amount ready.
              </p>
              <p className={styles.answer}>
                Fonepay is listed at checkout but is not enabled yet. Please choose eSewa or cash on delivery.
              </p>
            </div>

            <div className={styles.qa}>
              <p className={styles.question}>My payment failed. Have I lost the order?</p>
              <p className={styles.answer}>
                No. The order is saved with the status <span className={styles.mono}>pending</span> and nothing is
                charged. Open the order from the link in the confirmation screen and choose{" "}
                <strong>Retry payment</strong>. We only mark an order paid after eSewa independently confirms the
                transaction, so a failed or cancelled payment can never leave you charged for an unconfirmed order.
              </p>
            </div>

            <div className={styles.qa}>
              <p className={styles.question}>Do you store my card or wallet details?</p>
              <p className={styles.answer}>
                No. Payment is authorised on eSewa&rsquo;s own pages. We receive only a transaction reference, which is
                shown on your order so you can match it against your eSewa statement.
              </p>
            </div>
          </section>

          {/* ----------------------------------------------------------- orders */}
          <section id="orders" className={styles.section}>
            <h2 className={styles.sectionTitle}>Orders &amp; tracking</h2>
            <p className={styles.sectionSub}>What each status means.</p>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>What it means</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className={styles.tdStrong}>Pending</td>
                    <td>Order placed, payment not yet confirmed. Nothing has been dispatched.</td>
                  </tr>
                  <tr>
                    <td className={styles.tdStrong}>Paid</td>
                    <td>Payment confirmed. Your order is queued for dispatch.</td>
                  </tr>
                  <tr>
                    <td className={styles.tdStrong}>Shipped</td>
                    <td>Handed to the courier and on its way to you.</td>
                  </tr>
                  <tr>
                    <td className={styles.tdStrong}>Delivered</td>
                    <td>Received. The returns window runs for 30 days from this point.</td>
                  </tr>
                  <tr>
                    <td className={styles.tdStrong}>Cancelled</td>
                    <td>The order will not be fulfilled. Any payment taken is refunded.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className={styles.qa}>
              <p className={styles.question}>Where do I find my order?</p>
              <p className={styles.answer}>
                Your order number looks like <span className={styles.mono}>TQ-48117</span> and appears on the
                confirmation screen. Keep it — it is how we identify your order for returns, warranty and delivery
                questions. You need to be signed in with the account that placed the order to view it.
              </p>
            </div>
          </section>

          {/* ---------------------------------------------------------- account */}
          <section id="account" className={styles.section}>
            <h2 className={styles.sectionTitle}>Your account</h2>
            <p className={styles.sectionSub}>Signing in, and getting back in.</p>

            <div className={styles.qa}>
              <p className={styles.question}>Do I need an account to buy?</p>
              <p className={styles.answer}>
                You can browse and fill a basket without one, but you will be asked to sign in before the order is
                placed so it can be tied to you for tracking, returns and warranty. Your basket is kept while you sign
                in — you are returned to exactly where you left off.
              </p>
            </div>

            <div className={styles.qa}>
              <p className={styles.question}>I have forgotten my password.</p>
              <p className={styles.answer}>
                Use{" "}
                <Link href="/forgot-password" className={styles.inlineLink}>
                  forgotten password
                </Link>
                . We email a reset link that works once and expires after an hour. If it does not arrive, check your
                spam folder before requesting another.
              </p>
            </div>

            <div className={styles.qa}>
              <p className={styles.question}>Can I change my delivery address after ordering?</p>
              <p className={styles.answer}>
                Contact us as soon as possible with your order number. Once an order is marked shipped the address is
                fixed with the courier.
              </p>
            </div>
          </section>

          {/* ---------------------------------------------------------- contact */}
          <section id="contact" className={styles.section}>
            <h2 className={styles.sectionTitle}>Contact us</h2>
            <p className={styles.sectionSub}>
              Include your order number if you have one — it makes everything faster.
            </p>

            <div className={styles.contactGrid}>
              <div className={styles.contactCard}>
                <div className={styles.contactLabel}>Email</div>
                <div className={styles.contactValue}>{CONTACT.email}</div>
                <div className={styles.contactNote}>We aim to reply within one working day.</div>
              </div>
              <div className={styles.contactCard}>
                <div className={styles.contactLabel}>Phone</div>
                <div className={styles.contactValue}>{CONTACT.phone}</div>
                <div className={styles.contactNote}>{CONTACT.hours}</div>
              </div>
              <div className={styles.contactCard}>
                <div className={styles.contactLabel}>Based in</div>
                <div className={styles.contactValue}>{CONTACT.address}</div>
                <div className={styles.contactNote}>Delivery across Nepal.</div>
              </div>
              <div className={styles.contactCard}>
                <div className={styles.contactLabel}>Before you write</div>
                <div className={styles.contactValue}>Have ready</div>
                <div className={styles.contactNote}>
                  Your order number, your laptop model, and the part number from the component you are replacing.
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
