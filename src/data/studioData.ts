import type { StudioProject } from '../utils/studioLogic';

export const FEATURED_THUMBNAIL =
  '/src/assets/images/forma_featured_orb_1796542150473.jpg';

export const STUDIO_PROJECTS: StudioProject[] = [
  {
    id: 'forma',
    title: 'Forma',
    format: 'Website',
    cardLabel: 'Forma, Website',
    disciplines: 'Art Direction, Design, WebGL',
    categories: ['WebGL', 'Art Direction'],
    year: '2026',
    client: 'Forma Architectural Lab',
    location: 'Zurich, Switzerland',
    image: '/src/assets/images/work_forma_hero_1796542151356.jpg',
    thumbnail: FEATURED_THUMBNAIL,
    featured: true,
    summary:
      'A spatial flagship website translating monolithic acoustic glass pavilions into a responsive light-and-reflection instrument.',
    challenge:
      'Forma needed an online presence that felt physically present rather than catalog-like, conveying how daylight and nocturnal illumination refract through laminated sapphire glass across seasons.',
    outcome:
      'We authored a custom GLSL refraction pipeline paired with restrained Swiss editorial typography, allowing architects to traverse pavilions smoothly across desktop and mobile.',
    metrics: [
      { value: '4m 18s', label: 'Average session duration across 120k launch visits' },
      { value: '+64%', label: 'Qualified architectural commissions in Q1 2026' },
      { value: '60 fps', label: 'Sustained frame pacing on mid-tier hardware' },
    ],
    deliverables: [
      'Creative Direction',
      'Interactive WebGL Experience',
      'Custom Shader Library',
      'Editorial Design System',
    ],
    accentGradient: 'from-[#07183a] via-[#0c2d6e] to-[#020612]',
  },
  {
    id: 'aether-optics',
    title: 'Aether',
    format: 'Spatial Study',
    cardLabel: 'Aether, Spatial Study',
    disciplines: 'Art Direction, 3D Sculpture, WebGL',
    categories: ['WebGL', 'Art Direction', 'Installation'],
    year: '2026',
    client: 'Fondation Lumière',
    location: 'Geneva, Switzerland',
    image: '/src/assets/images/work_aether_sculpture_1796542153515.jpg',
    summary:
      'Translucent crystal caustic sculptures simulated with neural light fields and materialized as a companion gallery archive.',
    challenge:
      'Capturing the fleeting optical caustics cast by hand-ground borosilicate rings without losing nuance in compressed digital video.',
    outcome:
      'Combining procedural SDF geometry with real-time dispersion shaders, visitors rotate the directional beam to examine live caustic projections across virtual concrete walls.',
    metrics: [
      { value: '38,400', label: 'Exhibition visitors interacting with digital plinths' },
      { value: '3 Awards', label: 'FWA of the Day, Awwwards SOTD, ADC Cube' },
      { value: '1.2 MB', label: 'Total compressed runtime geometry bundle' },
    ],
    deliverables: [
      'Exhibition Film Direction',
      'Procedural 3D Asset Pipeline',
      'Museum Kiosk Interface',
    ],
    accentGradient: 'from-[#0a1b2e] via-[#18385c] to-[#020612]',
  },
  {
    id: 'solstice-press',
    title: 'Solstice',
    format: 'Identity',
    cardLabel: 'Solstice, Identity',
    disciplines: 'Identity, Print Monograph, Direction',
    categories: ['Identity', 'Art Direction'],
    year: '2025',
    client: 'Éditions Solstice',
    location: 'Paris, France',
    image: '/src/assets/images/work_solstice_identity_1796542153550.jpg',
    summary:
      'Complete visual identity, blind-debossed monograph architecture, and digital reading room for an independent art publisher.',
    challenge:
      'Unify twelve disparate photographic volumes under a quiet tactile system where typography frames images without competing with them.',
    outcome:
      'We developed a lapidary serif titling suite, dyed basalt-cotton cloth bindings, and a calm typographic storefront with print-accurate plate inspection.',
    metrics: [
      { value: '2,500', label: 'First-edition monographs sold out in 9 days' },
      { value: '14 Cities', label: 'Stocked in museum bookshops across Europe & Japan' },
      { value: '+41%', label: 'Direct online edition reservations year-over-year' },
    ],
    deliverables: [
      'Brand Identity System',
      'Editorial Grid & Book Design',
      'Digital Archive & Storefront',
    ],
    accentGradient: 'from-[#11151d] via-[#1f2633] to-[#04060b]',
  },
  {
    id: 'lumina-palais',
    title: 'Nocturne IV',
    format: 'Installation',
    cardLabel: 'Nocturne IV, Installation',
    disciplines: 'Generative Installation, Sound, WebGL',
    categories: ['Installation', 'WebGL'],
    year: '2025',
    client: 'Palais de Tokyo',
    location: 'Paris, France',
    image: '/src/assets/images/work_lumina_exhibition_1796542155422.jpg',
    summary:
      'An eleven-meter vertical particle monolith driven by ambient visitor movement and spatialized choral synthesis.',
    challenge:
      'Sustain a contemplative, painterly sense of presence across a cavernous raw-concrete hall without tipping into harsh spectacle.',
    outcome:
      'Using infrared depth sensing and custom GPU fluid advection, 1.4 million silver-blue light grains drift and condense into fleeting silhouettes as guests cross the floor.',
    metrics: [
      { value: '11.4 m', label: 'Vertical laser-projected particle aperture' },
      { value: '14 Weeks', label: 'Continuous run during Autumn Salon 2025' },
      { value: '94,000', label: 'Total recorded exhibition attendees' },
    ],
    deliverables: [
      'Spatial Concept & Direction',
      'Real-Time Particle Engine',
      'Generative Companion Site',
    ],
    accentGradient: 'from-[#061530] via-[#14408a] to-[#020612]',
  },
];

