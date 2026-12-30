export const SITE_CONFIG = {
  academyName: "Preethi's Playful Minds",
  footerText:
    'Playful PDF workbooks for brain training, memory activities, concentration exercises and cognitive development.',
  logoUrl: '',
  heroBannerUrl: '',
  puzzleImageUrl: '',
  facebookUrl: import.meta.env.VITE_FACEBOOK_URL || '',
  instagramUrl: import.meta.env.VITE_INSTAGRAM_URL || '',
  contactEmail: import.meta.env.VITE_CONTACT_EMAIL || '',
  phoneNumber: ''
};

export function mergeSiteSettings(remote = {}) {
  return {
    academyName:
      remote.academyName === "Preethi's Playful Mind"
        ? SITE_CONFIG.academyName
        : remote.academyName || SITE_CONFIG.academyName,
    footerText: remote.footerText || SITE_CONFIG.footerText,
    logoUrl: remote.logoUrl || SITE_CONFIG.logoUrl,
    heroBannerUrl: remote.heroBannerUrl || SITE_CONFIG.heroBannerUrl,
    puzzleImageUrl: remote.puzzleImageUrl || SITE_CONFIG.puzzleImageUrl,
    facebookUrl: remote.facebookUrl || SITE_CONFIG.facebookUrl,
    instagramUrl: remote.instagramUrl || SITE_CONFIG.instagramUrl,
    contactEmail: remote.contactEmail || SITE_CONFIG.contactEmail,
    phoneNumber: remote.phoneNumber || ''
  };
}
