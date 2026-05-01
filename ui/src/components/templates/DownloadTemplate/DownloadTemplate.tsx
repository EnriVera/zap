import { useState, useEffect, useRef } from "react";
import { ZapLogo } from "../../atoms/ZapLogo/ZapLogo";
import { Spinner } from "../../atoms/Spinner/Spinner";
import { Button } from "../../atoms/Button/Button";
import { useLang } from "../../../i18n/useLang";

type State = "preparing" | "started" | "expired" | "not_";

const S3_URL_TTL_MS = 9 * 60 * 1000; // 9 min — S3 presigned URLs expire at 10

function cacheKey(token: string) {
  return "zap:dl:" + token;
}

function getCached(token: string): string | null {
  try {
    const raw = localStorage.getItem(cacheKey(token));
    if (!raw) return null;
    const { url, cachedAt } = JSON.parse(raw) as { url: string; cachedAt: number };
    if (Date.now() - cachedAt > S3_URL_TTL_MS) {
      localStorage.removeItem(cacheKey(token));
      return null;
    }
    return url;
  } catch {
    return null;
  }
}

function setCache(token: string, url: string) {
  try {
    localStorage.setItem(cacheKey(token), JSON.stringify({ url, cachedAt: Date.now() }));
  } catch {
    // ignore — storage may be full or disabled
  }
}

async function fetchDownloadUrl(token: string): Promise<{ url: string } | "expired" | "not_"> {
  const response = await fetch("/api/files/download/" + token);
  if (response.status === 410) return "expired";
  if (response.status === 404) return "not_";
  if (response.ok) {
    const { url } = await response.json();
    return { url };
  }
  return "not_";
}

function DownloadTemplate() {
  const { t, lang } = useLang("en");
  const [state, setState] = useState<State>("preparing");
  const s3UrlRef = useRef<string | null>(null);

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("token");
    if (!token) {
      setState("not_");
      return;
    }

    // Cache hit — skip API and S3 call entirely
    const cached = getCached(token);
    if (cached) {
      s3UrlRef.current = cached;
      window.location.href = cached;
      setState("started");
      return;
    }

    // Cache miss — call API once, then cache the URL
    const timer = setTimeout(async () => {
      try {
        const result = await fetchDownloadUrl(token);
        if (result === "expired" || result === "not_") {
          setState(result);
          return;
        }
        s3UrlRef.current = result.url;
        setCache(token, result.url);
        window.location.href = result.url;
        setState("started");
      } catch {
        setState("not_");
      }
    }, 1_200);

    return () => clearTimeout(timer);
  }, []);

  const handleRedownload = () => {
    if (s3UrlRef.current) {
      window.location.href = s3UrlRef.current;
    }
  };

  const handleGoHome = () => {
    window.location.href = "/" + lang;
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-10 bg-bg px-6">
      <ZapLogo size={28} />

      <div className="flex flex-col items-center gap-5 max-w-xs w-full text-center">
        {state === "preparing" && (
          <div className="flex flex-col items-center gap-3">
            <Spinner size={24} />
            <p className="text-sm text-ink-soft">{t.downloadPreparing}</p>
          </div>
        )}

        {state === "started" && (
          <div className="flex flex-col items-center gap-5 animate-scale-in">
            <div className="w-14 h-14 rounded-2xl bg-success-bg flex items-center justify-center">
              <svg className="w-6 h-6 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="font-display font-bold text-base text-ink">
                {t.downloadStartedTitle}
              </h2>
              <p className="text-sm text-ink-soft">{t.downloadStarted}</p>
            </div>
            <Button variant="primary" onClick={handleRedownload}>
              {t.downloadAgain}
            </Button>
          </div>
        )}

        {(state === "expired" || state === "not_") && (
          <div className="flex flex-col items-center gap-5 animate-fade-in">
            <div className="w-14 h-14 rounded-2xl bg-danger-bg flex items-center justify-center">
              <svg className="w-6 h-6 text-danger" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="font-display font-bold text-base text-ink">
                {state === "expired" ? t.downloadExpiredTitle : t.downloadNotFoundTitle}
              </h2>
              <p className="text-sm text-ink-soft">
                {state === "expired" ? t.downloadExpiredMessage : t.downloadNotFound}
              </p>
            </div>
            <Button variant="primary" onClick={handleGoHome}>
              {t.downloadGoHome}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export { DownloadTemplate };
