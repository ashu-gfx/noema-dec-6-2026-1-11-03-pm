export type ProjectCategory =
  | 'All'
  | 'WebGL'
  | 'Identity'
  | 'Art Direction'
  | 'Installation';

export interface StudioProject {
  id: string;
  title: string;
  format: string;
  cardLabel: string;
  disciplines: string;
  categories: Exclude<ProjectCategory, 'All'>[];
  year: string;
  client: string;
  location: string;
  image: string;
  thumbnail?: string;
  summary: string;
  challenge: string;
  outcome: string;
  metrics: { value: string; label: string }[];
  deliverables: string[];
  featured?: boolean;
  accentGradient: string;
}

export interface InquiryFormValues {
  name: string;
  email: string;
  company: string;
  scopes: string[];
  budget: string;
  message: string;
}

export interface InquiryValidationErrors {
  name?: string;
  email?: string;
  scopes?: string;
  message?: string;
}

/**
 * Formats a Date into Noema's CET studio clock label, e.g. "9:45 AM, CET".
 */
export function formatCetTime(date: Date): string {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Paris',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    const parts = formatter.formatToParts(date);
    const hour = parts.find((p) => p.type === 'hour')?.value ?? '9';
    const minute = parts.find((p) => p.type === 'minute')?.value ?? '45';
    const period = (parts.find((p) => p.type === 'dayPeriod')?.value ?? 'AM').toUpperCase();
    return `${hour}:${minute} ${period}, CET`;
  } catch {
    return '9:45 AM, CET';
  }
}

/**
 * Filters studio projects by active discipline category.
 */
export function filterProjects(
  projects: StudioProject[],
  category: ProjectCategory,
): StudioProject[] {
  if (category === 'All') return projects;
  return projects.filter((project) => project.categories.includes(category));
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Validates project inquiry submission fields without silently substituting defaults.
 */
export function validateInquiry(values: InquiryFormValues): InquiryValidationErrors {
  const errors: InquiryValidationErrors = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Please enter your name.';
  }

  if (!values.email.trim() || !EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid work email.';
  }

  if (values.scopes.length === 0) {
    errors.scopes = 'Select at least one discipline.';
  }

  if (!values.message.trim() || values.message.trim().length < 15) {
    errors.message = 'Share a brief overview (at least 15 characters).';
  }

  return errors;
}

export function hasValidationErrors(errors: InquiryValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}
