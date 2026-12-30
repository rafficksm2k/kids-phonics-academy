import { useState } from 'react';
import { Link } from 'react-router-dom';
import SocialLinks from './SocialLinks';
import PolicyModal from './PolicyModal';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { POLICIES } from '../content/policies';

const headingClass = 'text-sm font-bold sm:text-2xl font-semibold';



export default function Footer() {
  const settings = useSiteSettings();
  const year = Math.max(2027, new Date().getFullYear());
  const [policyKey, setPolicyKey] = useState(null);
  const academy = settings.academyName || "Preethi's Playful Minds";

  return (
    <footer className="mt-16 border-t-4 border-leaf bg-sky-700 text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className={headingClass}>{academy}</p>
          <p className="mt-2 text-sky-100">
            {settings.footerText ||
              'Playful PDF workbooks for brain training, memory activities, concentration exercises and cognitive development.'}
          </p>
        </div>
        <div>
          <p className={headingClass}>Explore</p>
          <div className="mt-2 flex flex-col gap-1 font-semibold">
            <Link to="/">Home</Link>
            <Link to="/resources">Resources</Link>
            <Link to="/contact">Contact</Link>
          </div>
        </div>
        <div>
          <p className={headingClass}>Policies</p>
          <div className="mt-2 flex flex-col items-start gap-1 font-semibold">
            <button type="button" className="text-left hover:underline" onClick={() => setPolicyKey('privacy')}>
              Privacy Policy
            </button>
            <button type="button" className="text-left hover:underline" onClick={() => setPolicyKey('terms')}>
              Terms and Conditions
            </button>
          </div>
        </div>
        <div>
          <p className={headingClass}>Say hello</p>
          {settings.contactEmail ? <p className="mt-2 font-semibold">{settings.contactEmail}</p> : null}
          {settings.phoneNumber ? <p className="font-semibold">{settings.phoneNumber}</p> : null}
        </div>
      </div>
      <div className="border-t border-white/20">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 pb-20 pt-5 sm:flex-row sm:items-center sm:pb-6 sm:pt-5">
          <p className="text-sm text-sky-100">© {year} {academy}. All rights reserved.</p>
          <SocialLinks
            className="justify-start"
            facebookUrl={settings.facebookUrl}
            instagramUrl={settings.instagramUrl}
          />
        </div>
      </div>
      <PolicyModal
        policy={policyKey ? POLICIES[policyKey] : null}
        contactEmail={settings.contactEmail}
        onClose={() => setPolicyKey(null)}
      />
    </footer>
  );
}
