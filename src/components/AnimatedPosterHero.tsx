import { useEffect, useRef, useState } from 'react';
import CRTWarp from './CRTWarp';
import FoldText from './FoldText';

export function AnimatedPosterHero() {
  const stageRef = useRef<HTMLElement>(null);

  const [hasStarted, setHasStarted] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [entranceComplete, setEntranceComplete] = useState(false);
  const [isDipping, setIsDipping] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);

    if (mq.matches) {
      setHasStarted(true);
      setEntranceComplete(true);
      return;
    }

    const el = stageRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsVisible(entry.isIntersecting);
        if (entry.isIntersecting) {
          setHasStarted(true);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasStarted || reducedMotion) return;
    const timer = window.setTimeout(() => {
      setEntranceComplete(true);
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [hasStarted, reducedMotion]);

  const handleBagTap = () => {
    if (reducedMotion || !entranceComplete || isDipping) return;
    setIsDipping(true);
  };

  useEffect(() => {
    if (!isDipping) return;
    const timer = window.setTimeout(() => {
      setIsDipping(false);
    }, 420);
    return () => window.clearTimeout(timer);
  }, [isDipping]);

  const animateEntrance = hasStarted && !reducedMotion;

  return (
    <div className="w-full">
      <section
        ref={stageRef}
        aria-label="The Snack Cartel poster showing a hand holding a chip chaat bag, a fork dipping with sauce, NON-JAIN ₹89 and JAIN ₹99 price badges, and cotton candy"
        className={`hero-poster-stage relative grid min-h-[100svh] max-h-[900px] w-full grid-cols-[minmax(0,520px)] grid-rows-[auto_1fr_auto_auto] content-between justify-center gap-3 overflow-hidden bg-[#2759a3] text-[#FFF4E0] sm:gap-4 ${
          !isVisible ? 'hero-paused' : ''
        }`}
      >
        <div className="absolute inset-0 z-0">
          <CRTWarp
            color="#fef8ee"
            backgroundColor="#2759a3"
            mask="aperture"
            curvature={0.23}
            persistence={0.12}
            speed={0.65}
            variation={24}
            waveFrequency={6}
            levels={8}
            scanlineFrequency={165}
            bloom={0.75}
            bloomRadius={0.2}
            noise={0.12}
            flicker={0.13}
            brightness={0.55}
            dpr={1.5}
          />
        </div>

        {/* Row 1: 3-line stacked Anton headline with FoldText */}
        <div className="relative z-10 text-center select-none">
          <h1 className="font-anton hero-text-contrast flex flex-col items-center text-[clamp(2.5rem,11.5vw,4.25rem)] leading-[0.9] tracking-[0.015em] text-[#FFF4E0]">
            <FoldText
              text={'THE\nSNACK\nCARTEL'}
              foldStyle="paper"
              splitBy="char"
              hinge="top"
              trigger="scroll"
              foldAngle={92}
              duration={0.65}
              stagger={0.045}
              staggerFrom="start"
              ease="power3.out"
              loopDelay={1.4}
              hoverRefold={true}
              refoldRadius={140}
              refoldAngle={45}
              perspective={700}
              creaseShading={0.55}
              fontSize="clamp(2.5rem, 11.5vw, 4.25rem)"
              fontWeight={400}
              color="#FFF4E0"
              className="font-anton text-center"
            />
          </h1>
        </div>

        {/* Row 2: Dedicated artwork stage (bag + fork hand + sauce drip) + caption */}
        <div className="relative z-10 grid min-h-[265px] grid-rows-[1fr_auto] items-center justify-items-center gap-2 overflow-hidden">
          <div className="relative flex h-[235px] w-full max-w-[340px] items-end justify-center overflow-hidden sm:h-[260px]">
            {/* Fork hand (enters from top-right, stops cleanly inside Row 2) */}
            <div
              className={`hero-fork-motion pointer-events-none absolute top-0 right-0 z-20 w-[56%] max-w-[190px] ${
                entranceComplete
                  ? isDipping
                    ? 'hero-fork-dip'
                    : 'opacity-100'
                  : animateEntrance
                  ? 'hero-fork-animate'
                  : 'opacity-0'
              }`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 200 100"
                className="h-auto w-full"
              >
                {/* Hand & wooden handle */}
                <path
                  d="M 124 12 L 198 -4 L 204 24 L 140 42 C 130 44 122 39 119 31 C 117 23 119 15 124 12 Z"
                  fill="#E5A97C"
                  stroke="#1A2238"
                  strokeWidth="2.5"
                />
                {/* Fork neck & tines */}
                <path
                  d="M 122 30 L 60 56 L 26 70 M 60 56 L 34 78 M 56 52 L 22 62"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {/* Chaat bite on tines centered above bag mouth */}
                <polygon
                  points="14,64 40,54 46,74 20,82"
                  fill="#FF7A1A"
                  stroke="#1A2238"
                  strokeWidth="2"
                />
                <circle cx="28" cy="62" r="5" fill="#d90f1f" />
                <circle cx="36" cy="66" r="4.5" fill="#84cc16" />
                <path
                  d="M 18 65 Q 29 56 40 68"
                  fill="none"
                  stroke="#FFF4E0"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Single sauce drip falling from fork into bag */}
            <div
              className={`hero-drip-motion pointer-events-none absolute top-[62px] left-1/2 z-15 h-6 w-4 -translate-x-1/2 sm:top-[68px] ${
                animateEntrance
                  ? 'hero-drip-animate'
                  : 'opacity-0'
              }`}
            >
              <svg aria-hidden="true" viewBox="0 0 18 28" className="h-full w-full">
                <path
                  d="M 9 1 C 9 1 16 13 16 18 C 16 23 13 26 9 26 C 5 26 2 23 2 18 C 2 13 9 1 9 1 Z"
                  fill="#FF7A1A"
                  stroke="#FFF4E0"
                  strokeWidth="1.5"
                />
              </svg>
            </div>

            {/* Shared wrapper: chip bag + pink & blue cotton candies moving as one unit */}
            <div
              className={`hero-bag-motion relative z-10 flex w-[270px] items-end justify-center min-[380px]:w-[300px] sm:w-[324px] ${
                reducedMotion
                  ? 'opacity-100'
                  : animateEntrance
                  ? 'hero-bag-animate'
                  : 'opacity-0'
              }`}
            >
              {/* Left Pink Cotton Candy (tilted outward, stick base hidden behind bag) */}
              <div
                className={`pointer-events-none absolute bottom-[22px] left-[62px] z-0 w-[48px] origin-bottom min-[380px]:bottom-[20px] min-[380px]:left-[72px] min-[380px]:w-[58px] sm:bottom-[20px] sm:left-[75px] sm:w-[66px] ${
                  reducedMotion
                    ? '-rotate-[13deg] opacity-100'
                    : entranceComplete
                    ? '-rotate-[13deg] opacity-100'
                    : animateEntrance
                    ? 'hero-candy-pink-animate'
                    : '-rotate-[13deg] opacity-0'
                }`}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 84 185"
                  className={`h-auto w-full origin-bottom ${
                    isDipping ? 'hero-candy-wobble' : ''
                  }`}
                >
                  {/* Thin wooden stick */}
                  <rect
                    x="39"
                    y="82"
                    width="6"
                    height="100"
                    rx="2.5"
                    fill="#E8C99B"
                    stroke="#1A2238"
                    strokeWidth="2.5"
                  />
                  {/* Tall spun cloud outline pass */}
                  <g fill="#1A2238" stroke="#1A2238" strokeWidth="5">
                    <circle cx="42" cy="22" r="15" />
                    <circle cx="29" cy="36" r="15" />
                    <circle cx="55" cy="36" r="15" />
                    <circle cx="25" cy="56" r="17" />
                    <circle cx="59" cy="56" r="17" />
                    <circle cx="33" cy="72" r="15" />
                    <circle cx="51" cy="72" r="15" />
                  </g>
                  {/* Pink spun cloud fill pass */}
                  <g fill="#FF9EC7">
                    <circle cx="42" cy="22" r="15" />
                    <circle cx="29" cy="36" r="15" />
                    <circle cx="55" cy="36" r="15" />
                    <circle cx="25" cy="56" r="17" />
                    <circle cx="59" cy="56" r="17" />
                    <circle cx="33" cy="72" r="15" />
                    <circle cx="51" cy="72" r="15" />
                    <circle cx="42" cy="50" r="20" />
                  </g>
                  {/* Lighter pink volume puffs + spun wisps */}
                  <g fill="#FFC5DE">
                    <circle cx="37" cy="22" r="8" />
                    <circle cx="24" cy="49" r="8.5" />
                    <circle cx="49" cy="44" r="7" />
                  </g>
                  <path
                    d="M 24 64 Q 42 58 60 66"
                    fill="none"
                    stroke="#FFC5DE"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  {/* Static sprinkle dots */}
                  <circle cx="34" cy="17" r="2.2" fill="#FFC93C" />
                  <circle cx="46" cy="15" r="2.2" fill="#FFF4E0" />
                  <circle cx="41" cy="26" r="2.2" fill="#FF7A1A" />
                  <circle cx="28" cy="34" r="2.2" fill="#FFF4E0" />
                  <circle cx="54" cy="32" r="2.2" fill="#FFC93C" />
                  <circle cx="22" cy="52" r="2.2" fill="#FF7A1A" />
                  <circle cx="47" cy="56" r="2.2" fill="#FFF4E0" />
                </svg>
              </div>

              {/* Right Light Blue Cotton Candy (tilted outward, mirror image, stick base hidden behind bag) */}
              <div
                className={`pointer-events-none absolute right-[62px] bottom-[22px] z-0 w-[48px] origin-bottom min-[380px]:right-[72px] min-[380px]:bottom-[20px] min-[380px]:w-[58px] sm:right-[75px] sm:bottom-[20px] sm:w-[66px] ${
                  reducedMotion
                    ? 'rotate-[13deg] opacity-100'
                    : entranceComplete
                    ? 'rotate-[13deg] opacity-100'
                    : animateEntrance
                    ? 'hero-candy-blue-animate'
                    : 'rotate-[13deg] opacity-0'
                }`}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 84 185"
                  className={`h-auto w-full origin-bottom ${
                    isDipping ? 'hero-candy-wobble' : ''
                  }`}
                >
                  {/* Thin wooden stick */}
                  <rect
                    x="39"
                    y="82"
                    width="6"
                    height="100"
                    rx="2.5"
                    fill="#E8C99B"
                    stroke="#1A2238"
                    strokeWidth="2.5"
                  />
                  {/* Tall spun cloud outline pass */}
                  <g fill="#1A2238" stroke="#1A2238" strokeWidth="5">
                    <circle cx="42" cy="22" r="15" />
                    <circle cx="29" cy="36" r="15" />
                    <circle cx="55" cy="36" r="15" />
                    <circle cx="25" cy="56" r="17" />
                    <circle cx="59" cy="56" r="17" />
                    <circle cx="33" cy="72" r="15" />
                    <circle cx="51" cy="72" r="15" />
                  </g>
                  {/* Light blue spun cloud fill pass */}
                  <g fill="#7CC8F5">
                    <circle cx="42" cy="22" r="15" />
                    <circle cx="29" cy="36" r="15" />
                    <circle cx="55" cy="36" r="15" />
                    <circle cx="25" cy="56" r="17" />
                    <circle cx="59" cy="56" r="17" />
                    <circle cx="33" cy="72" r="15" />
                    <circle cx="51" cy="72" r="15" />
                    <circle cx="42" cy="50" r="20" />
                  </g>
                  {/* Lighter blue volume puffs + spun wisps */}
                  <g fill="#B5E3FA">
                    <circle cx="47" cy="22" r="8" />
                    <circle cx="60" cy="49" r="8.5" />
                    <circle cx="35" cy="44" r="7" />
                  </g>
                  <path
                    d="M 24 66 Q 42 58 60 64"
                    fill="none"
                    stroke="#B5E3FA"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  {/* Static sprinkle dots */}
                  <circle cx="50" cy="17" r="2.2" fill="#FFC93C" />
                  <circle cx="38" cy="15" r="2.2" fill="#FFF4E0" />
                  <circle cx="43" cy="26" r="2.2" fill="#FF7A1A" />
                  <circle cx="56" cy="34" r="2.2" fill="#FFF4E0" />
                  <circle cx="30" cy="32" r="2.2" fill="#FFC93C" />
                  <circle cx="62" cy="52" r="2.2" fill="#FF7A1A" />
                  <circle cx="37" cy="56" r="2.2" fill="#FFF4E0" />
                </svg>
              </div>

              {/* Chip bag held by hand (foreground z-10) */}
              <button
                type="button"
                onClick={handleBagTap}
                aria-label="Chip chaat bag — tap to dip the fork for a fresh bite"
                className="relative z-10 block w-[146px] cursor-pointer rounded-2xl focus-visible:outline-3 focus-visible:outline-[#FFC93C] sm:w-[164px]"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 200 218"
                  className="h-auto w-full"
                >
                  {/* Flat colour shadow */}
                  <ellipse cx="100" cy="208" rx="64" ry="8" fill="#0D3F7A" />
                  {/* Bag body */}
                  <path
                    d="M 32 42 L 168 42 L 180 166 C 180 173 173 178 165 178 L 35 178 C 27 178 20 173 20 166 Z"
                    fill="#FF7A1A"
                    stroke="#1A2238"
                    strokeWidth="3"
                  />
                  {/* Foil highlight */}
                  <path
                    d="M 40 52 L 58 52 L 48 168 L 32 168 Z"
                    fill="#FFC93C"
                    opacity="0.35"
                  />
                  {/* Label emblem */}
                  <ellipse
                    cx="100"
                    cy="120"
                    rx="44"
                    ry="24"
                    fill="#FFC93C"
                    stroke="#d90f1f"
                    strokeWidth="3.5"
                  />
                  <rect
                    x="60"
                    y="110"
                    width="80"
                    height="20"
                    rx="5"
                    fill="#d90f1f"
                  />
                  {/* Open bag chaat filling */}
                  <ellipse cx="100" cy="43" rx="68" ry="20" fill="#4A2511" />
                  <polygon
                    points="44,44 66,18 82,42"
                    fill="#FFC93C"
                    stroke="#1A2238"
                    strokeWidth="2"
                  />
                  <polygon
                    points="118,40 142,16 156,44"
                    fill="#FF9F1C"
                    stroke="#1A2238"
                    strokeWidth="2"
                  />
                  <polygon
                    points="78,38 102,14 120,40"
                    fill="#FFC93C"
                    stroke="#1A2238"
                    strokeWidth="2"
                  />
                  <circle cx="72" cy="40" r="8" fill="#84cc16" />
                  <circle cx="126" cy="41" r="7" fill="#d90f1f" />
                  <ellipse cx="100" cy="37" rx="16" ry="8" fill="#A3E635" />
                  <path
                    d="M 54 44 Q 72 30 92 42 T 146 44"
                    fill="none"
                    stroke="#FFF4E0"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  {/* Hand gripping bottom of bag */}
                  <path
                    d="M 80 214 L 84 162 C 84 150 95 146 105 149 C 115 152 118 162 118 174 L 128 214 Z"
                    fill="#E5A97C"
                    stroke="#1A2238"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M 85 168 C 94 165 106 166 115 171"
                    fill="none"
                    stroke="#1A2238"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </div>

          <p className="hero-text-contrast text-center text-[14px] font-medium text-[#FFF4E0]">
            Tap the bag for a fresh bite
          </p>
        </div>

        {/* Row 3: Price badges side by side, identical size & baseline */}
        <div
          className={`relative z-10 grid grid-cols-2 gap-3 ${
            reducedMotion
              ? 'opacity-100'
              : animateEntrance
              ? 'hero-badge-animate'
              : 'opacity-0'
          }`}
        >
          <div className="flex min-h-[56px] items-baseline justify-center gap-2 rounded-xl border-[3px] border-[#d90f1f] bg-[#FFF4E0] px-3 py-2.5 text-[#d90f1f]">
            <span className="text-[14px] font-bold tracking-wide uppercase">
              NON-JAIN
            </span>
            <span className="font-anton text-2xl leading-none tabular-nums">
              ₹89
            </span>
          </div>

          <div className="flex min-h-[56px] items-baseline justify-center gap-2 rounded-xl border-[3px] border-[#1A2238] bg-[#FFF4E0] px-3 py-2.5 text-[#1259a8]">
            <span className="text-[14px] font-bold tracking-wide uppercase">
              JAIN
            </span>
            <span className="font-anton text-2xl leading-none tabular-nums">
              ₹99
            </span>
          </div>
        </div>

        {/* Row 4: Single bottom line */}
        <div className="hero-text-contrast relative z-10 flex items-baseline justify-between gap-2 text-[14px] font-medium tracking-[-0.015em] text-[#FFF4E0]">
          <span>Chips · Veggies · Sauces · Extras</span>
          <span className="shrink-0">Cotton candy</span>
        </div>
      </section>
    </div>
  );
}
