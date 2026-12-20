import { buildMetadata } from "@/lib/metadata";
import { Directory } from "@/components/tools/directory";
import { DirectorySchema } from "@/components/tools/schema";
import { AdsterraNative } from "@/components/ui/adsterra-native";
export const metadata = buildMetadata(
  "Free Online Tools for Developers, Designers & Startups | Voquarn Code",
  "Explore 100 free tools for websites, business, development, design, images and marketing.",
  "/tools",
);
export default function Page() {
  return (
    <>
      <DirectorySchema />
      <Directory />
      <AdsterraNative placement="tools-directory" />
    </>
  );
}
