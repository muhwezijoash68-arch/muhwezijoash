/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AcademyProvider, useAcademy } from './context/AcademyContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { CatalogView } from './components/CatalogView';
import { LessonPlayerView } from './components/LessonPlayerView';
import { PlaygroundView } from './components/PlaygroundView';
import { CertificatesView } from './components/CertificatesView';
import { StudioView } from './components/StudioView';
import { Footer, SubscribeModal, ToastContainer } from './components/Overlays';

function JoatWixShell() {
  const { activeView } = useAcademy();

  return (
    <div className="min-h-screen flex flex-col bg-[#090B0E] text-[#F1F5F9]">
      <Navbar />
      <main className="flex-1">
        {activeView === 'home' && <HomeView />}
        {activeView === 'courses' && <CatalogView />}
        {activeView === 'lesson' && <LessonPlayerView />}
        {activeView === 'playground' && <PlaygroundView />}
        {activeView === 'certificates' && <CertificatesView />}
        {activeView === 'studio' && <StudioView />}
      </main>
      <Footer />
      <SubscribeModal />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AcademyProvider>
        <JoatWixShell />
      </AcademyProvider>
    </ErrorBoundary>
  );
}