export interface ExhibitionItem {
  id: string;
  year: string;
  title: string;
  venue: string;
  city: string;
  dates: string;
  medium: string;
  description: string;
  image: string;
}

export const EXHIBITIONS: ExhibitionItem[] = [
  {
    id: 'ex-1',
    year: '2026',
    title: 'Latent Matter: On Synthetic Sculpture',
    venue: 'Kunsthalle Zürich',
    city: 'Zurich',
    dates: 'Oct 14 – Dec 20, 2026',
    medium: 'Real-time point cloud & sound',
    description:
      'Solo presentation exploring classical portraiture reconstructed through sparse luminous particle fields and human-guided diffusion.',
    image: '/src/assets/images/forma_featured_orb_1796542150473.jpg',
  },
  {
    id: 'ex-2',
    year: '2026',
    title: 'Refractions of Silence',
    venue: 'Fondation Lumière',
    city: 'Geneva',
    dates: 'May 02 – Aug 30, 2026',
    medium: 'Optical glass & interactive projection',
    description:
      'Collaborative study with Swiss glassmakers examining caustic light trajectories across carved basalt and suspended crystal rings.',
    image: '/src/assets/images/work_aether_sculpture_1796542153515.jpg',
  },
  {
    id: 'ex-3',
    year: '2025',
    title: 'Nocturne IV — Stillness in Flux',
    venue: 'Palais de Tokyo',
    city: 'Paris',
    dates: 'Sep 18 – Dec 28, 2025',
    medium: 'Architectural laser projection',
    description:
      'Commissioned vertical monolith responding to acoustic resonance and collective stillness inside Gallery North.',
    image: '/src/assets/images/work_lumina_exhibition_1796542155422.jpg',
  },
  {
    id: 'ex-4',
    year: '2025',
    title: 'Typographies of Intent',
    venue: 'Triennale Milano',
    city: 'Milan',
    dates: 'Apr 07 – Jun 15, 2025',
    medium: 'Monograph edition & web archive',
    description:
      'Curated selection of contemporary editorial systems balancing machine-assisted imagery with classical print craftsmanship.',
    image: '/src/assets/images/work_solstice_identity_1796542153550.jpg',
  },
];

export interface StoryArticle {
  id: string;
  index: string;
  date: string;
  readTime: string;
  category: string;
  title: string;
  excerpt: string;
  author: string;
  image: string;
  body: string[];
}

