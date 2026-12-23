import WasteCategories from "@/Components/WasteCategories";
import Hero from "../Components/Hero";
import WhyChooseUs from "@/Components/WhyChooseUs";
import HowItWorks from "@/Components/HowItWorks";
import RecyclingAwareness from "@/Components/RecyclingAwareness";
import Faq from "@/Components/Faq";
import Reviews from "@/Components/Reviews";
import FadeIn from "@/Components/FadeIn";

export default function Home() {
  return (
    <div>
      <Hero />
      <FadeIn>
        <WasteCategories />
      </FadeIn>
      <FadeIn>
        <WhyChooseUs />
      </FadeIn>
      <FadeIn>
        <HowItWorks />
      </FadeIn>
      <FadeIn>
        <RecyclingAwareness />
      </FadeIn>
      <FadeIn>
        <Faq />
      </FadeIn>
      <FadeIn>
        <Reviews />
      </FadeIn>
    </div>
  );
}
