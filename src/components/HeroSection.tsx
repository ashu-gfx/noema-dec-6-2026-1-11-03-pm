import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';
import type { StudioProject } from '../utils/studioLogic';

interface HeroSectionProps {
  featuredProject: StudioProject;
  onStartProject: () => void;
  onOpenFeatured: (project: StudioProject) => void;
}

export function HeroSection({
  featuredProject,
  onStartProject,
  onOpenFeatured,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [thumbFailed, setThumbFailed] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-reveal',
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.95,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSeeWork = () => {
    const workEl = document.getElementById('work');
    if (workEl) {
      workEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-label="Hero"
      className="relative z-10 min-h-[100svh] w-full flex flex-col justify-between px-5 sm:px-7 md:px-9 pt-[72px] pb-6 md:pb-8 select-none"
    >
      {/* Mobile top ENVISION heading (matches Video 1 stacked portrait layout) */}
      <div className="md:hidden pt-4 text-center">
        <p
          aria-hidden="true"
          className="hero-reveal font-serif font-light text-[2.45rem] leading-none tracking-[0.07em] text-[#eef4ff]"
        >
          ENVISION
        </p>
      </div>

      {/* Desktop horizontal split flanking headline (matches Video 2 & Video 3) */}
      <div className="hidden md:flex flex-1 items-center justify-between w-full pointer-events-none">
        <h1 className="hero-reveal font-serif font-light text-[clamp(2.85rem,4.5vw,4.6rem)] leading-none tracking-[0.055em] text-[#eef4ff]">
          ENVISION
        </h1>
        <span
          aria-label="Materialize"
          className="hero-reveal font-serif font-light text-[clamp(2.85rem,4.5vw,4.6rem)] leading-none tracking-[0.055em] text-[#eef4ff]"
        >
          MATERIALIZE
        </span>
      </div>

      {/* Mobile open canvas window so the 3D particle head sits cleanly in the center */}
      <div className="md:hidden flex-1 min-h-[260px]" aria-hidden="true" />

      {/* Bottom area */}
      <div className="w-full flex flex-col md:flex-row md:items-end md:justify-between gap-5 md:gap-8">
        {/* Mobile MATERIALIZE heading right above tagline */}
        <div className="md:hidden text-center -mb-1">
          <h1 className="hero-reveal font-serif font-light text-[2.45rem] leading-none tracking-[0.07em] text-[#eef4ff]">
            <span className="sr-only">Envision </span>MATERIALIZE
          </h1>
        </div>

        {/* Left Block: Tagline + CTA Buttons */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left max-w-[380px] mx-auto md:mx-0 w-full md:w-auto">
          <p className="hero-reveal text-[13.5px] md:text-[13px] leading-[1.52] text-[#e4ecfa] font-normal tracking-[0.005em] max-w-[32ch] md:max-w-[36ch]">
            Art direction, identity, and interactive web.{' '}
            <br />
            AI is our instrument — the intent is ours.
          </p>

          <div className="hero-reveal mt-4 md:mt-5 flex items-center justify-center md:justify-start gap-2.5 w-full md:w-auto">
            <button
              type="button"
              onClick={onStartProject}
              className="flex-1 md:flex-none px-5 py-2.5 min-h-[42px] md:min-h-[38px] rounded-[4px] bg-white text-[#060a14] text-[12.5px] font-medium tracking-[0.005em] hover:bg-[#e5efff] active:scale-[0.985] transition-all duration-150 whitespace-nowrap shrink-0"
            >
              Start a Project
            </button>
            <button
              type="button"
              onClick={handleSeeWork}
              className="flex-1 md:flex-none px-5 py-2.5 min-h-[42px] md:min-h-[38px] rounded-[4px] bg-[rgba(14,22,42,0.78)] text-white border border-white/22 text-[12.5px] font-medium tracking-[0.005em] hover:bg-[rgba(26,42,78,0.86)] hover:border-white/45 active:scale-[0.985] transition-all duration-150 whitespace-nowrap shrink-0"
            >
              See the Work
            </button>
          </div>
        </div>

        {/* Right Block: Crisp White Featured Work Card (exact match to Video 1/2/3) */}
        <button
          type="button"
          onClick={() => onOpenFeatured(featuredProject)}
          aria-label={`Open featured work: ${featuredProject.cardLabel}`}
          className="hero-reveal group w-full md:w-[316px] lg:w-[330px] bg-white text-[#080c16] rounded-[4px] p-2.5 pr-3.5 flex items-stretch gap-3.5 text-left shadow-[0_20px_50px_rgba(0,4,16,0.55)] hover:bg-[#f4f7ff] transition-colors duration-200 shrink-0"
        >
          <div className="w-[74px] h-[74px] md:w-[78px] md:h-[78px] rounded-[2px] overflow-hidden shrink-0 bg-[#03091a] relative">
            {!thumbFailed ? (
              <img
                src={featuredProject.thumbnail ?? featuredProject.image}
                alt={`${featuredProject.title} luminous orb preview`}
                referrerPolicy="no-referrer"
                onError={() => setThumbFailed(true)}
                className="w-full h-full object-cover scale-[1.04] group-hover:scale-[1.12] transition-transform duration-500 ease-out"
              />
            ) : (
              <div className="w-full h-full bg-radial from-[#7cb3ff] via-[#1c4fb8] to-[#020612]" />
            )}
          </div>

          <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[10.5px] font-semibold tracking-[0.05em] text-[#080c16] leading-tight">
                FEATURED WORK
              </span>
              <ArrowUpRight
                className="w-3.5 h-3.5 text-[#080c16] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <p className="text-[13px] font-medium text-[#080c16] leading-snug truncate">
                {featuredProject.cardLabel}
              </p>
              <p className="text-[11px] text-[#555d6e] leading-snug truncate mt-0.5">
                {featuredProject.disciplines}
              </p>
            </div>
          </div>
        </button>
      </div>
    </section>
  );
}
