import Hero from "@/components/home/Hero";
import Occasions from "@/components/home/Occasions";
import ShopBySection from "@/components/home/ShopBySection";
import FeaturedGifts from "@/components/home/FeaturedGifts";
import EditorsPick from "@/components/home/EditorsPick";
import HowItWorks from "@/components/home/HowItWorks";
import Reviews from "@/components/home/Reviews";
import CtaBanner from "@/components/home/CtaBanner";

export default function Home() {
  return (
    <>
      <Hero />
      <Occasions />
      <ShopBySection />
      <FeaturedGifts />
      <EditorsPick />
      <HowItWorks />
      <Reviews />
      <CtaBanner />
    </>
  );
}
