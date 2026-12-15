import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from "react";

type RevealProps = Omit<HTMLAttributes<HTMLElement>, "children" | "className" | "style" | "id"> & {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** Seconds to wait after the element enters the viewport. */
  delay?: number;
  variant?: "rise" | "fade";
  id?: string;
  style?: CSSProperties;
};

/**
 * Marks an element for the scroll reveal. Server-safe: it only renders data
 * attributes, and RevealScanner (mounted once per page) adds `.is-in` when the
 * element scrolls into view.
 */
export function Reveal({ as: Tag = "div", children, className, delay = 0, variant = "rise", id, style, ...rest }: RevealProps) {
  return (
    <Tag
      {...rest}
      id={id}
      data-reveal={variant === "fade" ? "fade" : ""}
      className={className}
      style={delay ? ({ ...style, "--reveal-delay": `${delay}s` } as CSSProperties) : style}
    >
      {children}
    </Tag>
  );
}

type RevealLinesProps = {
  as?: ElementType;
  lines: ReactNode[];
  className?: string;
  delay?: number;
  id?: string;
  /** Animate on page load (CSS only) instead of when scrolled into view. */
  onLoad?: boolean;
};

/** Headline whose lines slide up from behind a mask one after another. */
export function RevealLines({ as: Tag = "h2", lines, className, delay = 0, id, onLoad }: RevealLinesProps) {
  return (
    <Tag
      id={id}
      {...(onLoad ? {} : { "data-reveal-lines": "" })}
      className={`n-lines ${onLoad ? "n-lines--load" : ""} ${className ?? ""}`}
      style={delay ? ({ "--reveal-delay": `${delay * 1000}ms` } as CSSProperties) : undefined}
    >
      {lines.map((line, index) => (
        <span key={index} style={{ "--i": index } as CSSProperties}>
          <span>{index > 0 ? " " : ""}{line}</span>
        </span>
      ))}
    </Tag>
  );
}
