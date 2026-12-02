import { RevealScanner } from "@/components/studio/reveal-scanner";

// Remounts on every navigation, so each page fades and rises in and the
// reveal observer rescans the new page.
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <div className="n-page">
      {children}
      <RevealScanner />
    </div>
  );
}
