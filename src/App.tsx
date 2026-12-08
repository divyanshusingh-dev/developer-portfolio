
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

const Navbar = lazy(() => import("./components/layout/Navbar"));
const Hero = lazy(() => import("./features/portfolio/sections/Hero"));
const About = lazy(() => import("./features/portfolio/sections/About"));
const Skills = lazy(() => import("./features/portfolio/sections/Skills"));
const Projects = lazy(() => import("./features/portfolio/sections/Projects"));
const GitHubActivity = lazy(() => import("./features/portfolio/sections/GitHubActivity"));
const Certifications = lazy(() => import("./features/portfolio/sections/Certifications"));
const DesignShowcase = lazy(() => import("./features/portfolio/sections/DesignShowcase"));
const Experience = lazy(() => import("./features/portfolio/sections/Experience"));
const Education = lazy(() => import("./features/portfolio/sections/Education"));
const Contact = lazy(() => import("./features/portfolio/sections/Contact"));
const Footer = lazy(() => import("./components/layout/Footer"));

const AdminPdfSecurity = lazy(() => import("./features/admin/AdminPdfSecurity"));
const Copyright = lazy(() => import("./pages/Copyright"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsOfUse = lazy(() => import("./pages/TermsOfUse"));

const PortfolioAssistant = lazy(() => import("./features/assistant/PortfolioAssistant"));
const WhatsAppButton = lazy(() => import("./components/layout/WhatsAppButton"));

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="text-center">
        <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-blue-600" />
        <p className="text-sm text-slate-600">Loading...</p>
      </div>
    </div>
  );
}

function PortfolioLayout() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50 text-slate-900">
      <div className="pointer-events-none fixed inset-0 z-0 bg-slate-50" />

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

      <WhatsAppButton />
      <PortfolioAssistant />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route path="/" element={<PortfolioLayout />} />
          <Route path="/admin-pdf-security" element={<AdminPdfSecurity />} />
          <Route path="/copyright" element={<Copyright />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-of-use" element={<TermsOfUse />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;




