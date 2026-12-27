import Hero from "@/components/home/Hero";
import ShopBySection from "@/components/home/ShopBySection";
import SameDayGifts, { PersonalisedGifts } from "@/components/home/SameDayGifts";
import FeaturedGifts from "@/components/home/FeaturedGifts";
import EditorsPick from "@/components/home/EditorsPick";
import HowItWorks from "@/components/home/HowItWorks";
import Reviews from "@/components/home/Reviews";
import CtaBanner from "@/components/home/CtaBanner";

export default function Home() {
  return (
    <>
      <Hero />
      <ShopBySection />
      <SameDayGifts />
      <FeaturedGifts />
      <EditorsPick />
      <PersonalisedGifts />
      <HowItWorks />
      <Reviews />
      <CtaBanner />
    </>
  );
}
