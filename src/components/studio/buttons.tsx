import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type BtnProps = {
  href: string;
  children: string;
  tone?: "ink" | "light";
  className?: string;
  external?: boolean;
} & Omit<ComponentProps<typeof Link>, "href" | "children" | "className">;

/** Solid call-to-action button with a rolling label and gradient wipe. */
export function Btn({ href, children, tone = "ink", className, external, ...rest }: BtnProps) {
  const cls = `n-btn ${tone === "light" ? "n-btn--light" : ""} ${className ?? ""}`;
  const label = (
    <span className="n-btn__roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
  if (external) {
    return (
      <a href={href} className={cls} target="_blank" rel="noreferrer">
        {label}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {label}
    </Link>
  );
}

type ULinkProps = {
  href: string;
  children: ReactNode;
  arrow?: "right" | "down" | "up-right" | "none";
  accent?: boolean;
  className?: string;
  external?: boolean;
};

const arrows = { right: "→", down: "↓", "up-right": "↗", none: "" } as const;

/** Text link with a hairline underline that wipes to the accent gradient. */
export function ULink({ href, children, arrow = "right", accent, className, external }: ULinkProps) {
  const cls = `n-link ${accent ? "n-link--accent" : ""} ${className ?? ""}`;
  const content = (
    <>
      {children}
      {arrow !== "none" ? (
        <span aria-hidden="true" className={`n-arrow ${arrow === "up-right" ? "n-arrow--up" : ""}`}>
          {arrows[arrow]}
        </span>
      ) : null}
    </>
  );
  if (external || href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:")) {
    return (
      <a href={href} className={cls} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {content}
    </Link>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={`n-label ${className ?? ""}`}>{children}</p>;
}
