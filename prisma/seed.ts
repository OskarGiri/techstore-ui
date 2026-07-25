import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import path from "node:path";

const dbPath = path.join(process.cwd(), "dev.db");
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

type SeedVariant = {
  condition: "New" | "Refurbished" | "Used";
  price: number;
  stockLabel: string;
  warrantyText: string;
  isDefault?: boolean;
};

const CATEGORY_IMAGE_URLS: Record<string, string> = {
  screens:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/Disassembled_LCD_screen_assembly_of_a_Lenovo_ThinkPad_X220.jpg/960px-Disassembled_LCD_screen_assembly_of_a_Lenovo_ThinkPad_X220.jpg",
  batteries:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Acer_AC10D31_Li-ion_battery_pack-3588.jpg/960px-Acer_AC10D31_Li-ion_battery_pack-3588.jpg",
  keyboards:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/HP_Pavilion_Computer_laptop_keyboard_closeup.jpg/960px-HP_Pavilion_Computer_laptop_keyboard_closeup.jpg",
  ram: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Pile_of_Laptop_%26_Desktop_RAM_Memory_Modules.jpg/960px-Pile_of_Laptop_%26_Desktop_RAM_Memory_Modules.jpg",
  boards:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Lenovo_ThinkPad_X220_motherboard_%28FRU_04W3290%29_with_CPU_heatsink_backplate_installed_and_removed.jpg/960px-Lenovo_ThinkPad_X220_motherboard_%28FRU_04W3290%29_with_CPU_heatsink_backplate_installed_and_removed.jpg",
  chargers:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Lenovo_65W_20V_AC_adapter_%28FRU_42T5283%29_for_ThinkPad_laptops.jpg/960px-Lenovo_65W_20V_AC_adapter_%28FRU_42T5283%29_for_ThinkPad_laptops.jpg",
};

type SeedProduct = {
  slug: string;
  name: string;
  sku: string;
  category: string;
  imageLabel: string;
  imageUrl?: string;
  tagline: string;
  capacity?: string;
  voltage?: string;
  replaces?: string;
  alsoFits?: string;
  includes?: string;
  variants: SeedVariant[];
};

// Base data mirrors Component.PRODUCTS from Tech Store.dc.html. Each catalog
// entry's original single condition/price becomes the "default" variant;
// New/Refurbished/Used tiers are derived using the same ratios as the
// hi-fi prototype's battery detail page (89 / 54 / 39).
const RATIOS: Record<SeedVariant["condition"], number> = {
  New: 1,
  Refurbished: 0.607,
  Used: 0.438,
};

const WARRANTY: Record<SeedVariant["condition"], string> = {
  New: "Sealed, 1-yr warranty",
  Refurbished: "≥90% health, 6-mo warranty",
  Used: "≥80% health, 90-day",
};

// Catalog was originally priced in USD; convert to NPR at an approximate
// market rate and round to a clean figure.
const USD_TO_NPR = 133;
function npr(usd: number) {
  return Math.round((usd * USD_TO_NPR) / 100) * 100;
}

function tiersFor(defaultCond: SeedVariant["condition"], basePrice: number, stockLabel: string): SeedVariant[] {
  // basePrice is the price at defaultCond; back it out to a "New" anchor price.
  const anchor = Math.round(basePrice / RATIOS[defaultCond]);
  return (["New", "Refurbished", "Used"] as const).map((condition) => ({
    condition,
    price: condition === defaultCond ? basePrice : Math.round(anchor * RATIOS[condition]),
    stockLabel: condition === defaultCond ? stockLabel : "In stock",
    warrantyText: WARRANTY[condition],
    isDefault: condition === defaultCond,
  }));
}

