// ═══════════════════════════════════════════════════════════════
// ATLAS ANATÓMICO — Base de datos completa de estructuras
// MoveCore Fisio — Tesis 5to Semestre ISTER
// ═══════════════════════════════════════════════════════════════

export type AnatomyLayer = 'skin' | 'muscles' | 'vessels' | 'nerves' | 'bones';
export type BodyView = 'front' | 'back' | 'lateral';
export type StructureType = 'muscle' | 'bone' | 'artery' | 'vein' | 'nerve' | 'ligament' | 'tendon' | 'cartilage' | 'organ' | 'fascia';

export interface AnatomicalStructure {
  id: string;
  name: string;
  nameEn: string;
  layer: AnatomyLayer;
  type: StructureType;
  description: string;
  function?: string;
  position: { x: number; y: number };
  relatedInjuries: string[];
}

export interface AtlasRegion {
  id: string;
  name: string;
  nameEn: string;
  icon: string;
  thumbnail: string;
  views: BodyView[];
  layers: {
    skin: string;
    muscles: string;
    vessels: string;
    nerves: string;
    bones: string;
  };
  structures: AnatomicalStructure[];
  clickAreas: { top: string; left: string; width: string; height: string }[];
  injuries: string[];
}

// ─────────────────────────────────────────────────
// REGIÓN 1: CABEZA Y CARA
// ─────────────────────────────────────────────────
const CABEZA: AtlasRegion = {
  id: 'cabeza',
  name: 'Cabeza y Cara',
  nameEn: 'Head & Face',
  icon: '👤',
  thumbnail: '/atlas/thumbnails/cabeza.png',
  views: ['front', 'lateral'],
  layers: {
    skin: '/atlas/cabeza/front-skin.png',
    muscles: '/atlas/cabeza/front-muscles.png',
    vessels: '/atlas/cabeza/front-vessels.png',
    nerves: '/atlas/cabeza/front-nerves.png',
    bones: '/atlas/cabeza/front-bones.png',
  },
  clickAreas: [{ top: '4%', left: '40%', width: '20%', height: '15%' }],
  injuries: [
    'Cefalea tensional', 'Migraña y Cefaleas', 'Disfunción de la ATM / Mandíbula',
    'Dolor de cabeza', 'Vértigo y Mareo de origen cervical', 'Neuralgia de Arnold',
    'Parálisis facial de Bell', 'Neuralgia del Trigémino', 'Arteritis de células gigantes / Temporal',
    'Bruxismo y Trismo mandibular'
  ],
  structures: [
    // ── MÚSCULOS DE LA CABEZA Y CARA ──
    { id: 'frontal', name: 'Músculo Frontal', nameEn: 'Frontalis', layer: 'muscles', type: 'muscle', description: 'Músculo de la frente que permite elevar las cejas.', function: 'Elevación de las cejas', position: { x: 500, y: 120 }, relatedInjuries: ['Cefalea tensional', 'Fatiga ocular / Asthenopia', 'Sobrecarga miofascial frontal', 'Parálisis facial periférica (Bell)'] },
    { id: 'temporal', name: 'Músculo Temporal', nameEn: 'Temporalis', layer: 'muscles', type: 'muscle', description: 'Músculo potente de la masticación ubicado en la fosa temporal.', function: 'Cierre mandibular', position: { x: 220, y: 250 }, relatedInjuries: ['Disfunción de la ATM / Mandíbula', 'Cefalea tensional', 'Bruxismo nocturno', 'Puntos gatillo temporales'] },

    // ── NERVIOS DE LA CABEZA Y CARA ──
    { id: 'trigemino', name: 'Nervio Trigémino (V)', nameEn: 'Trigeminal Nerve', layer: 'nerves', type: 'nerve', description: 'Principal nervio sensitivo de la cara.', function: 'Sensibilidad facial, masticación', position: { x: 250, y: 380 }, relatedInjuries: ['Neuralgia del Trigémino (V1, V2, V3)', 'Dolor de cabeza y cara', 'Cefalea en racimos', 'Disestesia / Entumecimiento facial'] },
    { id: 'facial-nerve', name: 'Nervio Facial (VII)', nameEn: 'Facial Nerve', layer: 'nerves', type: 'nerve', description: 'Controla los músculos de la expresión facial.', function: 'Inervación motora de la cara', position: { x: 220, y: 450 }, relatedInjuries: ['Parálisis facial de Bell (periférica)', 'Espasmo hemifacial', 'Asimetría en la expresión facial', 'Paresia post-viral del nervio facial'] },

    // ── SISTEMA CARDIOVASCULAR (VASOS SANGUÍNEOS) ──
    { id: 'temporal-superficial', name: 'A. Temporal Superficial', nameEn: 'Superficial Temporal Artery', layer: 'vessels', type: 'artery', description: 'Rama terminal de la carótida externa.', position: { x: 200, y: 220 }, relatedInjuries: ['Arteritis de células gigantes / Arteritis temporal', 'Migraña y Cefaleas pulsátiles', 'Cefalea tensional vascular'] },
    { id: 'facial-artery', name: 'Arteria Facial', nameEn: 'Facial Artery', layer: 'vessels', type: 'artery', description: 'Irriga la cara.', position: { x: 350, y: 600 }, relatedInjuries: ['Isquemia o insuficiencia arterial facial', 'Vasospasmo facial', 'Hematoma / Aneurisma facial post-traumático'] },

    // ── HUESOS DE LA CABEZA Y CARA ──
    { id: 'frontal-bone', name: 'Hueso Frontal', nameEn: 'Frontal Bone', layer: 'bones', type: 'bone', description: 'Forma la frente y parte superior de las órbitas.', position: { x: 500, y: 150 }, relatedInjuries: ['Dolor de cabeza', 'Fractura del hueso frontal', 'Sinusitis frontal', 'Osteítis / Dolor periostico frontal'] },
    { id: 'parietal', name: 'Hueso Parietal', nameEn: 'Parietal Bone', layer: 'bones', type: 'bone', description: 'Par de huesos que forman el techo del cráneo.', position: { x: 300, y: 100 }, relatedInjuries: ['Traumatismo craneoencefálico leve (TCE)', 'Fractura parietal', 'Cefalohematoma o Cefalea sutural'] },
  ],
};

