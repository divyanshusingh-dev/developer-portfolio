
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import GitHubActivity from "./components/GitHubActivity";
import Certifications from "./components/Certifications";
import DesignShowcase from "./components/DesignShowcase";
import Experience from "./components/Experience";
import Education from "./components/Education";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import AdminPdfSecurity from "./components/AdminPdfSecurity";

import Copyright from "./components/Copyright";
import PrivacyPolicy from "./components/PrivacyPolicy";
import TermsOfUse from "./components/TermsOfUse";

import PortfolioAssistant from "./components/PortfolioAssistant";
import WhatsAppButton from "./components/WhatsAppButton";

function PortfolioLayout() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50 text-slate-900">

      {/* SOLID LIGHT BACKGROUND */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-slate-50" />

      {/* WEBSITE CONTENT */}
      <div className="relative z-10">

        <Navbar />

        <main>
          <Hero />
          <About />
          <Skills />
          <Projects />
          <GitHubActivity />
          <Certifications />
          <DesignShowcase />
          <Experience />
          <Education />
          <Contact />
        </main>

        <Footer />

      </div>

      {/* WHATSAPP FLOATING BUTTON */}
      <WhatsAppButton />

      {/* AI ASSISTANT - HOMEPAGE ONLY */}
      <PortfolioAssistant />

    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Main Portfolio */}
        <Route path="/" element={<PortfolioLayout />} />

        {/* Existing Admin Page */}
        <Route
          path="/admin-pdf-security"
          element={<AdminPdfSecurity />}
        />

        {/* Legal Pages */}
        <Route path="/copyright" element={<Copyright />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-of-use" element={<TermsOfUse />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
