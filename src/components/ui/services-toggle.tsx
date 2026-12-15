"use client";

import { useMemo, useState } from "react";
import type { Service } from "@/lib/site-data";
import { Gift, Zap } from "lucide-react";
import Link from "next/link";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";

type DisplayItem = {
  id: string;
  name: string;
  description: string;
  features: string[];
  categoryName: string;
  parentServiceId: string;
  pricePkr: number;
  priceUsd: number;
  featured: boolean;
  offer: (typeof serviceOffers)[string] | null;
  plan: (typeof servicePlans)[string] | null;
};


// The headline promise for a service, shown as a strip on every one of its
// cards. `covers` drops the feature bullet that would just repeat the strip.
// Services sold on a subscription: pricePkr/priceUsd carry the monthly entry
// point, and these are the other ways to buy the same system.
const servicePlans: Record<string, {
  unit: string;
  alternatives: { pkr: number; usd: number; label: string }[];
}> = {
  "crm-systems": {
    unit: "/month",
    alternatives: [
      { pkr: 20000, usd: 70, label: "per year" },
      { pkr: 30000, usd: 105, label: "one-time" },
    ],
  },
};

const serviceOffers: Record<string, {
  Icon: typeof Gift;
  title: string;
  note: string;
  covers?: RegExp;
}> = {
  "web-dev": {
    Icon: Gift,
    title: "Free domain + free hosting",
    note: "included for the first year",
  },
  "crm-systems": {
    Icon: Zap,
    title: "Working demo in 4 hours",
    note: "see it running before you commit",
    covers: /demo in 4 hours/i,
  },
};

// Keeps the same packages called out as the best choice wherever they're shown.
const featuredSubServiceIds = new Set(["ecommerce-web", "saas-web", "saas-app", "full-saas", "business-crm"]);
const serviceOrder = ["game-dev", "web-dev", "app-dev", "saas-apps", "crm-systems"];

type ServicesToggleProps = {
  services: Service[];
  whatsapp: string;
  limit?: number;
};

