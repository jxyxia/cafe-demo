import Layout from "@/components/layout/Layout";
import HeroSection from "@/components/home/HeroSection";
import BeanStory from "@/components/home/story/BeanStory";
import SignatureDrinks from "@/components/home/drinks/SignatureDrinks";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import InstagramSection from "@/components/home/InstagramSection";
import HoursLocationSection from "@/components/home/HoursLocationSection";

export default function HomePage() {
  return (
    <Layout>
      <HeroSection />
      <BeanStory />
      <SignatureDrinks />
      <TestimonialsSection />
      <InstagramSection />
      <HoursLocationSection />
    </Layout>
  );
}
