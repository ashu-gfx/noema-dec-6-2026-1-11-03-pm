/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  EXHIBITIONS,
  STORIES,
  STUDIO_PROJECTS,
  type StoryArticle,
} from './data/studioData';
import type { StudioProject } from './utils/studioLogic';
import { ParticleHeadCanvas } from './components/ParticleHeadCanvas';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { WorkSection } from './components/WorkSection';
import { ExhibitionsSection } from './components/ExhibitionsSection';
import { StoriesSection } from './components/StoriesSection';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import { CaseStudyModal } from './components/CaseStudyModal';
import { StoryModal } from './components/StoryModal';
import { InquiryModal } from './components/InquiryModal';

export default function App() {
  const [selectedProject, setSelectedProject] = useState<StudioProject | null>(null);
  const [selectedStory, setSelectedStory] = useState<StoryArticle | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  const featuredProject =
    STUDIO_PROJECTS.find((p) => p.featured) ?? STUDIO_PROJECTS[0];

  useEffect(() => {
    const sectionIds = ['work', 'exhibitions', 'stories', 'about'];
    const handleScroll = () => {
      const marker = window.scrollY + window.innerHeight * 0.35;
      let current = '';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= marker) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNextProject = (currentId: string) => {
    const idx = STUDIO_PROJECTS.findIndex((p) => p.id === currentId);
    const next = STUDIO_PROJECTS[(idx + 1) % STUDIO_PROJECTS.length];
    if (next) setSelectedProject(next);
  };

  return (
    <div className="relative min-h-screen bg-[#020612] text-white">
      {/* Persistent Three.js WebGL interactive 3D sculpted particle head & volumetric backdrop */}
      <ParticleHeadCanvas />

      {/* Single-row top navigation matching reference video */}
      <Header
        activeSection={activeSection}
        onOpenInquiry={() => setInquiryOpen(true)}
      />

      <main>
        <HeroSection
          featuredProject={featuredProject}
          onStartProject={() => setInquiryOpen(true)}
          onOpenFeatured={(project) => setSelectedProject(project)}
        />

        <WorkSection
          projects={STUDIO_PROJECTS}
          onSelectProject={(project) => setSelectedProject(project)}
        />

        <ExhibitionsSection exhibitions={EXHIBITIONS} />

        <StoriesSection
          stories={STORIES}
          onSelectStory={(story) => setSelectedStory(story)}
        />

        <AboutSection onStartProject={() => setInquiryOpen(true)} />
      </main>

      <Footer onOpenInquiry={() => setInquiryOpen(true)} />

      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onNextProject={handleNextProject}
        onInquire={() => setInquiryOpen(true)}
      />

      <StoryModal
        story={selectedStory}
        onClose={() => setSelectedStory(null)}
      />

      <InquiryModal
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
      />
    </div>
  );
}
