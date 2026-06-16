import { Suspense } from "react";
import dynamic from "next/dynamic";
import { Navigation } from "@/components/landing/navigation";
import { HeroSection } from "@/components/landing/hero-section";

// Below-fold sections — dynamically imported to reduce initial JS bundle
const FeaturesSection = dynamic(
  () => import("@/components/landing/features-section").then((m) => ({ default: m.FeaturesSection })),
  { ssr: true }
);
const HowItWorksSection = dynamic(
  () => import("@/components/landing/how-it-works-section").then((m) => ({ default: m.HowItWorksSection })),
  { ssr: true }
);
const InfrastructureSection = dynamic(
  () => import("@/components/landing/infrastructure-section").then((m) => ({ default: m.InfrastructureSection })),
  { ssr: true }
);
const IntegrationsSection = dynamic(
  () => import("@/components/landing/integrations-section").then((m) => ({ default: m.IntegrationsSection })),
  { ssr: true }
);
const DevelopersSection = dynamic(
  () => import("@/components/landing/developers-section").then((m) => ({ default: m.DevelopersSection })),
  { ssr: true }
);
const CtaSection = dynamic(
  () => import("@/components/landing/cta-section").then((m) => ({ default: m.CtaSection })),
  { ssr: true }
);
const FooterSection = dynamic(
  () => import("@/components/landing/footer-section").then((m) => ({ default: m.FooterSection })),
  { ssr: true }
);

// content-visibility: auto — defers style/layout computation for off-screen sections
// contain-intrinsic-size provides an estimated placeholder to prevent layout shift
function SectionWrapper({ children, estimatedHeight }: { children: React.ReactNode; estimatedHeight: string }) {
  return (
    <div style={{ contentVisibility: "auto", containIntrinsicSize: `auto ${estimatedHeight}` }}>
      {children}
    </div>
  );
}

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-x-hidden">
      <Navigation />
      <HeroSection />
      <Suspense>
        <SectionWrapper estimatedHeight="800px"><FeaturesSection /></SectionWrapper>
        <SectionWrapper estimatedHeight="900px"><HowItWorksSection /></SectionWrapper>
        <SectionWrapper estimatedHeight="700px"><InfrastructureSection /></SectionWrapper>
        <SectionWrapper estimatedHeight="800px"><IntegrationsSection /></SectionWrapper>
        <SectionWrapper estimatedHeight="600px"><DevelopersSection /></SectionWrapper>
        <SectionWrapper estimatedHeight="500px"><CtaSection /></SectionWrapper>
        <SectionWrapper estimatedHeight="700px"><FooterSection /></SectionWrapper>
      </Suspense>
    </main>
  );
}
