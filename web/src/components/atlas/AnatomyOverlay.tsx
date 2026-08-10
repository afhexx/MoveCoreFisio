/**
 * AnatomyOverlay.tsx
 * ─────────────────────────────────────────────────────────────
 * SVG overlay con puntos interactivos + popover inteligente.
 * Reemplaza completamente a AnatomyLabels.tsx.
 *
 * Usa un <svg viewBox="0 0 1000 1000"> que escala
 * proporcionalmente con el contenedor de imagen, garantizando
 * que los puntos nunca se desalineen independientemente del
 * tamaño de pantalla o zoom.
 *
 * El popover usa @floating-ui/react para posicionarse
 * automáticamente al lado con más espacio disponible.
 * ─────────────────────────────────────────────────────────────
 */

import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  useFloating,
  offset,
  flip,
  shift,
  autoUpdate,
  useDismiss,
  useInteractions,
  FloatingPortal,
} from '@floating-ui/react';
import { Info, X } from 'lucide-react';
import type { AnatomyLayer } from './LayerSelector';

/* ─── Tipos ──────────────────────────────────────────────── */

export interface OverlayStructure {
  id: string;
  name: string;
  nameEn: string;
  layer: AnatomyLayer;
  type: string;
  description: string;
  function?: string;
  position: { x: number; y: number };
  relatedInjuries: string[];
}

interface AnatomyOverlayProps {
  structures: OverlayStructure[];
  activeLayer: AnatomyLayer;
  onStructureSelect?: (structure: OverlayStructure | null) => void;
  selectedStructureId?: string | null;
  disablePopover?: boolean;
}

/* ─── Colores por tipo de estructura ─────────────────────── */
const TYPE_COLORS: Record<string, string> = {
  muscle: '#ef4444',
  bone: '#38bdf8',
  artery: '#f43f5e',
  vein: '#3b82f6',
  nerve: '#eab308',
  ligament: '#a855f7',
  tendon: '#f97316',
  cartilage: '#14b8a6',
  organ: '#ec4899',
  fascia: '#6366f1',
};

const TYPE_LABELS: Record<string, string> = {
  muscle: 'Músculo',
  bone: 'Hueso',
  artery: 'Arteria',
  vein: 'Vena',
  nerve: 'Nervio',
  ligament: 'Ligamento',
  tendon: 'Tendón',
  cartilage: 'Cartílago',
  organ: 'Órgano',
  fascia: 'Fascia',
};

/* ─── Componente ─────────────────────────────────────────── */

