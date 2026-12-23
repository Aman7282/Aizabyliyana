import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import bcrypt from "bcryptjs";
import catalogImages from "./catalog-images.json";
import { PrismaClient } from "../src/generated/prisma/client";
import { parseMysqlConfig } from "../src/lib/db";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL must be configured with a MySQL connection string.");
}
const adapter = new PrismaMariaDb(parseMysqlConfig(connectionString));
const db = new PrismaClient({ adapter });

const CARE = [
  "Dry clean only.",
  "Do not wash, soak, or bleach.",
  "Avoid direct contact with perfumes or harsh chemicals.",
  "Keep away from direct sunlight and store in a cool, dry place.",
  "Iron on low heat from the reverse side; avoid heat on embroidery.",
].join("\n");

const PRODUCTS = [
  // Pure Silk
  {
    name: "Zar-e-Noor",
    slug: "zar-e-noor",
    sku: "AZ-PS-001",
    categorySlug: "pure-silk",
    color: "Icy Blue / Silver Mist",
    fabric: "Pure Silk",
    workType: "Diagonal hand-work with beads, sequins & fine thread work",
    pricePence: 18500,
    isFeatured: true,
    shortDescription: "Icy blue pure silk straight-cut suit with diagonal hand-embellished bead, sequin and fine thread work.",
    description: "Zar-e-Noor pairs high-grade pure silk in a luminous icy blue tone with diagonal artisanal hand-work. Designed for festive gatherings and formal evenings, custom stitched to your measurements.",
  },
  {
    name: "Aabroo",
    slug: "aabroo",
    sku: "AZ-PS-002",
    categorySlug: "pure-silk",
    color: "Classic Black",
    fabric: "Pure Silk with inner lining",
    workType: "Pulse work detailing along borders & cuffs",
    pricePence: 17500,
    isFeatured: true,
    shortDescription: "Timeless classic black pure silk suit finished with refined pulse work along the borders and cuffs.",
    description: "Aabroo embodies understated Pakistani elegance. Crafted from pure silk with a soft inner lining, its clean black silhouette is elevated with delicate pulse work detailing.",
  },
  {
    name: "Sahrr",
    slug: "sahrr",
    sku: "AZ-PS-003",
    categorySlug: "pure-silk",
    color: "Blue",
    fabric: "Pure Silk with cotton silk lining & medium silk dupatta",
    workType: "Dabka & sequence handwork, shamoz piping",
    pricePence: 19500,
    isFeatured: false,
    shortDescription: "Blue pure silk suit featuring dabka and sequence handwork, shamoz piping and a medium silk dupatta.",
    description: "Sahrr blends traditional dabka craftsmanship with sleek modern tailoring, finished with shamoz piping and lined in breathable cotton silk.",
  },
  {
    name: "Elara",
    slug: "elara",
    sku: "AZ-PS-004",
    categorySlug: "pure-silk",
    color: "Magenta",
    fabric: "Pure Silk with cotton silk lining",
    workType: "Cora, dabka, sequence & Swarovski handwork with shamoz piping",
    pricePence: 20500,
    isFeatured: false,
    shortDescription: "Vibrant magenta pure silk suit with cora, dabka, sequence and Swarovski hand embellishment.",
    description: "Elara is a statement formal crafted in rich magenta pure silk, intricately embellished with cora, dabka, sequins and crystals, completed with shamoz piping.",
  },

  // Pure Sheesha Silk (including Koyal & Muse whose copy describes Pure Sheesha Silk)
  {
    name: "Jahan Ara",
    slug: "jahan-ara",
    sku: "AZ-PSS-001",
    categorySlug: "pure-sheesha-silk",
    color: "Pastel Peach / Rose Water",
    fabric: "Pure Sheesha Silk",
    workType: "Zardozi, sequins, layered pearl (mala) detailing & silk thread embroidery",
    pricePence: 22500,
    isFeatured: true,
    shortDescription: "Pastel peach pure sheesha silk suit with zardozi, sequins, layered pearl detailing and silk thread embroidery.",
    description: "Jahan Ara radiates quiet regal charm in soft rose-water peach sheesha silk. Hand-finished with layered pearl (mala) detailing and fine silk thread work on a classic straight-cut kameez.",
  },
  {
    name: "Afsana",
    slug: "afsana",
    sku: "AZ-PSS-002",
    categorySlug: "pure-sheesha-silk",
    color: "Peach",
    fabric: "Pure Sheesha Silk with medium silk dupatta",
    workType: "Delicate pulse work",
    pricePence: 18500,
    isFeatured: true,
    shortDescription: "Peach pure sheesha silk suit accented with delicate pulse work and paired with a medium silk dupatta.",
    description: "Afsana combines the airy shimmer of pure sheesha silk with subtle pulse work embroidery for effortless daytime or evening wear.",
  },
  {
    name: "Koyal",
    slug: "koyal",
    sku: "AZ-PSS-003",
    categorySlug: "pure-sheesha-silk",
    color: "Black",
    fabric: "Pure Sheesha Silk with soft inner lining",
    workType: "Pulse work",
    pricePence: 18000,
    isFeatured: true,
    shortDescription: "Black pure sheesha silk suit with intricate pulse work and soft inner lining.",
    description: "Koyal is a striking black ensemble tailored from pure sheesha silk with a comfortable lining and delicate artisanal pulse work.",
  },
  {
    name: "Feroza",
    slug: "feroza",
    sku: "AZ-PSS-004",
    categorySlug: "pure-sheesha-silk",
    color: "Emerald Green",
    fabric: "Pure Sheesha Silk",
    workType: "Pulse work on pocket & sleeve edges",
    pricePence: 19500,
    isFeatured: true,
    shortDescription: "Emerald green pure sheesha silk suit finished with pulse work on pocket and sleeve edges.",
    description: "Feroza captures rich jewel-toned elegance in emerald pure sheesha silk, thoughtfully detailed along the cuffs and pocket borders.",
  },
  {
    name: "Anarkali",
    slug: "anarkali",
    sku: "AZ-PSS-005",
    categorySlug: "pure-sheesha-silk",
    color: "Deep Maroon",
    fabric: "Pure Sheesha Silk",
    workType: "Pulse work & fine hand embellishment on neckline and panels",
    pricePence: 21500,
    isFeatured: true,
    shortDescription: "Deep maroon pure sheesha silk suit with pulse work and fine hand embellishment along neckline and panels.",
    description: "Anarkali celebrates our signature deep maroon palette with graceful hand-worked panels crafted for weddings and festive nights.",
  },
  {
    name: "Dilara",
    slug: "dilara",
    sku: "AZ-PSS-006",
    categorySlug: "pure-sheesha-silk",
    color: "Peach",
    fabric: "Pure Sheesha Silk with cotton silk lining & medium silk dupatta",
    workType: "Dabka & sequin work, shamoz piping",
    pricePence: 19500,
    isFeatured: true,
    shortDescription: "Peach pure sheesha silk suit with dabka and sequin work, shamoz piping and medium silk dupatta.",
    description: "Dilara offers a soft, radiant silhouette lined in cotton silk and elevated with fine dabka and sequin handwork.",
  },
  {
    name: "Muse",
    slug: "muse",
    sku: "AZ-PSS-007",
    categorySlug: "pure-sheesha-silk",
    color: "Purple",
    fabric: "Pure Sheesha Silk with cotton silk lining & medium silk dupatta",
    workType: "Multi Swarovski handwork & shamoz piping",
    pricePence: 21000,
    isFeatured: false,
    shortDescription: "Purple pure sheesha silk suit with multi-tone Swarovski handwork, shamoz piping and medium silk dupatta.",
    description: "Muse combines fluid pure sheesha silk with luminous Swarovski crystal detailing and tailored cotton silk lining for comfort and structure.",
  },
  {
    name: "Fiza",
    slug: "fiza",
    sku: "AZ-PSS-008",
    categorySlug: "pure-sheesha-silk",
    color: "Royal Blue",
    fabric: "Sheesha Silk",
    workType: "Hand embellishment on neckline, sleeve cuffs & hemline",
    pricePence: 16500,
    isFeatured: false,
    shortDescription: "Royal blue sheesha silk kurta with hand embellishment on the neckline, cuffs and hemline.",
    description: "Fiza pairs a vibrant royal blue hue with refined artisanal handwork across the neckline, sleeves and hem.",
  },
  {
    name: "Aabshar",
    slug: "aabshar",
    sku: "AZ-PSS-009",
    categorySlug: "pure-sheesha-silk",
    color: "Magenta to Black Ombre",
    fabric: "Sheesha Silk",
    workType: "Hand embellishment on neckline & embroidery on cuffs",
    pricePence: 17500,
    isFeatured: false,
    shortDescription: "Magenta-to-black ombre sheesha silk kurta with hand-embellished neckline and embroidered cuffs.",
    description: "Aabshar features a dramatic magenta-to-black ombre gradient finished with delicate handwork for contemporary evening styling.",
  },
  {
    name: "Raqs",
    slug: "raqs",
    sku: "AZ-PSS-010",
    categorySlug: "pure-sheesha-silk",
    color: "Black",
    fabric: "Sheesha Silk (outer) / Cotton (lining)",
    workType: "Pulse work, cut dana, Swarovski crystals & floral hand embroidery",
    pricePence: 19000,
    isFeatured: false,
    shortDescription: "Black sheesha silk kurta with floral hand embroidery, pulse work, cut dana and Swarovski crystals.",
    description: "Raqs showcases intricate floral hand embroidery accented with cut dana and Swarovski crystals over breathable cotton-lined black sheesha silk.",
  },
  {
    name: "Zahraa",
    slug: "zahraa",
    sku: "AZ-PSS-011",
    categorySlug: "pure-sheesha-silk",
    color: "Signature Edit",
    fabric: "Pure Sheesha Silk with soft cotton lining",
    workType: "Pulse work, cut dana & Swarovski embellishments",
    pricePence: 18500,
    isFeatured: false,
    shortDescription: "Pure sheesha silk suit with soft cotton lining, pulse work, cut dana and Swarovski embellishments.",
    description: "Zahraa is an understated festive classic crafted in pure sheesha silk with a soft cotton lining and delicate hand-applied sparkle.",
  },
];

