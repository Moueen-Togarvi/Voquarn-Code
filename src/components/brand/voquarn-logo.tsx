import Image from "next/image";

type VoquarnLogoProps = {
  compact?: boolean;
  className?: string;
  markClassName?: string;
  priority?: boolean;
};

/** The current Voquarn orbit-chevron wordmark, shared by public and admin chrome. */
export function VoquarnLogo({ compact = false, className = "", markClassName = "", priority = false }: VoquarnLogoProps) {
  return (
    <span className={`inline-flex items-center ${compact ? "" : "gap-2.5"} ${className}`}>
      <Image
        src="/voquarn-mark.svg"
        alt=""
        aria-hidden="true"
        width={34}
        height={38}
        priority={priority}
        className={`h-[1.9em] w-auto object-contain ${markClassName}`}
      />
      {!compact ? <span className="leading-none tracking-[-0.055em]">Voquarn</span> : null}
    </span>
  );
}