const CUELLO: AtlasRegion = {
  id: 'cuello', name: 'Cuello / Cervical', nameEn: 'Neck / Cervical', icon: '💆',
  thumbnail: '/atlas/thumbnails/cuello.png', views: ['front', 'back', 'lateral'],
  layers: { skin: '/atlas/cuello/front-skin.png', muscles: '/atlas/cuello/front-muscles.png', vessels: '/atlas/cuello/front-vessels.png', nerves: '/atlas/cuello/front-nerves.png', bones: '/atlas/cuello/front-bones.png' },
  clickAreas: [{ top: '19%', left: '42%', width: '16%', height: '7%' }],
  injuries: ['Cervicalgia', 'Dolor cervical', 'Hernia discal cervical', 'Latigazo cervical', 'Protrusión discal cervical', 'Tortícolis'],
  structures: [
    { id: 'ecm', name: 'Esternocleidomastoideo', nameEn: 'Sternocleidomastoid', layer: 'muscles', type: 'muscle', description: 'Músculo largo del esternón al proceso mastoideo.', function: 'Flexión lateral y rotación de la cabeza', position: { x: 300, y: 400 }, relatedInjuries: ['Tortícolis', 'Cervicalgia'] },
    { id: 'trapecio-sup', name: 'Trapecio Superior', nameEn: 'Upper Trapezius', layer: 'muscles', type: 'muscle', description: 'Porción superior del trapecio.', function: 'Elevación del hombro, extensión cervical', position: { x: 250, y: 550 }, relatedInjuries: ['Cervicalgia', 'Dolor cervical'] },
    { id: 'atlas-c1', name: 'Atlas (C1)', nameEn: 'Atlas (C1)', layer: 'bones', type: 'bone', description: 'Primera vértebra cervical.', function: 'Flexión/extensión de la cabeza', position: { x: 500, y: 180 }, relatedInjuries: ['Cervicalgia'] },
    { id: 'axis-c2', name: 'Axis (C2)', nameEn: 'Axis (C2)', layer: 'bones', type: 'bone', description: 'Segunda vértebra cervical con proceso odontoides.', function: 'Rotación de la cabeza', position: { x: 500, y: 250 }, relatedInjuries: ['Cervicalgia'] },
    { id: 'carotida-comun', name: 'A. Carótida Común', nameEn: 'Common Carotid Artery', layer: 'vessels', type: 'artery', description: 'Arteria principal del cuello.', position: { x: 400, y: 400 }, relatedInjuries: [] },
    { id: 'yugular-interna', name: 'V. Yugular Interna', nameEn: 'Internal Jugular Vein', layer: 'vessels', type: 'vein', description: 'Vena principal de drenaje.', position: { x: 350, y: 420 }, relatedInjuries: [] },
    { id: 'plexo-cervical', name: 'Plexo Cervical', nameEn: 'Cervical Plexus', layer: 'nerves', type: 'nerve', description: 'Red nerviosa C1-C4.', function: 'Inervación del cuello', position: { x: 300, y: 350 }, relatedInjuries: ['Cervicalgia', 'Dolor cervical'] },
    { id: 'accesorio-espinal', name: 'Nervio Accesorio (XI)', nameEn: 'Accessory Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva el ECM y el trapecio.', function: 'Rotación de la cabeza', position: { x: 220, y: 380 }, relatedInjuries: ['Tortícolis'] },

    // === NUEVOS VASOS (IMAGEN 1) ===

    // === NUEVOS MÚSCULOS Y TRIÁNGULOS (IMAGEN 2) ===

    // === NUEVOS NERVIOS (IMAGEN 3) ===

    // === NUEVOS HUESOS (IMAGEN 4) ===
  ],
};