const PRODUCTS: SeedProduct[] = [
  {
    slug: "61wh-internal-battery",
    name: "61Wh Internal Battery",
    sku: "01AV489",
    category: "batteries",
    imageLabel: "battery photo",
    tagline: "Genuine Lenovo cell pack",
    capacity: "61Wh (5,230 mAh)",
    voltage: "11.46V, 3-cell Li-Polymer",
    replaces: "01AV489 · SB10K97597 · L17M3P71",
    alsoFits: "ThinkPad T470 · T480 · A475 · A485",
    includes: "Battery, install guide, T5 driver",
    variants: [
      { condition: "New", price: npr(89), stockLabel: "In stock", warrantyText: WARRANTY.New, isDefault: true },
      { condition: "Refurbished", price: npr(54), stockLabel: "In stock", warrantyText: WARRANTY.Refurbished },
      { condition: "Used", price: npr(39), stockLabel: "In stock", warrantyText: WARRANTY.Used },
    ],
  },
  {
    slug: "14-fhd-ips-display-panel",
    name: '14" FHD IPS Display Panel',
    sku: "NV140FHM",
    category: "screens",
    imageLabel: "screen photo",
    tagline: "1920×1080 matte IPS panel",
    capacity: "14.0\" diagonal, 1920×1080",
    voltage: "eDP 30-pin connector",
    replaces: "NV140FHM-N49 · B140HAN04.2",
    alsoFits: "ThinkPad T470 · T480 · T490",
    includes: "Panel, mounting tape, install guide",
    variants: tiersFor("New", npr(119), "In stock"),
  },
  {
    slug: "us-backlit-keyboard",
    name: "US Backlit Keyboard",
    sku: "01YP280",
    category: "keyboards",
    imageLabel: "keyboard photo",
    tagline: "Full US layout, spill-resistant",
    capacity: "US QWERTY, backlit",
    voltage: "Flex cable, 24-pin",
    replaces: "01YP280 · SN20P33445",
    alsoFits: "ThinkPad T470 · T480",
    includes: "Keyboard, install guide",
    variants: tiersFor("Refurbished", npr(44), "In stock"),
  },
  {
    slug: "16gb-ddr4-2400-sodimm",
    name: "16GB DDR4-2400 SODIMM",
    sku: "CT16G4SF",
    category: "ram",
    imageLabel: "RAM photo",
    tagline: "Crucial-grade DDR4 SODIMM",
    capacity: "16GB",
    voltage: "DDR4-2400, 1.2V",
    replaces: "CT16G4SFD824A",
    alsoFits: "ThinkPad T470 · T480 · X1 Carbon Gen 5/6",
    includes: "Memory module, anti-static bag",
    variants: tiersFor("New", npr(52), "In stock"),
  },
  {
    slug: "motherboard-i5-8350u",
    name: "Motherboard · i5-8350U",
    sku: "01YR934",
    category: "boards",
    imageLabel: "board photo",
    tagline: "Integrated i5-8350U CPU",
    capacity: "Intel Core i5-8350U",
    voltage: "UMA graphics",
    replaces: "01YR934 · NM-B031",
    alsoFits: "ThinkPad T480",
    includes: "Motherboard, thermal paste",
    variants: tiersFor("Refurbished", npr(189), "3 left"),
  },
  {
    slug: "65w-usb-c-charger",
    name: "65W USB-C Charger",
    sku: "4X20M262",
    category: "chargers",
    imageLabel: "charger photo",
    tagline: "Slim tip USB-C power adapter",
    capacity: "65W max output",
    voltage: "20V / 3.25A",
    replaces: "4X20M262 · SA10Z14413",
    alsoFits: "Most USB-C ThinkPads",
    includes: "Adapter, power cable",
    variants: tiersFor("New", npr(34), "In stock"),
  },
  {
    slug: "trackpad-assembly",
    name: "Trackpad Assembly",
    sku: "01LV560",
    category: "keyboards",
    imageLabel: "trackpad photo",
    tagline: "Precision glass trackpad",
    capacity: "Multi-touch, click-integrated",
    voltage: "Flex cable connector",
    replaces: "01LV560",
    alsoFits: "ThinkPad T480 · T480s",
    includes: "Trackpad, adhesive, install guide",
    variants: tiersFor("Used", npr(29), "5 left"),
  },
  {
    slug: "cooling-fan-heatsink",
    name: "Cooling Fan + Heatsink",
    sku: "01ER498",
    category: "boards",
    imageLabel: "fan photo",
    tagline: "OEM fan and heatsink assembly",
    capacity: "5V DC fan",
    voltage: "4-pin connector",
    replaces: "01ER498",
    alsoFits: "ThinkPad T480",
    includes: "Fan/heatsink, thermal paste",
    variants: tiersFor("New", npr(27), "In stock"),
  },
  {
    slug: "512gb-nvme-ssd",
    name: "512GB NVMe SSD",
    sku: "SN730",
    category: "ram",
    imageLabel: "SSD photo",
    tagline: "M.2 2280 NVMe SSD",
    capacity: "512GB",
    voltage: "PCIe Gen3 x4, M.2 2280",
    replaces: "WDS512G1X0C-00ENX0",
    alsoFits: "Any M.2 NVMe-compatible laptop",
    includes: "SSD, install guide",
    variants: tiersFor("Used", npr(41), "In stock"),
  },
  {
    slug: "bottom-cover-base",
    name: "Bottom Cover / Base",
    sku: "01YR485",
    category: "screens",
    imageLabel: "cover photo",
    tagline: "Replacement chassis base",
    capacity: "Full bottom shell",
    voltage: "—",
    replaces: "01YR485",
    alsoFits: "ThinkPad T480",
    includes: "Bottom cover, screws",
    variants: tiersFor("Used", npr(24), "2 left"),
  },
  {
    slug: "lcd-hinge-set",
    name: "LCD Hinge Set (L+R)",
    sku: "01AXY05",
    category: "screens",
    imageLabel: "hinges photo",
    tagline: "Left and right display hinges",
    capacity: "Pair (left + right)",
    voltage: "—",
    replaces: "01AXY05",
    alsoFits: "ThinkPad T470 · T480",
    includes: "2 hinges, mounting screws",
    variants: tiersFor("New", npr(19), "In stock"),
  },
  {
    slug: "webcam-mic-module",
    name: "Webcam + Mic Module",
    sku: "01HW028",
    category: "screens",
    imageLabel: "webcam photo",
    tagline: "720p HD camera + mic array",
    capacity: "720p HD",
    voltage: "Flex cable connector",
    replaces: "01HW028",
    alsoFits: "ThinkPad T480",
    includes: "Camera module, install guide",
    variants: tiersFor("Refurbished", npr(22), "In stock"),
  },
  {
    slug: "90w-ac-adapter-barrel",
    name: "90W AC Adapter (barrel)",
    sku: "45N0306",
    category: "chargers",
    imageLabel: "charger photo",
    tagline: "Round barrel-tip power adapter",
    capacity: "90W max output",
    voltage: "20V / 4.5A",
    replaces: "45N0306 · SA10Z16939",
    alsoFits: "Round-tip ThinkPads",
    includes: "Adapter, power cable",
    variants: tiersFor("Refurbished", npr(21), "In stock"),
  },
  {
    slug: "24wh-external-battery",
    name: "24Wh External Battery",
    sku: "01AV490",
    category: "batteries",
    imageLabel: "battery photo",
    tagline: "Slice/rear external cell pack",
    capacity: "24Wh (2,090 mAh)",
    voltage: "11.25V, 3-cell Li-Polymer",
    replaces: "01AV490 · SB10K97598",
    alsoFits: "ThinkPad T470 · T480",
    includes: "Battery, install guide",
    variants: tiersFor("Used", npr(35), "4 left"),
  },
  {
    slug: "156-fhd-touch-display-panel",
    name: '15.6" FHD Touch Display Panel',
    sku: "5D10K81121",
    category: "screens",
    imageLabel: "touch screen photo",
    tagline: "1920×1080 touch digitizer panel",
    capacity: '15.6" diagonal, 1920×1080 touch',
    voltage: "eDP 40-pin connector",
    replaces: "5D10K81121 · N156HCE-EAA",
    alsoFits: "ThinkPad T580 · T590",
    includes: "Panel, digitizer cable, install guide",
    variants: tiersFor("New", npr(129), "In stock"),
  },
  {
    slug: "lcd-bezel-black",
    name: "LCD Bezel (Black)",
    sku: "AP0TT000400",
    category: "screens",
    imageLabel: "bezel photo",
    tagline: "Front display trim, matte black",
    capacity: 'Fits 14" panels',
    voltage: "—",
    replaces: "AP0TT000400",
    alsoFits: "ThinkPad T470 · T480",
    includes: "Bezel, clips",
    variants: tiersFor("Used", npr(14), "6 left"),
  },
  {
    slug: "6-cell-72wh-extended-battery",
    name: "6-Cell 72Wh Extended Battery",
    sku: "01AV496",
    category: "batteries",
    imageLabel: "battery photo",
    tagline: "High-capacity slice battery",
    capacity: "72Wh (6,140 mAh)",
    voltage: "11.4V, 6-cell Li-Ion",
    replaces: "01AV496 · SB10K97600",
    alsoFits: "ThinkPad T470 · T480",
    includes: "Battery, install guide",
    variants: tiersFor("New", npr(109), "In stock"),
  },
  {
    slug: "cmos-coin-battery",
    name: "CMOS / RTC Coin Battery",
    sku: "CR2032-BK",
    category: "batteries",
    imageLabel: "CMOS battery photo",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/CMOS_Battery%2C_Motherboard.jpg/960px-CMOS_Battery%2C_Motherboard.jpg",
    tagline: "Motherboard clock backup cell",
    capacity: "CR2032, 3V",
    voltage: "3V lithium coin cell",
    replaces: "CR2032 · 2-wire JST",
    alsoFits: "Most ThinkPad motherboards",
    includes: "Battery, connector cable",
    variants: tiersFor("New", npr(7), "In stock"),
  },
  {
    slug: "uk-backlit-keyboard",
    name: "UK Backlit Keyboard",
    sku: "01YP281",
    category: "keyboards",
    imageLabel: "UK keyboard photo",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Lenovo_keyboard_%283453201147%29.jpg/960px-Lenovo_keyboard_%283453201147%29.jpg",
    tagline: "Full UK layout, backlit",
    capacity: "UK QWERTY, backlit",
    voltage: "Flex cable, 24-pin",
    replaces: "01YP281 · SN20P33446",
    alsoFits: "ThinkPad T470 · T480",
    includes: "Keyboard, install guide",
    variants: tiersFor("Refurbished", npr(46), "In stock"),
  },
  {
    slug: "palmrest-fingerprint-reader",
    name: "Palmrest with Fingerprint Reader",
    sku: "01YR490",
    category: "keyboards",
    imageLabel: "palmrest photo",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/9/92/Lenovo_ThinkPad_X220_Fingerprint_Reader_LMP-3_-_external_side.jpg/960px-Lenovo_ThinkPad_X220_Fingerprint_Reader_LMP-3_-_external_side.jpg",
    tagline: "Palmrest assembly with fingerprint sensor",
    capacity: "Integrated fingerprint reader",
    voltage: "Flex cable connector",
    replaces: "01YR490",
    alsoFits: "ThinkPad T480",
    includes: "Palmrest, fingerprint module, screws",
    variants: tiersFor("Used", npr(32), "3 left"),
  },
  {
    slug: "8gb-ddr4-2666-sodimm",
    name: "8GB DDR4-2666 SODIMM",
    sku: "CT8G4SFS8",
    category: "ram",
    imageLabel: "RAM photo",
    tagline: "Crucial-grade DDR4 SODIMM",
    capacity: "8GB",
    voltage: "DDR4-2666, 1.2V",
    replaces: "CT8G4SFS826A",
    alsoFits: "ThinkPad T480 · T490 · X1 Carbon Gen 6/7",
    includes: "Memory module, anti-static bag",
    variants: tiersFor("New", npr(29), "In stock"),
  },
  {
    slug: "1tb-sata-ssd",
    name: '1TB SATA SSD 2.5"',
    sku: "MZ7LN1T0",
    category: "ram",
    imageLabel: "SSD photo",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/9/92/Intel_DC_S3700_SSD_series%2C_top_side_of_a_100_GB_SATA_3.0_model.jpg/960px-Intel_DC_S3700_SSD_series%2C_top_side_of_a_100_GB_SATA_3.0_model.jpg",
    tagline: "2.5-inch SATA III SSD",
    capacity: "1TB",
    voltage: 'SATA III 6Gb/s, 2.5"',
    replaces: "MZ7LN1T0HMJP",
    alsoFits: 'Any 2.5" SATA-compatible laptop',
    includes: "SSD, mounting screws",
    variants: tiersFor("New", npr(58), "In stock"),
  },
  {
    slug: "motherboard-i7-8650u",
    name: "Motherboard · i7-8650U",
    sku: "01YR935",
    category: "boards",
    imageLabel: "board photo",
    tagline: "Integrated i7-8650U CPU",
    capacity: "Intel Core i7-8650U",
    voltage: "UMA graphics",
    replaces: "01YR935 · NM-B031",
    alsoFits: "ThinkPad T480",
    includes: "Motherboard, thermal paste",
    variants: tiersFor("Refurbished", npr(229), "2 left"),
  },
  {
    slug: "wifi-6-card-ax200",
    name: "WiFi 6 Card (AX200)",
    sku: "01AX801",
    category: "boards",
    imageLabel: "wifi card photo",
    tagline: "Intel AX200 dual-band WiFi 6 + BT 5.1",
    capacity: "2.4/5GHz, up to 2.4Gbps",
    voltage: "M.2 2230 key E",
    replaces: "01AX801 · AX200NGW",
    alsoFits: "Most M.2-compatible ThinkPads",
    includes: "WiFi card, antenna adapters",
    variants: tiersFor("New", npr(24), "In stock"),
  },
  {
    slug: "45w-slim-usb-c-charger",
    name: "45W Slim USB-C Charger",
    sku: "4X20E75135",
    category: "chargers",
    imageLabel: "charger photo",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Apple_USB-C_%28USB_Type_C%29_87W_Power_Adapter_for_MacBook_Pro_%2848979218053%29.jpg/960px-Apple_USB-C_%28USB_Type_C%29_87W_Power_Adapter_for_MacBook_Pro_%2848979218053%29.jpg",
    tagline: "Compact USB-C power adapter",
    capacity: "45W max output",
    voltage: "20V / 2.25A",
    replaces: "4X20E75135 · SA10R16916",
    alsoFits: "Most USB-C ThinkPads",
    includes: "Adapter, power cable",
    variants: tiersFor("New", npr(27), "In stock"),
  },
  {
    slug: "dc-power-jack-cable",
    name: "DC Power Jack Cable",
    sku: "01AX905",
    category: "chargers",
    imageLabel: "DC jack photo",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Lenovo_ThinkPad_X220_power_jack_cable_with_7.5x5.5_mm_connector.jpg/960px-Lenovo_ThinkPad_X220_power_jack_cable_with_7.5x5.5_mm_connector.jpg",
    tagline: "Barrel-tip DC-in jack with cable",
    capacity: "7.9×5.5mm barrel tip",
    voltage: "Flex cable, board connector",
    replaces: "01AX905",
    alsoFits: "ThinkPad T470 · T480 (barrel-tip)",
    includes: "DC jack, cable, install guide",
    variants: tiersFor("Used", npr(11), "4 left"),
  },
];

