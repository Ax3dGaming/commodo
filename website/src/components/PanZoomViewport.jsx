import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Move, Maximize2, Minimize2 } from 'lucide-react';

/**
 * Viewport interactif Pan & Zoom pour SVG / plans techniques :
 * - Molette souris : zoom centré sur le curseur (0.5x -> 6x)
 * - Clic-glisser : déplacement fluide (Pan) sans bloquer les clics courts
 * - Tactile : glisser (1 doigt) et pinch-to-zoom (2 doigts)
 * - Double-clic ou bouton Reset : réinitialise la caméra
 */
export default function PanZoomViewport({
  children,
  minScale = 0.5,
  maxScale = 6,
  initialScale = 1,
  height = 460,
  hint,
  className = '',
  extraControls = null,
}) {
  const containerRef = useRef(null);
  const [tf, setTf] = useState({ x: 0, y: 0, scale: initialScale });
  const [dragging, setDragging] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    moved: false,
  });
  const pinchRef = useRef({ active: false, dist: 0, startScale: 1 });

  const clampScale = useCallback(
    (s) => Math.min(maxScale, Math.max(minScale, s)),
    [minScale, maxScale]
  );

  const reset = useCallback(() => {
    setTf({ x: 0, y: 0, scale: initialScale });
  }, [initialScale]);

  const zoomBy = useCallback(
    (factor) => {
      setTf((prev) => {
        const nextScale = clampScale(prev.scale * factor);
        const ratio = nextScale / prev.scale;
        return {
          x: prev.x * ratio,
          y: prev.y * ratio,
          scale: nextScale,
        };
      });
    },
    [clampScale]
  );

  // Écouteur wheel non-passif pour empêcher le scroll de la page pendant le zoom
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheel = (e) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const cx = e.clientX - rect.left - rect.width / 2;
      const cy = e.clientY - rect.top - rect.height / 2;
      const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;

      setTf((prev) => {
        const nextScale = clampScale(prev.scale * factor);
        const ratio = nextScale / prev.scale;
        return {
          x: cx - (cx - prev.x) * ratio,
          y: cy - (cy - prev.y) * ratio,
          scale: nextScale,
        };
      });
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [clampScale]);

  const onPointerDown = (e) => {
    // Ignore les clics sur les boutons de la barre d'outils
    if (e.target.closest('[data-pz-control="true"]')) return;
    if (e.button !== 0 && e.button !== 1) return;

    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: tf.x,
      origY: tf.y,
      moved: false,
    };
    setDragging(true);
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      dragRef.current.moved = true;
    }
    setTf((prev) => ({
      ...prev,
      x: dragRef.current.origX + dx,
      y: dragRef.current.origY + dy,
    }));
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
    setDragging(false);
  };

  const onTouchStart = (e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = {
        active: true,
        dist: Math.hypot(dx, dy),
        startScale: tf.scale,
      };
      dragRef.current.active = false;
    }
  };

  const onTouchMove = (e) => {
    if (e.touches.length === 2 && pinchRef.current.active) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const newDist = Math.hypot(dx, dy);
      if (pinchRef.current.dist > 0) {
        const nextScale = clampScale(
          pinchRef.current.startScale * (newDist / pinchRef.current.dist)
        );
        setTf((prev) => ({ ...prev, scale: nextScale }));
      }
    }
  };

  const onTouchEnd = () => {
    pinchRef.current.active = false;
  };

  return (
    <div
      ref={containerRef}
      className={`blueprint-box ${className}`}
      style={{
        position: 'relative',
        overflow: 'hidden',
        height: expanded ? '78vh' : height,
        minHeight: 320,
        cursor: dragging ? 'grabbing' : 'grab',
        touchAction: 'none',
        padding: 0,
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      onDoubleClick={reset}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Barre de contrôles flottante */}
      <div
        data-pz-control="true"
        style={{
          position: 'absolute',
          top: 10,
          right: 10,
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          padding: 4,
          borderRadius: 9,
          background: 'color-mix(in srgb, var(--card) 92%, transparent)',
          border: '1px solid var(--border)',
          backdropFilter: 'blur(6px)',
        }}
      >
        {extraControls}
        <button
          type="button"
          className="btn btn-sm"
          style={{ padding: '4px 7px' }}
          onClick={() => zoomBy(1 / 1.25)}
          title="Zoom −"
        >
          <ZoomOut size={14} />
        </button>
        <span className="mono text-xs" style={{ minWidth: 44, textAlign: 'center' }}>
          {Math.round(tf.scale * 100)}%
        </span>
        <button
          type="button"
          className="btn btn-sm"
          style={{ padding: '4px 7px' }}
          onClick={() => zoomBy(1.25)}
          title="Zoom +"
        >
          <ZoomIn size={14} />
        </button>
        <button
          type="button"
          className="btn btn-sm"
          style={{ padding: '4px 7px' }}
          onClick={reset}
          title="Reset"
        >
          <RotateCcw size={14} />
        </button>
        <button
          type="button"
          className="btn btn-sm"
          style={{ padding: '4px 7px' }}
          onClick={() => setExpanded((v) => !v)}
          title={expanded ? 'Réduire' : 'Agrandir'}
        >
          {expanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>
      </div>

      {/* Indication discrète en bas à gauche */}
      {hint && (
        <div
          data-pz-control="true"
          style={{
            position: 'absolute',
            bottom: 8,
            left: 10,
            zIndex: 10,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '3px 9px',
            borderRadius: 6,
            fontSize: 11,
            color: 'var(--muted)',
            background: 'color-mix(in srgb, var(--card) 85%, transparent)',
            border: '1px solid var(--border)',
            pointerEvents: 'none',
          }}
        >
          <Move size={12} />
          <span>{hint}</span>
        </div>
      )}

      {/* Contenu transformé */}
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `translate(${tf.x}px, ${tf.y}px) scale(${tf.scale})`,
          transformOrigin: 'center center',
          willChange: 'transform',
        }}
      >
        {children}
      </div>
    </div>
  );
}