async function main() {
  const imageMap = catalogImages as Record<string, string[]>;

  const pureSilk = await db.category.upsert({
    where: { slug: "pure-silk" },
    update: {},
    create: {
      name: "Pure Silk",
      slug: "pure-silk",
      image: "/images/catalog/zar-e-noor-1.webp",
      description: "High-grade pure silk suits with refined handwork, smooth drape and timeless Pakistani elegance.",
      metaTitle: "Pure Silk Pakistani Suits UK",
      metaDescription: "Shop hand-embellished pure silk Pakistani suits by Aiza by Liyaana in Manchester, UK.",
      sortOrder: 1,
      isActive: true,
    },
  });
  if (!pureSilk.image) {
    await db.category.update({ where: { id: pureSilk.id }, data: { image: "/images/catalog/zar-e-noor-1.webp" } });
  }

  const sheeshaSilk = await db.category.upsert({
    where: { slug: "pure-sheesha-silk" },
    update: {},
    create: {
      name: "Pure Sheesha Silk",
      slug: "pure-sheesha-silk",
      image: "/images/catalog/jahan-ara-1.webp",
      description: "Luminous pure sheesha silk ensembles adorned with pulse work, dabka, cut dana, pearls and Swarovski crystals.",
      metaTitle: "Pure Sheesha Silk Suits UK",
      metaDescription: "Explore luxury pure sheesha silk Pakistani suits with custom stitching and UK delivery.",
      sortOrder: 2,
      isActive: true,
    },
  });
  if (!sheeshaSilk.image) {
    await db.category.update({ where: { id: sheeshaSilk.id }, data: { image: "/images/catalog/jahan-ara-1.webp" } });
  }

  const catMap: Record<string, string> = {
    "pure-silk": pureSilk.id,
    "pure-sheesha-silk": sheeshaSilk.id,
  };

  for (const p of PRODUCTS) {
    const product = await db.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        categoryId: catMap[p.categorySlug],
        color: p.color,
        fabric: p.fabric,
        workType: p.workType,
        pricePence: p.pricePence,
        stock: 5,
        sizes: "[]",
        allowCustomStitching: true,
        stitchingFeePence: 0,
        isActive: true,
        isFeatured: p.isFeatured,
        shortDescription: p.shortDescription,
        description: p.description,
        careInstructions: CARE,
        metaTitle: `${p.name} — ${p.color} ${p.fabric} Suit`,
        metaDescription: p.shortDescription,
      },
    });

    const existingImages = await db.productImage.count({ where: { productId: product.id } });
    const urls = imageMap[p.slug] || [];
    if (existingImages === 0 && urls.length > 0) {
      await db.productImage.createMany({
        data: urls.map((url, idx) => ({
          productId: product.id,
          url,
          alt: `${p.name} — view ${idx + 1}`,
          sortOrder: idx,
        })),
      });
    }
  }

  // Optional initial SUPER_ADMIN account when ADMIN_EMAIL and ADMIN_PASSWORD are provided
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword && adminPassword.length >= 12) {
    await db.adminUser.upsert({
      where: { email: adminEmail },
      update: {},
      create: {
        email: adminEmail,
        name: "Store Owner",
        role: "SUPER_ADMIN",
        passwordHash: await bcrypt.hash(adminPassword, 12),
      },
    });
    console.log(`Seeded SUPER_ADMIN: ${adminEmail}`);
  } else {
    console.log("Skipped admin creation (set ADMIN_EMAIL and 12+ char ADMIN_PASSWORD in .env, or run npm run admin:create).");
  }

  console.log(`Seeded 2 categories and ${PRODUCTS.length} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
