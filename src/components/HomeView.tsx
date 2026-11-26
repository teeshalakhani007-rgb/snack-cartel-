import { ArrowRight } from 'lucide-react';
import type { ViewId } from '../config/cartelConfig';
import { AnimatedPosterHero } from './AnimatedPosterHero';

interface HomeViewProps {
  onNavigate: (view: ViewId) => void;
}

export function HomeView({ onNavigate }: HomeViewProps) {
  return (
    <div>
      {/* Full-width Animated Poster Hero */}
      <AnimatedPosterHero />

      <div className="mx-auto max-w-5xl space-y-6 px-5 pt-6 pb-16 sm:px-6">
        {/* What We Sell Box (below hero, above Pre-book button) */}
        <section
          aria-labelledby="what-we-sell-heading"
          className="space-y-5 rounded-2xl border-2 border-[#1A2238]/15 bg-[#FFFFFF] p-5 shadow-sm sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1A2238]/15 pb-3">
            <h2
              id="what-we-sell-heading"
              className="font-anton text-2xl text-[#1A2238] sm:text-3xl"
            >
              WHAT WE SELL
            </h2>
            <span className="rounded-lg bg-[#FFC93C] px-3 py-1 text-[14px] font-bold text-[#1A2238]">
              THE SNACK CARTEL
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {/* CHIPS */}
            <div className="space-y-4 rounded-2xl border border-[#1A2238]/15 bg-[#FFF4E0]/60 p-4 sm:p-5 lg:col-span-2">
              <h3 className="font-anton text-xl text-[#1A2238]">
                CHIPS
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-[14px] font-bold text-[#D4540A]">
                    Non Jain:
                  </p>
                  <ul className="mt-1 space-y-1 text-[15px] font-medium text-[#1A2238]">
                    <li>Orange lays</li>
                    <li>Blue lays</li>
                    <li>Yellow lays</li>
                    <li>Orange Kurkure</li>
                  </ul>
                </div>

                <div>
                  <p className="text-[14px] font-bold text-[#D4540A]">
                    Jain:
                  </p>
                  <ul className="mt-1 space-y-1 text-[15px] font-medium text-[#1A2238]">
                    <li>Salted nachos</li>
                    <li>Jalapeño nachos</li>
                  </ul>
                </div>

                <div>
                  <p className="text-[14px] font-bold text-[#D4540A]">
                    Veggies:
                  </p>
                  <ul className="mt-1 space-y-1 text-[15px] font-medium text-[#1A2238]">
                    <li>Onion</li>
                    <li>Capsicum</li>
                    <li>Tomato</li>
                    <li>Lettuce</li>
                  </ul>
                </div>

                <div>
                  <p className="text-[14px] font-bold text-[#D4540A]">
                    Sauces:
                  </p>
                  <ul className="mt-1 space-y-1 text-[15px] font-medium text-[#1A2238]">
                    <li>Cheese garlic</li>
                    <li>Creamy Caesar (Jain)</li>
                    <li>Peri peri</li>
                    <li>Chipotle (Jain)</li>
                  </ul>
                </div>

                <div className="sm:col-span-2">
                  <p className="text-[14px] font-bold text-[#D4540A]">
                    Extras:
                  </p>
                  <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-[15px] font-medium text-[#1A2238]">
                    <li>Beans</li>
                    <li>Sour cream</li>
                    <li>Guac</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* COTTON CANDY */}
            <div className="space-y-5">
              <div className="space-y-2 rounded-2xl border border-[#1A2238]/15 bg-[#FF9EC7]/20 p-4 sm:p-5">
                <h3 className="font-anton text-xl text-[#1A2238]">
                  COTTON CANDY
                </h3>
                <ul className="space-y-1.5 text-[15px] font-medium text-[#1A2238]">
                  <li className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full border border-[#1A2238]/30 bg-[#FF9EC7]"
                    />
                    <span>Pink</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full border border-[#1A2238]/30 bg-[#7CC8F5]"
                    />
                    <span>Blue</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Pre-book now button below What We Sell box */}
        <div className="mx-auto max-w-[520px]">
          <a
            href="#prebook"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('prebook');
            }}
            className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#d90f1f] px-6 py-3 text-base font-bold text-[#fffaf0] transition-colors hover:bg-[#b50c19] active:scale-[0.98]"
          >
            Pre-book now
          </a>
        </div>

        {/* Two Entry Cards directly below CTA */}
        <section
          aria-label="Order options"
          className="grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          {/* Card 1: Small events */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#1A2238]/15 bg-[#FFFFFF] p-6 shadow-sm">
            <div className="space-y-3">
              <h2 className="font-anton text-2xl text-[#1A2238]">
                Small events
              </h2>
              <p className="text-base font-medium leading-relaxed text-[#1A2238]">
                Birthdays and get-togethers of up to 80 people. A Cartel member takes the order and sorts out the details with you.
              </p>
            </div>

            <div className="mt-6">
              <a
                href="#events"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('events');
                }}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A1A] px-5 py-3 text-base font-bold text-[#1A2238] transition-colors hover:bg-[#f06e0f] active:scale-[0.98]"
              >
                <span>Book for your event</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </a>
            </div>
          </article>

          {/* Card 2: Flea Mania, 19 Dec */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#1A2238]/15 bg-[#FFFFFF] p-6 shadow-sm">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-anton text-2xl text-[#1A2238]">
                  Flea Mania, 19 Dec
                </h2>
                <span className="rounded-lg bg-[#FFC93C] px-2.5 py-1 text-sm font-bold text-[#1A2238]">
                  10% off · First 100
                </span>
              </div>
              <p className="text-base font-medium leading-relaxed text-[#1A2238]">
                Pre-book your chip chaat and cotton candy for the carnival at IIDE, Andheri West. First 100 customers get 10% off. Closes 17 Dec.
              </p>
            </div>

            <div className="mt-6">
              <a
                href="#prebook"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('prebook');
                }}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A1A] px-5 py-3 text-base font-bold text-[#1A2238] transition-colors hover:bg-[#f06e0f] active:scale-[0.98]"
              >
                <span>Pre-book for the carnival</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </a>
            </div>
          </article>
        </section>
      </div>
    </div>
  );
}
