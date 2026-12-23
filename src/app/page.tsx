import WasteCategories from "@/Components/WasteCategories";
import Hero from "../Components/Hero";

export default async function Home() {
  await new Promise((r) => setTimeout(r, 1000));

  return (
    <div>
      <Hero />
      <WasteCategories/>
    </div>
  );
}
