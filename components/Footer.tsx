import Link from "next/link";
import { GlobeIcon, MailIcon } from "./StoreIcons";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brandCol}>
          <div className={styles.logo}>Tech</div>
          <p className={styles.tagline}>
            Precision hardware solutions for laptop repair, upgrades, and maintenance.
          </p>
          <div className={styles.statusChip}>
            <span className={styles.statusDot} />
            SYS_STATUS: ONLINE
          </div>
        </div>

        <div className={styles.col}>
          <div className={styles.colTitle}>Store</div>
          <Link href="/products" className={styles.colLink}>
            All Categories
          </Link>
          <Link href="/products" className={styles.colLink}>
            New Arrivals
          </Link>
          <Link href="/products" className={styles.colLink}>
            Deals
          </Link>
        </div>

        <div className={styles.col}>
          <div className={styles.colTitle}>Customer Service</div>
          <Link href="/help" className={styles.colLink}>
            Support
          </Link>
          <Link href="/help#conditions" className={styles.colLink}>
            Warranty Info
          </Link>
          <Link href="/help#delivery" className={styles.colLink}>
            Delivery Policy
          </Link>
          <Link href="/help#returns" className={styles.colLink}>
            Returns
          </Link>
          <Link href="/help#contact" className={styles.colLink}>
            Contact
          </Link>
        </div>

        <div className={styles.col}>
          <div className={styles.colTitle}>Legal</div>
          <span className={styles.colLinkStatic}>Terms of Service</span>
          <span className={styles.colLinkStatic}>Privacy Policy</span>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <span>© 2026 Tech. All rights reserved. Nepal Delivery Available.</span>
        <div className={styles.bottomIcons}>
          <GlobeIcon size={16} />
          <MailIcon size={16} />
        </div>
      </div>
    </footer>
  );
}
