import { useState, useEffect, useRef } from "react";
import { HomeTemplate } from "./templates/HomeTemplate/HomeTemplate";
import { DashboardTemplate } from "./templates/DashboardTemplate/DashboardTemplate";
import { useLang } from "../i18n/useLang";
import type { Lang } from "../i18n/translations";

type Screen = "home" | "dashboard";

interface AppShellProps {
  initialLang?: Lang;
}

export function AppShell({ initialLang = "en" }: AppShellProps) {
  const { lang, setLang, t } = useLang(initialLang);
  const [screen, setScreen] = useState<Screen>("home");
  const [user, setUser] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const isMounted = useRef(false);

  // Restore session and sync initial screen from URL
  useEffect(() => {
    const savedToken = sessionStorage.getItem("zap_token");
    const savedEmail = sessionStorage.getItem("zap_email");
    if (savedToken && savedEmail) {
      setToken(savedToken);
      setUser(savedEmail);
      const parts = window.location.pathname.split("/").filter(Boolean);
      if (parts[1] === "your-files") setScreen("dashboard");
    }
    isMounted.current = true;
  }, []);

  // Push URL when screen or lang changes (skip on first mount)
  useEffect(() => {
    if (!isMounted.current) return;
    const path = screen === "dashboard" ? "your-files" : "";
    const target = `/${lang}/${path}`;
    if (window.location.pathname !== target) {
      history.pushState({}, "", target);
    }
  }, [screen, lang]);

  // Sync screen and lang when user navigates with browser back/forward
  useEffect(() => {
    const handler = () => {
      const parts = window.location.pathname.split("/").filter(Boolean);
      const urlLang = parts[0] === "es" ? "es" : "en";
      const isYourFiles = parts[1] === "your-files";
      setLang(urlLang as Lang);
      setScreen(isYourFiles && !!user ? "dashboard" : "home");
    };
    window.addEventListener("popstate", handler);
    return () => window.removeEventListener("popstate", handler);
  }, [user]);

  const handleToggle = () => {
    const newLang: Lang = lang === "en" ? "es" : "en";
    setLang(newLang);
  };

  const handleVerified = (email: string, newToken: string) => {
    setUser(email);
    setToken(newToken);
    sessionStorage.setItem("zap_token", newToken);
    sessionStorage.setItem("zap_email", email);
  };

  const handleUploadDone = () => {
    setScreen("dashboard");
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    sessionStorage.removeItem("zap_token");
    sessionStorage.removeItem("zap_email");
    setScreen("home");
  };

  if (screen === "dashboard" && user) {
    return (
      <DashboardTemplate
        t={t}
        lang={lang}
        toggle={handleToggle}
        email={user}
        token={token}
        onLogout={handleLogout}
        onUpload={() => setScreen("home")}
      />
    );
  }

  return (
    <HomeTemplate
      t={t}
      lang={lang}
      toggle={handleToggle}
      user={user}
      token={token}
      onVerified={handleVerified}
      onUploadDone={handleUploadDone}
      onGoToDashboard={() => setScreen("dashboard")}
    />
  );
}