const HOMBRO: AtlasRegion = {
  id: 'hombro', name: 'Hombro', nameEn: 'Shoulder', icon: '💪',
  thumbnail: '/atlas/thumbnails/hombro.png', views: ['front', 'back', 'lateral'],
  layers: { skin: '/atlas/hombro/front-skin.png', muscles: '/atlas/hombro/front-muscles.png', vessels: '/atlas/hombro/front-vessels.png', nerves: '/atlas/hombro/front-nerves.png', bones: '/atlas/hombro/front-bones.png' },
  clickAreas: [
    { top: '18%', left: '32%', width: '12%', height: '12%' },
    { top: '18%', left: '56%', width: '12%', height: '12%' }
  ],
  injuries: ['Artrosis de hombro', 'Bursitis subacromial', 'Dolor de hombro', 'Hombro congelado', 'Luxación de hombro', 'Rotura del manguito rotador', 'Síndrome subacromial', 'Tendinitis del supraespinoso'],
  structures: [
    { id: 'deltoides', name: 'Deltoides', nameEn: 'Deltoid', layer: 'muscles', type: 'muscle', description: 'Músculo triangular que cubre el hombro.', function: 'Abducción del brazo', position: { x: 250, y: 300 }, relatedInjuries: ['Dolor de hombro'] },
    { id: 'supraespinoso', name: 'Supraespinoso', nameEn: 'Supraspinatus', layer: 'muscles', type: 'muscle', description: 'Músculo del manguito rotador.', function: 'Inicio de la abducción', position: { x: 550, y: 180 }, relatedInjuries: ['Tendinitis del supraespinoso', 'Rotura del manguito rotador'] },
    { id: 'clavicula', name: 'Clavícula', nameEn: 'Clavicle', layer: 'bones', type: 'bone', description: 'Conecta esternón con escápula.', position: { x: 350, y: 150 }, relatedInjuries: [] },
    { id: 'escapula', name: 'Escápula', nameEn: 'Scapula', layer: 'bones', type: 'bone', description: 'Hueso plano triangular posterior.', position: { x: 700, y: 350 }, relatedInjuries: [] },
    { id: 'axilar-artery', name: 'A. Axilar', nameEn: 'Axillary Artery', layer: 'vessels', type: 'artery', description: 'Arteria principal del hombro.', position: { x: 380, y: 450 }, relatedInjuries: [] },
    { id: 'axilar-nerve', name: 'N. Axilar', nameEn: 'Axillary Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva deltoides y redondo menor (C5-C6).', function: 'Abducción del brazo', position: { x: 814, y: 250 }, relatedInjuries: ['Luxación de hombro'] },
    { id: 'supraescapular-nerve', name: 'N. Supraescapular', nameEn: 'Suprascapular Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva supraespinoso e infraespinoso.', position: { x: 600, y: 220 }, relatedInjuries: ['Rotura del manguito rotador'] },

    // === NUEVOS HUESOS (IMAGENES HOMBRO) ===

    // === NUEVOS MÚSCULOS (IMAGENES HOMBRO) ===

    // === NUEVOS VASOS (IMAGENES HOMBRO) ===
    { id: 'arteria-toracica-superior', name: 'Arteria Torácica Superior', nameEn: 'Superior Thoracic Artery', layer: 'vessels', type: 'artery', description: 'Rama de la primera porción de la arteria axilar.', position: { x: 500, y: 350 }, relatedInjuries: [] },

    // === NUEVOS NERVIOS (IMAGENES HOMBRO) ===

    // === ESTRUCTURAS DE PLEXO BRAQUIAL Y LIGAMENTOS/TENDONES (NUEVA IMAGEN) ===

  ],
};

