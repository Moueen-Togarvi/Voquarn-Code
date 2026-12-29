import { Bot, Clapperboard, Database, Gamepad2, Globe, Layers, Palette, ShoppingCart, Smartphone, Sparkles, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  "web-dev": Globe,
  "app-dev": Smartphone,
  "game-dev": Gamepad2,
  "saas-apps": Layers,
  "crm-systems": Database,
  "motion-graphics": Clapperboard,
  "ai-automation": Bot,
  ecommerce: ShoppingCart,
  design: Palette,
};

export function ServiceIcon({ id, size = 16 }: { id: string; size?: number }) {
  const Icon = ICONS[id] ?? Sparkles;
  return <Icon size={size} strokeWidth={1.75} aria-hidden="true" />;
}
