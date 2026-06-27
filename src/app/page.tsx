import { Hero } from "@/components/Hero";
import { AppShowcase } from "@/components/AppShowcase";
import { Features } from "@/components/Features";
import { TechStack } from "@/components/TechStack";
import { CTASection } from "@/components/CTASection";
import { Footer } from "@/components/Footer";
import { PageLayout } from "@/components/PageLayout";

export default function Home() {
  return (
    <PageLayout>
      <Hero />
      <AppShowcase />
      <Features />
      <TechStack />
      <CTASection />
      <Footer />
    </PageLayout>
  );
}