const CODO: AtlasRegion = {
  id: 'codo', name: 'Codo', nameEn: 'Elbow', icon: '💪',
  thumbnail: '/atlas/thumbnails/codo.png', views: ['front', 'lateral'],
  layers: { skin: '/atlas/codo/front-skin.png', muscles: '/atlas/codo/front-muscles.png', vessels: '/atlas/codo/front-vessels.png', nerves: '/atlas/codo/front-nerves.png', bones: '/atlas/codo/front-bones.png' },
  clickAreas: [
    { top: '32%', left: '30%', width: '12%', height: '12%' },
    { top: '32%', left: '58%', width: '12%', height: '12%' }
  ],
  injuries: ['Bursitis de codo', 'Dolor de codo', 'Epicondilitis (codo de tenista)', 'Epitrocleitis (codo de golfista)', 'Fractura de codo'],
  structures: [
    { id: 'biceps', name: 'Bíceps Braquial', nameEn: 'Biceps Brachii', layer: 'muscles', type: 'muscle', description: 'Músculo de dos cabezas del brazo anterior.', function: 'Flexión del codo, supinación', position: { x: 450, y: 200 }, relatedInjuries: [] },
    { id: 'triceps', name: 'Tríceps Braquial', nameEn: 'Triceps Brachii', layer: 'muscles', type: 'muscle', description: 'Músculo de tres cabezas posterior.', function: 'Extensión del codo', position: { x: 600, y: 220 }, relatedInjuries: [] },
    { id: 'epicondilo', name: 'Epicóndilo Lateral', nameEn: 'Lateral Epicondyle', layer: 'bones', type: 'bone', description: 'Prominencia ósea lateral del húmero.', position: { x: 320, y: 350 }, relatedInjuries: ['Epicondilitis (codo de tenista)'] },
    { id: 'epitroclea', name: 'Epitróclea', nameEn: 'Medial Epicondyle', layer: 'bones', type: 'bone', description: 'Prominencia ósea medial.', position: { x: 650, y: 350 }, relatedInjuries: ['Epitrocleitis (codo de golfista)'] },
    { id: 'cubital-nerve', name: 'N. Cubital', nameEn: 'Ulnar Nerve', layer: 'nerves', type: 'nerve', description: 'Pasa por el canal cubital (hueso de la risa).', function: 'Sensibilidad 4to-5to dedo', position: { x: 680, y: 380 }, relatedInjuries: ['Epitrocleitis (codo de golfista)'] },
    { id: 'radial-nerve-codo', name: 'N. Radial', nameEn: 'Radial Nerve', layer: 'nerves', type: 'nerve', description: 'Pasa por el canal radial.', function: 'Extensión de muñeca y dedos', position: { x: 300, y: 360 }, relatedInjuries: ['Epicondilitis (codo de tenista)'] },
    { id: 'braquial-artery', name: 'A. Braquial', nameEn: 'Brachial Artery', layer: 'vessels', type: 'artery', description: 'Arteria principal del brazo.', position: { x: 480, y: 350 }, relatedInjuries: [] },
  ],
};

const MUNECA: AtlasRegion = {
  id: 'muneca', name: 'Muñeca y Manos', nameEn: 'Wrist & Hands', icon: '✋',
  thumbnail: '/atlas/thumbnails/muneca.png', views: ['front', 'back'],
  layers: { skin: '/atlas/muneca/front-skin.png', muscles: '/atlas/muneca/front-muscles.png', vessels: '/atlas/muneca/front-vessels.png', nerves: '/atlas/muneca/front-nerves.png', bones: '/atlas/muneca/front-bones.png' },
  clickAreas: [
    { top: '42%', left: '28%', width: '12%', height: '15%' },
    { top: '42%', left: '60%', width: '12%', height: '15%' }
  ],
  injuries: ['Artrosis del pulgar o Rizartrosis', 'Dedo en gatillo - dedo en resorte', 'Dolor de muñeca', 'Fractura de muñeca', 'Ganglión de muñeca o Quiste sinovial', 'Otras lesiones de muñeca y mano', 'Síndrome de Dupuytren', 'Síndrome de túnel carpiano', 'Tendinitis de Quervain'],
  structures: [
    { id: 'flex-digitorum', name: 'Flexor Digital Superficial', nameEn: 'Flexor Digitorum Superficialis', layer: 'muscles', type: 'muscle', description: 'Flexor de los dedos 2-5.', function: 'Flexión de falanges medias', position: { x: 500, y: 150 }, relatedInjuries: ['Dedo en gatillo - dedo en resorte'] },
    { id: 'abductor-pulgar', name: 'Abductor Largo del Pulgar', nameEn: 'Abductor Pollicis Longus', layer: 'muscles', type: 'muscle', description: 'Abduce el pulgar.', function: 'Abducción del pulgar', position: { x: 300, y: 250 }, relatedInjuries: ['Tendinitis de Quervain'] },
    { id: 'escafoides', name: 'Escafoides', nameEn: 'Scaphoid', layer: 'bones', type: 'bone', description: 'Hueso del carpo más frecuentemente fracturado.', position: { x: 380, y: 250 }, relatedInjuries: ['Fractura de muñeca'] },
    { id: 'trapecio-hueso', name: 'Trapecio', nameEn: 'Trapezium', layer: 'bones', type: 'bone', description: 'Articula con el 1er metacarpiano.', position: { x: 300, y: 320 }, relatedInjuries: ['Artrosis del pulgar o Rizartrosis'] },
    { id: 'mediano-tunel', name: 'N. Mediano (Túnel Carpiano)', nameEn: 'Median Nerve', layer: 'nerves', type: 'nerve', description: 'Pasa por el túnel del carpo.', function: 'Sensibilidad dedos 1-3', position: { x: 480, y: 220 }, relatedInjuries: ['Síndrome de túnel carpiano'] },
    { id: 'cubital-muneca', name: 'N. Cubital', nameEn: 'Ulnar Nerve', layer: 'nerves', type: 'nerve', description: 'Pasa por el canal de Guyon.', function: 'Sensibilidad 5to dedo', position: { x: 600, y: 220 }, relatedInjuries: [] },
    { id: 'radial-artery-wrist', name: 'A. Radial', nameEn: 'Radial Artery', layer: 'vessels', type: 'artery', description: 'Palpable en la muñeca.', position: { x: 350, y: 200 }, relatedInjuries: [] },
  ],
};

