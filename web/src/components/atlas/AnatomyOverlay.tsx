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
import { Info, X, Edit3, Save, Copy, Check, Trash2 } from 'lucide-react';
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
}) => {
  const visibleStructures = structures.filter(s => s.layer === activeLayer);
  const selectedStructure = visibleStructures.find(s => s.id === selectedStructureId) || null;

  // Ref para el elemento SVG circle seleccionado (ancla del popover)
  const [referenceEl, setReferenceEl] = useState<SVGCircleElement | null>(null);
  const circleRefs = useRef<Record<string, SVGCircleElement | null>>({});
  const [hoveredStructureId, setHoveredStructureId] = useState<string | null>(null);

  // ─── MODO EDICIÓN (Drag & Drop) ──────────────────────────
  const svgRef = useRef<SVGSVGElement>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [localPositions, setLocalPositions] = useState<Record<string, {x: number, y: number}>>({});
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [modifiedIds, setModifiedIds] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState(false);
  const hasDragged = useRef(false);

  // Initialize local positions from props
  useEffect(() => {
    const newPos = { ...localPositions };
    let hasChanges = false;
    structures.forEach(s => {
      if (!newPos[s.id] && !modifiedIds.has(s.id)) {
        newPos[s.id] = { ...s.position };
        hasChanges = true;
      }
    });
    if (hasChanges) {
      setLocalPositions(newPos);
    }
  }, [structures, activeLayer]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePointerDown = (e: React.PointerEvent, id: string) => {
    if (!isEditMode) return;
    e.stopPropagation();
    hasDragged.current = false;
    setDraggingId(id);
    setReferenceEl(null);
    onStructureSelect?.(null);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isEditMode || !draggingId || !svgRef.current) return;
    e.preventDefault();
    hasDragged.current = true;

    const svg = svgRef.current;
    const CTM = svg.getScreenCTM();
    if (!CTM) return;

    const svgX = (e.clientX - CTM.e) / CTM.a;
    const svgY = (e.clientY - CTM.f) / CTM.d;

    setLocalPositions(prev => ({
      ...prev,
      [draggingId]: { x: Math.round(svgX), y: Math.round(svgY) }
    }));
    setModifiedIds(prev => new Set(prev).add(draggingId));
  };

  const handlePointerUp = () => {
    setDraggingId(null);
  };

  const [isSaving, setIsSaving] = useState(false);

  const saveCoordinates = async () => {
    if (modifiedIds.size === 0) return;
    setIsSaving(true);
    
    const updates = Array.from(modifiedIds).map(id => ({
      id,
      x: localPositions[id].x,
      y: localPositions[id].y
    }));

    try {
      const res = await fetch('/api/save-coordinates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        setCopied(true);
        setTimeout(() => {
          setCopied(false);
          setModifiedIds(new Set());
        }, 1500);
      } else {
        alert("Error al guardar en el archivo");
      }
    } catch (e) {
      console.error(e);
      alert("Error de red al intentar guardar");
    } finally {
      setIsSaving(false);
    }
  };

  // ─── Floating UI setup ──────────────────────────────────
  const { refs, floatingStyles, context } = useFloating({
    elements: { reference: referenceEl },
    open: !!selectedStructure && !isEditMode,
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
    if (selectedStructureId && circleRefs.current[selectedStructureId] && !isEditMode) {
      setReferenceEl(circleRefs.current[selectedStructureId]);
    } else {
      setReferenceEl(null);
    }
  }, [selectedStructureId, isEditMode]);

  useEffect(() => {
    onStructureSelect?.(null);
    setReferenceEl(null);
  }, [activeLayer]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePointClick = useCallback(
    (structure: OverlayStructure) => {
      if (isEditMode) {
        if (hasDragged.current) return; // Si fue un arrastre, ignorar el click
        setModifiedIds(prev => {
          const next = new Set(prev);
          if (next.has(structure.id)) {
            next.delete(structure.id);
            // Revert to original position if deselected
            const originalPos = structures.find(s => s.id === structure.id)?.position;
            if (originalPos) {
              setLocalPositions(p => ({ ...p, [structure.id]: { ...originalPos } }));
            }
          } else {
            next.add(structure.id);
          }
          return next;
        });
        return;
      }

      if (selectedStructureId === structure.id) {
        onStructureSelect?.(null);
        setReferenceEl(null);
      } else {
        setReferenceEl(circleRefs.current[structure.id] || null);
        onStructureSelect?.(structure);
      }
    },
    [selectedStructureId, onStructureSelect, isEditMode, structures]
  );

  return (
    <>
      {/* Botón flotante para activar MODO EDICIÓN */}
      <button
        onClick={() => setIsEditMode(!isEditMode)}
        className={`absolute top-2 left-2 z-50 p-2 rounded-xl shadow-lg transition-all flex items-center gap-2 font-bold text-xs ${
          isEditMode 
            ? 'bg-amber-500 text-white shadow-amber-500/30' 
            : 'bg-white/80 text-slate-500 hover:bg-white hover:text-slate-800 backdrop-blur'
        }`}
      >
        <Edit3 className="w-4 h-4" />
        {isEditMode ? 'MODO EDICIÓN ACTIVO' : 'Editar Puntos'}
      </button>

      {/* Mini Panel de MODO EDICIÓN */}
      {isEditMode && modifiedIds.size > 0 && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[99999] bg-slate-900/95 backdrop-blur-md rounded-full shadow-2xl p-2 flex items-center gap-2 border border-slate-700">
          <button 
            onClick={() => {
              setModifiedIds(new Set());
              const resetPos = { ...localPositions };
              structures.forEach(s => {
                resetPos[s.id] = { ...s.position };
              });
              setLocalPositions(resetPos);
            }}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-full text-xs font-bold transition-colors flex gap-2 items-center"
            title="Descartar cambios"
            disabled={isSaving}
          >
            <Trash2 className="w-4 h-4" />
            DESCARTAR
          </button>
          
          <button 
            onClick={saveCoordinates}
            disabled={isSaving || copied}
            className={`px-6 py-2 text-white rounded-full text-xs font-bold tracking-wider flex items-center gap-2 transition-colors ${
              copied ? 'bg-emerald-500' : 'bg-blue-500 hover:bg-blue-400'
            }`}
          >
            {copied ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {copied ? 'GUARDADO' : isSaving ? 'GUARDANDO...' : 'GUARDAR CAMBIOS'}
          </button>
        </div>
      )}

      {/* SVG Overlay — escala perfecta con viewBox */}
      <svg
        ref={svgRef}
        viewBox="0 0 1000 1000"
        className={`absolute inset-0 w-full h-full ${isEditMode ? 'cursor-crosshair' : ''}`}
        style={{ zIndex: 15, pointerEvents: isEditMode ? 'auto' : 'none' }}
        preserveAspectRatio="xMidYMid meet"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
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
          const pos = localPositions[structure.id] || structure.position;
          const { x, y } = pos;
          const color = '#3b82f6'; // Azul vibrante para todos los puntos
          const isSelected = selectedStructureId === structure.id;
          const isHovered = hoveredStructureId === structure.id;
          const isDraggingThis = draggingId === structure.id;

          return (
            <g key={structure.id}>
              {/* Olograma base (resplandor constante) */}
              <circle
                cx={x}
                cy={y}
                r={isEditMode ? 10 : 24} // Más pequeño en modo edición para ver qué hay debajo
                fill={color}
                opacity={isEditMode ? 0.8 : 0.35}
                filter="url(#hologram)"
              />
              
              {/* Onda holográfica que se expande constantemente (oculta en modo edición) */}
              {!isEditMode && (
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
              )}

              {/* Anillo extra para seleccionado (oculto en modo edición) */}
              {isSelected && !isEditMode && (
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
                r={isDraggingThis ? 18 : isSelected ? 16 : isHovered && !isEditMode ? 15 : 13}
                fill={isEditMode && modifiedIds.has(structure.id) ? '#f59e0b' : color} // Naranja si fue editado
                stroke="white"
                strokeWidth={isDraggingThis ? 5 : isSelected ? 4 : isHovered && !isEditMode ? 3.5 : 2.5}
                style={{
                  transition: isDraggingThis ? 'none' : 'r 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), stroke-width 0.2s ease, fill 0.3s',
                  filter: isDraggingThis || isSelected ? 'url(#glow)' : isHovered && !isEditMode ? 'drop-shadow(0px 3px 6px rgba(0,0,0,0.5))' : 'drop-shadow(0px 2px 5px rgba(0,0,0,0.4))',
                  opacity: selectedStructureId && !isSelected && !isEditMode ? 0.4 : 1,
                  cursor: isEditMode ? 'grab' : 'auto',
                }}
              />

              {/* Nombre flotante en modo edición */}
              {isEditMode && (
                <text
                  x={x}
                  y={y - 25}
                  textAnchor="middle"
                  fill="white"
                  fontSize="14"
                  fontWeight="bold"
                  style={{ pointerEvents: 'none', filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.8))' }}
                >
                  {structure.name}
                </text>
              )}

              {/* Área de click / Drag transparente */}
              <circle
                cx={x}
                cy={y}
                r={45} 
                fill="transparent"
                style={{ cursor: isEditMode ? (isDraggingThis ? 'grabbing' : 'grab') : 'pointer', pointerEvents: 'auto' }}
                onClick={() => handlePointClick(structure)}
                onPointerDown={(e) => handlePointerDown(e, structure.id)}
                onMouseEnter={() => setHoveredStructureId(structure.id)}
                onMouseLeave={() => setHoveredStructureId(null)}
              >
                <title>{structure.name}</title>
              </circle>
            </g>
          );
        })}
      </svg>

      {/* Popover inteligente (Oculto en modo edición) */}
      {selectedStructure && referenceEl && !isEditMode && (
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
