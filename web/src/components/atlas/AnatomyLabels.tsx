import React from 'react';
import type { AnatomyLayer } from './LayerSelector';

interface AnatomicalLabel {
  id: string;
  name: string;
  nameEn: string;
  type: string;
  description: string;
  layer: AnatomyLayer;
  position: { top: string; left: string };
}

interface AnatomyLabelsProps {
  structures: AnatomicalLabel[];
  activeLayer: AnatomyLayer;
  showTags: boolean;
  showHotspots: boolean;
  onStructureClick?: (structure: AnatomicalLabel) => void;
  selectedStructureId?: string | null;
}

const TYPE_COLORS: Record<string, string> = {
  muscle: '#ef4444',
  bone: '#94a3b8',
  artery: '#dc2626',
  vein: '#3b82f6',
  nerve: '#eab308',
  ligament: '#a855f7',
  tendon: '#f97316',
  cartilage: '#06b6d4',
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

const AnatomyLabels: React.FC<AnatomyLabelsProps> = ({
  structures,
  activeLayer,
  showTags,
  showHotspots,
  onStructureClick,
  selectedStructureId,
}) => {
  // Filter structures by active layer
  const visibleStructures = structures.filter(s => s.layer === activeLayer);

  return (
    <div className="absolute inset-0 pointer-events-none">
      {visibleStructures.map((structure, index) => {
        const color = TYPE_COLORS[structure.type] || '#64748b';
        const isSelected = selectedStructureId === structure.id;

        return (
          <div
            key={structure.id}
            className="absolute pointer-events-auto"
            style={{
              top: structure.position.top,
              left: structure.position.left,
              transform: 'translate(-50%, -50%)',
              zIndex: isSelected ? 50 : 20,
            }}
          >
            {/* Hotspot Dot */}
            {showHotspots && (
              <button
                onClick={() => onStructureClick?.(structure)}
                className="atlas-hotspot group relative"
                style={{
                  '--hotspot-color': color,
                } as React.CSSProperties}
              >
                {/* Pulse ring */}
                <span className="atlas-hotspot-ring" style={{ borderColor: color }} />

                {/* Center dot */}
                <span
                  className="relative z-10 w-3.5 h-3.5 rounded-full border-2 border-white shadow-md transition-transform duration-200 group-hover:scale-125"
                  style={{ background: color }}
                />
              </button>
            )}

            {/* Floating Label (Tag) */}
            {showTags && (
              <div
                className={`atlas-label ${isSelected ? 'atlas-label-selected' : ''}`}
                style={{
                  animationDelay: `${index * 40}ms`,
                  left: parseFloat(structure.position.left) > 50 ? 'auto' : '20px',
                  right: parseFloat(structure.position.left) > 50 ? '20px' : 'auto',
                }}
                onClick={() => onStructureClick?.(structure)}
              >
                {/* Connector line */}
                <svg
                  className="atlas-label-connector"
                  width="20"
                  height="2"
                  style={{
                    position: 'absolute',
                    top: '50%',
                    [parseFloat(structure.position.left) > 50 ? 'right' : 'left']: '100%',
                    transform: 'translateY(-50%)',
                  }}
                >
                  <line
                    x1="0" y1="1" x2="20" y2="1"
                    stroke={color}
                    strokeWidth="1.5"
                    strokeDasharray="4 2"
                  />
                </svg>

                {/* Label content */}
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ background: color }}
                  />
                  <span className="text-[10px] font-bold text-slate-700 leading-tight whitespace-nowrap">
                    {structure.name}
                  </span>
                </div>

                {/* Type badge on hover/selected */}
                {isSelected && (
                  <div className="mt-1 text-[8px] font-semibold text-slate-400 uppercase tracking-wider">
                    {TYPE_LABELS[structure.type] || structure.type}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default AnatomyLabels;
export type { AnatomicalLabel };
