import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import FullBodyView from './FullBodyView';
import RegionDetailView from './RegionDetailView';
import SearchPanel from './SearchPanel';
import ViewsPanel from './ViewsPanel';
import AtlasToolbar from './AtlasToolbar';
import PublicOnboardingModal from './PublicOnboardingModal';
import InteractiveEduCards from '../InteractiveEduCards';
import { ATLAS_REGIONS } from '../../data/atlasRegions';
import type { AnatomyLayer } from './LayerSelector';
import { Activity } from 'lucide-react';

type AtlasState = 'fullBody' | 'regionDetail';

const AnatomyAtlas: React.FC = () => {
  const navigate = useNavigate();

  // Atlas state
  const [atlasState, setAtlasState] = useState<AtlasState>('fullBody');
  const [activeRegionId, setActiveRegionId] = useState<string | null>(null);
  const [isZooming, setIsZooming] = useState(false);

  // Modal Pre-consulta
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalRegionId, setModalRegionId] = useState<string | null>(null);

  // Panels
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isViewsOpen, setIsViewsOpen] = useState(false);

  // Search navigation
  const [highlightStructureId, setHighlightStructureId] = useState<string | null>(null);
  const [initialLayer, setInitialLayer] = useState<AnatomyLayer | undefined>(undefined);

  // Get active region data
  const activeRegion = useMemo(
    () => ATLAS_REGIONS.find(r => r.id === activeRegionId) || null,
    [activeRegionId]
  );

  // Build searchable structures list
  const searchableStructures = useMemo(() => {
    return ATLAS_REGIONS.flatMap(region =>
      region.structures.map(struct => ({
        id: struct.id,
        name: struct.name,
        nameEn: struct.nameEn,
        type: struct.type,
        layer: struct.layer,
        regionId: region.id,
        regionName: region.name,
      }))
    );
  }, []);

  // Region zones for full body view
  const regionZones = useMemo(() =>
    ATLAS_REGIONS.map(r => ({
      id: r.id,
      name: r.name,
      clickAreas: r.clickAreas,
    })),
    []
  );

  // View panel regions
  const viewRegions = useMemo(() =>
    ATLAS_REGIONS.map(r => ({
      id: r.id,
      name: r.name,
      icon: r.icon,
      thumbnail: r.thumbnail,
    })),
    []
  );

  // Navigate to a region
  const handleSelectRegion = useCallback((regionId: string) => {
    setIsZooming(true);
    setHighlightStructureId(null);
    setInitialLayer(undefined);

    // Animate zoom-in
    setTimeout(() => {
      setActiveRegionId(regionId);
      setAtlasState('regionDetail');
      setIsZooming(false);
    }, 400);
  }, []);

  // Go back to full body
  const handleGoBack = useCallback(() => {
    setIsZooming(true);
    setHighlightStructureId(null);
    setInitialLayer(undefined);

    setTimeout(() => {
      setAtlasState('fullBody');
      setActiveRegionId(null);
      setIsZooming(false);
    }, 300);
  }, []);

  // Handle search result selection
  const handleSearchSelect = useCallback((regionId: string, structureId: string, layer: string) => {
    setHighlightStructureId(structureId);
    setInitialLayer(layer as AnatomyLayer);

    if (regionId !== activeRegionId) {
      setActiveRegionId(regionId);
      setAtlasState('regionDetail');
    }
  }, [activeRegionId]);

  // Center view
  const handleCenterView = useCallback(() => {
    if (atlasState === 'regionDetail') {
      handleGoBack();
    }
  }, [atlasState, handleGoBack]);

  // View exercises — navega a la vitrina pública filtrada por zona anatómica
  const handleViewExercises = useCallback((regionId: string) => {
    navigate(`/ejercicios/${regionId}`);
  }, [navigate]);

  // Start pre-consulta flow
  const handleStartPreConsulta = useCallback((regionId?: string) => {
    setModalRegionId(regionId || activeRegionId || null);
    setIsModalOpen(true);
  }, [activeRegionId]);

  return (
    <div className="relative w-full pb-4 rounded-3xl overflow-hidden">
      {/* Main Content Area */}
      <div className={`relative transition-all duration-400 ${isZooming ? 'opacity-50 scale-95' : 'opacity-100 scale-100'}`}>
        {atlasState === 'fullBody' ? (
          <div className="relative">
            <FullBodyView
              regions={regionZones}
              onSelectRegion={handleSelectRegion}
              className="py-4"
            />
          </div>
        ) : activeRegion ? (
          <div className="w-full">
            <RegionDetailView
              regionId={activeRegion.id}
              regionName={activeRegion.name}
              layers={activeRegion.layers}
              structures={activeRegion.structures}
              onGoBack={handleGoBack}
              onViewExercises={handleViewExercises}
              onStartPreConsulta={handleStartPreConsulta}
              highlightStructureId={highlightStructureId}
              initialLayer={initialLayer}
            >
              <AtlasToolbar
                onOpenSearch={() => setIsSearchOpen(true)}
                onOpenViews={() => setIsViewsOpen(true)}
                onCenterView={handleCenterView}
              />
            </RegionDetailView>
          </div>
        ) : null}

        {/* Toolbar (Only for FullBodyView) */}
        {atlasState === 'fullBody' && (
          <div className="flex justify-center mt-3 mb-2 relative z-10">
            <AtlasToolbar
              onOpenSearch={() => setIsSearchOpen(true)}
              onOpenViews={() => setIsViewsOpen(true)}
              onCenterView={handleCenterView}
            />
          </div>
        )}

        {/* Diccionario del Dolor / Patologías de la Región */}
        {atlasState === 'regionDetail' && activeRegion && (
          <div className="mt-4 pt-8 border-t border-slate-200/60 animate-in slide-in-from-bottom-4 fade-in duration-700">
            <div className="mb-6 text-center">
              <h3 className="text-xl font-extrabold text-slate-800 tracking-tight">
                Patologías comunes en {activeRegion.name.toLowerCase()}
              </h3>
              <p className="text-sm text-slate-500 mt-2 max-w-xl mx-auto">
                Toca las tarjetas para conocer las causas y cómo prevenir estas lesiones.
              </p>
            </div>
            <InteractiveEduCards zona={activeRegion.id} />
          </div>
        )}
      </div>

      {/* Search Panel (Overlay) */}
      <SearchPanel
        structures={searchableStructures}
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectStructure={handleSearchSelect}
      />

      {/* Views Panel (Sidebar) */}
      <ViewsPanel
        regions={viewRegions}
        isOpen={isViewsOpen}
        onClose={() => setIsViewsOpen(false)}
        onSelectRegion={handleSelectRegion}
        activeRegionId={activeRegionId}
      />

      {/* Public Onboarding Modal (Lead Capture) */}
      <PublicOnboardingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialRegionId={modalRegionId}
      />
    </div>
  );
};

export default AnatomyAtlas;
