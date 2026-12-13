import { useEffect, useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import { BUDGET_RANGES, INQUIRY_SCOPES } from '../data/studioData';
import {
  hasValidationErrors,
  validateInquiry,
  type InquiryFormValues,
  type InquiryValidationErrors,
} from '../utils/studioLogic';

interface InquiryModalProps {
  open: boolean;
  onClose: () => void;
}

const INITIAL_VALUES: InquiryFormValues = {
  name: '',
  email: '',
  company: '',
  scopes: [],
  budget: BUDGET_RANGES[1],
  message: '',
};

export function InquiryModal({ open, onClose }: InquiryModalProps) {
  const [values, setValues] = useState<InquiryFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<InquiryValidationErrors>({});
  const [submitted, setSubmitted] = useState<InquiryFormValues | null>(null);

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (!open) return null;

  const toggleScope = (scope: string) => {
    setValues((prev) => {
      const exists = prev.scopes.includes(scope);
      const nextScopes = exists
        ? prev.scopes.filter((s) => s !== scope)
        : [...prev.scopes, scope];
      return { ...prev, scopes: nextScopes };
    });
    setErrors((prev) => ({ ...prev, scopes: undefined }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateInquiry(values);
    if (hasValidationErrors(validation)) {
      setErrors(validation);
      return;
    }
    setErrors({});
    setSubmitted({ ...values });
  };

  const handleReset = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setSubmitted(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(2,6,18,0.88)] p-4 md:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[620px] max-h-[90vh] overflow-y-auto rounded-[4px] bg-[#060d21] border border-white/15 text-white shadow-2xl">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/10">
          <span className="text-[12px] text-[#8da9d8]">
            New Commission · hello@noema.ai
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project inquiry dialog"
            className="inline-flex items-center justify-center w-9 h-9 rounded-[4px] text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 md:p-8">
          {submitted ? (
            <div className="py-6 space-y-6" data-testid="inquiry-confirmation">
              <div className="inline-flex items-center justify-center w-11 h-11 rounded-[4px] bg-white text-[#060a14]">
                <Check className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h2
                  id="inquiry-modal-title"
                  className="font-serif font-light text-[2.2rem] leading-tight text-white"
                >
                  Thank you, {submitted.name}.
                </h2>
                <p className="text-[14.5px] leading-[1.65] text-[#c2d0e9]">
                  Your brief has been logged for our directors in Zurich and Paris. We respond
                  to new inquiries within two business days at{' '}
                  <span className="text-white">{submitted.email}</span>.
                </p>
              </div>

              <div className="border-t border-white/10 pt-5 space-y-2 text-[13px] text-[#9eb4d9]">
                <p>
                  <span className="text-white/90 font-medium">Disciplines:</span>{' '}
                  {submitted.scopes.join(' · ')}
                </p>
                <p>
                  <span className="text-white/90 font-medium">Estimated Range:</span>{' '}
                  {submitted.budget}
                </p>
                {submitted.company && (
                  <p>
                    <span className="text-white/90 font-medium">Organization:</span>{' '}
                    {submitted.company}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-[4px] bg-white text-[#060a14] text-[12.5px] font-medium hover:bg-[#e5efff] transition-colors"
                >
                  Return to Studio
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2.5 rounded-[4px] border border-white/20 text-[12.5px] text-white hover:bg-white/10 transition-colors"
                >
                  Send Another Brief
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <h2
                  id="inquiry-modal-title"
                  className="font-serif font-light text-[2.2rem] leading-tight text-white"
                >
                  Start a Project
                </h2>
                <p className="mt-1.5 text-[13.5px] text-[#9eb4d9]">
                  Share the essentials of what you are envisioning.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="inquiry-name"
                    className="block text-[12px] font-medium text-[#cbd7ed] mb-1.5"
                  >
                    Name *
                  </label>
                  <input
                    id="inquiry-name"
                    type="text"
                    value={values.name}
                    onChange={(e) => {
                      setValues((p) => ({ ...p, name: e.target.value }));
                      setErrors((p) => ({ ...p, name: undefined }));
                    }}
                    placeholder="Claire Moreau"
                    aria-invalid={Boolean(errors.name)}
                    className="w-full px-3.5 py-2.5 rounded-[4px] bg-[#020612] border border-white/20 text-[13.5px] text-white placeholder:text-[#5d7197] focus:border-[#7ab0ff] focus:outline-none"
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1 text-[11.5px] text-[#ff9aa2]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="inquiry-email"
                    className="block text-[12px] font-medium text-[#cbd7ed] mb-1.5"
                  >
                    Work Email *
                  </label>
                  <input
                    id="inquiry-email"
                    type="email"
                    value={values.email}
                    onChange={(e) => {
                      setValues((p) => ({ ...p, email: e.target.value }));
                      setErrors((p) => ({ ...p, email: undefined }));
                    }}
                    placeholder="claire@studio.ch"
                    aria-invalid={Boolean(errors.email)}
                    className="w-full px-3.5 py-2.5 rounded-[4px] bg-[#020612] border border-white/20 text-[13.5px] text-white placeholder:text-[#5d7197] focus:border-[#7ab0ff] focus:outline-none"
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 text-[11.5px] text-[#ff9aa2]">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="inquiry-company"
                  className="block text-[12px] font-medium text-[#cbd7ed] mb-1.5"
                >
                  Organization / Institution
                </label>
                <input
                  id="inquiry-company"
                  type="text"
                  value={values.company}
                  onChange={(e) =>
                    setValues((p) => ({ ...p, company: e.target.value }))
                  }
                  placeholder="Optional"
                  className="w-full px-3.5 py-2.5 rounded-[4px] bg-[#020612] border border-white/20 text-[13.5px] text-white placeholder:text-[#5d7197] focus:border-[#7ab0ff] focus:outline-none"
                />
              </div>

              <fieldset>
                <legend className="block text-[12px] font-medium text-[#cbd7ed] mb-2">
                  Disciplines *
                </legend>
                <div className="flex flex-wrap gap-2">
                  {INQUIRY_SCOPES.map((scope) => {
                    const selected = values.scopes.includes(scope);
                    return (
                      <button
                        key={scope}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleScope(scope)}
                        className={`px-3 py-2 text-[12px] font-medium rounded-[4px] border transition-colors whitespace-nowrap ${
                          selected
                            ? 'bg-white text-[#060a14] border-white'
                            : 'bg-[#020612] text-[#c7d5ec] border-white/20 hover:border-white/45'
                        }`}
                      >
                        {scope}
                      </button>
                    );
                  })}
                </div>
                {errors.scopes && (
                  <p role="alert" className="mt-1.5 text-[11.5px] text-[#ff9aa2]">
                    {errors.scopes}
                  </p>
                )}
              </fieldset>

              <div>
                <label
                  htmlFor="inquiry-budget"
                  className="block text-[12px] font-medium text-[#cbd7ed] mb-1.5"
                >
                  Estimated Budget
                </label>
                <select
                  id="inquiry-budget"
                  value={values.budget}
                  onChange={(e) =>
                    setValues((p) => ({ ...p, budget: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-[4px] bg-[#020612] border border-white/20 text-[13.5px] text-white focus:border-[#7ab0ff] focus:outline-none"
                >
                  {BUDGET_RANGES.map((range) => (
                    <option key={range} value={range}>
                      {range}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="inquiry-message"
                  className="block text-[12px] font-medium text-[#cbd7ed] mb-1.5"
                >
                  Project Brief *
                </label>
                <textarea
                  id="inquiry-message"
                  rows={4}
                  value={values.message}
                  onChange={(e) => {
                    setValues((p) => ({ ...p, message: e.target.value }));
                    setErrors((p) => ({ ...p, message: undefined }));
                  }}
                  placeholder="Tell us about the scope, target launch window, and ambition..."
                  aria-invalid={Boolean(errors.message)}
                  className="w-full px-3.5 py-2.5 rounded-[4px] bg-[#020612] border border-white/20 text-[13.5px] text-white placeholder:text-[#5d7197] focus:border-[#7ab0ff] focus:outline-none resize-y"
                />
                {errors.message && (
                  <p role="alert" className="mt-1 text-[11.5px] text-[#ff9aa2]">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-[4px] text-[12.5px] text-[#b8c6df] hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-[4px] bg-white text-[#060a14] text-[12.5px] font-medium hover:bg-[#e5efff] transition-colors"
                >
                  Send Inquiry
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
