import { useEffect, useState } from 'react';
import { FLEA_MANIA_CONFIG, type ViewId } from './config/cartelConfig';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { SmallEventsView } from './components/SmallEventsView';
import { FleaManiaView } from './components/FleaManiaView';

function resolveViewFromHash(): ViewId {
  const hash = window.location.hash.toLowerCase();
  if (hash === '#home' || hash === '#/home') {
    return 'home';
  }
  if (hash === '#events' || hash === '#/events') {
    return 'events';
  }
  if (hash === '#prebook' || hash === '#/prebook' || hash === '#flea-mania') {
    return 'prebook';
  }

  const path = window.location.pathname.toLowerCase();
  if (path.includes('events')) {
    return 'events';
  }
  if (path.includes('prebook') || path.includes('flea-mania')) {
    return 'prebook';
  }
  return 'home';
}

function getHashForView(view: ViewId): string {
  if (view === 'events') return '#events';
  if (view === 'prebook') return '#prebook';
  return '#home';
}

export default function App() {
  const [activeView, setActiveView] = useState<ViewId>(resolveViewFromHash);

  useEffect(() => {
    const onHashChange = () => {
      setActiveView(resolveViewFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const titles: Record<ViewId, string> = {
      home: 'The Snack Cartel — Chip Chaat & Cotton Candy',
      events: 'Small Events — The Snack Cartel',
      prebook: 'Flea Mania Pre-Booking — The Snack Cartel',
    };
    document.title = titles[activeView];
  }, [activeView]);

  const handleNavigate = (view: ViewId) => {
    setActiveView(view);
    const targetHash = getHashForView(view);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF4E0] text-[#1A2238]">
      <Header activeView={activeView} onNavigate={handleNavigate} />

      {FLEA_MANIA_CONFIG.prebookDiscountActive && (
        <div className="promo-marquee-wrap overflow-hidden border-b border-[#1A2238]/20 bg-[#FFC93C] py-2.5 text-[#1A2238]">
          <a
            href="#prebook"
            onClick={(e) => {
              e.preventDefault();
              handleNavigate('prebook');
            }}
            aria-label="10% off to 1st 100 customers who fill the flea mania response form. Open Flea Mania form."
            className="promo-marquee-track items-center text-[15px] font-bold whitespace-nowrap text-[#1A2238] sm:text-base"
          >
            <span className="pr-8">
              10% off to 1st 100 customers who fill the flea mania response form * THE SNACK CARTEL * 1st 100 customers who fill the flea mania response form *
            </span>
            <span aria-hidden="true" className="promo-marquee-dup pr-8">
              10% off to 1st 100 customers who fill the flea mania response form * THE SNACK CARTEL * 1st 100 customers who fill the flea mania response form *
            </span>
          </a>
        </div>
      )}

      <main className="flex-1">
        {activeView === 'home' && <HomeView onNavigate={handleNavigate} />}
        {activeView === 'events' && <SmallEventsView />}
        {activeView === 'prebook' && <FleaManiaView />}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