const AnatomyOverlay: React.FC<AnatomyOverlayProps> = ({
  structures,
  activeLayer,
  onStructureSelect,
  selectedStructureId,
  disablePopover = false,
}) => {
  const visibleStructures = structures.filter(s => s.layer === activeLayer);
  const selectedStructure = visibleStructures.find(s => s.id === selectedStructureId) || null;

  // Ref para el elemento SVG circle seleccionado (ancla del popover)
  const [referenceEl, setReferenceEl] = useState<SVGCircleElement | null>(null);
  const circleRefs = useRef<Record<string, SVGCircleElement | null>>({});
  const [hoveredStructureId, setHoveredStructureId] = useState<string | null>(null);

  // ─── Floating UI setup ──────────────────────────────────
  const { refs, floatingStyles, context } = useFloating({
    elements: { reference: referenceEl },
    open: !!selectedStructure,
    onOpenChange: (open) => {
      if (!open) {
        onStructureSelect?.(null);
        setReferenceEl(null);
      }
    },
    placement: 'right',
    middleware: [
      offset(14),
      flip({ fallbackPlacements: ['left', 'top', 'bottom'] }),
      shift({ padding: 12 }),
    ],
    whileElementsMounted: autoUpdate,
  });

  const dismiss = useDismiss(context, { outsidePress: true });
  const { getFloatingProps } = useInteractions([dismiss]);

  useEffect(() => {
    if (selectedStructureId && circleRefs.current[selectedStructureId]) {
      setReferenceEl(circleRefs.current[selectedStructureId]);
    } else {
      setReferenceEl(null);
    }
  }, [selectedStructureId]);

  useEffect(() => {
    onStructureSelect?.(null);
    setReferenceEl(null);
  }, [activeLayer]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePointClick = useCallback(
    (structure: OverlayStructure) => {
      if (selectedStructureId === structure.id) {
        onStructureSelect?.(null);
        setReferenceEl(null);
      } else {
        setReferenceEl(circleRefs.current[structure.id] || null);
        onStructureSelect?.(structure);
      }
    },
    [selectedStructureId, onStructureSelect]
  );

  return (
    <>
      {/* SVG Overlay — escala perfecta con viewBox */}
      <svg
        viewBox="0 0 1000 1000"
        className="absolute inset-0 w-full h-full"
        style={{ zIndex: 15, pointerEvents: 'none' }}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* Filtro holográfico fuerte para el resplandor de fondo */}
          <filter id="hologram" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="8" result="blur1" />
            <feGaussianBlur stdDeviation="3" result="blur2" />
            <feMerge>
              <feMergeNode in="blur1" />
              <feMergeNode in="blur2" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {/* Filtro de brillo estándar */}
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {visibleStructures.map((structure) => {
          const { x, y } = structure.position;
          const color = '#3b82f6'; // Azul vibrante
          const isSelected = selectedStructureId === structure.id;
          const isHovered = hoveredStructureId === structure.id;

          return (
            <g key={structure.id}>
              {/* Olograma base (resplandor constante) */}
              <circle
                cx={x}
                cy={y}
                r={24}
                fill={color}
                opacity={0.35}
                filter="url(#hologram)"
              />
              
              {/* Onda holográfica que se expande constantemente */}
              <circle
                cx={x}
                cy={y}
                r={24}
                fill={color}
                opacity={0.4}
                filter="url(#hologram)"
              >
                <animate
                  attributeName="r"
                  values="18;50"
                  dur="2.5s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0.6;0"
                  dur="2.5s"
                  repeatCount="indefinite"
                />
              </circle>

              {/* Anillo extra para seleccionado */}
              {isSelected && (
                <>
                  <circle
                    cx={x}
                    cy={y}
                    r={36}
                    fill="none"
                    stroke={color}
                    strokeWidth={2.5}
                    opacity={0.5}
                  >
                    <animate
                      attributeName="r"
                      values="24;42"
                      dur="1s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      values="0.7;0"
                      dur="1s"
                      repeatCount="indefinite"
                    />
                  </circle>
                  <circle
                    cx={x}
                    cy={y}
                    r={26}
                    fill={color}
                    opacity={0.25}
                    filter="url(#glow)"
                  />
                </>
              )}

              {/* Punto principal (dot) */}
              <circle
                ref={(el) => {
                  circleRefs.current[structure.id] = el;
                }}
                cx={x}
                cy={y}
                r={isSelected ? 16 : isHovered ? 15 : 13}
                fill={color}
                stroke="white"
                strokeWidth={isSelected ? 4 : isHovered ? 3.5 : 2.5}
                style={{
                  transition: 'r 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), stroke-width 0.2s ease, fill 0.3s',
                  filter: isSelected ? 'url(#glow)' : isHovered ? 'drop-shadow(0px 3px 6px rgba(0,0,0,0.5))' : 'drop-shadow(0px 2px 5px rgba(0,0,0,0.4))',
                  opacity: selectedStructureId && !isSelected ? 0.4 : 1,
                }}
              />

              {/* Área de click transparente */}
              <circle
                cx={x}
                cy={y}
                r={45} 
                fill="transparent"
                style={{ cursor: 'pointer', pointerEvents: 'auto' }}
                onClick={() => handlePointClick(structure)}
                onMouseEnter={() => setHoveredStructureId(structure.id)}
                onMouseLeave={() => setHoveredStructureId(null)}
              >
                <title>{structure.name}</title>
              </circle>
            </g>
          );
        })}
      </svg>

      {/* Popover inteligente */}
      {selectedStructure && referenceEl && !disablePopover && (
        <FloatingPortal>
          <div
            ref={refs.setFloating}
            style={{
              ...floatingStyles,
              zIndex: 100,
            }}
            {...getFloatingProps()}
            className="animate-in fade-in zoom-in-95 duration-200"
          >
            <div className="w-72 bg-white rounded-2xl border border-slate-200/80 shadow-2xl shadow-slate-300/40 overflow-hidden">
              <div className="flex items-start justify-between p-3.5 bg-gradient-to-r from-emerald-50 to-blue-50 border-b border-slate-100">
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-extrabold text-slate-800 leading-tight truncate">
                    {selectedStructure.name}
                  </h4>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5 italic truncate">
                    {selectedStructure.nameEn}
                  </p>
                </div>
                <button
                  onClick={() => {
                    onStructureSelect?.(null);
                    setReferenceEl(null);
                  }}
                  className="p-1 rounded-lg hover:bg-white/60 transition-colors flex-shrink-0 ml-2"
                >
                  <X className="h-3.5 w-3.5 text-slate-400" />
                </button>
              </div>

              <div className="p-3.5 space-y-2.5 max-h-64 overflow-y-auto anatomy-scroll">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border"
                    style={{
                      backgroundColor: `${TYPE_COLORS[selectedStructure.type]}10`,
                      color: TYPE_COLORS[selectedStructure.type],
                      borderColor: `${TYPE_COLORS[selectedStructure.type]}30`,
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: TYPE_COLORS[selectedStructure.type] }}
                    />
                    {TYPE_LABELS[selectedStructure.type] || selectedStructure.type}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-100">
                    {selectedStructure.layer}
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-1 mb-1">
                    <Info className="h-3 w-3 text-slate-400" />
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                      Descripción
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {selectedStructure.description}
                  </p>
                </div>

                {selectedStructure.function && (
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                      Función
                    </span>
                    <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                      {selectedStructure.function}
                    </p>
                  </div>
                )}

                {selectedStructure.relatedInjuries.length > 0 && (
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                      Lesiones relacionadas
                    </span>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {selectedStructure.relatedInjuries.map((injury, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-full text-[9px] font-medium bg-red-50 text-red-600 border border-red-100"
                        >
                          {injury}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </FloatingPortal>
      )}
    </>
  );
};

export default AnatomyOverlay;
