import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import DownloadsPage from './pages/DownloadsPage';
import CodePage from './pages/CodePage';
import BlueprintPage from './pages/BlueprintPage';
import { TRANSLATIONS } from './i18n/translations';
import { useLatestRelease } from './hooks/useLatestRelease';

const VALID_PAGES = new Set(['home', 'stl', 'step', 'code', 'blueprint']);

function getInitialPage() {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  return VALID_PAGES.has(hash) ? hash : 'home';
}

function getInitialLang() {
  const saved = window.localStorage.getItem('commodo_lang');
  if (saved === 'fr' || saved === 'en') return saved;
  return navigator.language?.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

function getInitialTheme() {
  const saved = window.localStorage.getItem('commodo_theme');
  return saved === 'light' ? 'light' : 'dark';
}

export default function App() {
  const [page, setPageState] = useState(getInitialPage);
  const [lang, setLangState] = useState(getInitialLang);
  const [theme, setTheme] = useState(getInitialTheme);
  const releaseCtx = useLatestRelease();

  const setPage = (next) => {
    setPageState(next);
    window.location.hash = next === 'home' ? '' : `#/${next}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setLang = (next) => {
    setLangState(next);
    window.localStorage.setItem('commodo_lang', next);
    document.documentElement.lang = next;
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      window.localStorage.setItem('commodo_theme', next);
      return next;
    });
  };

  useEffect(() => {
    document.body.classList.toggle('light', theme === 'light');
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const onHash = () => setPageState(getInitialPage());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const t = TRANSLATIONS[lang];

  return (
    <div className="app-shell">
      <Navbar
        page={page}
        setPage={setPage}
        lang={lang}
        setLang={setLang}
        theme={theme}
        toggleTheme={toggleTheme}
        repo={releaseCtx.repo}
        t={t}
      />

      <main className="main-content">
        <div className="container">
          {page === 'home' && (
            <HomePage lang={lang} t={t} setPage={setPage} releaseCtx={releaseCtx} />
          )}
          {page === 'stl' && (
            <DownloadsPage format="stl" lang={lang} t={t} releaseCtx={releaseCtx} />
          )}
          {page === 'step' && (
            <DownloadsPage format="step" lang={lang} t={t} releaseCtx={releaseCtx} />
          )}
          {page === 'code' && (
            <CodePage lang={lang} t={t} releaseCtx={releaseCtx} />
          )}
          {page === 'blueprint' && (
            <BlueprintPage lang={lang} t={t} />
          )}
        </div>
      </main>

      <footer className="footer">
        <div className="container flex flex-wrap items-center justify-between gap-2">
          <span>{t.footer}</span>
          {releaseCtx.repo && (
            <a
              href={`https://github.com/${releaseCtx.repo}`}
              target="_blank"
              rel="noreferrer"
              className="mono"
              style={{ color: 'var(--primary)' }}
            >
              github.com/{releaseCtx.repo}
            </a>
          )}
        </div>
      </footer>
    </div>
  );
}

