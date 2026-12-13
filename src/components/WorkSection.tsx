import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import {
  filterProjects,
  type ProjectCategory,
  type StudioProject,
} from '../utils/studioLogic';

gsap.registerPlugin(ScrollTrigger);

interface WorkSectionProps {
  projects: StudioProject[];
  onSelectProject: (project: StudioProject) => void;
}

const CATEGORIES: ProjectCategory[] = [
  'All',
  'WebGL',
  'Art Direction',
  'Identity',
  'Installation',
];

export function WorkSection({ projects, onSelectProject }: WorkSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const sectionRef = useRef<HTMLElement | null>(null);

  const visibleProjects = filterProjects(projects, activeCategory);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.work-heading-reveal',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="work"
      ref={sectionRef}
      aria-labelledby="work-heading"
      className="relative z-10 bg-[#020612] border-t border-white/10 py-24 md:py-32 px-5 sm:px-7 md:px-9"
    >
      <div className="max-w-[1360px] mx-auto">
        <div className="work-heading-reveal flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-white/10">
          <div>
            <p className="text-[12px] text-[#8da9d8] tracking-[0.04em] mb-3">
              Selected Index · 2025 — 2026
            </p>
            <h2
              id="work-heading"
              className="font-serif font-light text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.06] text-white text-balance"
            >
              Selected Work
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter projects by discipline"
            className="flex flex-wrap items-center gap-1 p-1 rounded-[4px] bg-[#071026] border border-white/10 self-start lg:self-auto"
          >
            {CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-2 text-[12px] font-medium rounded-[3px] transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#060a14]'
                      : 'text-[#b5c7e8] hover:text-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-[12px] text-[#8ea5ce] tabular-nums">
          <span>
            Showing {visibleProjects.length} of {projects.length} commissions
          </span>
          {activeCategory !== 'All' && (
            <button
              type="button"
              onClick={() => setActiveCategory('All')}
              className="text-white/85 hover:text-white underline underline-offset-4"
            >
              Reset filter
            </button>
          )}
        </div>

        <div
          data-testid="work-grid"
          className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-14"
        >
          {visibleProjects.map((project, index) => {
            const isHeroSpan = activeCategory === 'All' && index === 0;
            return (
              <article
                key={project.id}
                className={isHeroSpan ? 'md:col-span-2' : 'col-span-1'}
              >
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  aria-label={`View case study for ${project.cardLabel}`}
                  className="group w-full text-left block focus-visible:outline-2"
                >
                  <div
                    className={`w-full overflow-hidden rounded-[4px] border border-white/10 bg-[#050d22] relative ${
                      isHeroSpan ? 'aspect-[16/9] max-h-[600px]' : 'aspect-[4/3]'
                    }`}
                  >
                    {!failedImages[project.id] ? (
                      <img
                        src={project.image}
                        alt={`${project.title} — ${project.format} showcase`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [project.id]: true,
                          }))
                        }
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div
                        className={`w-full h-full bg-gradient-to-br ${project.accentGradient} flex items-center justify-center p-8`}
                      >
                        <span className="font-serif text-3xl text-white/80">
                          {project.title}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#020612]/55 via-transparent to-transparent opacity-60 group-hover:opacity-35 transition-opacity duration-300" />
                  </div>

                  <div className="mt-5 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[12px] text-[#8da9d8] tabular-nums">
                        <span>{project.year}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.client}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.disciplines}</span>
                      </div>
                      <h3 className="mt-1.5 font-serif font-normal text-[1.75rem] md:text-[2rem] leading-tight text-white group-hover:text-[#cfe2ff] transition-colors">
                        {project.cardLabel}
                      </h3>
                      <p className="mt-2 text-[14px] leading-[1.6] text-[#b8c6df] max-w-[62ch]">
                        {project.summary}
                      </p>
                    </div>

                    <span className="mt-1 inline-flex items-center gap-1 text-[12px] font-medium text-white/80 group-hover:text-white whitespace-nowrap shrink-0">
                      <span className="hidden sm:inline">Case Study</span>
                      <ArrowUpRight
                        className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
