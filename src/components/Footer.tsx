import { useState } from 'react';
import { formatCetTime } from '../utils/studioLogic';

interface FooterProps {
  onOpenInquiry: () => void;
}

export function Footer({ onOpenInquiry }: FooterProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText('hello@noema.ai').catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer className="relative z-10 bg-[#020612] border-t border-white/10 py-14 px-5 sm:px-7 md:px-9 text-[12.5px] text-[#8ea5ce]">
      <div className="max-w-[1360px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
          <a href="#top" className="text-[14px] font-semibold text-white">
            Noema
          </a>
          <span className="tabular-nums">{formatCetTime(new Date())}</span>
          <button
            type="button"
            onClick={handleCopy}
            className="text-left text-white/85 hover:text-white underline underline-offset-4 transition-colors"
          >
            {copied ? 'Copied hello@noema.ai' : 'hello@noema.ai'}
          </button>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
          <a href="#work" className="hover:text-white transition-colors">
            Work
          </a>
          <a href="#exhibitions" className="hover:text-white transition-colors">
            Exhibitions
          </a>
          <a href="#stories" className="hover:text-white transition-colors">
            Stories
          </a>
          <a href="#about" className="hover:text-white transition-colors">
            About
          </a>
          <button
            type="button"
            onClick={onOpenInquiry}
            className="text-white/90 hover:text-white transition-colors"
          >
            Let&apos;s Talk
          </button>
        </nav>

        <p className="text-[#6f86b0] tabular-nums">© 2026 Noema Studio</p>
      </div>
    </footer>
  );
}
