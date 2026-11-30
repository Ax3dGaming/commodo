import React, { useState } from 'react';
import { Tag, RefreshCw, ExternalLink, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function ReleaseBanner({ releaseCtx, lang, t }) {
  const { repo, setRepo, release, loading, assets, refresh } = releaseCtx;
  const [editing, setEditing] = useState(false);
  const [draftRepo, setDraftRepo] = useState(repo || '');

  const formattedDate = release?.published_at
    ? new Date(release.published_at).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : '';

  const handleSaveRepo = (e) => {
    e.preventDefault();
    setRepo(draftRepo);
    setEditing(false);
  };

  if (loading) {
    return (
      <div className="panel flex items-center justify-between gap-3 text-sm">
        <span className="muted">{t.release.loading}</span>
      </div>
    );
  }

  if (release) {
    return (
      <div className="panel flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="badge badge-success">
            <CheckCircle2 size={13} />
            {t.release.latest} : {release.tag_name}
          </span>
          <span className="muted text-xs">
            {t.release.publishedOn} {formattedDate} · {assets.length} {t.release.assetsCount}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn btn-sm" onClick={refresh} title={t.release.refresh}>
            <RefreshCw size={13} />
            <span>{t.release.refresh}</span>
          </button>
          <a
            className="btn btn-sm"
            href={release.html_url}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={13} />
            <span>{t.release.viewOnGithub}</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="panel stack-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="badge badge-warn">
            <AlertCircle size={13} />
            {t.release.noReleaseTitle}
          </span>
          {repo && <span className="mono muted text-xs">{repo}</span>}
        </div>
        <div className="flex items-center gap-2">
          <button className="btn btn-sm" onClick={() => { setDraftRepo(repo); setEditing(!editing); }}>
            <Tag size={13} />
            <span>{t.release.repoConfig}</span>
          </button>
          {repo && (
            <button className="btn btn-sm" onClick={refresh}>
              <RefreshCw size={13} />
            </button>
          )}
        </div>
      </div>
      <p className="muted text-xs" style={{ margin: 0 }}>
        {t.release.noReleaseDesc}
      </p>
      {editing && (
        <form onSubmit={handleSaveRepo} className="flex flex-wrap gap-2 mt-2">
          <input
            className="input"
            style={{ maxWidth: 320 }}
            value={draftRepo}
            onChange={(e) => setDraftRepo(e.target.value)}
            placeholder="owner/CommodoSimRacing"
          />
          <button type="submit" className="btn btn-primary btn-sm">
            OK
          </button>
        </form>
      )}
    </div>
  );
}