const DORSAL: AtlasRegion = {
  id: 'dorsal', name: 'Espalda / Dorsal', nameEn: 'Back / Thoracic', icon: '🔙',
  thumbnail: '/atlas/thumbnails/dorsal.png', views: ['back'],
  layers: { skin: '/atlas/dorsal/front-skin.png', muscles: '/atlas/dorsal/front-muscles.png', vessels: '/atlas/dorsal/front-vessels.png', nerves: '/atlas/dorsal/front-nerves.png', bones: '/atlas/dorsal/front-bones.png' },
  clickAreas: [{ top: '26%', left: '40%', width: '20%', height: '16%' }],
  injuries: ['Contractura muscular dorsal', 'Dolor dorsal', 'Dorsalgia', 'Escoliosis', 'Hernia discal dorsal'],
  structures: [
    { id: 'dorsal-ancho', name: 'Dorsal Ancho', nameEn: 'Latissimus Dorsi', layer: 'muscles', type: 'muscle', description: 'El músculo más ancho del cuerpo.', function: 'Aducción y extensión del brazo', position: { x: 300, y: 550 }, relatedInjuries: ['Dolor dorsal'] },
    { id: 'trapecio-medio', name: 'Trapecio Medio', nameEn: 'Middle Trapezius', layer: 'muscles', type: 'muscle', description: 'Porción media entre escápulas.', function: 'Retracción escapular', position: { x: 500, y: 250 }, relatedInjuries: ['Dorsalgia', 'Contractura muscular dorsal'] },
    { id: 'vertebras-t1-t12', name: 'Vértebras T1-T12', nameEn: 'Thoracic Vertebrae', layer: 'bones', type: 'bone', description: '12 vértebras torácicas.', position: { x: 500, y: 350 }, relatedInjuries: ['Hernia discal dorsal', 'Escoliosis'] },
    { id: 'costillas', name: 'Costillas (1-12)', nameEn: 'Ribs', layer: 'bones', type: 'bone', description: '12 pares de huesos de la caja torácica.', position: { x: 300, y: 400 }, relatedInjuries: [] },
    { id: 'nervios-intercostales', name: 'N. Intercostales', nameEn: 'Intercostal Nerves', layer: 'nerves', type: 'nerve', description: 'Nervios de la pared torácica.', position: { x: 280, y: 420 }, relatedInjuries: ['Dolor dorsal'] },
    { id: 'aorta-toracica', name: 'Aorta Torácica', nameEn: 'Thoracic Aorta', layer: 'vessels', type: 'artery', description: 'Segmento torácico de la aorta.', position: { x: 520, y: 450 }, relatedInjuries: [] },
  ],
};

const LUMBAR: AtlasRegion = {
  id: 'lumbar', name: 'Lumbar / Espalda Baja', nameEn: 'Lumbar / Lower Back', icon: '🧍',
  thumbnail: '/atlas/thumbnails/lumbar.png', views: ['back', 'lateral'],
  layers: { skin: '/atlas/lumbar/front-skin.png', muscles: '/atlas/lumbar/front-muscles.png', vessels: '/atlas/lumbar/front-vessels.png', nerves: '/atlas/lumbar/front-nerves.png', bones: '/atlas/lumbar/front-bones.png' },
  clickAreas: [{ top: '42%', left: '40%', width: '20%', height: '12%' }],
  injuries: ['Ciática', 'Discopatía degenerativa', 'Dolor lumbar', 'Espondilolistesis', 'Hernia discal lumbar', 'Lumbalgia', 'Protrusión discal', 'Síndrome facetario'],
  structures: [
    { id: 'erector-lumbar', name: 'Erector de la Columna (Lumbar)', nameEn: 'Erector Spinae', layer: 'muscles', type: 'muscle', description: 'Grupo muscular extensor lumbar.', function: 'Extensión de la columna', position: { x: 560, y: 195 }, relatedInjuries: ['Lumbalgia', 'Dolor lumbar'] },
    { id: 'cuadrado-lumbar', name: 'Cuadrado Lumbar', nameEn: 'Quadratus Lumborum', layer: 'muscles', type: 'muscle', description: 'Músculo profundo abdominal posterior.', function: 'Flexión lateral, estabilización', position: { x: 236, y: 337 }, relatedInjuries: ['Lumbalgia', 'Dolor lumbar'] },
    { id: 'vertebras-l1-l5', name: 'Vértebras L1-L5', nameEn: 'Lumbar Vertebrae', layer: 'bones', type: 'bone', description: 'Las 5 vértebras más grandes.', position: { x: 500, y: 300 }, relatedInjuries: ['Hernia discal lumbar', 'Espondilolistesis', 'Protrusión discal'] },
    { id: 'sacro', name: 'Sacro', nameEn: 'Sacrum', layer: 'bones', type: 'bone', description: 'Hueso triangular de 5 vértebras fusionadas.', position: { x: 500, y: 650 }, relatedInjuries: [] },
    { id: 'nervio-ciatico-origin', name: 'Raíces del Ciático', nameEn: 'Sciatic Nerve Roots', layer: 'nerves', type: 'nerve', description: 'Raíces L4-S3 del nervio ciático.', function: 'Inervación del miembro inferior', position: { x: 450, y: 550 }, relatedInjuries: ['Ciática', 'Hernia discal lumbar'] },
    { id: 'plexo-lumbar', name: 'Plexo Lumbar', nameEn: 'Lumbar Plexus', layer: 'nerves', type: 'nerve', description: 'Red nerviosa L1-L4.', position: { x: 350, y: 400 }, relatedInjuries: ['Ciática', 'Lumbalgia'] },
    { id: 'aorta-abdominal', name: 'Aorta Abdominal', nameEn: 'Abdominal Aorta', layer: 'vessels', type: 'artery', description: 'Aorta en el abdomen.', position: { x: 480, y: 350 }, relatedInjuries: [] },
  ],
};

