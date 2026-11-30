import React from 'react';
import {
  Home,
  Box,
  Layers,
  Code2,
  Compass,
  Sun,
  Moon,
  Github,
  Globe,
} from 'lucide-react';

export default function Navbar({
  page,
  setPage,
  lang,
  setLang,
  theme,
  toggleTheme,
  repo,
  t,
}) {
  const navItems = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'stl', label: t.nav.stl, icon: Box },
    { id: 'step', label: t.nav.step, icon: Layers },
    { id: 'code', label: t.nav.code, icon: Code2 },
    { id: 'blueprint', label: t.nav.blueprint, icon: Compass },
  ];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="brand" onClick={() => setPage('home')}>
          <div className="brand-icon">
            <Compass size={18} />
          </div>
          <div>
            <div style={{ lineHeight: 1.15 }}>CommodoSimRacing</div>
            <div className="muted" style={{ fontSize: 11, fontWeight: 500 }}>
              {t.brandSub}
            </div>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-btn ${page === item.id ? 'active' : ''}`}
                onClick={() => setPage(item.id)}
              >
                <Icon size={15} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="nav-actions">
          <button
            className="btn btn-icon"
            onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
            title="FR / EN"
          >
            <Globe size={14} />
            <span className="font-semibold">{lang.toUpperCase()}</span>
          </button>

          <button
            className="btn btn-icon"
            onClick={toggleTheme}
            title={theme === 'dark' ? t.theme.light : t.theme.dark}
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>

          {repo && (
            <a
              className="btn btn-icon"
              href={`https://github.com/${repo}`}
              target="_blank"
              rel="noreferrer"
              title={t.release.viewOnGithub}
            >
              <Github size={14} />
            </a>
          )}
        </div>
      </div>
    </header>
  );
}