export const STORIES: StoryArticle[] = [
  {
    id: 'instrument-not-author',
    index: '01',
    date: 'November 2026',
    readTime: '5 min read',
    category: 'Essay',
    title: 'AI is our instrument — why authorship still belongs to the eye',
    excerpt:
      'Notes from our studio practice on keeping generative tools subordinate to proportion, restraint, and emotional clarity.',
    author: 'Elena Vance, Creative Director',
    image: '/src/assets/images/work_forma_hero_1796542151356.jpg',
    body: [
      'Every medium arrives with a temptation toward excess. When steel allowed higher spans, early ironwork imitated baroque stone; when desktop publishing arrived, newsletters filled with twelve typefaces per page. Generative computation sits at that same threshold today.',
      'At Noema, we treat neural models the way a darkroom printer treats an enlarger or a sculptor treats a pneumatic chisel: capable of extraordinary speed and variation, yet entirely indifferent to meaning. The studio’s work begins long before the prompt and continues long after the first output—editing, lighting, discarding ninety-nine approximations to isolate the single silhouette that holds a room.',
      'True visual craft is felt in what is omitted. A deep sapphire void, one sculpted form emerging from thirty thousand quiet points of light, and two lapidary words positioned with tension carry more conviction than a wall of synthetic spectacle.',
    ],
  },
  {
    id: 'sculpting-with-dust',
    index: '02',
    date: 'September 2026',
    readTime: '6 min read',
    category: 'Technical Note',
    title: 'Sculpting presence from sparse luminous point clouds on the web',
    excerpt:
      'How directional shading, curl-noise dissipation, and exponential damping turn raw coordinates into organic atmosphere.',
    author: 'Lukas Lindner, Principal Graphics Engineer',
    image: '/src/assets/images/work_lumina_exhibition_1796542155422.jpg',
    body: [
      'Photorealistic meshes demand enormous geometry budgets and still fall into the uncanny valley the moment specular highlights flatten on a small screen. Point clouds invite the viewer’s imagination to complete the volume.',
      'By biasing sample density toward high-curvature anatomical landmarks—the supraorbital ridge, nasal bridge, zygomatic arch, and philtrum—while letting the rear cranium and lower shoulders scatter gently into ambient dust, we achieve immediate human legibility under strict frame-time budgets.',
      'Pair that with additive soft-core sprites, a warm-versus-cool two-light weighting curve, and pointer-driven turbulence damped exponentially over delta time, and the browser canvas feels less like a viewport and more like an illuminated glass chamber.',
    ],
  },
  {
    id: 'monograph-to-browser',
    index: '03',
    date: 'June 2026',
    readTime: '4 min read',
    category: 'Dialogue',
    title: 'Carrying the quiet cadence of Swiss print into interactive WebGL',
    excerpt:
      'On hairline margins, lapidary serifs, and letting motion serve stillness rather than interrupt it.',
    author: 'Soren Delacroix, Design Partner',
    image: '/src/assets/images/work_solstice_identity_1796542153550.jpg',
    body: [
      'When you open a well-bound architectural monograph, the paper slows your breathing. Nothing bounces, slides in aggressively, or begs for a click. We ask why interactive web experiences so rarely grant the same dignity.',
      'Our typographic pairings anchor around one expressive classic serif for moments of stillness and one crisp neo-grotesque for quiet utility. Controls sit firmly at the perimeter—single-line, high-contrast, never wrapped in ornamental chrome—leaving the central frame clear for the artwork to speak.',
    ],
  },
];

export const CAPABILITIES = [
  {
    index: '01.',
    title: 'Art Direction & Film',
    description:
      'Visual worlds, photographic direction, motion language, and AI-assisted conceptual prototyping anchored by human taste.',
  },
  {
    index: '02.',
    title: 'Brand Identity Systems',
    description:
      'Distinctive typographic architectures, naming, editorial monographs, and tactile print/digital guidelines built to endure.',
  },
  {
    index: '03.',
    title: 'Interactive Web & WebGL',
    description:
      'Bespoke flagship websites, real-time Three.js and GLSL shaders, fluid GSAP choreography, and performance-obsessed engineering.',
  },
  {
    index: '04.',
    title: 'Spatial Installations',
    description:
      'Museum exhibitions, responsive light monoliths, generative projection environments, and companion digital archives.',
  },
];

export const INQUIRY_SCOPES = [
  'Art Direction',
  'Brand Identity',
  'Interactive Web / WebGL',
  'Spatial Installation',
  'Editorial Monograph',
];

export const BUDGET_RANGES = [
  '$30k – $50k',
  '$50k – $100k',
  '$100k – $250k',
  '$250k+',
];