const CADERA: AtlasRegion = {
  id: 'cadera', name: 'Cadera y Pierna', nameEn: 'Hip & Pelvis', icon: '🦴',
  thumbnail: '/atlas/thumbnails/cadera.png', views: ['front', 'back', 'lateral'],
  layers: { skin: '/atlas/cadera/front-skin.png', muscles: '/atlas/cadera/front-muscles.png', vessels: '/atlas/cadera/front-vessels.png', nerves: '/atlas/cadera/front-nerves.png', bones: '/atlas/cadera/front-bones.png' },
  clickAreas: [{ top: '48%', left: '38%', width: '24%', height: '16%' }],
  injuries: ['Artrosis de cadera', 'Dismetría o pierna corta', 'Dolor de cadera', 'Necrosis avascular de la cadera', 'Pubalgia', 'Otras lesiones de cadera, pelvis y pierna', 'Pinzamiento femoroacetabular', 'Prótesis de cadera', 'Rotura de fibras de aductor', 'Rotura de fibras de isquiotibial', 'Rotura de fibras de recto anterior del cuádriceps', 'Sacroileitis', 'Síndrome piramidal', 'Tendinitis del psoas', 'Trocanteritis - Bursitis trocanterea'],
  structures: [
    { id: 'gluteo-mayor', name: 'Glúteo Mayor', nameEn: 'Gluteus Maximus', layer: 'muscles', type: 'muscle', description: 'El músculo más grande del cuerpo.', function: 'Extensión de la cadera', position: { x: 650, y: 300 }, relatedInjuries: ['Dolor de cadera'] },
    { id: 'gluteo-medio', name: 'Glúteo Medio', nameEn: 'Gluteus Medius', layer: 'muscles', type: 'muscle', description: 'Abductor principal de la cadera.', function: 'Abducción, estabilización pélvica', position: { x: 250, y: 220 }, relatedInjuries: ['Trocanteritis - Bursitis trocanterea'] },
    { id: 'pelvis', name: 'Hueso Coxal', nameEn: 'Hip Bone', layer: 'bones', type: 'bone', description: 'Formado por ilion, isquion y pubis.', position: { x: 400, y: 200 }, relatedInjuries: [] },
    { id: 'femur-proximal', name: 'Fémur Proximal', nameEn: 'Proximal Femur', layer: 'bones', type: 'bone', description: 'Cabeza del fémur.', position: { x: 380, y: 350 }, relatedInjuries: ['Necrosis avascular de la cadera', 'Artrosis de cadera'] },
    { id: 'nervio-ciatico', name: 'Nervio Ciático', nameEn: 'Sciatic Nerve', layer: 'nerves', type: 'nerve', description: 'El nervio más largo del cuerpo.', function: 'Inervación de toda la pierna', position: { x: 550, y: 420 }, relatedInjuries: ['Ciática', 'Síndrome piramidal'] },
    { id: 'nervio-obturador', name: 'N. Obturador', nameEn: 'Obturator Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva los aductores.', position: { x: 450, y: 450 }, relatedInjuries: ['Pubalgia'] },
    { id: 'femoral-artery', name: 'A. Femoral', nameEn: 'Femoral Artery', layer: 'vessels', type: 'artery', description: 'Arteria principal del miembro inferior.', position: { x: 400, y: 420 }, relatedInjuries: [] },
  ],
};

