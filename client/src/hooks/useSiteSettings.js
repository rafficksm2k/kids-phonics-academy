import { useContext } from 'react';
import { SiteSettingsContext } from '../context/SiteSettingsContext';
import { SITE_CONFIG } from '../config/site';

export function useSiteSettings() {
  return useContext(SiteSettingsContext) || SITE_CONFIG;
}
