import Hero from "../Components/Hero";

export default async function Home() {
  await new Promise((r) => setTimeout(r, 4000));

  return (
    <div>
      <Hero />
    </div>
  );
}
