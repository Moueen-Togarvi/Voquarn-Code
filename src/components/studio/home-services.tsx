"use client";

import Link from "next/link";
import { useState } from "react";
import type { Service } from "@/lib/site-data";
import { ServiceIcon } from "./service-icon";

const VIEWS = ["all", "list", "grid"] as const;

/** Services with the All / List / Grid switch. */
export function HomeServices({ services }: { services: Service[] }) {
  const [view, setView] = useState<(typeof VIEWS)[number]>("list");

  return (
    <section id="services" className="ed-section">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm text-[var(--ink-2)]">Services</h2>
        <div className="ed-seg flex gap-1" role="group" aria-label="Services view">
          {VIEWS.map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className="capitalize">
              {v}
            </button>
          ))}
        </div>
      </div>

      {view === "grid" ? (
        <div className="ed-svc-grid">
          {services.map((service) => (
            <Link key={service.id} href={`/services/${service.id}`} className="ed-card">
              <ServiceIcon id={service.id} size={20} />
              <b className="font-medium">{service.title}</b>
              <span className="line-clamp-3 text-[13.5px] text-[var(--ink-2)]">{service.description}</span>
              <span className="flex flex-wrap gap-1.5">
                {service.deliverables.slice(0, 4).map((item) => (
                  <span key={item} className="ed-chip !text-xs">{item}</span>
                ))}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="ed-svc-rows">
          {services.map((service) => (
            <div key={service.id}>
              <Link href={`/services/${service.id}`} className="ed-svc-row">
                <span className="flex shrink-0 items-center gap-3">
                  <span className="ed-svc-icon"><ServiceIcon id={service.id} /></span>
                  {service.title}
                </span>
                <span className="ed-svc-desc">{service.description}</span>
              </Link>
              {view === "all" ? (
                <div className="flex flex-wrap gap-1.5 pb-3">
                  {service.deliverables.map((item) => (
                    <span key={item} className="ed-chip !text-xs">{item}</span>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
