import { createContext, useEffect, useState } from 'react';
import { api } from '../api/client';
import { mergeSiteSettings, SITE_CONFIG } from '../config/site';

const STORAGE_KEY = 'ppm-site-settings';

export const SiteSettingsContext = createContext(SITE_CONFIG);

function readCachedSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SITE_CONFIG;
    return mergeSiteSettings(JSON.parse(raw));
  } catch {
    return SITE_CONFIG;
  }
}

function hasCachedSettings() {
  try {
    return Boolean(localStorage.getItem(STORAGE_KEY));
  } catch {
    return false;
  }
}

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(readCachedSettings);
  const [ready, setReady] = useState(hasCachedSettings);

  useEffect(() => {
    let cancelled = false;
    api
      .getSettings()
      .then((remote) => {
        if (cancelled) return;
        const next = mergeSiteSettings(remote);
        setSettings(next);
        setReady(true);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          /* ignore quota / private mode */
        }
      })
      .catch(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SiteSettingsContext.Provider value={{ ...settings, ready }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}
