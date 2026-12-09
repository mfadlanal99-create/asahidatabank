import React, { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { FileLibraryProvider } from '@/context/FileLibraryContext';
import { HomePage } from '@/pages/HomePage';
import { ToolWorkspacePage } from '@/pages/ToolWorkspacePage';
import { WorkflowBuilderPage } from '@/pages/WorkflowBuilderPage';

const THEME_STORAGE_KEY = 'asahimas_theme';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
};

export function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // ignore storage errors
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  const routerBase = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

  return (
    <FileLibraryProvider>
      <BrowserRouter basename={routerBase}>
        <ScrollToTop />
        <AppShell isDark={isDark} onToggleTheme={() => setIsDark((prev) => !prev)} />
      </BrowserRouter>
    </FileLibraryProvider>
  );
}

const AppShell: React.FC<{ isDark: boolean; onToggleTheme: () => void }> = ({
  isDark,
  onToggleTheme,
}) => {
  const { pathname } = useLocation();
  const isWorkstationHome = pathname === '/' || pathname === '';

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900 transition-colors dark:bg-[#0B1120] dark:text-slate-100">
      {!isWorkstationHome ? <Navbar isDark={isDark} onToggleTheme={onToggleTheme} /> : null}
      <main className="flex flex-1 flex-col">
        <Routes>
          <Route path="/" element={<HomePage isDark={isDark} onToggleTheme={onToggleTheme} />} />
          <Route path="/tool/:toolId" element={<ToolWorkspacePage />} />
          <Route path="/workflows" element={<WorkflowBuilderPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isWorkstationHome ? <Footer /> : null}
    </div>
  );
};

export default App;
