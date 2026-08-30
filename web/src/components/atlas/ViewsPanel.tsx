import React, { useState } from 'react';
import { X, ChevronDown, ChevronUp } from 'lucide-react';

interface ViewRegion {
  id: string;
  name: string;
  icon: string;
  thumbnail: string;
}

interface ViewsPanelProps {
  regions: ViewRegion[];
  isOpen: boolean;
  onClose: () => void;
  onSelectRegion: (regionId: string) => void;
  activeRegionId?: string | null;
}

const ViewsPanel: React.FC<ViewsPanelProps> = ({
  regions,
  isOpen,
  onClose,
  onSelectRegion,
  activeRegionId,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!isOpen) return null;

  const visibleRegions = isExpanded ? regions : regions.slice(0, 7);

  return (
    <div className="absolute top-4 left-4 z-[90] w-64 bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 atlas-panel-slide-in flex flex-col overflow-hidden max-h-[calc(100%-2rem)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-extrabold text-slate-800 tracking-tight">Regiones</h3>
          <p className="text-[9px] text-slate-400 font-medium mt-0.5">{regions.length} zonas anatómicas</p>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <X className="h-4 w-4 text-slate-400" />
        </button>
      </div>

      {/* Regions List */}
      <div className="overflow-y-auto anatomy-scroll">
        <div className="p-2 space-y-1">
          {visibleRegions.map((region, index) => {
            const isActive = activeRegionId === region.id;
            return (
              <button
                key={region.id}
                onClick={() => {
                  onSelectRegion(region.id);
                  onClose();
                }}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 text-left group ${
                  isActive
                    ? 'bg-emerald-50 border border-emerald-200'
                    : 'hover:bg-slate-50 border border-transparent'
                }`}
                style={{ animationDelay: `${index * 30}ms` }}
              >
                {/* Thumbnail / Icon */}
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg flex-shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                  isActive ? 'bg-emerald-100' : 'bg-slate-100'
                }`}>
                  {region.icon}
                </div>

                {/* Name */}
                <div className="flex-1 min-w-0">
                  <div className={`text-xs font-bold truncate transition-colors ${
                    isActive ? 'text-emerald-700' : 'text-slate-700 group-hover:text-slate-900'
                  }`}>
                    {region.name}
                  </div>
                  <div className="text-[9px] text-slate-400 font-medium">
                    Vista {index + 1}
                  </div>
                </div>

                {/* Active indicator */}
                {isActive && (
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                )}
              </button>
            );
          })}
          
          {/* Ver más / Ver menos Button */}
          {regions.length > 7 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 mt-2 rounded-xl text-[10px] font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors uppercase tracking-wider"
            >
              {isExpanded ? (
                <>Ver menos <ChevronUp className="w-3 h-3" /></>
              ) : (
                <>Ver más ({regions.length - 7}) <ChevronDown className="w-3 h-3" /></>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewsPanel;
