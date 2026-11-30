import { useState, useEffect, useCallback } from 'react';

/**
 * Détecte automatiquement "owner/repo" :
 * 1. Variable Vite injectée par GitHub Actions (VITE_GITHUB_REPO)
 * 2. URL GitHub Pages (https://<owner>.github.io/<repo>/)
 * 3. Valeur personnalisée sauvegardée dans localStorage (utile en dev local)
 */
export function detectGithubRepo() {
  const envRepo = import.meta.env.VITE_GITHUB_REPO;
  if (envRepo && envRepo.includes('/')) {
    return envRepo.trim();
  }

  const saved = typeof window !== 'undefined' ? window.localStorage.getItem('commodo_gh_repo') : null;
  if (saved && saved.includes('/')) {
    return saved.trim();
  }

  if (typeof window !== 'undefined') {
    const { hostname, pathname } = window.location;
    if (hostname.endsWith('.github.io')) {
      const owner = hostname.replace('.github.io', '');
      const segments = pathname.split('/').filter(Boolean);
      if (owner && segments.length > 0) {
        return `${owner}/${segments[0]}`;
      }
    }
  }
  return '';
}

export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function useLatestRelease() {
  const [repo, setRepoState] = useState(() => detectGithubRepo());
  const [release, setRelease] = useState(null);
  const [loading, setLoading] = useState(Boolean(repo));
  const [error, setError] = useState(null);

  const setRepo = useCallback((nextRepo) => {
    const cleaned = nextRepo.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\/+$/, '');
    setRepoState(cleaned);
    if (typeof window !== 'undefined') {
      if (cleaned) window.localStorage.setItem('commodo_gh_repo', cleaned);
      else window.localStorage.removeItem('commodo_gh_repo');
    }
  }, []);

  const fetchRelease = useCallback(async (targetRepo, force = false) => {
    if (!targetRepo || !targetRepo.includes('/')) {
      setRelease(null);
      setLoading(false);
      setError(null);
      return;
    }

    const cacheKey = `commodo_release_${targetRepo}`;
    if (!force && typeof window !== 'undefined') {
      try {
        const cached = window.sessionStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Date.now() - parsed.ts < 5 * 60 * 1000) {
            setRelease(parsed.data);
            setLoading(false);
            setError(null);
            return;
          }
        }
      } catch {
        // ignore cache errors
      }
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`https://api.github.com/repos/${targetRepo}/releases/latest`, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      setRelease(data);
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data }));
        } catch {
          // ignore storage quota
        }
      }
    } catch (err) {
      setRelease(null);
      setError(err.message || 'Release unavailable');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRelease(repo, false);
  }, [repo, fetchRelease]);

  const assets = release?.assets || [];

  // Indexation rapide des assets par nom de fichier exact
  const assetsByName = {};
  for (const a of assets) {
    assetsByName[a.name] = a;
  }

  const stlZip = assets.find((a) => /STL.*\.zip$/i.test(a.name));
  const stepZip = assets.find((a) => /STEP.*\.zip$/i.test(a.name));
  const featureScriptAsset = assets.find((a) => a.name.endsWith('.fs'));
  const firmwareAsset = assets.find((a) => a.name.endsWith('.ino'));

  return {
    repo,
    setRepo,
    release,
    loading,
    error,
    refresh: () => fetchRelease(repo, true),
    assets,
    assetsByName,
    stlZip,
    stepZip,
    featureScriptAsset,
    firmwareAsset,
  };
}

