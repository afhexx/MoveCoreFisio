import React, { useEffect, useState, useRef } from 'react';
import { 
  BookOpen, 
  Layers, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Save, 
  X, 
  RefreshCw,
  CheckCircle,
  AlertCircle,
  MapPin,
  Eye,
  Settings,
  Info,
  Activity
} from 'lucide-react';
import { PainEntry } from '../data/painDictionary';
import { AtlasRegion, AnatomicalStructure, AnatomyLayer } from '../data/atlasRegions';
import { 
  getCachedAtlasRegions, 
  getCachedPainDictionary 
} from '../services/dataCache';
import { 
  savePainEntryInFirestore, 
  deletePainEntryInFirestore, 
  saveAnatomicalStructureInFirestore, 
  deleteAnatomicalStructureFromFirestore,
  saveMultipleStructurePositionsInFirestore,
  saveAtlasRegionConfigInFirestore
} from '../services/atlasService';
import AnatomyOverlay from './atlas/AnatomyOverlay';

const TYPE_COLORS: Record<string, string> = {
  muscle: '#e11d48',   // Carmesí / Músculo
  bone: '#0284c7',     // Azul / Hueso
  artery: '#dc2626',   // Rojo / Arteria
  vein: '#2563eb',     // Azul oscuro / Vena
  nerve: '#d97706',    // Ámbar / Nervio
  ligament: '#9333ea', // Púrpura / Ligamento
  tendon: '#ea580c',   // Naranja / Tendón
  cartilage: '#0d9488',// Teal / Cartílago
  organ: '#db2777',    // Rosado / Órgano
  fascia: '#4f46e5',   // Índigo / Fascia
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

const AdminAtlasManager: React.FC = () => {
  // Pestañas Principales: 'mapeador' | 'lesiones' | 'regiones' | 'sandbox'
  const [activeTab, setActiveTab] = useState<'mapeador' | 'lesiones' | 'regiones' | 'sandbox'>('mapeador');

  // Estados de Datos
  const [regions, setRegions] = useState<AtlasRegion[]>([]);
  const [lesiones, setLesiones] = useState<PainEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // ─── ESTADOS DEL MAPEADOR VISUAL DE PUNTOS ───────────────────────
  const [selectedRegionId, setSelectedRegionId] = useState<string>('cabeza');
  const [selectedLayer, setSelectedLayer] = useState<AnatomyLayer>('muscles');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Coordenadas locales para Drag & Drop en el Canvas
  const svgRef = useRef<SVGSVGElement>(null);
  const [localPositions, setLocalPositions] = useState<Record<string, { x: number; y: number }>>({});
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [modifiedIds, setModifiedIds] = useState<Set<string>>(new Set());
  const [savingPositions, setSavingPositions] = useState(false);

  // ─── ESTADO DE SIMULACIÓN / SANDBOX PACIENTE ───────────────────────
  const [sandboxSelectedStructure, setSandboxSelectedStructure] = useState<AnatomicalStructure | null>(null);

  // Estados de Modales / Formularios de Estructura Anatómica
  const [isEstructuraModalOpen, setIsEstructuraModalOpen] = useState(false);
  const [editingStructure, setEditingStructure] = useState<AnatomicalStructure | null>(null);
  const [structureForm, setStructureForm] = useState<AnatomicalStructure>({
    id: '',
    name: '',
    nameEn: '',
    layer: 'muscles',
    type: 'muscle',
    description: '',
    function: '',
    position: { x: 500, y: 500 },
    relatedInjuries: []
  });

  // ─── ESTADOS DEL DICCIONARIO DE LESIONES ─────────────────────────
  const [filterZona, setFilterZona] = useState<string>('todas');
  const [isLesionModalOpen, setIsLesionModalOpen] = useState(false);
  const [editingLesion, setEditingLesion] = useState<PainEntry | null>(null);
  const [lesionForm, setLesionForm] = useState<PainEntry>({
    id: '',
    zona: 'cabeza',
    titulo: '',
    sintoma: '',
    causas: [''],
    prevencion: [''],
    emoji: '🤕',
    severidad: 'leve'
  });

  // ─── ESTADOS DEL CONFIGURADOR DE REGIONES ────────────────────────
  const [editingRegion, setEditingRegion] = useState<AtlasRegion | null>(null);
  const [regionForm, setRegionForm] = useState<Partial<AtlasRegion>>({});

  // Carga de datos
  const loadData = async (forceRefresh = false) => {
    setLoading(true);
    try {
      const [regList, lesList] = await Promise.all([
        getCachedAtlasRegions(forceRefresh),
        getCachedPainDictionary(forceRefresh)
      ]);
      setRegions(regList);
      setLesiones(lesList);

      // Inicializar posiciones en el canvas
      const activeReg = regList.find(r => r.id === selectedRegionId) || regList[0];
      if (activeReg && activeReg.structures) {
        const initialPos: Record<string, { x: number; y: number }> = {};
        activeReg.structures.forEach(s => {
          initialPos[s.id] = { ...s.position };
        });
        setLocalPositions(initialPos);
      }
    } catch (err) {
      console.error('Error al cargar atlas dinámico:', err);
      showFeedback('error', 'Error al cargar los datos de Firestore.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Actualizar posiciones cuando cambia la región seleccionada
  useEffect(() => {
    const activeReg = regions.find(r => r.id === selectedRegionId);
    if (activeReg && activeReg.structures) {
      const initialPos: Record<string, { x: number; y: number }> = {};
      activeReg.structures.forEach(s => {
        initialPos[s.id] = { ...s.position };
      });
      setLocalPositions(initialPos);
      setModifiedIds(new Set());
    }
    setSandboxSelectedStructure(null);
  }, [selectedRegionId, regions]);

  const showFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  // ─── LÓGICA DE CANVAS SVG: ARRASTRE Y CLIC DE NUEVO PUNTO ───────
  const selectedRegion = regions.find(r => r.id === selectedRegionId) || regions[0];

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (draggingId) return;

    if (!svgRef.current) return;
    const svg = svgRef.current;
    const CTM = svg.getScreenCTM();
    if (!CTM) return;

    // Calcular coordenadas escaladas 1000x1000 en el viewBox SVG
    const clickX = Math.round((e.clientX - CTM.e) / CTM.a);
    const clickY = Math.round((e.clientY - CTM.f) / CTM.d);

    const target = e.target as HTMLElement;
    if (target.tagName.toLowerCase() === 'circle') return;

    // Abrir modal de nueva estructura pre-llenando las coordenadas {x, y}
    setEditingStructure(null);
    setStructureForm({
      id: `struct-${Date.now()}`,
      name: '',
      nameEn: '',
      layer: selectedLayer,
      type: 'muscle',
      description: '',
      function: '',
      position: { x: clickX, y: clickY },
      relatedInjuries: []
    });
    setIsEstructuraModalOpen(true);
  };

  const handlePointPointerDown = (e: React.PointerEvent, id: string) => {
    e.stopPropagation();
    setDraggingId(id);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent) => {
    if (!draggingId || !svgRef.current) return;
    e.preventDefault();

    const svg = svgRef.current;
    const CTM = svg.getScreenCTM();
    if (!CTM) return;

    const svgX = Math.round((e.clientX - CTM.e) / CTM.a);
    const svgY = Math.round((e.clientY - CTM.f) / CTM.d);

    setLocalPositions(prev => ({
      ...prev,
      [draggingId]: { x: Math.max(10, Math.min(990, svgX)), y: Math.max(10, Math.min(990, svgY)) }
    }));
    setModifiedIds(prev => new Set(prev).add(draggingId));
  };

  const handleCanvasPointerUp = () => {
    setDraggingId(null);
  };

  const handleSavePositions = async () => {
    if (modifiedIds.size === 0) return;
    setSavingPositions(true);

    try {
      const updates = Array.from(modifiedIds).map(id => ({
        id,
        position: localPositions[id]
      }));

      await saveMultipleStructurePositionsInFirestore(selectedRegionId, updates);
      showFeedback('success', `¡Posiciones de ${updates.length} punto(s) guardadas correctamente en Firestore!`);
      setModifiedIds(new Set());
      await loadData(true);
    } catch (err) {
      showFeedback('error', 'Error al guardar coordenadas en Firestore.');
    } finally {
      setSavingPositions(false);
    }
  };

  // ─── LÓGICA DE ESTRUCTURAS ANATÓMICAS (CRUD) ──────────────────────
  const handleOpenEditStructureModal = (struct: AnatomicalStructure) => {
    setEditingStructure(struct);
    setStructureForm({ 
      ...struct,
      position: localPositions[struct.id] || struct.position
    });
    setIsEstructuraModalOpen(true);
  };

  const handleSaveStructure = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!structureForm.name || !structureForm.description) {
      showFeedback('error', 'Ingresa el nombre y la descripción de la estructura.');
      return;
    }

    try {
      const idToUse = editingStructure
        ? editingStructure.id
        : structureForm.name.toLowerCase().replace(/[^a-z0-9]/g, '-');

      const structPayload: AnatomicalStructure = {
        ...structureForm,
        id: idToUse
      };

      await saveAnatomicalStructureInFirestore(selectedRegionId, structPayload);
      showFeedback('success', `Estructura "${structPayload.name}" guardada con éxito.`);
      setIsEstructuraModalOpen(false);
      await loadData(true);
    } catch (err) {
      showFeedback('error', 'Error al guardar estructura anatómica.');
    }
  };

  const handleDeleteStructure = async (structId: string, name: string) => {
    if (!window.confirm(`¿Eliminar la estructura anatómica "${name}"?`)) return;
    try {
      await deleteAnatomicalStructureFromFirestore(selectedRegionId, structId);
      showFeedback('success', `Estructura "${name}" eliminada.`);
      await loadData(true);
    } catch (err) {
      showFeedback('error', 'Fallo al eliminar la estructura.');
    }
  };

  // ─── LÓGICA DE DICCIONARIO DE LESIONES ───────────────────────────
  const handleOpenNewLesionModal = () => {
    setEditingLesion(null);
    setLesionForm({
      id: `lesion-${Date.now()}`,
      zona: selectedRegionId,
      titulo: '',
      sintoma: '',
      causas: [''],
      prevencion: [''],
      emoji: '🤕',
      severidad: 'leve'
    });
    setIsLesionModalOpen(true);
  };

  const handleOpenEditLesionModal = (lesion: PainEntry) => {
    setEditingLesion(lesion);
    setLesionForm({ ...lesion });
    setIsLesionModalOpen(true);
  };

  const handleSaveLesion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lesionForm.titulo || !lesionForm.sintoma) {
      showFeedback('error', 'Ingresa el título y los síntomas de la lesión.');
      return;
    }

    try {
      const idToUse = editingLesion 
        ? editingLesion.id 
        : `${lesionForm.zona}-${lesionForm.titulo.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

      const lesionPayload: PainEntry = {
        ...lesionForm,
        id: idToUse,
        causas: lesionForm.causas.filter(c => c.trim() !== ''),
        prevencion: lesionForm.prevencion.filter(p => p.trim() !== '')
      };

      await savePainEntryInFirestore(lesionPayload);
      showFeedback('success', `Lesión "${lesionPayload.titulo}" guardada en Firestore.`);
      setIsLesionModalOpen(false);
      await loadData(true);
    } catch (err) {
      showFeedback('error', 'Error al guardar lesión.');
    }
  };

  const handleDeleteLesion = async (lesionId: string, titulo: string) => {
    if (!window.confirm(`¿Eliminar la lesión "${titulo}"?`)) return;
    try {
      await deletePainEntryInFirestore(lesionId);
      showFeedback('success', `Lesión "${titulo}" eliminada.`);
      await loadData(true);
    } catch (err) {
      showFeedback('error', 'Fallo al eliminar lesión.');
    }
  };

  // ─── LÓGICA DE REGIONES Y CAPAS ──────────────────────────────────
  const handleSaveRegionConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRegion) return;

    try {
      await saveAtlasRegionConfigInFirestore(editingRegion.id, regionForm);
      showFeedback('success', `Configuración de la región "${editingRegion.name}" actualizada.`);
      setEditingRegion(null);
      await loadData(true);
    } catch (err) {
      showFeedback('error', 'Error al guardar configuración de región.');
    }
  };

  // Filtros
  const currentStructures = selectedRegion?.structures || [];
  const visibleStructures = currentStructures.filter(s => s.layer === selectedLayer);
  const filteredStructures = visibleStructures.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredLesiones = lesiones.filter(l => {
    const matchesSearch = l.titulo.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          l.sintoma.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesZona = filterZona === 'todas' || l.zona === filterZona;
    return matchesSearch && matchesZona;
  });

  return (
    <div className="space-y-6 text-slate-800">
      {/* Header Banner - Estilo Clínico Turquesa / Verde Esmeralda */}
      <div className="bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 text-white rounded-2xl p-6 shadow-lg shadow-teal-600/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-3 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-bold tracking-wide border border-white/30">
              MoveCore Fisio • Atlas Dinámico
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <MapPin className="w-7 h-7 text-teal-200" />
            Gestor del Muñeco Atlas & Mapeador Visual
          </h2>
          <p className="text-sm text-teal-100 mt-1 max-w-3xl">
            Edita y posiciona puntos anatómicos con clic y arrastre sobre el cuerpo humano, administra patologías clínicas y prueba la interacción en tiempo real.
          </p>
        </div>

        <button
          onClick={() => loadData(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-white text-teal-800 hover:bg-teal-50 rounded-xl text-xs font-bold shadow-md transition-all shrink-0"
        >
          <RefreshCw className={`w-4 h-4 text-teal-600 ${loading ? 'animate-spin' : ''}`} />
          Sincronizar Firestore
        </button>
      </div>

      {/* Alertas de Feedback */}
      {feedback && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 animate-in fade-in duration-200 ${
          feedback.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
            : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}>
          {feedback.type === 'success' ? <CheckCircle className="w-5 h-5 text-emerald-600" /> : <AlertCircle className="w-5 h-5 text-rose-600" />}
          <span className="text-sm font-semibold">{feedback.message}</span>
        </div>
      )}

      {/* Navegación de Submódulos (Pestañas Turquesa) */}
      <div className="flex border-b border-slate-200/80 gap-2 overflow-x-auto custom-scrollbar bg-white/60 p-1 rounded-t-2xl">
        <button
          onClick={() => setActiveTab('mapeador')}
          className={`px-5 py-3 font-bold text-sm rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'mapeador'
              ? 'bg-teal-500 text-white shadow-md shadow-teal-500/25'
              : 'text-slate-600 hover:text-teal-700 hover:bg-teal-50/60'
          }`}
        >
          <MapPin className="w-4 h-4" />
          Mapeador Visual ({visibleStructures.length})
        </button>

        <button
          onClick={() => setActiveTab('lesiones')}
          className={`px-5 py-3 font-bold text-sm rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'lesiones'
              ? 'bg-teal-500 text-white shadow-md shadow-teal-500/25'
              : 'text-slate-600 hover:text-teal-700 hover:bg-teal-50/60'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Diccionario de Lesiones ({lesiones.length})
        </button>

        <button
          onClick={() => setActiveTab('regiones')}
          className={`px-5 py-3 font-bold text-sm rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'regiones'
              ? 'bg-teal-500 text-white shadow-md shadow-teal-500/25'
              : 'text-slate-600 hover:text-teal-700 hover:bg-teal-50/60'
          }`}
        >
          <Settings className="w-4 h-4" />
          Regiones & Capas ({regions.length})
        </button>

        <button
          onClick={() => setActiveTab('sandbox')}
          className={`px-5 py-3 font-bold text-sm rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'sandbox'
              ? 'bg-teal-500 text-white shadow-md shadow-teal-500/25'
              : 'text-slate-600 hover:text-teal-700 hover:bg-teal-50/60'
          }`}
        >
          <Eye className="w-4 h-4" />
          Simulación Paciente (Sandbox)
        </button>
      </div>

      {/* ─────────────────────────────────────────────────────────────────────────────
          SUBMÓDULO 1: MAPEADOR VISUAL DE PUNTOS (CANVAS INTERACTIVO EN FONDO CLARO)
         ───────────────────────────────────────────────────────────────────────────── */}
      {activeTab === 'mapeador' && (
        <div className="space-y-6">
          {/* Controles de Selección de Región y Capa */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-600">Región Anatómica:</span>
                <select
                  value={selectedRegionId}
                  onChange={(e) => setSelectedRegionId(e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-teal-800 font-bold text-sm rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500/50"
                >
                  {regions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.icon} {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-600">Capa del Atlas:</span>
                <select
                  value={selectedLayer}
                  onChange={(e) => setSelectedLayer(e.target.value as AnatomyLayer)}
                  className="bg-slate-50 border border-slate-200 text-slate-700 font-semibold text-xs rounded-xl px-3 py-2 uppercase focus:outline-none focus:ring-2 focus:ring-teal-500/50"
                >
                  <option value="skin">Piel (skin)</option>
                  <option value="muscles">Músculos (muscles)</option>
                  <option value="vessels">Vasos (vessels)</option>
                  <option value="nerves">Nervios (nerves)</option>
                  <option value="bones">Huesos (bones)</option>
                </select>
              </div>
            </div>

            {/* Acciones de Guardado */}
            <div className="flex items-center gap-2 w-full md:w-auto justify-end">
              {modifiedIds.size > 0 && (
                <button
                  onClick={handleSavePositions}
                  disabled={savingPositions}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-md shadow-emerald-600/30 transition-all animate-pulse"
                >
                  {savingPositions ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>Guardar Coordenadas ({modifiedIds.size} cambiados)</span>
                </button>
              )}

              <button
                onClick={() => {
                  setEditingStructure(null);
                  setStructureForm({
                    id: `struct-${Date.now()}`,
                    name: '',
                    nameEn: '',
                    layer: selectedLayer,
                    type: 'muscle',
                    description: '',
                    function: '',
                    position: { x: 500, y: 500 },
                    relatedInjuries: []
                  });
                  setIsEstructuraModalOpen(true);
                }}
                className="px-4 py-2 bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold text-xs rounded-xl flex items-center gap-1.5 border border-teal-200 transition-colors"
              >
                <Plus className="w-4 h-4 text-teal-600" />
                Formulario Manual
              </button>
            </div>
          </div>

          {/* Banner de Instrucción Mapeador */}
          <div className="bg-teal-50/80 border border-teal-200/80 rounded-xl p-3.5 flex items-center gap-3 text-xs text-teal-900 shadow-sm">
            <Info className="w-5 h-5 text-teal-600 flex-shrink-0" />
            <div>
              <span className="font-bold text-teal-800">¿Cómo posicionar los puntos anatómicos? </span>
              1. Haz <span className="underline font-bold text-teal-700">clic directo sobre la imagen</span> en la ubicación del músculo/hueso para crear un nuevo punto. 
              2. <span className="underline font-bold text-teal-700">Arrastra con el ratón los círculos de colores</span> para mover puntos existentes a su posición exacta. 
              3. Haz clic en <strong>"Guardar Coordenadas"</strong> al finalizar.
            </div>
          </div>

          {/* Grid Principal: Canvas SVG Blanco + Tabla de Puntos */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* CANVAS INTERACTIVO SVG (1000x1000px) */}
            <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-col items-center justify-center relative overflow-hidden shadow-sm min-h-[500px]">
              <div className="relative w-full max-w-[550px] aspect-square rounded-2xl overflow-hidden border border-slate-200 bg-[#f8faf9] shadow-inner">
                {/* Imagen Anatómica de Fondo */}
                <img
                  src={selectedRegion?.layers?.[selectedLayer] || '/atlas/placeholder.png'}
                  alt={selectedRegion?.name}
                  className="w-full h-full object-contain pointer-events-none select-none"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://placehold.co/800x800/f1f5f9/475569?text=Imagen+Capas+Anatomicas';
                  }}
                />

                {/* Lienzo SVG Interactivo */}
                <svg
                  ref={svgRef}
                  viewBox="0 0 1000 1000"
                  onClick={handleCanvasClick}
                  onPointerMove={handleCanvasPointerMove}
                  onPointerUp={handleCanvasPointerUp}
                  className="absolute inset-0 w-full h-full cursor-crosshair"
                  preserveAspectRatio="xMidYMid meet"
                >
                  <defs>
                    <filter id="adminGlow" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur stdDeviation="6" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Renderizar puntos interactivos */}
                  {visibleStructures.map((struct) => {
                    const pos = localPositions[struct.id] || struct.position || { x: 500, y: 500 };
                    const isDragging = draggingId === struct.id;
                    const isModified = modifiedIds.has(struct.id);
                    const color = TYPE_COLORS[struct.type] || '#0d9488';

                    return (
                      <g
                        key={struct.id}
                        transform={`translate(${pos.x}, ${pos.y})`}
                        className="cursor-grab active:cursor-grabbing transition-transform"
                        onPointerDown={(e) => handlePointPointerDown(e, struct.id)}
                      >
                        {/* Resplandor del punto */}
                        <circle
                          r={isDragging ? 28 : 20}
                          fill={color}
                          opacity={isDragging ? 0.6 : 0.35}
                          filter="url(#adminGlow)"
                        />

                        {/* Anillo exterior de modificación */}
                        {isModified && (
                          <circle
                            r="22"
                            fill="none"
                            stroke="#059669"
                            strokeWidth="3"
                            strokeDasharray="4 2"
                          />
                        )}

                        {/* Círculo Principal del Punto */}
                        <circle
                          r={isDragging ? 16 : 14}
                          fill={color}
                          stroke="#ffffff"
                          strokeWidth={isDragging ? 4 : 2.5}
                          className="shadow-md"
                        />

                        {/* Etiqueta flotante del nombre del punto */}
                        <text
                          y="-22"
                          textAnchor="middle"
                          fill="#0f172a"
                          fontSize="26"
                          fontWeight="bold"
                          className="select-none font-sans drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)]"
                        >
                          {struct.name}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="mt-3 flex items-center justify-between w-full text-xs text-slate-500 px-2 font-medium">
                <span>Lienzo viewBox: 1000x1000px</span>
                <span className="font-semibold text-teal-700">{visibleStructures.length} puntos en capa "{selectedLayer}"</span>
              </div>
            </div>

            {/* TABLA / LISTA DE PUNTOS DE LA REGIÓN */}
            <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl flex flex-col overflow-hidden shadow-sm">
              <div className="p-4 bg-teal-50/50 border-b border-slate-200/80 flex items-center justify-between">
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <Layers className="w-4 h-4 text-teal-600" />
                  Estructuras de {selectedRegion?.name || ''}
                </h3>
                <div className="relative w-40">
                  <input
                    type="text"
                    placeholder="Filtrar..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-slate-800 text-xs focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="divide-y divide-slate-100 overflow-y-auto max-h-[500px] custom-scrollbar flex-1">
                {filteredStructures.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 text-xs">
                    Haz clic sobre la imagen del canvas para agregar el primer punto en esta capa.
                  </div>
                ) : (
                  filteredStructures.map((struct) => {
                    const pos = localPositions[struct.id] || struct.position;
                    const isModified = modifiedIds.has(struct.id);

                    return (
                      <div key={struct.id} className="p-3.5 hover:bg-teal-50/30 transition-colors flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-800 text-xs">{struct.name}</span>
                            <span className="px-1.5 py-0.5 rounded bg-teal-50 text-[10px] font-mono text-teal-700 border border-teal-200/60 font-semibold">
                              x:{pos.x}, y:{pos.y}
                            </span>
                            {isModified && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-bold">
                                Editado
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 line-clamp-1">{struct.description}</p>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleOpenEditStructureModal(struct)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-teal-100 text-teal-700 transition-colors"
                            title="Editar punto"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteStructure(struct.id, struct.name)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-100 text-slate-400 hover:text-rose-600 transition-colors"
                            title="Eliminar punto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────────────────
          SUBMÓDULO 2: DICCIONARIO DE LESIONES & TARJETAS DE DOLOR
         ───────────────────────────────────────────────────────────────────────────── */}
      {activeTab === 'lesiones' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="flex gap-2 w-full sm:w-auto flex-1 max-w-xl">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Buscar patología o síntoma..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/50"
                />
              </div>

              <select
                value={filterZona}
                onChange={(e) => setFilterZona(e.target.value)}
                className="bg-white border border-slate-200 text-slate-700 text-sm rounded-xl px-3 py-2 capitalize font-medium"
              >
                <option value="todas">Todas las zonas</option>
                <option value="cabeza">Cabeza</option>
                <option value="cuello">Cuello</option>
                <option value="hombro">Hombro</option>
                <option value="dorsal">Dorsal</option>
                <option value="lumbar">Lumbar</option>
                <option value="cadera">Cadera</option>
                <option value="rodilla">Rodilla</option>
                <option value="pie">Pie</option>
              </select>
            </div>

            <button
              onClick={handleOpenNewLesionModal}
              className="w-full sm:w-auto px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-teal-600/20"
            >
              <Plus className="w-4 h-4" />
              Nueva Lesión / Tarjeta
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredLesiones.map((lesion) => (
              <div key={lesion.id} className="bg-white border border-slate-200/80 rounded-2xl p-4.5 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-2xl">{lesion.emoji || '🩹'}</span>
                    <div className="flex items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        lesion.severidad === 'alta' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}>
                        {lesion.severidad}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold capitalize border border-slate-200">
                        {lesion.zona}
                      </span>
                    </div>
                  </div>
                  <h3 className="font-bold text-slate-800 text-base mb-1">{lesion.titulo}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2 italic mb-3">"{lesion.sintoma}"</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                  <button
                    onClick={() => handleOpenEditLesionModal(lesion)}
                    className="p-1.5 rounded-lg bg-slate-50 hover:bg-teal-50 text-teal-700 text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <Edit className="w-3.5 h-3.5" /> Editar
                  </button>
                  <button
                    onClick={() => handleDeleteLesion(lesion.id, lesion.titulo)}
                    className="p-1.5 rounded-lg bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 text-xs transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────────────────
          SUBMÓDULO 3: CONFIGURACIÓN DE REGIONES Y CAPAS DE IMAGEN
         ───────────────────────────────────────────────────────────────────────────── */}
      {activeTab === 'regiones' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {regions.map((region) => (
            <div key={region.id} className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-3 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="text-3xl">{region.icon}</span>
                  <div>
                    <h3 className="font-bold text-slate-800 text-base">{region.name}</h3>
                    <span className="text-xs text-slate-400 italic">{region.nameEn}</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setEditingRegion(region);
                    setRegionForm({ ...region });
                  }}
                  className="p-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold flex items-center gap-1 border border-teal-200/60"
                >
                  <Edit className="w-3.5 h-3.5" /> Configurar
                </button>
              </div>

              <div className="space-y-1 text-xs text-slate-600 font-medium">
                <p><span className="font-bold text-slate-800">Estructuras registradas:</span> {region.structures?.length || 0}</p>
                <p><span className="font-bold text-slate-800">Lesiones catalogadas:</span> {region.injuries?.length || 0}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────────────────
          SUBMÓDULO 4: SIMULACIÓN PACIENTE (SANDBOX INTERACTIVO CON VIÑETITA / POPUP)
         ───────────────────────────────────────────────────────────────────────────── */}
      {activeTab === 'sandbox' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-6">
              <div>
                <h3 className="font-extrabold text-slate-800 text-lg flex items-center gap-2">
                  <Eye className="w-5 h-5 text-teal-600" />
                  Simulador del Muñeco Atlas Paciente
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Haz clic sobre cualquier punto de la imagen para abrir la viñeta informativa y verificar la experiencia del paciente.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-600">Región Anatómica:</span>
                  <select
                    value={selectedRegionId}
                    onChange={(e) => setSelectedRegionId(e.target.value)}
                    className="bg-teal-50 border border-teal-200 text-teal-800 font-bold text-xs rounded-xl px-3 py-2 focus:outline-none"
                  >
                    {regions.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.icon} {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-600">Capa del Atlas:</span>
                  <select
                    value={selectedLayer}
                    onChange={(e) => setSelectedLayer(e.target.value as AnatomyLayer)}
                    className="bg-slate-100 border border-slate-200 text-slate-800 font-bold text-xs rounded-xl px-3 py-2 uppercase focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="skin">Piel (skin)</option>
                    <option value="muscles">Músculos (muscles)</option>
                    <option value="vessels">Vasos (vessels)</option>
                    <option value="nerves">Nervios (nerves)</option>
                    <option value="bones">Huesos (bones)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* MANIQUÍ ANATÓMICO CON OVERLAY */}
              <div className="lg:col-span-7 bg-[#f8faf9] border border-slate-200 rounded-2xl p-4 flex flex-col items-center justify-center relative overflow-hidden shadow-inner min-h-[450px]">
                <div className="relative w-full max-w-[500px] aspect-square rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-md">
                  <img
                    src={selectedRegion?.layers?.[selectedLayer] || '/atlas/placeholder.png'}
                    alt={selectedRegion?.name}
                    className="w-full h-full object-contain"
                  />
                  <AnatomyOverlay
                    structures={selectedRegion?.structures || []}
                    activeLayer={selectedLayer}
                    selectedStructureId={sandboxSelectedStructure?.id}
                    onStructureSelect={(struct) => setSandboxSelectedStructure(struct as AnatomicalStructure | null)}
                    disablePopover
                  />
                </div>
              </div>

              {/* VIÑETITA / TARJETA DE DETALLE CLÍNICO (CARGADA AL HACER CLIC EN UN MÚSCULO/PUNTO) */}
              <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-md flex flex-col justify-between min-h-[450px]">
                {sandboxSelectedStructure ? (
                  <div className="space-y-4 animate-in fade-in zoom-in-95 duration-200">
                    <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                      <div>
                        <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200 text-[10px] font-bold uppercase tracking-wider">
                          {TYPE_LABELS[sandboxSelectedStructure.type] || sandboxSelectedStructure.type}
                        </span>
                        <h4 className="font-extrabold text-slate-800 text-lg mt-1">
                          {sandboxSelectedStructure.name}
                        </h4>
                        <span className="text-xs text-slate-400 italic">
                          ({sandboxSelectedStructure.nameEn})
                        </span>
                      </div>
                      <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-mono rounded-lg border border-slate-200 font-bold">
                        x: {sandboxSelectedStructure.position.x}, y: {sandboxSelectedStructure.position.y}
                      </span>
                    </div>

                    <div className="space-y-3 text-xs text-slate-600">
                      <div>
                        <span className="font-bold text-slate-800 block mb-0.5">Descripción Anatómica:</span>
                        <p className="bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed text-slate-700">
                          {sandboxSelectedStructure.description}
                        </p>
                      </div>

                      {sandboxSelectedStructure.function && (
                        <div>
                          <span className="font-bold text-slate-800 block mb-0.5">Función Principal:</span>
                          <p className="bg-emerald-50/60 p-2.5 rounded-xl border border-emerald-100 text-emerald-900 font-medium">
                            {sandboxSelectedStructure.function}
                          </p>
                        </div>
                      )}

                      {sandboxSelectedStructure.relatedInjuries && sandboxSelectedStructure.relatedInjuries.length > 0 && (
                        <div>
                          <span className="font-bold text-slate-800 block mb-1">Patologías / Lesiones Relacionadas:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {sandboxSelectedStructure.relatedInjuries.map((inj, idx) => (
                              <span key={idx} className="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold border border-rose-200 flex items-center gap-1">
                                <span>🤕</span> {inj}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Botón directo para saltar al Mapeador y editar las coordenadas de este punto */}
                    <div className="pt-3 border-t border-slate-100">
                      <button
                        onClick={() => {
                          handleOpenEditStructureModal(sandboxSelectedStructure);
                          setActiveTab('mapeador');
                        }}
                        className="w-full py-2 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-md shadow-teal-600/20 transition-all"
                      >
                        <Edit className="w-4 h-4" />
                        <span>Editar o Reubicar este Punto en el Mapeador</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center my-auto">
                    <Activity className="w-12 h-12 text-teal-400 mx-auto mb-3 opacity-60 animate-bounce" />
                    <h4 className="font-bold text-slate-700 text-sm">Selecciona un punto en el maniquí</h4>
                    <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                      Haz clic sobre cualquier círculo azul en la imagen del cuerpo para abrir la viñeta informativa de la estructura.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────────────────
          MODAL: NUEVA / EDITAR ESTRUCTURA ANATÓMICA
         ───────────────────────────────────────────────────────────────────────────── */}
      {isEstructuraModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 bg-teal-600 text-white flex items-center justify-between">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                {editingStructure ? 'Editar Punto Anatómico' : 'Nuevo Punto Anatómico en el Atlas'}
              </h3>
              <button onClick={() => setIsEstructuraModalOpen(false)} className="text-teal-100 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStructure} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto custom-scrollbar">
              <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl flex items-center justify-between text-xs text-teal-900 font-semibold">
                <span>Coordenadas del Canvas:</span>
                <span className="font-mono font-bold text-teal-700">X: {structureForm.position?.x}, Y: {structureForm.position?.y}</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nombre en Español *</label>
                  <input
                    type="text"
                    required
                    value={structureForm.name}
                    onChange={(e) => setStructureForm({ ...structureForm, name: e.target.value })}
                    placeholder="Ej. Músculo Trapecio"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nombre en Inglés</label>
                  <input
                    type="text"
                    value={structureForm.nameEn}
                    onChange={(e) => setStructureForm({ ...structureForm, nameEn: e.target.value })}
                    placeholder="Ej. Trapezius"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Capa (Layer)</label>
                  <select
                    value={structureForm.layer}
                    onChange={(e) => setStructureForm({ ...structureForm, layer: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm uppercase font-medium"
                  >
                    <option value="skin">Piel (skin)</option>
                    <option value="muscles">Músculos (muscles)</option>
                    <option value="vessels">Vasos (vessels)</option>
                    <option value="nerves">Nervios (nerves)</option>
                    <option value="bones">Huesos (bones)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tipo de Estructura</label>
                  <select
                    value={structureForm.type}
                    onChange={(e) => setStructureForm({ ...structureForm, type: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm capitalize font-medium"
                  >
                    <option value="muscle">Músculo</option>
                    <option value="bone">Hueso</option>
                    <option value="nerve">Nervio</option>
                    <option value="artery">Arteria</option>
                    <option value="vein">Vena</option>
                    <option value="ligament">Ligamento</option>
                    <option value="tendon">Tendón</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Descripción Anatómica *</label>
                <textarea
                  required
                  rows={2}
                  value={structureForm.description}
                  onChange={(e) => setStructureForm({ ...structureForm, description: e.target.value })}
                  placeholder="Músculo superficial de la región dorsal..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Función Principal</label>
                <input
                  type="text"
                  value={structureForm.function || ''}
                  onChange={(e) => setStructureForm({ ...structureForm, function: e.target.value })}
                  placeholder="Ej. Elevación y rotación de la escápula"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEstructuraModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-teal-600/20"
                >
                  <Save className="w-4 h-4" />
                  Guardar en Firestore
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────────────────
          MODAL: NUEVA / EDITAR LESIÓN
         ───────────────────────────────────────────────────────────────────────────── */}
      {isLesionModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 bg-teal-600 text-white flex items-center justify-between">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                {editingLesion ? 'Editar Lesión Clínica' : 'Nueva Lesión en el Diccionario'}
              </h3>
              <button onClick={() => setIsLesionModalOpen(false)} className="text-teal-100 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLesion} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Título de la Lesión *</label>
                  <input
                    type="text"
                    required
                    value={lesionForm.titulo}
                    onChange={(e) => setLesionForm({ ...lesionForm, titulo: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Zona Corporal *</label>
                  <select
                    value={lesionForm.zona}
                    onChange={(e) => setLesionForm({ ...lesionForm, zona: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm capitalize font-medium"
                  >
                    <option value="cabeza">Cabeza</option>
                    <option value="cuello">Cuello</option>
                    <option value="hombro">Hombro</option>
                    <option value="dorsal">Dorsal</option>
                    <option value="lumbar">Lumbar</option>
                    <option value="cadera">Cadera</option>
                    <option value="rodilla">Rodilla</option>
                    <option value="pie">Pie</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Síntoma Descriptivo *</label>
                <textarea
                  required
                  rows={2}
                  value={lesionForm.sintoma}
                  onChange={(e) => setLesionForm({ ...lesionForm, sintoma: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsLesionModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-md shadow-teal-600/20"
                >
                  Guardar Lesión
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────────────────
          MODAL: CONFIGURACIÓN DE REGIÓN Y CAPAS DE IMÁGENES
         ───────────────────────────────────────────────────────────────────────────── */}
      {editingRegion && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 bg-teal-600 text-white flex items-center justify-between">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Configurar Capas de la Región: {editingRegion.name}
              </h3>
              <button onClick={() => setEditingRegion(null)} className="text-teal-100 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRegionConfig} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nombre en Español *</label>
                  <input
                    type="text"
                    required
                    value={regionForm.name || ''}
                    onChange={(e) => setRegionForm({ ...regionForm, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Icono Emoji</label>
                  <input
                    type="text"
                    value={regionForm.icon || ''}
                    onChange={(e) => setRegionForm({ ...regionForm, icon: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm text-center font-bold"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold text-teal-700 uppercase tracking-wider">URLs de Imágenes por Capa:</h4>
                
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Capa Músculos (muscles)</label>
                  <input
                    type="text"
                    value={regionForm.layers?.muscles || ''}
                    onChange={(e) => setRegionForm({
                      ...regionForm,
                      layers: { ...regionForm.layers, muscles: e.target.value } as any
                    })}
                    placeholder="/atlas/dorsal/front-muscles.png"
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Capa Huesos (bones)</label>
                  <input
                    type="text"
                    value={regionForm.layers?.bones || ''}
                    onChange={(e) => setRegionForm({
                      ...regionForm,
                      layers: { ...regionForm.layers, bones: e.target.value } as any
                    })}
                    placeholder="/atlas/dorsal/front-bones.png"
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Capa Nervios (nerves)</label>
                  <input
                    type="text"
                    value={regionForm.layers?.nerves || ''}
                    onChange={(e) => setRegionForm({
                      ...regionForm,
                      layers: { ...regionForm.layers, nerves: e.target.value } as any
                    })}
                    placeholder="/atlas/dorsal/front-nerves.png"
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Capa Vasos Sanguíneos (vessels)</label>
                  <input
                    type="text"
                    value={regionForm.layers?.vessels || ''}
                    onChange={(e) => setRegionForm({
                      ...regionForm,
                      layers: { ...regionForm.layers, vessels: e.target.value } as any
                    })}
                    placeholder="/atlas/dorsal/front-vessels.png"
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingRegion(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-md shadow-teal-600/20 flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  Guardar Configuración
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAtlasManager;
