import Link from "next/link";
import ModelSearch from "@/components/ModelSearch";
import FeaturedCard from "@/components/FeaturedCard";
import { CategoryIcon, ShieldCheckIcon, ShieldIcon, TruckIcon, ChevronRightIcon } from "@/components/StoreIcons";
import { getBestSellers } from "@/lib/products";
import styles from "@/components/Home.module.css";

const BIG_CATEGORY = { slug: "boards", name: "Motherboards", subtitle: "Logic boards, fans & controllers" };

const SMALL_CATEGORIES = [
  { slug: "ram", name: "RAM & Storage", subtitle: "SODIMM, NVMe & SATA SSD" },
  { slug: "batteries", name: "Batteries", subtitle: "Internal & external" },
  { slug: "keyboards", name: "Keyboards", subtitle: "Full layouts & trackpads" },
  { slug: "screens", name: "Displays", subtitle: "LCD, LED & touch panels" },
  { slug: "chargers", name: "Chargers", subtitle: "Adapters & power cables" },
];

export default async function HomePage() {
  const bestSellers = await getBestSellers(4);

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowDot} />
            System diagnostics ready
          </div>
          <h1 className={styles.heroTitle}>
            Find the right parts for
            <br />
            your <span className={styles.heroAccent}>laptop.</span>
          </h1>
          <p className={styles.heroSub}>
            High-performance hardware, precision engineered for your specific machine. Instantly check compatibility
            and upgrade with confidence.
          </p>
          <ModelSearch />
        </div>
      </section>

      <section className={styles.featureStrip}>
        <div className={styles.featureGrid}>
          <div className={styles.featureItem}>
            <ShieldCheckIcon size={20} />
            <div>
              <div className={styles.featureTitle}>Genuine Parts</div>
              <div className={styles.featureDesc}>Sourced directly from OEMs</div>
            </div>
          </div>
          <div className={styles.featureItem}>
            <ShieldIcon size={20} />
            <div>
              <div className={styles.featureTitle}>1-Year Warranty</div>
              <div className={styles.featureDesc}>On all major components</div>
            </div>
          </div>
          <div className={styles.featureItem}>
            <TruckIcon size={20} />
            <div>
              <div className={styles.featureTitle}>Fast Delivery in Nepal</div>
              <div className={styles.featureDesc}>Next day dispatch available</div>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.eyebrow}>
          <span className={styles.eyebrowDot} />
          Select_component_type
        </div>
        <div className={styles.sectionHeadRow}>
          <h2 className={styles.sectionTitle}>Hardware Categories</h2>
          <Link href="/products" className={styles.viewAll}>
            View All <ChevronRightIcon size={14} />
          </Link>
        </div>

        <div className={styles.categoryGrid}>
          <Link href={`/products?category=${BIG_CATEGORY.slug}`} className={styles.categoryBig}>
            <CategoryIcon slug={BIG_CATEGORY.slug} size={30} className={styles.categoryBigIcon} />
            <div>
              <div className={styles.categoryBigName}>{BIG_CATEGORY.name}</div>
              <div className={styles.categorySub}>{BIG_CATEGORY.subtitle}</div>
            </div>
          </Link>

          <div className={styles.categorySmallGrid}>
            {SMALL_CATEGORIES.map((cat) => (
              <Link key={cat.slug} href={`/products?category=${cat.slug}`} className={styles.categorySmall}>
                <CategoryIcon slug={cat.slug} size={20} className={styles.categorySmallIcon} />
                <div className={styles.categoryName}>{cat.name}</div>
                <div className={styles.categorySub}>{cat.subtitle}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.promoBanner}>
          <div className={styles.promoContent}>
            <div className={styles.promoTag}>
              <span className={styles.eyebrowDot} />
              Limited time offer
            </div>
            <h3 className={styles.promoTitle}>Upgrade Your Speed.</h3>
            <p className={styles.promoDesc}>
              Get up to 20% off on all NVMe SSDs and DDR4/DDR5 RAM kits this week. Boost performance instantly.
            </p>
            <Link href={`/products?category=ram`} className={styles.promoButton}>
              Shop Upgrades <ChevronRightIcon size={14} />
            </Link>
          </div>
          <div className={styles.promoArt}>
            <div className={`${styles.promoPlate} ${styles.promoPlateBlue}`}>
              <CategoryIcon slug="ram" size={30} />
            </div>
            <div className={`${styles.promoPlate} ${styles.promoPlateGreen}`}>
              <CategoryIcon slug="boards" size={30} />
            </div>
          </div>
        </div>
      </section>

      <section className={styles.sectionBestSellers}>
        <div className={styles.eyebrow}>
          <span className={styles.eyebrowDot} />
          Top_rated_components
        </div>
        <h2 className={styles.sectionTitle}>Featured Hardware</h2>
        <div className={styles.bestSellersGrid}>
          {bestSellers.map((p) => (
            <FeaturedCard
              key={p.id}
              productId={p.id}
              variantId={p.variant.id}
              slug={p.slug}
              category={p.category}
              name={p.name}
              imageLabel={p.imageLabel}
              imageUrl={p.imageUrl}
              capacity={p.capacity}
              voltage={p.voltage}
              alsoFits={p.alsoFits}
              price={p.variant.price}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
