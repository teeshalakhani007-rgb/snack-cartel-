import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { ViewId } from '../config/cartelConfig';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
}

const NAV_ITEMS: { id: ViewId; href: string; label: string }[] = [
  { id: 'home', href: '#home', label: 'Home' },
  { id: 'events', href: '#events', label: 'Small events' },
  { id: 'prebook', href: '#prebook', label: 'Flea Mania' },
];

export function Header({ activeView, onNavigate }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (view: ViewId) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#1A2238]/15 bg-[#FFFFFF]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-6 bg-[#ff8ddb] px-4 sm:px-6">
        {/* Zone 1: Brand mark & title */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNav('home');
          }}
          className="flex items-center gap-2.5 font-anton text-xl tracking-wide text-[#1A2238] whitespace-nowrap shrink-0"
        >
          <BrandLogo size="sm" />
          <span>THE SNACK CARTEL</span>
        </a>

        {/* Zone 2: Desktop Nav Links */}
        <nav aria-label="Primary" className="hidden sm:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#D4540A]'
                    : 'text-[#1A2238] hover:text-[#D4540A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-0.5 bg-[#FF7A1A]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="#prebook"
            onClick={(e) => {
              e.preventDefault();
              handleNav('prebook');
            }}
            className="hidden sm:inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#FF7A1A] px-4 text-sm font-bold text-[#1A2238] transition-colors hover:bg-[#f06e0f] whitespace-nowrap shrink-0"
          >
            Pre-book
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#1A2238]/20 bg-[#FFF4E0] text-[#1A2238] sm:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#1A2238]/15 bg-[#FFFFFF] px-4 py-3 sm:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center justify-between rounded-lg px-3.5 text-base font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#FF7A1A] text-[#1A2238]'
                      : 'text-[#1A2238] hover:bg-[#FFF4E0]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="text-sm font-bold">Active</span>}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
