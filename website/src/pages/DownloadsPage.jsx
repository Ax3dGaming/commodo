import React, { useState, useMemo } from 'react';
import { Download, Package, Printer, Search, Box, Layers } from 'lucide-react';
import ReleaseBanner from '../components/ReleaseBanner';
import { PARTS_CATALOG } from '../data/catalog';
import { formatBytes } from '../hooks/useLatestRelease';

export default function DownloadsPage({ format, lang, t, releaseCtx }) {
  const isStl = format === 'stl';
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const { assetsByName, stlZip, stepZip } = releaseCtx;
  const zipAsset = isStl ? stlZip : stepZip;
  const ext = isStl ? '.stl' : '.step';

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PARTS_CATALOG.filter((p) => (isStl ? p.hasStl : p.hasStep))
      .filter((p) => (filter === 'all' ? true : p.category === filter))
      .filter((p) => {
        if (!q) return true;
        return (
          p.id.toLowerCase().includes(q) ||
          p.name[lang].toLowerCase().includes(q) ||
          p.desc[lang].toLowerCase().includes(q)
        );
      });
  }, [isStl, filter, query, lang]);

  const filters = [
    { id: 'all', label: t.downloads.filterAll },
    { id: 'printable', label: t.downloads.filterPrintable },
    { id: 'assembly', label: t.downloads.filterAssembly },
    { id: 'reference', label: t.downloads.filterReference },
  ];

  return (
    <div className="stack" style={{ gap: 20 }}>
      {/* En-tête + bouton ZIP complet */}
      <div className="hero flex flex-wrap items-center justify-between gap-4">
        <div style={{ maxWidth: 680 }}>
          <div className="flex items-center gap-2">
            {isStl ? <Box size={20} color="var(--primary)" /> : <Layers size={20} color="var(--primary)" />}
            <h1 style={{ margin: 0, fontSize: 22 }}>
              {isStl ? t.downloads.stlTitle : t.downloads.stepTitle}
            </h1>
          </div>
          <p className="muted text-sm mt-2" style={{ marginBottom: 0 }}>
            {isStl ? t.downloads.stlSubtitle : t.downloads.stepSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {zipAsset ? (
            <a href={zipAsset.browser_download_url} className="btn btn-primary" download>
              <Package size={16} />
              <span>{isStl ? t.downloads.downloadAllStl : t.downloads.downloadAllStep}</span>
              <span className="mono text-xs" style={{ opacity: 0.85 }}>
                ({formatBytes(zipAsset.size)})
              </span>
            </a>
          ) : (
            <button className="btn btn-primary disabled" disabled>
              <Package size={16} />
              <span>{t.release.unavailable}</span>
            </button>
          )}
        </div>
      </div>

      <ReleaseBanner releaseCtx={releaseCtx} lang={lang} t={t} />

      {/* Bandeau réglages FDM sur la page STL */}
      {isStl && (
        <div className="panel flex items-center gap-3">
          <Printer size={18} color="var(--primary)" style={{ flexShrink: 0 }} />
          <div className="text-xs">
            <span className="font-semibold">{t.downloads.fdmBannerTitle} : </span>
            <span className="muted">{t.downloads.fdmBannerDesc}</span>
          </div>
        </div>
      )}

      {/* Filtres & recherche */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.id}
              className={`btn btn-sm ${filter === f.id ? 'btn-primary' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', minWidth: 240, flex: '0 1 320px' }}>
          <Search
            size={14}
            style={{
              position: 'absolute',
              left: 10,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--muted)',
            }}
          />
          <input
            className="input"
            style={{ paddingLeft: 32 }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.downloads.searchPlaceholder}
          />
        </div>
      </div>

      {/* Grille des pièces téléchargeables individuellement */}
      {items.length === 0 ? (
        <div className="panel muted text-sm">{t.downloads.noMatch}</div>
      ) : (
        <div className="grid-3">
          {items.map((part) => {
            const filename = `${part.id}${ext}`;
            const asset = assetsByName[filename];
            const catClass =
              part.category === 'printable'
                ? 'badge-primary'
                : part.category === 'assembly'
                ? 'badge-success'
                : 'badge-warn';

            return (
              <div
                key={filename}
                className="card stack-sm"
                style={{ justifyContent: 'space-between' }}
              >
                <div className="stack-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`badge ${catClass}`}>
                      {part.category === 'printable'
                        ? `${t.downloads.printQty} ${part.qty}`
                        : part.category === 'assembly'
                        ? t.downloads.filterAssembly
                        : t.downloads.filterReference}
                    </span>
                    <span className="mono muted text-xs">
                      {asset?.size ? formatBytes(asset.size) : ext.toUpperCase()}
                    </span>
                  </div>

                  <div>
                    <div className="font-bold" style={{ fontSize: 15 }}>
                      {part.name[lang]}
                    </div>
                    <div className="mono muted text-xs">{filename}</div>
                  </div>

                  <p className="muted text-xs" style={{ margin: 0 }}>
                    {part.desc[lang]}
                  </p>

                  {isStl && (
                    <div
                      className="panel text-xs"
                      style={{ padding: '8px 10px', marginTop: 4 }}
                    >
                      <span className="font-semibold">{t.downloads.printTip} : </span>
                      <span className="muted">{part.fdmTip[lang]}</span>
                    </div>
                  )}
                </div>

                <div className="mt-2">
                  {asset ? (
                    <a
                      href={asset.browser_download_url}
                      className="btn btn-primary btn-sm"
                      style={{ width: '100%' }}
                      download
                    >
                      <Download size={14} />
                      <span>
                        {t.release.download} {filename}
                      </span>
                    </a>
                  ) : (
                    <button
                      className="btn btn-sm disabled"
                      style={{ width: '100%' }}
                      disabled
                    >
                      <Download size={14} />
                      <span>{t.release.unavailable}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