const RODILLA: AtlasRegion = {
  id: 'rodilla', name: 'Rodilla', nameEn: 'Knee', icon: '🦵',
  thumbnail: '/atlas/thumbnails/rodilla.png', views: ['front', 'back', 'lateral'],
  layers: { skin: '/atlas/rodilla/front-skin.png', muscles: '/atlas/rodilla/front-muscles.png', vessels: '/atlas/rodilla/front-vessels.png', nerves: '/atlas/rodilla/front-nerves.png', bones: '/atlas/rodilla/front-bones.png' },
  clickAreas: [
    { top: '63%', left: '44%', width: '5%', height: '8%' },
    { top: '63%', left: '51%', width: '5%', height: '8%' }
  ],
  injuries: ['Artrosis de rodilla', 'Condromalacia rotuliana', 'Dolor de rodilla', 'Esguince de ligamento lateral', 'Lesión de ligamento cruzado anterior', 'Lesión de ligamento cruzado posterior', 'Lesión de menisco', 'Rotura de ligamento lateral', 'Síndrome de banda iliotibial', 'Tendinitis rotuliana'],
  structures: [
    { id: 'cuadriceps', name: 'Cuádriceps Femoral', nameEn: 'Quadriceps', layer: 'muscles', type: 'muscle', description: 'Grupo de 4 músculos, el más potente del cuerpo.', function: 'Extensión de la rodilla', position: { x: 450, y: 150 }, relatedInjuries: ['Dolor de rodilla'] },
    { id: 'vasto-medial', name: 'Vasto Medial', nameEn: 'Vastus Medialis', layer: 'muscles', type: 'muscle', description: 'Estabilizador medial de la rótula.', function: 'Extensión, estabilización rotuliana', position: { x: 580, y: 300 }, relatedInjuries: ['Condromalacia rotuliana'] },
    { id: 'rotula', name: 'Rótula', nameEn: 'Patella', layer: 'bones', type: 'bone', description: 'Hueso sesamoideo más grande.', position: { x: 480, y: 420 }, relatedInjuries: ['Condromalacia rotuliana'] },
    { id: 'femur-distal', name: 'Fémur Distal', nameEn: 'Distal Femur', layer: 'bones', type: 'bone', description: 'Cóndilos femorales.', position: { x: 500, y: 250 }, relatedInjuries: [] },
    { id: 'poplitea-artery', name: 'A. Poplítea', nameEn: 'Popliteal Artery', layer: 'vessels', type: 'artery', description: 'Arteria de la fosa poplítea.', position: { x: 547, y: 331 }, relatedInjuries: [] },
    { id: 'peroneo-comun', name: 'N. Peroneo Común', nameEn: 'Common Peroneal Nerve', layer: 'nerves', type: 'nerve', description: 'Rama del ciático, vulnerable.', function: 'Dorsiflexión del pie', position: { x: 280, y: 550 }, relatedInjuries: [] },
  ],
};

const TOBILLO: AtlasRegion = {
  id: 'tobillo', name: 'Tobillo y Pantorrilla', nameEn: 'Ankle & Calf', icon: '🦵',
  thumbnail: '/atlas/thumbnails/tobillo.png', views: ['front', 'lateral'],
  layers: { skin: '/atlas/tobillo/front-skin.png', muscles: '/atlas/tobillo/front-muscles.png', vessels: '/atlas/tobillo/front-vessels.png', nerves: '/atlas/tobillo/front-nerves.png', bones: '/atlas/tobillo/front-bones.png' },
  clickAreas: [
    { top: '74%', left: '44%', width: '5%', height: '11%' },
    { top: '74%', left: '51%', width: '5%', height: '11%' }
  ],
  injuries: ['Dolor de tobillo', 'Esguince de tobillo', 'Fracturas de peroné', 'Fracturas de tibia', 'Tendinitis de Aquiles', 'Rotura del tendón de Aquiles'],
  structures: [
    { id: 'gastrocnemio', name: 'Gastrocnemio', nameEn: 'Gastrocnemius', layer: 'muscles', type: 'muscle', description: 'Gemelos de la pantorrilla.', function: 'Flexión plantar', position: { x: 500, y: 200 }, relatedInjuries: [] },
    { id: 'soleo', name: 'Sóleo', nameEn: 'Soleus', layer: 'muscles', type: 'muscle', description: 'Músculo profundo de la pantorrilla.', function: 'Flexión plantar postural', position: { x: 520, y: 350 }, relatedInjuries: [] },
    { id: 'maleolo-medial', name: 'Maléolo Medial', nameEn: 'Medial Malleolus', layer: 'bones', type: 'bone', description: 'Prominencia medial del tobillo.', position: { x: 550, y: 650 }, relatedInjuries: ['Fracturas de tibia'] },
    { id: 'maleolo-lateral', name: 'Maléolo Lateral', nameEn: 'Lateral Malleolus', layer: 'bones', type: 'bone', description: 'Prominencia lateral del tobillo.', position: { x: 350, y: 650 }, relatedInjuries: ['Fracturas de peroné', 'Esguince de tobillo'] },
    { id: 'tibial-nerve-tob', name: 'N. Tibial Posterior', nameEn: 'Post. Tibial Nerve', layer: 'nerves', type: 'nerve', description: 'Posterior al maléolo medial.', position: { x: 580, y: 680 }, relatedInjuries: [] },
    { id: 'dorsalis-pedis', name: 'A. Dorsal del Pie', nameEn: 'Dorsalis Pedis', layer: 'vessels', type: 'artery', description: 'Palpable en el dorso del pie.', position: { x: 420, y: 750 }, relatedInjuries: [] },
  ],
};

