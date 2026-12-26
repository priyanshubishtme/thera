import { CommunityScreen } from '../screens/CommunityScreen';
import { JournalScreen } from '../screens/JournalScreen';
import type { ReactNode } from 'react';
import { Route, Routes } from 'react-router-dom';
import { RouteErrorBoundary } from '../components/RouteErrorBoundary';
import { AboutScreen } from '../screens/AboutScreen';
import { DoneScreen } from '../screens/DoneScreen';
import { ExerciseScreen } from '../screens/ExerciseScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { NotFoundScreen } from '../screens/NotFoundScreen';
import { PathIntroScreen } from '../screens/PathIntroScreen';
import { PracticeScreen } from '../screens/PracticeScreen';
import { PrivacyScreen } from '../screens/PrivacyScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { SourcesScreen } from '../screens/SourcesScreen';
import { StoryScreen } from '../screens/StoryScreen';
import { SurveysScreen } from '../screens/SurveysScreen';
import { WhyScreen } from '../screens/WhyScreen';
import { WriteScreen } from '../screens/WriteScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { Layout } from './Layout';
import { LessonsScreen, LessonScreen } from '../screens/LessonsScreen';
import { HistoryScreen } from '../screens/HistoryScreen';

function guarded(element: ReactNode) {
  return <RouteErrorBoundary>{element}</RouteErrorBoundary>;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={guarded(<HomeScreen />)} />
        <Route path="community" element={guarded(<CommunityScreen />)} />
        <Route path="journal" element={guarded(<JournalScreen />)} />
        <Route path="search" element={guarded(<SearchScreen />)} />
        <Route path="lessons/:slug" element={guarded(<LessonScreen />)} />
        <Route path="lessons" element={guarded(<LessonsScreen />)} />
        <Route path="history" element={guarded(<HistoryScreen />)} />
        <Route path="path/:id" element={guarded(<PathIntroScreen />)} />
        <Route path="path/:id/story" element={guarded(<StoryScreen />)} />
        <Route path="path/:id/write" element={guarded(<WriteScreen />)} />
        <Route path="path/:id/exercise" element={guarded(<ExerciseScreen />)} />
        <Route path="path/:id/practice" element={guarded(<PracticeScreen />)} />
        <Route path="path/:id/why" element={guarded(<WhyScreen />)} />
        <Route path="path/:id/done" element={guarded(<DoneScreen />)} />
        <Route path="sources" element={guarded(<SourcesScreen />)} />
        <Route path="surveys" element={guarded(<SurveysScreen />)} />
        <Route path="about" element={guarded(<AboutScreen />)} />
        <Route path="privacy" element={guarded(<PrivacyScreen />)} />
        <Route path="settings" element={guarded(<SettingsScreen />)} />
        <Route path="*" element={guarded(<NotFoundScreen />)} />
      </Route>
    </Routes>
  );
}
