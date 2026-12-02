import Image from "next/image";
import type { ClientCategory, ClientLogo } from "@/lib/site-data";
import { Reveal } from "./reveal";

/** Quiet monochrome client row with a slow marquee. */
export function ClientLogos({ logos, categories }: { logos: ClientLogo[]; categories: ClientCategory[] }) {
  if (!logos.length && !categories.length) return null;
  const repeat = logos.length ? Math.max(2, Math.ceil(14 / logos.length)) : 0;
  const loop = Array.from({ length: repeat }, () => logos).flat();

  return (
    <section id="trusted" className="border-t border-[var(--line)] py-10 md:py-14">
      <div className="n-wrap grid gap-8 md:grid-cols-12 md:items-center">
        <Reveal as="p" className="n-label md:col-span-3" variant="fade">
          Teams we&rsquo;ve worked with
        </Reveal>
        {logos.length ? (
          <div className="relative overflow-hidden md:col-span-9 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
            <div className="animate-marquee-ltr flex items-center gap-8 md:gap-12">
              {[...loop, ...loop].map((logo, index) => (
                <div key={`${logo.name}-${index}`} className="flex shrink-0 items-center justify-center" title={logo.name}>
                  <span className="relative block size-20 overflow-hidden rounded-full transition-transform duration-500 hover:-translate-y-1 md:size-24">
                    <Image
                      src={logo.logoUrl}
                      alt={index < logos.length ? logo.name : ""}
                      fill
                      sizes="96px"
                      className="object-cover"
                      unoptimized={!logo.logoUrl.startsWith("/")}
                    />
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
      {categories.length ? (
        <div className="n-wrap mt-10 md:grid md:grid-cols-12">
          <p className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-[var(--ink-2)] md:col-span-9 md:col-start-4">
            {categories.map((category) => (
              <span key={category.label}>{category.label}</span>
            ))}
          </p>
        </div>
      ) : null}
    </section>
  );
}
