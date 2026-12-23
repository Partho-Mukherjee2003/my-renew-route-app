import WasteCategories from "@/Components/WasteCategories";
import Hero from "../Components/Hero";
import WhyChooseUs from "@/Components/WhyChooseUs";
import HowItWorks from "@/Components/HowItWorks";
import RecyclingAwareness from "@/Components/RecyclingAwareness";

export default async function Home() {
  await new Promise((r) => setTimeout(r, 1000));

  return (
    <div>
      <Hero />
      <WasteCategories/>
      <WhyChooseUs/>
      <HowItWorks/>
      <RecyclingAwareness/>
    </div>
  );
}
