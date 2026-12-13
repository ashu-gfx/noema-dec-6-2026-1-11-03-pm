import { ArrowUpRight } from 'lucide-react';
import { CAPABILITIES } from '../data/studioData';

interface AboutSectionProps {
  onStartProject: () => void;
}

export function AboutSection({ onStartProject }: AboutSectionProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative z-10 bg-[#040a1b] border-t border-white/10 py-24 md:py-32 px-5 sm:px-7 md:px-9"
    >
      <div className="max-w-[1360px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 pb-16 border-b border-white/10">
          <div className="lg:col-span-5">
            <p className="text-[12px] text-[#8da9d8] tracking-[0.04em] mb-3">
              About Noema · Paris &amp; Zurich
            </p>
            <h2
              id="about-heading"
              className="font-serif font-light text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] text-white text-balance"
            >
              AI is our instrument — the intent is ours.
            </h2>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between gap-8">
            <div className="space-y-5 text-[15.5px] leading-[1.7] text-[#c7d5ec] max-w-[60ch]">
              <p>
                Noema is an independent creative direction and interactive technology studio
                working between Paris and Zurich. We partner with cultural institutions,
                architectural practices, and ambitious founders to shape enduring visual worlds.
              </p>
              <p>
                Our workflow pairs classical editorial restraint with real-time WebGL graphics,
                procedural 3D sculpture, and custom generative tooling—always edited by hand so
                every frame feels deliberate, quiet, and unmistakable.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-white/10 tabular-nums">
              <div>
                <p className="font-serif text-[2rem] text-white leading-none">2019</p>
                <p className="mt-2 text-[12px] text-[#8da9d8]">Year founded</p>
              </div>
              <div>
                <p className="font-serif text-[2rem] text-white leading-none">42</p>
                <p className="mt-2 text-[12px] text-[#8da9d8]">Shipped commissions</p>
              </div>
              <div>
                <p className="font-serif text-[2rem] text-white leading-none">14</p>
                <p className="mt-2 text-[12px] text-[#8da9d8]">Design honors</p>
              </div>
              <div>
                <p className="font-serif text-[2rem] text-white leading-none">2</p>
                <p className="mt-2 text-[12px] text-[#8da9d8]">European studios</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {CAPABILITIES.map((cap) => (
            <div key={cap.index} className="space-y-3">
              <p className="text-[12px] text-[#8da9d8] tabular-nums">{cap.index}</p>
              <h3 className="font-serif text-[1.4rem] text-white leading-snug">
                {cap.title}
              </h3>
              <p className="text-[13.5px] leading-[1.65] text-[#b4c3de]">
                {cap.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-20 pt-12 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <p className="font-serif font-light text-[clamp(1.75rem,3vw,2.6rem)] text-white leading-tight">
              Commission a project for 2027.
            </p>
            <p className="mt-1.5 text-[13.5px] text-[#9eb4d9]">
              New collaborations reviewed weekly from Zurich and Paris.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartProject}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[4px] bg-white text-[#060a14] text-[13px] font-medium hover:bg-[#e5efff] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>Start a Project</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
