import React from 'react';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { AppContextProvider } from './contexts/AppContext';
import Layout from './components/Layout';

const AppContent: React.FC = () => {
  const { theme } = useTheme();

  const getBackgroundImage = (wallpaper: string | undefined) => {
    if (!wallpaper) {
      return 'none';
    }
    if (wallpaper.includes('gradient')) {
      return wallpaper;
    }
    return `url(${wallpaper})`;
  };

  return (
    <div
      className="h-full w-full"
      style={{
        backgroundImage: getBackgroundImage(theme.wallpaper),
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div className="h-full w-full bg-[var(--background-overlay)]">
        <Layout />
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AppContextProvider>
        <AppContent />
      </AppContextProvider>
    </ThemeProvider>
  );
};

export default App;
