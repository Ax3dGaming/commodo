import React, { useState } from 'react';
import { Code2, Cpu, Download, Copy, Check, Eye, EyeOff } from 'lucide-react';
import { FEATURESCRIPT_CODE, ARDUINO_INO_CODE } from 'virtual:source-files';
import ReleaseBanner from '../components/ReleaseBanner';
import { PINOUT_ROWS } from '../data/catalog';
import { formatBytes } from '../hooks/useLatestRelease';

function triggerBlobDownload(filename, content) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function CodePage({ lang, t, releaseCtx }) {
  const { featureScriptAsset, firmwareAsset } = releaseCtx;
  const [copiedKey, setCopiedKey] = useState(null);
  const [showFsCode, setShowFsCode] = useState(false);
  const [showInoCode, setShowInoCode] = useState(false);

  const handleCopy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="stack" style={{ gap: 22 }}>
      <div className="hero">
        <h1 style={{ margin: 0, fontSize: 22 }}>{t.code.title}</h1>
        <p className="muted text-sm mt-2" style={{ marginBottom: 0 }}>
          {t.code.subtitle}
        </p>
      </div>

      <ReleaseBanner releaseCtx={releaseCtx} lang={lang} t={t} />

      {/* Section Onshape FeatureScript */}
      <section className="card stack">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div style={{ maxWidth: 680 }}>
            <div className="flex items-center gap-2">
              <Code2 size={20} color="#10b981" />
              <h2 style={{ margin: 0, fontSize: 18 }}>{t.code.fsCardTitle}</h2>
              <span className="mono badge">commodo_simracing.fs</span>
              {featureScriptAsset?.size && (
                <span className="mono muted text-xs">
                  {formatBytes(featureScriptAsset.size)}
                </span>
              )}
            </div>
            <p className="muted text-sm mt-2" style={{ marginBottom: 0 }}>
              {t.code.fsCardDesc}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {featureScriptAsset ? (
              <a
                href={featureScriptAsset.browser_download_url}
                className="btn btn-primary btn-sm"
                download
              >
                <Download size={14} />
                <span>{t.code.downloadRelease}</span>
              </a>
            ) : (
              <button
                className="btn btn-primary btn-sm"
                onClick={() => triggerBlobDownload('commodo_simracing.fs', FEATURESCRIPT_CODE)}
              >
                <Download size={14} />
                <span>{t.code.downloadLocal}</span>
              </button>
            )}
            <button
              className="btn btn-sm"
              onClick={() => handleCopy('fs', FEATURESCRIPT_CODE)}
            >
              {copiedKey === 'fs' ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
              <span>{copiedKey === 'fs' ? t.code.copiedBtn : t.code.copyBtn}</span>
            </button>
            <button
              className="btn btn-sm"
              onClick={() => setShowFsCode((v) => !v)}
            >
              {showFsCode ? <EyeOff size={14} /> : <Eye size={14} />}
              <span>{showFsCode ? t.code.hideCode : t.code.showCode}</span>
            </button>
          </div>
        </div>

        <div className="panel stack-sm">
          <div className="font-semibold text-sm">{t.code.fsStepsTitle}</div>
          <ol className="muted text-xs" style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {t.code.fsSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        {showFsCode && (
          <pre className="code-block">
            <code>{FEATURESCRIPT_CODE}</code>
          </pre>
        )}
      </section>

      {/* Section Firmware Arduino Pro Micro */}
      <section className="card stack">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div style={{ maxWidth: 680 }}>
            <div className="flex items-center gap-2">
              <Cpu size={20} color="#f59e0b" />
              <h2 style={{ margin: 0, fontSize: 18 }}>{t.code.inoCardTitle}</h2>
              <span className="mono badge">CommodoSimRacing.ino</span>
              {firmwareAsset?.size && (
                <span className="mono muted text-xs">
                  {formatBytes(firmwareAsset.size)}
                </span>
              )}
            </div>
            <p className="muted text-sm mt-2" style={{ marginBottom: 0 }}>
              {t.code.inoCardDesc}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {firmwareAsset ? (
              <a
                href={firmwareAsset.browser_download_url}
                className="btn btn-primary btn-sm"
                download
              >
                <Download size={14} />
                <span>{t.code.downloadRelease}</span>
              </a>
            ) : (
              <button
                className="btn btn-primary btn-sm"
                onClick={() => triggerBlobDownload('CommodoSimRacing.ino', ARDUINO_INO_CODE)}
              >
                <Download size={14} />
                <span>{t.code.downloadLocal}</span>
              </button>
            )}
            <button
              className="btn btn-sm"
              onClick={() => handleCopy('ino', ARDUINO_INO_CODE)}
            >
              {copiedKey === 'ino' ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
              <span>{copiedKey === 'ino' ? t.code.copiedBtn : t.code.copyBtn}</span>
            </button>
            <button
              className="btn btn-sm"
              onClick={() => setShowInoCode((v) => !v)}
            >
              {showInoCode ? <EyeOff size={14} /> : <Eye size={14} />}
              <span>{showInoCode ? t.code.hideCode : t.code.showCode}</span>
            </button>
          </div>
        </div>

        {showInoCode && (
          <pre className="code-block">
            <code>{ARDUINO_INO_CODE}</code>
          </pre>
        )}

        {/* Tableau de branchement */}
        <div className="stack-sm">
          <div className="font-semibold text-sm">{t.code.pinoutTitle}</div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t.code.colComponent}</th>
                  <th>{t.code.colFunction}</th>
                  <th>{t.code.colPinComp}</th>
                  <th>{t.code.colPinArduino}</th>
                  <th>{t.code.colWire}</th>
                </tr>
              </thead>
              <tbody>
                {PINOUT_ROWS.map((row, idx) => (
                  <tr key={idx}>
                    <td className="font-semibold">{row.comp}</td>
                    <td>{row.fn[lang]}</td>
                    <td className="mono muted">{row.compPin}</td>
                    <td className="mono font-bold" style={{ color: 'var(--primary)' }}>
                      {row.pin}
                    </td>
                    <td className="muted">{row.wire[lang]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}

