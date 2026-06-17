import React, { useState } from 'react';
import { RotateCw } from 'lucide-react';

interface BodyRegionZone {
  id: string;
  name: string;
  clickArea: { top: string; left: string; width: string; height: string };
}

interface FullBodyViewProps {
  regions: BodyRegionZone[];
  onSelectRegion: (regionId: string) => void;
  className?: string;
}

const FullBodyView: React.FC<FullBodyViewProps> = ({ regions, onSelectRegion, className = '' }) => {
  const [bodyView, setBodyView] = useState<'front' | 'back'>('front');
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);
  const [isFlipping, setIsFlipping] = useState(false);

  const handleFlip = () => {
    setIsFlipping(true);
    setTimeout(() => {
      setBodyView(prev => prev === 'front' ? 'back' : 'front');
      setTimeout(() => setIsFlipping(false), 400);
    }, 300);
  };

  const handleRegionClick = (regionId: string) => {
    onSelectRegion(regionId);
  };

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      {/* View Toggle */}
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={() => { if (bodyView !== 'front') handleFlip(); }}
          className={`px-4 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase transition-all duration-300 ${
            bodyView === 'front'
              ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/25'
              : 'bg-slate-100 text-slate-400 hover:text-slate-600'
          }`}
        >
          Frontal
        </button>
        <button
          onClick={handleFlip}
          className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-all"
          title="Girar vista"
        >
          <RotateCw className="h-4 w-4" />
        </button>
        <button
          onClick={() => { if (bodyView !== 'back') handleFlip(); }}
          className={`px-4 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase transition-all duration-300 ${
            bodyView === 'back'
              ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/25'
              : 'bg-slate-100 text-slate-400 hover:text-slate-600'
          }`}
        >
          Posterior
        </button>
      </div>

      {/* Body Image Container */}
      <div className="relative w-full max-w-sm mx-auto" style={{ perspective: '1000px' }}>
        <div
          className={`relative transition-transform duration-600 ${
            isFlipping ? 'atlas-body-flip' : ''
          }`}
          style={{
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Body Image */}
          <img
            src={bodyView === 'front' ? '/atlas/body-front-skin.png' : '/atlas/body-back-skin.png'}
            alt={`Cuerpo humano vista ${bodyView === 'front' ? 'frontal' : 'posterior'}`}
            className="w-full h-auto object-contain select-none"
            draggable={false}
          />

          {/* Clickable Regions Overlay */}
          {regions.map((region) => (
            <div
              key={region.id}
              className="absolute cursor-pointer transition-all duration-300 rounded-2xl group"
              style={{
                top: region.clickArea.top,
                left: region.clickArea.left,
                width: region.clickArea.width,
                height: region.clickArea.height,
              }}
              onClick={() => handleRegionClick(region.id)}
              onMouseEnter={() => setHoveredRegion(region.id)}
              onMouseLeave={() => setHoveredRegion(null)}
            >
              {/* Glow effect on hover */}
              <div className={`absolute inset-0 rounded-2xl transition-all duration-300 ${
                hoveredRegion === region.id
                  ? 'bg-emerald-400/20 border-2 border-emerald-400/50 shadow-[0_0_20px_rgba(52,211,153,0.3)]'
                  : 'bg-transparent border-2 border-transparent hover:border-emerald-300/30'
              }`} />

              {/* Region Name Tooltip */}
              <div className={`absolute left-1/2 -translate-x-1/2 -top-8 px-3 py-1 bg-slate-800 text-white text-[9px] font-bold tracking-wider uppercase rounded-lg whitespace-nowrap transition-all duration-200 ${
                hoveredRegion === region.id
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-2 pointer-events-none'
              }`}>
                {region.name}
                <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-slate-800" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-4 text-center">
        <p className="text-[10px] text-slate-400 font-medium">
          Haz clic en una zona del cuerpo para explorar sus capas anatómicas
        </p>
      </div>
    </div>
  );
};

export default FullBodyView;
