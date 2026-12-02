import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";
import * as dotenv from "dotenv";
import { portfolioItems, pricingPlans, services, subServices } from "../src/db/schema";

dotenv.config({ path: ".env" });

// Adds the Game Development service (with three starter packages) and the
// Umbra game as a portfolio item. Safe to run more than once: existing slugs
// are skipped. Package prices are placeholders, editable from /admin.

const gameService = {
  slug: "game-dev",
  title: "Game Development",
  description:
    "2D and browser games, mobile games, and game UI and art direction — designed, built and published, from the first playable prototype to a release on itch.io or the app stores.",
  deliverables: [
    "Game design and level design",
    "2D art and animation",
    "HTML5 / WebGL builds",
    "Mobile builds (Android / iOS)",
    "itch.io and store publishing",
  ],
  icon: "Gamepad2",
};

const gamePackages = [
  {
    slug: "starter-browser-game",
    name: "Starter Browser Game",
    description: "A focused 2D game that runs in any browser, ready to publish on itch.io or your own site.",
    pricePkr: 60000,
    priceUsd: 220,
    features: ["Core gameplay loop and up to 5 levels", "2D art direction and animation", "Keyboard, mouse and touch controls", "itch.io page and HTML5 build"],
    order: 1,
  },
  {
    slug: "mobile-game",
    name: "Mobile Game (Android / iOS)",
    description: "A polished mobile game with store-ready builds, menus, saves and sound.",
    pricePkr: 150000,
    priceUsd: 550,
    features: ["Android and iOS builds", "Menus, settings and save system", "Sound design and music integration", "Store listing assets"],
    order: 2,
  },
  {
    slug: "custom-advanced-game",
    name: "Custom / Advanced Game",
    description: "Larger games with custom systems, more content, or multiplayer and online features.",
    pricePkr: 300000,
    priceUsd: 1100,
    features: ["Custom mechanics and systems", "Extended content and chapters", "Online features or leaderboards", "Post-launch updates and support"],
    order: 3,
  },
];

const umbra = {
  slug: "umbra",
  title: "Umbra",
  category: "Game Development",
  summary:
    "A wordless, atmospheric silhouette platformer: a boy runs from home into the night, is taken by vampires, and must find his way back across 40 short chapters.",
  outcome: "Released free on itch.io as an HTML5 game, playable in the browser with keyboard, mouse and touch.",
  stack: ["HTML5", "2D platformer", "itch.io"],
  liveUrl: "https://voquarn.itch.io/umbra",
  imageUrl: "/uploads/umbra-trailer.png",
};

// Wording that still names SEO in stored content, replaced in place.
const pricingFeatureRewrites: Record<string, string> = {
  "Basic SEO structure": "Search-ready page structure",
  "Advanced SEO": "Analytics and tracking setup",
};

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is not set in .env");
    process.exit(1);
  }
  const db = drizzle(neon(url));

  // Service + packages.
  const [existingService] = await db.select({ id: services.id }).from(services).where(eq(services.slug, gameService.slug));
  if (existingService) {
    console.log(`Service "${gameService.slug}" already exists (id ${existingService.id}), skipped.`);
  } else {
    const [inserted] = await db.insert(services).values(gameService).returning({ id: services.id });
    for (const pkg of gamePackages) {
      await db.insert(subServices).values({ ...pkg, serviceId: inserted.id });
    }
    console.log(`Inserted service "${gameService.title}" (id ${inserted.id}) with ${gamePackages.length} packages.`);
  }

  // Portfolio item.
  const [existingItem] = await db.select({ id: portfolioItems.id }).from(portfolioItems).where(eq(portfolioItems.slug, umbra.slug));
  if (existingItem) {
    console.log(`Portfolio item "${umbra.slug}" already exists, skipped.`);
  } else {
    await db.insert(portfolioItems).values(umbra);
    console.log(`Inserted portfolio item "${umbra.title}".`);
  }

  // Portfolio items still filed under the retired "SEO" category.
  const seoItems = await db.update(portfolioItems).set({ category: "Web Development" }).where(eq(portfolioItems.category, "SEO")).returning({ slug: portfolioItems.slug });
  if (seoItems.length) console.log(`Recategorised ${seoItems.length} SEO portfolio item(s): ${seoItems.map((i) => i.slug).join(", ")}`);

  // Pricing plan features that mention SEO.
  const plans = await db.select({ id: pricingPlans.id, features: pricingPlans.features }).from(pricingPlans);
  for (const plan of plans) {
    const features = plan.features ?? [];
    const next = features.map((f) => pricingFeatureRewrites[f] ?? f);
    if (next.some((f, i) => f !== features[i])) {
      await db.update(pricingPlans).set({ features: next }).where(eq(pricingPlans.id, plan.id));
      console.log(`Pricing plan #${plan.id}: ${JSON.stringify(features)} -> ${JSON.stringify(next)}`);
    }
  }

  console.log("Done.");
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