const PIE: AtlasRegion = {
  id: 'pie', name: 'Pie', nameEn: 'Foot', icon: '🦶',
  thumbnail: '/atlas/thumbnails/pie.png', views: ['front', 'lateral'],
  layers: { skin: '/atlas/pie/front-skin.png', muscles: '/atlas/pie/front-muscles.png', vessels: '/atlas/pie/front-vessels.png', nerves: '/atlas/pie/front-nerves.png', bones: '/atlas/pie/front-bones.png' },
  clickAreas: [
    { top: '85%', left: '43%', width: '6%', height: '6%' },
    { top: '85%', left: '51%', width: '6%', height: '6%' }
  ],
  injuries: ['Dedo en martillo', 'Dedos en garra', 'Dolor de pies', 'Espolón calcáneo', 'Fascitis plantar', 'Fractura de calcáneo', 'Fracturas de pie', 'Fracturas por estrés', 'Gota', 'Hallux Valgus - Juanete', 'Metatarsalgia', 'Neuroma de Morton', 'Pie cavo', 'Pie plano', 'Síndrome de Sever', 'Síndrome de túnel del tarso'],
  structures: [
    { id: 'fascia-plantar', name: 'Fascia Plantar', nameEn: 'Plantar Fascia', layer: 'muscles', type: 'fascia', description: 'Banda fibrosa de la planta.', function: 'Soporte del arco', position: { x: 472, y: 540 }, relatedInjuries: ['Fascitis plantar', 'Espolón calcáneo'] },
    { id: 'abductor-hallucis', name: 'Abductor del Hallux', nameEn: 'Abductor Hallucis', layer: 'muscles', type: 'muscle', description: 'Músculo medial plantar.', function: 'Abducción del dedo gordo', position: { x: 320, y: 450 }, relatedInjuries: ['Hallux Valgus - Juanete'] },
    { id: 'calcaneo-pie', name: 'Calcáneo', nameEn: 'Calcaneus', layer: 'bones', type: 'bone', description: 'Hueso del talón.', position: { x: 460, y: 202 }, relatedInjuries: ['Fractura de calcáneo', 'Espolón calcáneo', 'Síndrome de Sever'] },
    { id: 'metatarsianos', name: 'Metatarsianos', nameEn: 'Metatarsals', layer: 'bones', type: 'bone', description: '5 huesos del antepié.', position: { x: 500, y: 450 }, relatedInjuries: ['Metatarsalgia', 'Fracturas de pie', 'Fracturas por estrés'] },
    { id: 'morton-nerve', name: 'N. Digital Plantar', nameEn: 'Interdigital Nerve', layer: 'nerves', type: 'nerve', description: 'Nervio entre metatarsianos.', position: { x: 520, y: 520 }, relatedInjuries: ['Neuroma de Morton'] },
    { id: 'tibial-plantar', name: 'N. Plantares', nameEn: 'Plantar Nerves', layer: 'nerves', type: 'nerve', description: 'Ramas terminales del tibial.', position: { x: 450, y: 380 }, relatedInjuries: ['Síndrome de túnel del tarso'] },
    { id: 'plantar-artery', name: 'A. Plantares', nameEn: 'Plantar Arteries', layer: 'vessels', type: 'artery', description: 'Irrigan la planta.', position: { x: 480, y: 420 }, relatedInjuries: [] },
  ],
};

// ═══════════════════════════════════════════════════
// EXPORTACIÓN PRINCIPAL
// ═══════════════════════════════════════════════════

export const ATLAS_REGIONS: AtlasRegion[] = [
  CABEZA, CUELLO, HOMBRO, CODO, MUNECA, DORSAL, LUMBAR, CADERA, RODILLA, TOBILLO, PIE,
];

export const getAllStructures = () =>
  ATLAS_REGIONS.flatMap(region =>
    region.structures.map(struct => ({ ...struct, regionId: region.id, regionName: region.name }))
  );

export const searchStructures = (query: string) => {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return getAllStructures().filter(s =>
    s.name.toLowerCase().includes(q) || s.nameEn.toLowerCase().includes(q) || s.type.toLowerCase().includes(q)
  );
};

export const getRegionById = (id: string) => ATLAS_REGIONS.find(r => r.id === id);
