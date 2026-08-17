import { HomeHero } from "@/components/home/HomeHero";
import { SmartPasteBox } from "@/components/home/SmartPasteBox";
import { ToolGrid } from "@/components/home/ToolGrid";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <SmartPasteBox />
      <ToolGrid />
    </>
  );
}
