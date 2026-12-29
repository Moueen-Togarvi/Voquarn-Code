import type { Service, PortfolioItem } from "./site-data";

export function publicServices(services: Service[]): Service[] {
  const web = services.find(s => s.id === "web-dev");
  const specialties: Service[] = [
    {
      id: "ai-automation", title: "AI Automation",
      description: "Connect customer questions, lead forms and routine tasks to the tools your team uses. Start with one workflow and decide which actions need human approval.",
      deliverables: ["Workflow mapping and integration requirements", "Chatbot answers grounded in approved business content", "Lead routing and CRM updates", "Test scenarios and handoff rules"],
    },
    {
      id: "ecommerce", title: "Ecommerce Development",
      description: "We build online stores for businesses that need product variants, a mobile checkout and a clear way to handle orders after payment.",
      deliverables: ["Product catalogue and filters", "Cart and checkout", "Payment and shipping configuration", "Order and inventory workflows"],
      subServices: web?.subServices?.filter(p => /commerce|online store/i.test(p.name)),
    },
  ];
  return [...services, ...specialties.filter(s => !services.some(existing => existing.id === s.id))];
}

export function startingPrice(service?: Service) {
  const first = service?.subServices?.filter(p => p.pricePkr > 0 || p.priceUsdt > 0 || (p.priceUsd ?? 0) > 0)
    .sort((a, b) => (a.pricePkr || Infinity) - (b.pricePkr || Infinity) || (a.priceUsdt || Infinity) - (b.priceUsdt || Infinity) || (a.priceUsd ?? Infinity) - (b.priceUsd ?? Infinity))[0];
  if (!first) return "Request a quote based on your scope, integrations and support needs.";
  const prices = [first.pricePkr > 0 && "PKR " + first.pricePkr.toLocaleString("en-US"),
    first.priceUsdt > 0 && "USDT " + first.priceUsdt.toLocaleString("en-US"),
    (first.priceUsd ?? 0) > 0 && "$" + first.priceUsd?.toLocaleString("en-US")].filter(Boolean);
  return first.name + " starts at " + prices.join(" / ") + ".";
}

export function serviceForTopic(topic: string) {
  if (/\b(game|games|gaming|unity|godot)\b/i.test(topic)) return "game-dev";
  if (/motion graphics|explainer video|product launch video|demo animation|after effects/i.test(topic)) return "motion-graphics";
  if (/e-?commerce|shopify|online store|woocommerce/i.test(topic)) return "ecommerce";
  if (/\bai\b|chatbot|automation|whatsapp/i.test(topic)) return "ai-automation";
  if (/\bcrm\b|inventory|point of sale/i.test(topic)) return "crm-systems";
  if (/saas/i.test(topic)) return "saas-apps";
  if (/mobile app|android|ios app|app development/i.test(topic)) return "app-dev";
  if (/website|web development|next\.js|web design|wordpress/i.test(topic)) return "web-dev";
}

export function portfolioAnswer(items: PortfolioItem[]) {
  return items.length ? "Yes. Our published projects include " + new Intl.ListFormat("en").format(items.slice(0,4).map(i => i.title)) + ". Visit the portfolio for project summaries and outcomes." : "Contact us for examples relevant to your project.";
}

export const buyerQuestions: Record<string, [string, string]> = {
  "web-dev": ["Do I need a website or a web app?", "A website works for publishing services and collecting enquiries. Choose a web app when customers need accounts, saved data or a dashboard."],
  "app-dev": ["When is a mobile app worth building?", "An app makes sense when customers return often or need phone features such as notifications, a camera or offline access. A responsive website can cover occasional visits."],
  "game-dev": ["What should a first playable prototype include?", "Pick a target device, one level and one action players repeat. Test controls, feedback and performance before investing in more levels or final art."],
  "saas-apps": ["What belongs in a SaaS MVP?", "Start with one customer workflow, account access and a way to measure completion. Add billing if customers will pay during the pilot. Defer advanced reporting until the team knows which decisions it supports."],
  "crm-systems": ["Should I choose a CRM or custom SaaS?", "A CRM helps an internal team track records and follow-ups. Choose SaaS when separate customer organisations need their own accounts, permissions and subscription plans."],
  "motion-graphics": ["What can a motion graphics video show?", "A short video can explain a product, demonstrate an app interface, introduce a launch, or make a service and its pricing easier to understand."],
  ecommerce: ["Can I keep my current product catalogue?", "Share a sample export with variants, stock levels and image links. We can map fields, check missing data and plan redirects for existing product URLs before migration."],
  "ai-automation": ["Do I need a chatbot, an AI agent or a workflow?", "Use a chatbot to answer questions from approved content. Use fixed rules for predictable steps such as routing WhatsApp enquiries. Consider an agent when the next step depends on context, with human approval for sensitive actions."],
};
