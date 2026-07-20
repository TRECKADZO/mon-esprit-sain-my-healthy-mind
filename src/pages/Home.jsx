import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import HomeNavbar from "@/components/home/HomeNavbar";
import HeroSection from "@/components/home/HeroSection";
import TrustBar from "@/components/home/TrustBar";
import FeaturesSection from "@/components/home/FeaturesSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import B2BSection from "@/components/home/B2BSection";
import SpecialistCTA from "@/components/home/SpecialistCTA";
import FinalCTA from "@/components/home/FinalCTA";
import HomeFooter from "@/components/home/HomeFooter";

export default function Home() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const authenticated = await base44.auth.isAuthenticated();
        setIsAuthenticated(authenticated);
        if (authenticated) {
          const currentUser = await base44.auth.me();
          setUser(currentUser);
        }
      } catch {
        setIsAuthenticated(false);
        setUser(null);
      }
    };
    checkAuth();
  }, []);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate('/Dashboard', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleLogin = () => base44.auth.redirectToLogin('/Dashboard');
  const handleSignup = () => navigate('/Signup');
  const handleDashboard = () => navigate('/Dashboard', { replace: true });
  const handleLogout = () => base44.auth.logout();
  const toggleLanguage = () => setLanguage(l => l === "fr" ? "en" : "fr");

  return (
    <div className="bg-[#0B0F1A]">
      <HomeNavbar
        language={language}
        onToggleLanguage={toggleLanguage}
        isAuthenticated={isAuthenticated}
        user={user}
        onLogin={handleLogin}
        onSignup={handleSignup}
        onDashboard={handleDashboard}
        onLogout={handleLogout}
      />
      <HeroSection
        language={language}
        isAuthenticated={isAuthenticated}
        user={user}
        onLogin={handleLogin}
        onSignup={handleSignup}
        onDashboard={handleDashboard}
      />
      <TrustBar language={language} />
      <FeaturesSection language={language} />
      <TestimonialsSection language={language} />
      <B2BSection language={language} />
      <SpecialistCTA language={language} onLogin={handleLogin} />
      <FinalCTA
        language={language}
        isAuthenticated={isAuthenticated}
        onLogin={handleLogin}
        onSignup={handleSignup}
        onDashboard={handleDashboard}
      />
      <HomeFooter language={language} />
    </div>
  );
}