async function main() {
  for (const p of PRODUCTS) {
    const imageUrl = p.imageUrl ?? CATEGORY_IMAGE_URLS[p.category];
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: { imageUrl },
      create: {
        slug: p.slug,
        name: p.name,
        sku: p.sku,
        category: p.category,
        imageLabel: p.imageLabel,
        imageUrl,
        tagline: p.tagline,
        capacity: p.capacity,
        voltage: p.voltage,
        replaces: p.replaces,
        alsoFits: p.alsoFits,
        includes: p.includes,
      },
    });

    for (const v of p.variants) {
      await prisma.productVariant.upsert({
        where: { productId_condition: { productId: product.id, condition: v.condition } },
        update: {
          price: v.price,
          stockLabel: v.stockLabel,
          warrantyText: v.warrantyText,
          isDefault: v.isDefault ?? false,
        },
        create: { ...v, productId: product.id },
      });
    }
  }
  console.log(`Seeded ${PRODUCTS.length} products.`);

  // Bootstrap the first admin from env so the /admin area is reachable after a
  // fresh install. Idempotent: promotes/updates the account if it already exists.
  const adminEmail = (process.env.ADMIN_EMAIL ?? "admin@techstore.local").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? "admin1234";
  const passwordHash = await bcrypt.hash(adminPassword, 10);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "admin", isBlocked: false, passwordHash },
    create: { name: "Store Admin", email: adminEmail, passwordHash, role: "admin" },
  });
  console.log(`Admin ready: ${adminEmail}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
