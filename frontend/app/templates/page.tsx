import type { Metadata } from "next";
import Navbar from "../../components/landing/Navbar";
import LandingMotion from "../../components/landing/LandingMotion";
import PublicTemplateGallery from "../../components/templates/PublicTemplateGallery";

export const metadata: Metadata = {
  title: "Free Invoice Templates | Invoice XD",
  description: "Browse free professional invoice templates and customize them for your business.",
};

export default function TemplatesPage() {
  return (
    <LandingMotion>
      <div className="landing-frame templates-page-shell" style={{ display: "flex", flexDirection: "column", minHeight: "100vh", background: "#ffffff" }}>
        <Navbar />
        <PublicTemplateGallery />
        <footer className="tpl-minimal-foot">
          <div className="tpl-minimal-foot-inner">
            <span>Invoice XD. Simple invoicing. Smarter sending.</span>
            <nav aria-label="Footer links">
              <a href="/templates">All templates</a>
              <a href="/#faqs">FAQs</a>
              <a href="/login">Log in</a>
            </nav>
          </div>
        </footer>
      </div>
    </LandingMotion>
  );
}
