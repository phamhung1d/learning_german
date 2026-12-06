import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProgressProvider } from './hooks/useProgress';
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/HomePage';
import { RoadmapPage } from './pages/RoadmapPage';
import { VocabularyPage } from './pages/VocabularyPage';
import { FlashcardsPage } from './pages/FlashcardsPage';
import { GrammarPage } from './pages/GrammarPage';
import { ListeningPage } from './pages/ListeningPage';
import { MatchingPage } from './pages/MatchingPage';
import { ReadingPage } from './pages/ReadingPage';
import { WritingPage } from './pages/WritingPage';
import { SpeakingPage } from './pages/SpeakingPage';
import { QuizzesPage } from './pages/QuizzesPage';
import { AnalyticsPage } from './pages/AnalyticsPage';

export const App: React.FC = () => {
  return (
    <ProgressProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/lo-trinh" element={<RoadmapPage />} />
            <Route path="/tu-vung" element={<VocabularyPage />} />
            <Route path="/flashcard" element={<FlashcardsPage />} />
            <Route path="/ngu-phap" element={<GrammarPage />} />
            <Route path="/luyen-nghe" element={<ListeningPage />} />
            <Route path="/luyen-noi" element={<MatchingPage />} />
            <Route path="/luyen-doc" element={<ReadingPage />} />
            <Route path="/luyen-viet" element={<WritingPage />} />
            <Route path="/sprechen" element={<SpeakingPage />} />
            <Route path="/kiem-tra" element={<QuizzesPage />} />
            <Route path="/thong-ke" element={<AnalyticsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ProgressProvider>
  );
};

export default App;
