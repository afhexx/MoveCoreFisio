import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import FullBodyView from './FullBodyView';
import RegionDetailView from './RegionDetailView';
import SearchPanel from './SearchPanel';
import ViewsPanel from './ViewsPanel';
import AtlasToolbar from './AtlasToolbar';
import PublicOnboardingModal from './PublicOnboardingModal';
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

  // Toolbar toggles
  const [showTags, setShowTags] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);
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
      clickArea: r.clickArea,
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
    <div className="relative w-full min-h-[600px] rounded-3xl overflow-hidden">
      {/* Main Content Area */}
      <div className={`relative transition-all duration-400 ${isZooming ? 'opacity-50 scale-95' : 'opacity-100 scale-100'}`}>
        {atlasState === 'fullBody' ? (
          <div className="relative">
            {/* Floating Banner (New UX) */}
            <div className="absolute top-12 right-4 md:right-15 lg:right-24 z-20 flex flex-col items-end pointer-events-none">
              <div className="bg-white/90 backdrop-blur-md px-5 py-2 rounded-full border border-emerald-100 shadow-xl shadow-emerald-500/10 flex items-center gap-2.5 animate-bounce origin-right">
                <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                  <Activity className="w-3.5 h-3.5" />
                </div>
                <p className="text-xs font-extrabold text-slate-800 pointer-events-auto cursor-default">
                  ¿Te duele algo? <br className="sm:hidden" /><span className="text-emerald-600">Toca el maniquí</span>
                </p>
              </div>
            </div>

            <FullBodyView
              regions={regionZones}
              onSelectRegion={handleSelectRegion}
              className="py-4"
            />
          </div>
        ) : activeRegion ? (
          <RegionDetailView
            regionId={activeRegion.id}
            regionName={activeRegion.name}
            layers={activeRegion.layers}
            structures={activeRegion.structures}
            showTags={showTags}
            showHotspots={showHotspots}
            onGoBack={handleGoBack}
            onViewExercises={handleViewExercises}
            onStartPreConsulta={handleStartPreConsulta}
            highlightStructureId={highlightStructureId}
            initialLayer={initialLayer}
          />
        ) : null}
      </div>

      {/* Toolbar (Bottom) */}
      <div className="flex justify-center mt-4">
        <AtlasToolbar
          showTags={showTags}
          showHotspots={showHotspots}
          onToggleTags={() => setShowTags(prev => !prev)}
          onToggleHotspots={() => setShowHotspots(prev => !prev)}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenViews={() => setIsViewsOpen(true)}
          onCenterView={handleCenterView}
        />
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
