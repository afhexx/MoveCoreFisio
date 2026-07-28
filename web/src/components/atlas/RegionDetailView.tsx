import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Dumbbell, ChevronRight, Activity } from 'lucide-react';
import LayerSelector, { type AnatomyLayer } from './LayerSelector';
import AnatomyOverlay, { type OverlayStructure } from './AnatomyOverlay';

interface RegionStructure {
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

interface RegionLayers {
  skin: string;
  muscles: string;
  vessels: string;
  nerves: string;
  bones: string;
}

interface RegionDetailViewProps {
  regionId: string;
  regionName: string;
  layers: RegionLayers;
  structures: RegionStructure[];
  onGoBack: () => void;
  onViewExercises?: (regionId: string) => void;
  onStartPreConsulta?: (regionId: string) => void;
  highlightStructureId?: string | null;
  initialLayer?: AnatomyLayer;
  children?: React.ReactNode;
}

const RegionDetailView: React.FC<RegionDetailViewProps> = ({
  regionId,
  regionName,
  layers,
  structures,
  onGoBack,
  onViewExercises,
  onStartPreConsulta,
  highlightStructureId,
  initialLayer,
  children,
}) => {
  const [activeLayer, setActiveLayer] = useState<AnatomyLayer>(initialLayer || 'skin');
  const [previousLayer, setPreviousLayer] = useState<AnatomyLayer | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [selectedStructureId, setSelectedStructureId] = useState<string | null>(null);
  const [imageError, setImageError] = useState<Record<string, boolean>>({});

  // Preload all layer images
  useEffect(() => {
    Object.values(layers).forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, [layers]);

  // Handle layer change with animation
  const handleLayerChange = useCallback((newLayer: AnatomyLayer) => {
    if (newLayer === activeLayer || isTransitioning) return;
    setIsTransitioning(true);
    setPreviousLayer(activeLayer);
    setActiveLayer(newLayer);
    setSelectedStructureId(null);

    setTimeout(() => {
      setPreviousLayer(null);
      setIsTransitioning(false);
    }, 500);
  }, [activeLayer, isTransitioning]);

  // Highlight structure from search
  useEffect(() => {
    if (highlightStructureId) {
      const struct = structures.find(s => s.id === highlightStructureId);
      if (struct) {
        setActiveLayer(struct.layer);
        setSelectedStructureId(struct.id);
      }
    }
  }, [highlightStructureId, structures]);

  // Set initial layer from search
  useEffect(() => {
    if (initialLayer) {
      setActiveLayer(initialLayer);
    }
  }, [initialLayer]);

  // Handle structure selection from the overlay
  const handleStructureSelect = useCallback((structure: OverlayStructure | null) => {
    setSelectedStructureId(structure?.id || null);
  }, []);

  const layerImages: { layer: AnatomyLayer; src: string }[] = [
    { layer: 'skin', src: layers.skin },
    { layer: 'muscles', src: layers.muscles },
    { layer: 'vessels', src: layers.vessels },
    { layer: 'nerves', src: layers.nerves },
    { layer: 'bones', src: layers.bones },
  ];

  return (
    <div className="relative flex flex-col items-center w-full atlas-region-enter min-h-[500px]">
      
      {/* Center: Region Image with SVG Overlay */}
      <div className="flex-1 flex flex-col items-center w-full max-w-md relative z-10">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center justify-center gap-2 mb-4 w-full text-center">
          <button
            onClick={onGoBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-bold tracking-wider uppercase transition-all"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Cuerpo completo
          </button>
          <ChevronRight className="h-3 w-3 text-slate-300" />
          <span className="text-[10px] font-bold text-emerald-600 tracking-wider uppercase">
            {regionName}
          </span>
        </div>

        {/* Image Container */}
        <div className="relative w-full max-w-md mx-auto rounded-2xl overflow-visible bg-gradient-to-b from-slate-50 to-slate-100 border border-slate-200/60 shadow-inner">
          {/* Stacked Layer Images + SVG Overlay */}
          <div className="relative w-full aspect-square">
            {layerImages.map(({ layer, src }) => {
              const isActive = activeLayer === layer;
              const isPeeling = previousLayer === layer;

              return (
                <img
                  key={layer}
                  src={src}
                  alt={`${regionName} - Capa ${layer}`}
                  className={`absolute inset-0 w-full h-full object-contain transition-all duration-500 ease-out ${
                    isActive
                      ? 'opacity-100 scale-100 z-10'
                      : isPeeling
                        ? 'opacity-0 scale-105 -translate-y-2 z-5 atlas-layer-peel'
                        : 'opacity-0 scale-98 z-0'
                  }`}
                  draggable={false}
                  onError={() => setImageError(prev => ({ ...prev, [layer]: true }))}
                  style={{ display: imageError[layer] ? 'none' : 'block' }}
                />
              );
            })}

            {/* Fallback when image fails */}
            {imageError[activeLayer] && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
                <div className="text-5xl mb-3">🔬</div>
                <p className="text-xs font-bold">Imagen no disponible</p>
                <p className="text-[10px] mt-1">Capa: {activeLayer}</p>
              </div>
            )}

            {/* SVG Overlay con puntos interactivos y popover */}
            <AnatomyOverlay
              structures={structures as OverlayStructure[]}
              activeLayer={activeLayer}
              onStructureSelect={handleStructureSelect}
              selectedStructureId={selectedStructureId}
            />
          </div>
        </div>

        {/* Layer Selector (Mobile) */}
        <div className="lg:hidden mt-4 w-full">
          <LayerSelector
            activeLayer={activeLayer}
            onLayerChange={handleLayerChange}
            orientation="horizontal"
          />
        </div>

        {/* Actions (Exercises & Pre-Consulta) */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-md mx-auto">
          {onStartPreConsulta && (
            <button
              onClick={() => onStartPreConsulta(regionId)}
              className="flex-1 w-full flex justify-center items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 hover:opacity-90 text-white text-[11px] font-extrabold tracking-wider uppercase transition-all shadow-md shadow-emerald-500/25"
            >
              <Activity className="h-4 w-4" />
              Siento dolor aquí
            </button>
          )}

          {onViewExercises && (
            <button
              onClick={() => onViewExercises(regionId)}
              className="flex-1 w-full flex justify-center items-center gap-2 px-5 py-3 rounded-xl bg-white border-2 border-emerald-100 hover:border-emerald-500 text-emerald-600 text-[11px] font-extrabold tracking-wider uppercase transition-all"
            >
              <Dumbbell className="h-4 w-4" />
              Ver Ejercicios
            </button>
          )}
        </div>

        {/* Toolbar centered with the image */}
        {children && (
          <div className="mt-6 w-full flex justify-center relative z-10">
            {children}
          </div>
        )}
      </div>

      {/* Right: Layer Selector (Desktop) */}
      <div className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 -mt-12 w-44 z-20">
        <LayerSelector
          activeLayer={activeLayer}
          onLayerChange={handleLayerChange}
          orientation="vertical"
        />
      </div>
    </div>
  );
};

export default RegionDetailView;
