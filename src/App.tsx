import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { ThemeBackdrop } from './components/ThemeBackdrop';
import { ToastContainer } from './components/ToastContainer';
import { WelcomeScreen } from './components/WelcomeScreen';
import { Dashboard } from './components/modules/Dashboard';
import { HabitsModule } from './components/modules/HabitsModule';
import { StudyCareerModule } from './components/modules/StudyCareerModule';
import { HealthFitnessModule } from './components/modules/HealthFitnessModule';
import { FinanceModule } from './components/modules/FinanceModule';
import { MindSelfCareModule } from './components/modules/MindSelfCareModule';
import { CalendarModule } from './components/modules/CalendarModule';
import { PomodoroModule } from './components/modules/PomodoroModule';
import { LifeGoalsModule } from './components/modules/LifeGoalsModule';
import { DreamBookModule } from './components/modules/DreamBookModule';
import { AchievementsModule } from './components/modules/AchievementsModule';
import { AnalyticsModule } from './components/modules/AnalyticsModule';
import { SettingsModule } from './components/modules/SettingsModule';

const AppContent: React.FC = () => {
  const { state, activeTheme, activeSection } = useApp();

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <Dashboard />;
      case 'habits':
        return <HabitsModule />;
      case 'study':
        return <StudyCareerModule />;
      case 'health':
        return <HealthFitnessModule />;
      case 'finance':
        return <FinanceModule />;
      case 'mind':
        return <MindSelfCareModule />;
      case 'calendar':
        return <CalendarModule />;
      case 'pomodoro':
        return <PomodoroModule />;
      case 'goals':
        return <LifeGoalsModule />;
      case 'dreambook':
        return <DreamBookModule />;
      case 'achievements':
        return <AchievementsModule />;
      case 'analytics':
        return <AnalyticsModule />;
      case 'settings':
        return <SettingsModule />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="theme-shell min-h-screen relative">
      <ThemeBackdrop theme={activeTheme} />
      {!state.profile.hasEnteredSpace ? (
        <WelcomeScreen />
      ) : (
        <Layout>{renderSection()}</Layout>
      )}
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
