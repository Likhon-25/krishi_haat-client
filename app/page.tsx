import HeroSection from "@/components/home/HeroSection";
import CategorySection from "@/components/home/CategorySection";
import OpenBatchesSection from "@/components/home/OpenBatchesSection";
import WhyBuySection from "@/components/home/WhyBuySection";
import HowItWorks from "@/components/home/HowItWorks";

export default function Home() {
  return (
    <div>
      <HeroSection />
      <CategorySection />
      <OpenBatchesSection />
      <WhyBuySection />
      <HowItWorks />
    </div>
  );
}
