import React from 'react';

export type AnatomyLayer = 'skin' | 'muscles' | 'vessels' | 'nerves' | 'bones';

interface LayerSelectorProps {
  activeLayer: AnatomyLayer;
  onLayerChange: (layer: AnatomyLayer) => void;
  orientation?: 'vertical' | 'horizontal';
}

const LAYERS: { id: AnatomyLayer; label: string; color: string; bgColor: string; icon: string }[] = [
  { id: 'skin', label: 'Piel', color: '#d4a574', bgColor: 'rgba(212,165,116,0.15)', icon: '🟤' },
  { id: 'muscles', label: 'Músculos', color: '#ef4444', bgColor: 'rgba(239,68,68,0.15)', icon: '🔴' },
  { id: 'vessels', label: 'Vasos', color: '#3b82f6', bgColor: 'rgba(59,130,246,0.15)', icon: '🔵' },
  { id: 'nerves', label: 'Nervios', color: '#eab308', bgColor: 'rgba(234,179,8,0.15)', icon: '🟡' },
  { id: 'bones', label: 'Huesos', color: '#e2e8f0', bgColor: 'rgba(226,232,240,0.15)', icon: '⚪' },
];

const LayerSelector: React.FC<LayerSelectorProps> = ({ activeLayer, onLayerChange, orientation = 'vertical' }) => {
  const activeIndex = LAYERS.findIndex(l => l.id === activeLayer);
  const depthPercentage = ((activeIndex + 1) / LAYERS.length) * 100;

  return (
    <div className={`flex ${orientation === 'vertical' ? 'flex-col' : 'flex-row'} gap-2 p-3 rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200/60 shadow-lg`}>
      {/* Depth Progress Bar */}
      <div className={`${orientation === 'vertical' ? 'w-full h-1.5 mb-1' : 'hidden'} bg-slate-100 rounded-full overflow-hidden`}>
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${depthPercentage}%`,
            background: `linear-gradient(90deg, #d4a574, #ef4444, #3b82f6, #eab308, #e2e8f0)`,
          }}
        />
      </div>

      <div className={`text-[9px] font-bold text-slate-400 uppercase tracking-widest ${orientation === 'vertical' ? 'text-center mb-1' : 'hidden'}`}>
        Profundidad: {activeIndex + 1}/{LAYERS.length}
      </div>

      {/* Layer Buttons */}
      {LAYERS.map((layer, index) => {
        const isActive = activeLayer === layer.id;
        return (
          <button
            key={layer.id}
            onClick={() => onLayerChange(layer.id)}
            className="group relative flex items-center gap-2 px-3 py-2 rounded-xl transition-all duration-300 text-left"
            style={{
              background: isActive ? layer.bgColor : 'transparent',
              borderLeft: isActive ? `3px solid ${layer.color}` : '3px solid transparent',
            }}
          >
            {/* Layer Icon */}
            <span className={`text-sm transition-transform duration-200 ${isActive ? 'scale-125' : 'group-hover:scale-110'}`}>
              {layer.icon}
            </span>

            {/* Layer Name */}
            <span className={`text-xs font-bold transition-colors duration-200 ${isActive ? 'text-slate-800' : 'text-slate-400 group-hover:text-slate-600'}`}>
              {layer.label}
            </span>

            {/* Active Indicator Dot */}
            {isActive && (
              <span
                className="absolute right-2 w-2 h-2 rounded-full animate-pulse"
                style={{ background: layer.color }}
              />
            )}

            {/* Depth line connector (vertical only) */}
            {orientation === 'vertical' && index < LAYERS.length - 1 && (
              <div className="absolute -bottom-1 left-[18px] w-0.5 h-2 bg-slate-200" />
            )}
          </button>
        );
      })}
    </div>
  );
};

export default LayerSelector;
export { LAYERS };