export function ServicesToggle({ services, whatsapp, limit }: ServicesToggleProps) {
  const orderedServices = useMemo(
    () =>
      [...services].sort((a, b) => {
        const aIndex = serviceOrder.indexOf(a.id);
        const bIndex = serviceOrder.indexOf(b.id);
        return (aIndex === -1 ? 99 : aIndex) - (bIndex === -1 ? 99 : bIndex);
      }),
    [services],
  );
  const [activeServiceId, setActiveServiceId] = useState<string>(orderedServices[0]?.id ?? "");
  const activeService = orderedServices.find((s) => s.id === activeServiceId) ?? orderedServices[0];
  const [currency, setCurrency] = useState<"PKR" | "USD">("PKR");

  const displayItems = useMemo((): DisplayItem[] => {
    if (!activeService) return [];
    const offer = serviceOffers[activeService.id] ?? null;
    const plan = servicePlans[activeService.id] ?? null;
    return (activeService.subServices || []).map((sub) => ({
      id: sub.id,
      name: sub.name,
      description: sub.description,
      // The strip already states this promise, so don't repeat it as a bullet.
      features: offer?.covers ? sub.features.filter((f) => !offer.covers!.test(f)) : sub.features,
      categoryName: activeService.title,
      parentServiceId: activeService.id,
      pricePkr: sub.pricePkr,
      priceUsd: sub.priceUsd,
      featured: featuredSubServiceIds.has(sub.id),
      offer,
      plan,
    }));
  }, [activeService]);

  const itemsToDisplay = limit ? displayItems.slice(0, limit) : displayItems;

  if (orderedServices.length === 0) return null;

  return (
    <div className="w-full">
      <div className="flex flex-col gap-6 border-b border-[var(--line)] sm:flex-row sm:items-end sm:justify-between">
        <div role="group" aria-label="Service" className="-mb-px flex gap-7 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {orderedServices.map((service) => {
            const active = activeServiceId === service.id;
            return (
              <button
                key={service.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveServiceId(service.id)}
                className={`relative shrink-0 whitespace-nowrap pb-4 text-[15px] tracking-[-0.01em] transition-colors ${active ? "text-[var(--ink)]" : "text-[var(--ink-2)] hover:text-[var(--ink)]"}`}
              >
                {service.title}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[image:var(--accent-gradient)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${active ? "scale-x-100" : "scale-x-0"}`}
                />
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1 self-start pb-3 text-[13px] sm:self-auto" role="group" aria-label="Currency">
          {(["PKR", "USD"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setCurrency(option)}
              aria-pressed={currency === option}
              className={`rounded-[3px] px-2.5 py-1 transition-colors ${currency === option ? "bg-[var(--ink)] text-[var(--ground)]" : "text-[var(--ink-2)] hover:text-[var(--ink)]"}`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="grid border-l border-[var(--line)] md:grid-cols-2 xl:grid-cols-4">
        {itemsToDisplay.map((item) => (
          <article
            key={item.id}
            className="group relative flex h-full flex-col border-b border-r border-[var(--line)] p-6 transition-colors duration-500 hover:bg-[#f7f6f3] md:p-7"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[image:var(--accent-gradient)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
            />
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-[1.2rem] font-medium leading-snug tracking-[-0.02em]">{item.name}</h3>
              {item.featured ? (
                <span className="n-accent-text shrink-0 pt-1 text-[11px] font-medium">Best choice</span>
              ) : null}
            </div>
            <p className="mt-2 line-clamp-2 text-[13px] leading-5 text-[var(--ink-2)]">{item.description}</p>

            <p className="mt-6 text-[clamp(1.6rem,2.4vw,2rem)] font-medium leading-none tracking-[-0.04em]">
              <span className="mr-1 align-top text-[12px] font-normal tracking-normal text-[var(--ink-2)]">{currency}</span>
              {(currency === "PKR" ? item.pricePkr : item.priceUsd) > 0
                ? (currency === "PKR" ? item.pricePkr : item.priceUsd).toLocaleString("en-US")
                : "On request"}
              {item.plan ? <span className="text-[13px] font-normal tracking-normal text-[var(--ink-2)]">{item.plan.unit}</span> : null}
            </p>
            <p className="mt-1 text-[12px] text-[var(--ink-2)]">{(currency === "PKR" ? item.pricePkr : item.priceUsd) > 0 ? "Starting from" : "Contact us for a quote"}</p>

            {item.plan ? (
              <p className="mt-3 text-[12px] text-[var(--ink-2)]">
                Or{" "}
                {item.plan.alternatives
                  .map((alt) => `${currency} ${(currency === "PKR" ? alt.pkr : alt.usd).toLocaleString()} ${alt.label}`)
                  .join("  ·  ")}
              </p>
            ) : null}

            {item.offer ? (
              <p className="mt-5 border-l-2 border-[var(--accent-from)] pl-3 text-[13px] leading-tight">
                {item.offer.title}
                <span className="block text-[12px] text-[var(--ink-2)]">{item.offer.note}</span>
              </p>
            ) : null}

            <ul className="mt-5 border-b border-[var(--line)]">
              {item.features.slice(0, 4).map((feature) => (
                <li key={feature} className="border-t border-[var(--line)] py-2.5 text-[13px] leading-5 text-[var(--ink-2)]">
                  {feature}
                </li>
              ))}
            </ul>

            <div className="mt-auto flex items-center justify-between gap-4 pt-6 text-[14px]">
              <Link href={`/services/${item.parentServiceId}`} aria-label={`View ${item.name}`} className="n-link">
                View package <span aria-hidden="true" className="n-arrow">→</span>
              </Link>
              <WhatsAppLink
                href={`https://wa.me/${whatsapp}?text=Hi%20Voquarn%20Code,%20I%20want%20to%20discuss%20the%20${encodeURIComponent(item.categoryName + " - " + item.name)}%20package.`}
                className="text-[13px] text-[var(--ink-2)] transition-colors hover:text-[var(--ink)]"
                aria-label={`Discuss ${item.name} on WhatsApp`}
              >
                WhatsApp ↗
              </WhatsAppLink>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
