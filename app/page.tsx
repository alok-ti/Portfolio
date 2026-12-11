import { HeroBento } from "@/components/sections/HeroBento";
import ProjectsSection from "@/components/sections/ProjectsSection";
import ExperienceTimeline from "@/components/sections/ExperienceTimeline";
import SkillsSection from "@/components/sections/SkillsSection";
import { TerminalSection } from "@/components/sections/TerminalSection";
import ContactSection from "@/components/sections/ContactSection";

export default function Home() {
  return (
    <main id="main" className="dot-grid">
      {/* ---------------- Hero bento ---------------- */}
      <HeroBento />

      {/* ---------------- Projects ---------------- */}
      <ProjectsSection />

      {/* ---------------- Experience ---------------- */}
      <ExperienceTimeline />

      {/* ---------------- Skills ---------------- */}
      <SkillsSection />

      {/* ---------------- Terminal ---------------- */}
      <TerminalSection />

      {/* ---------------- Contact + Footer ---------------- */}
      <ContactSection />
    </main>
  );
}
