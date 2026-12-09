import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";
import FeaturesSection from "../components/FeaturesSection";
import HowItWorksSection from "../components/HowItWorksSection";
import ArchitectureSection from "../components/ArchitectureSection";
import CTASection from "../components/CTASection";
import FooterSection from "../components/FooterSection";

export default function LandingPage() {
  return (
    <div
      className="relative min-h-screen overflow-hidden bg-[#f8f5ff] font-sans text-slate-800"
      style={{
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.22), rgba(255,255,255,0.22)), url('/images/image.png')",
        backgroundSize: "cover",
        backgroundPosition: "center top",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-white/10" />

      <Navbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <ArchitectureSection />
        <CTASection />
      </main>
      <FooterSection />
    </div>
  );
}
