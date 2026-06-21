import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Dumbbell, ChevronRight, Info, X, Activity } from 'lucide-react';
import LayerSelector, { type AnatomyLayer } from './LayerSelector';
import AnatomyLabels from './AnatomyLabels';

interface RegionStructure {
  id: string;
  name: string;
  nameEn: string;
  layer: AnatomyLayer;
  type: string;
  description: string;
  function?: string;
  position: { top: string; left: string };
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
  showTags: boolean;
  showHotspots: boolean;
  onGoBack: () => void;
  onViewExercises?: (regionId: string) => void;
  onStartPreConsulta?: (regionId: string) => void;
  highlightStructureId?: string | null;
  initialLayer?: AnatomyLayer;
}

const RegionDetailView: React.FC<RegionDetailViewProps> = ({
  regionId,
  regionName,
  layers,
  structures,
  showTags,
  showHotspots,
  onGoBack,
  onViewExercises,
  onStartPreConsulta,
  highlightStructureId,
  initialLayer,
}) => {
  const [activeLayer, setActiveLayer] = useState<AnatomyLayer>(initialLayer || 'skin');
  const [previousLayer, setPreviousLayer] = useState<AnatomyLayer | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [selectedStructure, setSelectedStructure] = useState<RegionStructure | null>(null);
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
    setSelectedStructure(null);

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
        setSelectedStructure(struct);
      }
    }
  }, [highlightStructureId, structures]);

  // Set initial layer from search
  useEffect(() => {
    if (initialLayer) {
      setActiveLayer(initialLayer);
    }
  }, [initialLayer]);

  const handleStructureClick = (structure: any) => {
    const found = structures.find(s => s.id === structure.id);
    if (found) {
      setSelectedStructure(prev => prev?.id === found.id ? null : found);
    }
  };

  const layerImages: { layer: AnatomyLayer; src: string }[] = [
    { layer: 'skin', src: layers.skin },
    { layer: 'muscles', src: layers.muscles },
    { layer: 'vessels', src: layers.vessels },
    { layer: 'nerves', src: layers.nerves },
    { layer: 'bones', src: layers.bones },
  ];

  return (
    <div className="relative flex flex-col lg:flex-row gap-4 w-full atlas-region-enter">
      {/* Left: Layer Selector (Desktop) */}
      <div className="hidden lg:block flex-shrink-0 w-44">
        <LayerSelector
          activeLayer={activeLayer}
          onLayerChange={handleLayerChange}
          orientation="vertical"
        />
      </div>

      {/* Center: Region Image with Labels */}
      <div className="flex-1 flex flex-col items-center">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 mb-4 self-start">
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
        <div className="relative w-full max-w-md mx-auto rounded-2xl overflow-hidden bg-gradient-to-b from-slate-50 to-slate-100 border border-slate-200/60 shadow-inner">
          {/* Stacked Layer Images */}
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

            {/* Anatomy Labels Overlay */}
            <AnatomyLabels
              structures={structures.map(s => ({
                id: s.id,
                name: s.name,
                nameEn: s.nameEn,
                type: s.type,
                description: s.description,
                layer: s.layer,
                position: s.position,
              }))}
              activeLayer={activeLayer}
              showTags={showTags}
              showHotspots={showHotspots}
              onStructureClick={handleStructureClick}
              selectedStructureId={selectedStructure?.id || null}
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
      </div>

      {/* Right: Structure Detail Panel */}
      {selectedStructure && (
        <div className="lg:w-72 flex-shrink-0 atlas-detail-enter">
          <div className="bg-white rounded-2xl border border-slate-200/60 shadow-lg overflow-hidden">
            {/* Header */}
            <div className="flex items-start justify-between p-4 bg-gradient-to-r from-emerald-50 to-blue-50 border-b border-slate-100">
              <div className="flex-1">
                <h4 className="text-sm font-extrabold text-slate-800 leading-tight">
                  {selectedStructure.name}
                </h4>
                <p className="text-[10px] text-slate-400 font-medium mt-0.5 italic">
                  {selectedStructure.nameEn}
                </p>
              </div>
              <button
                onClick={() => setSelectedStructure(null)}
                className="p-1 rounded-lg hover:bg-white/60 transition-colors"
              >
                <X className="h-3.5 w-3.5 text-slate-400" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-3">
              {/* Type Badge */}
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-600 border border-emerald-100">
                  {selectedStructure.type}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-100">
                  {selectedStructure.layer}
                </span>
              </div>

              {/* Description */}
              <div>
                <div className="flex items-center gap-1 mb-1">
                  <Info className="h-3 w-3 text-slate-400" />
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Descripción</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {selectedStructure.description}
                </p>
              </div>

              {/* Function */}
              {selectedStructure.function && (
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Función</span>
                  <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                    {selectedStructure.function}
                  </p>
                </div>
              )}

              {/* Related Injuries */}
              {selectedStructure.relatedInjuries.length > 0 && (
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Lesiones relacionadas</span>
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
      )}
    </div>
  );
};

export default RegionDetailView;
