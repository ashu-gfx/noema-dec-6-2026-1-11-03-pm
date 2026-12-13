import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterProjects,
  formatCetTime,
  hasValidationErrors,
  validateInquiry,
  type StudioProject,
} from './studioLogic';

const mockProjects: StudioProject[] = [
  {
    id: 'forma',
    title: 'Forma',
    format: 'Website',
    cardLabel: 'Forma, Website',
    disciplines: 'Art Direction, Design, WebGL',
    categories: ['WebGL', 'Art Direction'],
    year: '2026',
    client: 'Forma Architectural Lab',
    location: 'Zurich',
    image: '/img1.jpg',
    summary: 'Summary',
    challenge: 'Challenge',
    outcome: 'Outcome',
    metrics: [],
    deliverables: ['WebGL'],
    accentGradient: 'from-blue-950 to-slate-950',
  },
  {
    id: 'solstice',
    title: 'Solstice',
    format: 'Identity',
    cardLabel: 'Solstice, Identity',
    disciplines: 'Identity, Print Monograph',
    categories: ['Identity'],
    year: '2025',
    client: 'Solstice Press',
    location: 'Paris',
    image: '/img2.jpg',
    summary: 'Summary',
    challenge: 'Challenge',
    outcome: 'Outcome',
    metrics: [],
    deliverables: ['Identity'],
    accentGradient: 'from-slate-900 to-black',
  },
];

test('formatCetTime returns formatted CET clock string', () => {
  const sample = new Date('2026-01-15T08:45:00Z'); // 9:45 AM CET (UTC+1 in winter)
  const formatted = formatCetTime(sample);
  assert.equal(formatted, '9:45 AM, CET');
});

test('filterProjects returns all items for All and filters specific disciplines', () => {
  assert.equal(filterProjects(mockProjects, 'All').length, 2);
  assert.deepEqual(
    filterProjects(mockProjects, 'WebGL').map((p) => p.id),
    ['forma'],
  );
  assert.deepEqual(
    filterProjects(mockProjects, 'Identity').map((p) => p.id),
    ['solstice'],
  );
  assert.equal(filterProjects(mockProjects, 'Installation').length, 0);
});

test('validateInquiry catches missing/invalid fields and accepts valid input', () => {
  const invalid = validateInquiry({
    name: '',
    email: 'not-an-email',
    company: '',
    scopes: [],
    budget: '$50k – $100k',
    message: 'Too short',
  });
  assert.equal(hasValidationErrors(invalid), true);
  assert.ok(invalid.name);
  assert.ok(invalid.email);
  assert.ok(invalid.scopes);
  assert.ok(invalid.message);

  const valid = validateInquiry({
    name: 'Claire Moreau',
    email: 'claire@atelier-forma.ch',
    company: 'Atelier Forma',
    scopes: ['Art Direction', 'WebGL'],
    budget: '$50k – $100k',
    message: 'We are commissioning an interactive WebGL launch for our autumn pavilion.',
  });
  assert.equal(hasValidationErrors(valid), false);
});
