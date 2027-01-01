import { useEffect, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { FaBars, FaTimes } from 'react-icons/fa';
import BrandMark from './BrandMark';
import { useSiteSettings } from '../hooks/useSiteSettings';
import defaultLogo from '../assets/images/logo.jpg';

const links = [
  { to: '/', label: 'Home' },
  { to: '/resources', label: 'Resources' },
  { to: '/contact', label: 'Contact' }
];

export default function Navbar() {
  const settings = useSiteSettings();
  const remoteLogo = settings.logoUrl?.trim() || '';
  const [remoteFailed, setRemoteFailed] = useState(false);
  const logoSrc = remoteLogo && !remoteFailed ? remoteLogo : defaultLogo;
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    setRemoteFailed(false);
  }, [remoteLogo]);

  return (
    <header className="sticky top-0 z-40 border-b-4 border-mango bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-4">
        <Link to="/" className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3" onClick={() => setOpen(false)}>
          {logoSrc ? (
            <img
              src={logoSrc}
              alt=""
              className="h-10 w-10 shrink-0 rounded-full object-cover shadow-md sm:h-12 sm:w-12"
              onError={() => {
                if (remoteLogo && !remoteFailed) setRemoteFailed(true);
              }}
            />
          ) : (
            <BrandMark className="h-10 w-10 shrink-0 sm:h-12 sm:w-12" />
          )}
          <div className="min-w-0">
            <p className="truncate font-display text-base font-bold text-sky-700 sm:text-xl">
              {settings.academyName || "Preethi's Playful Minds"}
            </p>
            {/* <p className="text-xs font-semibold text-mango">Think - Explore - Discover</p> */}
          </div>
        </Link>
        <nav className="hidden items-center gap-3 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-bold ${
                  isActive ? 'bg-sky text-white shadow' : 'text-sky-800 hover:bg-sun'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          className="shrink-0 rounded-xl p-2 text-sky-800 hover:bg-sun md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          {open ? <FaTimes className="text-xl" /> : <FaBars className="text-xl" />}
        </button>
      </div>
      {open ? (
        <nav className="border-t border-sky-100 bg-white px-3 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-2xl px-4 py-3 text-base font-bold ${
                    isActive ? 'bg-sky text-white shadow' : 'text-sky-800 hover:bg-sun'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
