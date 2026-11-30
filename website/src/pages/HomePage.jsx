import React from 'react';
import {
  Download,
  Box,
  Layers,
  Compass,
  Code2,
  Cpu,
  Wrench,
  Printer,
  CheckCircle2,
  Package,
} from 'lucide-react';
import ReleaseBanner from '../components/ReleaseBanner';
import { BOM_ITEMS } from '../data/catalog';
import { formatBytes } from '../hooks/useLatestRelease';

export default function HomePage({ lang, t, setPage, releaseCtx }) {
  const { stlZip, stepZip, featureScriptAsset, firmwareAsset } = releaseCtx;
  const highlightIcons = [Wrench, Printer, CheckCircle2, Cpu];

  const quickCards = [
    {
      title: t.home.zipStlTitle,
      desc: t.home.zipStlDesc,
      asset: stlZip,
      icon: Package,
      fallbackPage: 'stl',
      color: '#3b82f6',
    },
    {
      title: t.home.zipStepTitle,
      desc: t.home.zipStepDesc,
      asset: stepZip,
      icon: Layers,
      fallbackPage: 'step',
      color: '#06b6d4',
    },
    {
      title: t.home.fsTitle,
      desc: t.home.fsDesc,
      asset: featureScriptAsset,
      icon: Code2,
      fallbackPage: 'code',
      color: '#10b981',
    },
    {
      title: t.home.inoTitle,
      desc: t.home.inoDesc,
      asset: firmwareAsset,
      icon: Cpu,
      fallbackPage: 'code',
      color: '#f59e0b',
    },
  ];

  return (
    <div className="stack" style={{ gap: 24 }}>
      {/* Hero */}
      <section className="hero stack">
        <div>
          <span className="badge badge-primary">{t.home.badge}</span>
          <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)', margin: '12px 0 8px', lineHeight: 1.15 }}>
            {t.home.title}
          </h1>
          <p className="muted" style={{ maxWidth: 780, margin: 0, fontSize: 15 }}>
            {t.home.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button className="btn btn-primary" onClick={() => setPage('stl')}>
            <Box size={16} />
            <span>{t.home.ctaStl}</span>
          </button>
          <button className="btn" onClick={() => setPage('step')}>
            <Layers size={16} />
            <span>{t.home.ctaStep}</span>
          </button>
          <button className="btn" onClick={() => setPage('blueprint')}>
            <Compass size={16} />
            <span>{t.home.ctaBlueprint}</span>
          </button>
        </div>
      </section>

      {/* Statut dernière GitHub Release */}
      <ReleaseBanner releaseCtx={releaseCtx} lang={lang} t={t} />

      {/* Téléchargements rapides depuis la Release */}
      <section className="stack-sm">
        <h2 style={{ margin: 0, fontSize: 17 }}>{t.home.quickDownloads}</h2>
        <div className="grid-4">
          {quickCards.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.title} className="card stack-sm" style={{ justifyContent: 'space-between' }}>
                <div className="stack-sm">
                  <div className="flex items-center justify-between">
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 9,
                        background: `${c.color}22`,
                        color: c.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon size={18} />
                    </div>
                    {c.asset?.size ? (
                      <span className="mono muted text-xs">{formatBytes(c.asset.size)}</span>
                    ) : null}
                  </div>
                  <div className="font-semibold" style={{ fontSize: 14 }}>
                    {c.title}
                  </div>
                  <p className="muted text-xs" style={{ margin: 0 }}>
                    {c.desc}
                  </p>
                </div>

                {c.asset ? (
                  <a
                    href={c.asset.browser_download_url}
                    className="btn btn-primary btn-sm mt-2"
                    download
                  >
                    <Download size={14} />
                    <span>{t.release.download}</span>
                  </a>
                ) : (
                  <button
                    className="btn btn-sm mt-2"
                    onClick={() => setPage(c.fallbackPage)}
                  >
                    <span>{t.release.unavailable}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Points forts mécaniques & électroniques */}
      <section className="stack-sm">
        <h2 style={{ margin: 0, fontSize: 17 }}>{t.home.highlightsTitle}</h2>
        <div className="grid-2">
          {t.home.highlights.map((item, idx) => {
            const Icon = highlightIcons[idx % highlightIcons.length];
            return (
              <div key={item.title} className="card flex gap-3" style={{ alignItems: 'flex-start' }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: 'color-mix(in srgb, var(--primary) 16%, transparent)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={18} />
                </div>
                <div className="stack-sm" style={{ gap: 4 }}>
                  <div className="font-semibold">{item.title}</div>
                  <p className="muted text-xs" style={{ margin: 0 }}>
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Nomenclature matérielle (BOM) */}
      <section className="card stack-sm">
        <h2 style={{ margin: 0, fontSize: 17 }}>{t.home.bomTitle}</h2>
        <div className="table-wrap mt-2">
          <table>
            <thead>
              <tr>
                <th style={{ width: 70 }}>{t.home.bomQty}</th>
                <th>{t.home.bomPart}</th>
                <th>{t.home.bomWhere}</th>
              </tr>
            </thead>
            <tbody>
              {BOM_ITEMS.map((row) => (
                <tr key={row.part.fr}>
                  <td className="mono font-semibold">{row.qty}</td>
                  <td>{row.part[lang]}</td>
                  <td className="muted">{row.where[lang]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

