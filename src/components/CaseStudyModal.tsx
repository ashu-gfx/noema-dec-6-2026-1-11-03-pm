import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, X } from 'lucide-react';
import type { StudioProject } from '../utils/studioLogic';

interface CaseStudyModalProps {
  project: StudioProject | null;
  onClose: () => void;
  onNextProject: (currentId: string) => void;
  onInquire: () => void;
}

export function CaseStudyModal({
  project,
  onClose,
  onNextProject,
  onInquire,
}: CaseStudyModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(2,6,18,0.88)] p-4 md:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[1040px] max-h-[90vh] overflow-y-auto rounded-[4px] bg-[#060d21] border border-white/15 text-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-[#060d21] border-b border-white/10">
          <div className="flex items-center gap-2 text-[12px] text-[#8da9d8] tabular-nums truncate">
            <span>{project.year}</span>
            <span aria-hidden="true">·</span>
            <span>{project.client}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{project.location}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex items-center justify-center w-9 h-9 rounded-[4px] text-white/80 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 md:p-10 space-y-10">
          <div className="space-y-3">
            <p className="text-[12px] text-[#8da9d8]">{project.disciplines}</p>
            <h2
              id="case-study-title"
              className="font-serif font-light text-[clamp(2rem,4vw,3.4rem)] leading-[1.06] text-white"
            >
              {project.cardLabel}
            </h2>
            <p className="text-[15.5px] leading-[1.65] text-[#cbd7ed] max-w-[65ch]">
              {project.summary}
            </p>
          </div>

          <div className="aspect-[16/9] w-full overflow-hidden rounded-[4px] border border-white/10 bg-[#020612]">
            {!imgFailed ? (
              <img
                src={project.image}
                alt={`${project.title} full showcase`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className={`w-full h-full bg-gradient-to-br ${project.accentGradient} flex items-center justify-center`}
              >
                <span className="font-serif text-4xl text-white/80">
                  {project.title}
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
            <div className="space-y-2.5">
              <h3 className="text-[12px] font-semibold tracking-[0.04em] text-[#8da9d8]">
                Context &amp; Challenge
              </h3>
              <p className="text-[14.5px] leading-[1.7] text-[#c5d3eb]">
                {project.challenge}
              </p>
            </div>
            <div className="space-y-2.5">
              <h3 className="text-[12px] font-semibold tracking-[0.04em] text-[#8da9d8]">
                Direction &amp; Craft
              </h3>
              <p className="text-[14.5px] leading-[1.7] text-[#c5d3eb]">
                {project.outcome}
              </p>
            </div>
          </div>

          {project.metrics.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-8 border-y border-white/10 tabular-nums">
              {project.metrics.map((m) => (
                <div key={m.label}>
                  <p className="font-serif text-[2rem] text-white leading-none">
                    {m.value}
                  </p>
                  <p className="mt-2 text-[12.5px] leading-snug text-[#9eb4d9]">
                    {m.label}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2">
            <h3 className="text-[12px] font-semibold tracking-[0.04em] text-[#8da9d8]">
              Deliverables
            </h3>
            <p className="text-[14px] text-[#dce6f7]">
              {project.deliverables.join(' · ')}
            </p>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => {
                onClose();
                onInquire();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-white text-[#060a14] text-[12.5px] font-medium hover:bg-[#e5efff] transition-colors"
            >
              <span>Discuss a Similar Commission</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNextProject(project.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] border border-white/20 text-[12.5px] font-medium text-white hover:bg-white/10 transition-colors"
            >
              <span>Next Project</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
