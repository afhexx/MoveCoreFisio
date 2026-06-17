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
  position: { top: string; left: string };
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
  clickArea: { top: string; left: string; width: string; height: string };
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
  clickArea: { top: '3%', left: '42%', width: '16%', height: '10%' },
  injuries: ['Cefalea tensional', 'Migraña y Cefaleas', 'Disfunción de la ATM / Mandíbula', 'Dolor de cabeza', 'Vértigo y Mareo de origen cervical', 'Neuralgia de Arnold'],
  structures: [
    { id: 'frontal', name: 'Músculo Frontal', nameEn: 'Frontalis', layer: 'muscles', type: 'muscle', description: 'Músculo de la frente que permite elevar las cejas.', function: 'Elevación de las cejas', position: { top: '12%', left: '50%' }, relatedInjuries: ['Cefalea tensional'] },
    { id: 'temporal', name: 'Músculo Temporal', nameEn: 'Temporalis', layer: 'muscles', type: 'muscle', description: 'Músculo potente de la masticación ubicado en la fosa temporal.', function: 'Cierre mandibular', position: { top: '25%', left: '22%' }, relatedInjuries: ['Disfunción de la ATM / Mandíbula', 'Cefalea tensional'] },
    { id: 'masetero', name: 'Músculo Masetero', nameEn: 'Masseter', layer: 'muscles', type: 'muscle', description: 'Músculo cuadrilátero de la masticación, el más superficial.', function: 'Elevación de la mandíbula', position: { top: '55%', left: '28%' }, relatedInjuries: ['Disfunción de la ATM / Mandíbula'] },
    { id: 'orbicular-oculi', name: 'Orbicular del Ojo', nameEn: 'Orbicularis Oculi', layer: 'muscles', type: 'muscle', description: 'Músculo circular que rodea la órbita del ojo.', function: 'Cierre de los párpados', position: { top: '32%', left: '38%' }, relatedInjuries: [] },
    { id: 'orbicular-oris', name: 'Orbicular de la Boca', nameEn: 'Orbicularis Oris', layer: 'muscles', type: 'muscle', description: 'Músculo circular que controla los labios.', function: 'Cierre de los labios', position: { top: '65%', left: '50%' }, relatedInjuries: [] },
    { id: 'cigomatico-mayor', name: 'Cigomático Mayor', nameEn: 'Zygomaticus Major', layer: 'muscles', type: 'muscle', description: 'Músculo de la sonrisa.', function: 'Elevación de la comisura labial', position: { top: '52%', left: '38%' }, relatedInjuries: [] },
    { id: 'buccinador', name: 'Buccinador', nameEn: 'Buccinator', layer: 'muscles', type: 'muscle', description: 'Músculo profundo de la mejilla.', function: 'Compresión de las mejillas', position: { top: '58%', left: '32%' }, relatedInjuries: ['Disfunción de la ATM / Mandíbula'] },
    { id: 'frontal-bone', name: 'Hueso Frontal', nameEn: 'Frontal Bone', layer: 'bones', type: 'bone', description: 'Forma la frente y parte superior de las órbitas.', position: { top: '15%', left: '50%' }, relatedInjuries: ['Dolor de cabeza'] },
    { id: 'parietal', name: 'Hueso Parietal', nameEn: 'Parietal Bone', layer: 'bones', type: 'bone', description: 'Par de huesos que forman el techo del cráneo.', position: { top: '10%', left: '30%' }, relatedInjuries: [] },
    { id: 'temporal-bone', name: 'Hueso Temporal', nameEn: 'Temporal Bone', layer: 'bones', type: 'bone', description: 'Aloja el oído y parte de la base del cráneo.', position: { top: '30%', left: '18%' }, relatedInjuries: ['Vértigo y Mareo de origen cervical'] },
    { id: 'cigomatico', name: 'Hueso Cigomático', nameEn: 'Zygomatic Bone', layer: 'bones', type: 'bone', description: 'Forma la prominencia del pómulo.', position: { top: '42%', left: '28%' }, relatedInjuries: [] },
    { id: 'mandibula', name: 'Mandíbula', nameEn: 'Mandible', layer: 'bones', type: 'bone', description: 'Hueso móvil que forma la parte inferior de la cara.', function: 'Masticación, habla', position: { top: '72%', left: '45%' }, relatedInjuries: ['Disfunción de la ATM / Mandíbula'] },
    { id: 'atm', name: 'Articulación Temporomandibular', nameEn: 'TMJ', layer: 'bones', type: 'cartilage', description: 'Articulación que conecta la mandíbula con el cráneo.', function: 'Apertura y cierre de la boca', position: { top: '42%', left: '20%' }, relatedInjuries: ['Disfunción de la ATM / Mandíbula'] },
    { id: 'temporal-superficial', name: 'A. Temporal Superficial', nameEn: 'Superficial Temporal Artery', layer: 'vessels', type: 'artery', description: 'Rama terminal de la carótida externa.', position: { top: '22%', left: '20%' }, relatedInjuries: ['Migraña y Cefaleas'] },
    { id: 'facial-artery', name: 'Arteria Facial', nameEn: 'Facial Artery', layer: 'vessels', type: 'artery', description: 'Irriga la cara.', position: { top: '60%', left: '35%' }, relatedInjuries: [] },
    { id: 'trigemino', name: 'Nervio Trigémino (V)', nameEn: 'Trigeminal Nerve', layer: 'nerves', type: 'nerve', description: 'Principal nervio sensitivo de la cara.', function: 'Sensibilidad facial, masticación', position: { top: '38%', left: '25%' }, relatedInjuries: ['Neuralgia de Arnold', 'Dolor de cabeza'] },
    { id: 'facial-nerve', name: 'Nervio Facial (VII)', nameEn: 'Facial Nerve', layer: 'nerves', type: 'nerve', description: 'Controla los músculos de la expresión facial.', function: 'Inervación motora de la cara', position: { top: '45%', left: '22%' }, relatedInjuries: [] },
    { id: 'occipital-mayor', name: 'N. Occipital Mayor', nameEn: 'Greater Occipital Nerve', layer: 'nerves', type: 'nerve', description: 'Nervio sensitivo de la región occipital.', position: { top: '8%', left: '65%' }, relatedInjuries: ['Neuralgia de Arnold', 'Cefalea tensional'] },
  ],
};

const CUELLO: AtlasRegion = {
  id: 'cuello', name: 'Cuello / Cervical', nameEn: 'Neck / Cervical', icon: '💆',
  thumbnail: '/atlas/thumbnails/cuello.png', views: ['front', 'back', 'lateral'],
  layers: { skin: '/atlas/cuello/front-skin.png', muscles: '/atlas/cuello/front-muscles.png', vessels: '/atlas/cuello/front-vessels.png', nerves: '/atlas/cuello/front-nerves.png', bones: '/atlas/cuello/front-bones.png' },
  clickArea: { top: '13%', left: '44%', width: '12%', height: '5%' },
  injuries: ['Cervicalgia', 'Dolor cervical', 'Hernia discal cervical', 'Latigazo cervical', 'Protrusión discal cervical', 'Tortícolis'],
  structures: [
    { id: 'ecm', name: 'Esternocleidomastoideo', nameEn: 'Sternocleidomastoid', layer: 'muscles', type: 'muscle', description: 'Músculo largo del esternón al proceso mastoideo.', function: 'Flexión lateral y rotación de la cabeza', position: { top: '40%', left: '30%' }, relatedInjuries: ['Tortícolis', 'Cervicalgia'] },
    { id: 'trapecio-sup', name: 'Trapecio Superior', nameEn: 'Upper Trapezius', layer: 'muscles', type: 'muscle', description: 'Porción superior del trapecio.', function: 'Elevación del hombro, extensión cervical', position: { top: '55%', left: '25%' }, relatedInjuries: ['Cervicalgia', 'Dolor cervical'] },
    { id: 'escalenos', name: 'Músculos Escalenos', nameEn: 'Scalene Muscles', layer: 'muscles', type: 'muscle', description: 'Grupo de tres músculos del cuello lateral.', function: 'Flexión lateral del cuello', position: { top: '50%', left: '35%' }, relatedInjuries: ['Cervicalgia'] },
    { id: 'esplenio', name: 'Esplenio de la Cabeza', nameEn: 'Splenius Capitis', layer: 'muscles', type: 'muscle', description: 'Músculo posterior del cuello.', function: 'Extensión y rotación de la cabeza', position: { top: '30%', left: '65%' }, relatedInjuries: ['Cervicalgia', 'Tortícolis'] },
    { id: 'suboccipitales', name: 'Músculos Suboccipitales', nameEn: 'Suboccipital Muscles', layer: 'muscles', type: 'muscle', description: '4 músculos profundos entre C1-C2 y el occipital.', function: 'Extensión fina y rotación', position: { top: '15%', left: '55%' }, relatedInjuries: ['Cefalea tensional', 'Cervicalgia'] },
    { id: 'atlas-c1', name: 'Atlas (C1)', nameEn: 'Atlas (C1)', layer: 'bones', type: 'bone', description: 'Primera vértebra cervical.', function: 'Flexión/extensión de la cabeza', position: { top: '18%', left: '50%' }, relatedInjuries: ['Cervicalgia'] },
    { id: 'axis-c2', name: 'Axis (C2)', nameEn: 'Axis (C2)', layer: 'bones', type: 'bone', description: 'Segunda vértebra cervical con proceso odontoides.', function: 'Rotación de la cabeza', position: { top: '25%', left: '50%' }, relatedInjuries: ['Cervicalgia'] },
    { id: 'c3-c7', name: 'Vértebras C3-C7', nameEn: 'Cervical Vertebrae C3-C7', layer: 'bones', type: 'bone', description: 'Vértebras cervicales inferiores.', position: { top: '45%', left: '50%' }, relatedInjuries: ['Hernia discal cervical', 'Protrusión discal cervical'] },
    { id: 'disco-cervical', name: 'Discos Cervicales', nameEn: 'Cervical Discs', layer: 'bones', type: 'cartilage', description: 'Discos fibrocartilaginosos cervicales.', position: { top: '35%', left: '55%' }, relatedInjuries: ['Hernia discal cervical', 'Protrusión discal cervical'] },
    { id: 'carotida-comun', name: 'A. Carótida Común', nameEn: 'Common Carotid Artery', layer: 'vessels', type: 'artery', description: 'Arteria principal del cuello.', position: { top: '40%', left: '40%' }, relatedInjuries: [] },
    { id: 'yugular-interna', name: 'V. Yugular Interna', nameEn: 'Internal Jugular Vein', layer: 'vessels', type: 'vein', description: 'Vena principal de drenaje.', position: { top: '42%', left: '35%' }, relatedInjuries: [] },
    { id: 'vertebral-artery', name: 'A. Vertebral', nameEn: 'Vertebral Artery', layer: 'vessels', type: 'artery', description: 'Asciende al cerebro por los forámenes cervicales.', position: { top: '30%', left: '45%' }, relatedInjuries: ['Vértigo y Mareo de origen cervical'] },
    { id: 'plexo-cervical', name: 'Plexo Cervical', nameEn: 'Cervical Plexus', layer: 'nerves', type: 'nerve', description: 'Red nerviosa C1-C4.', function: 'Inervación del cuello', position: { top: '35%', left: '30%' }, relatedInjuries: ['Cervicalgia', 'Dolor cervical'] },
    { id: 'accesorio-espinal', name: 'Nervio Accesorio (XI)', nameEn: 'Accessory Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva el ECM y el trapecio.', function: 'Rotación de la cabeza', position: { top: '38%', left: '22%' }, relatedInjuries: ['Tortícolis'] },
  ],
};

const HOMBRO: AtlasRegion = {
  id: 'hombro', name: 'Hombro', nameEn: 'Shoulder', icon: '💪',
  thumbnail: '/atlas/thumbnails/hombro.png', views: ['front', 'back', 'lateral'],
  layers: { skin: '/atlas/hombro/front-skin.png', muscles: '/atlas/hombro/front-muscles.png', vessels: '/atlas/hombro/front-vessels.png', nerves: '/atlas/hombro/front-nerves.png', bones: '/atlas/hombro/front-bones.png' },
  clickArea: { top: '17%', left: '30%', width: '40%', height: '8%' },
  injuries: ['Artrosis de hombro', 'Bursitis subacromial', 'Dolor de hombro', 'Hombro congelado', 'Luxación de hombro', 'Rotura del manguito rotador', 'Síndrome subacromial', 'Tendinitis del supraespinoso'],
  structures: [
    { id: 'deltoides', name: 'Deltoides', nameEn: 'Deltoid', layer: 'muscles', type: 'muscle', description: 'Músculo triangular que cubre el hombro.', function: 'Abducción del brazo', position: { top: '30%', left: '25%' }, relatedInjuries: ['Dolor de hombro'] },
    { id: 'supraespinoso', name: 'Supraespinoso', nameEn: 'Supraspinatus', layer: 'muscles', type: 'muscle', description: 'Músculo del manguito rotador.', function: 'Inicio de la abducción', position: { top: '18%', left: '55%' }, relatedInjuries: ['Tendinitis del supraespinoso', 'Rotura del manguito rotador'] },
    { id: 'infraespinoso', name: 'Infraespinoso', nameEn: 'Infraspinatus', layer: 'muscles', type: 'muscle', description: 'Manguito rotador posterior.', function: 'Rotación externa', position: { top: '40%', left: '65%' }, relatedInjuries: ['Rotura del manguito rotador'] },
    { id: 'subescapular', name: 'Subescapular', nameEn: 'Subscapularis', layer: 'muscles', type: 'muscle', description: 'Manguito rotador anterior.', function: 'Rotación interna', position: { top: '42%', left: '40%' }, relatedInjuries: ['Rotura del manguito rotador'] },
    { id: 'pectoral-mayor', name: 'Pectoral Mayor', nameEn: 'Pectoralis Major', layer: 'muscles', type: 'muscle', description: 'Músculo grande del pecho.', function: 'Aducción y flexión del brazo', position: { top: '48%', left: '30%' }, relatedInjuries: ['Dolor de hombro'] },
    { id: 'trapecio', name: 'Trapecio', nameEn: 'Trapezius', layer: 'muscles', type: 'muscle', description: 'Músculo superficial grande de la espalda.', function: 'Movimientos de la escápula', position: { top: '20%', left: '70%' }, relatedInjuries: ['Dolor de hombro'] },
    { id: 'clavicula', name: 'Clavícula', nameEn: 'Clavicle', layer: 'bones', type: 'bone', description: 'Conecta esternón con escápula.', position: { top: '15%', left: '35%' }, relatedInjuries: [] },
    { id: 'escapula', name: 'Escápula', nameEn: 'Scapula', layer: 'bones', type: 'bone', description: 'Hueso plano triangular posterior.', position: { top: '35%', left: '70%' }, relatedInjuries: [] },
    { id: 'humero-proximal', name: 'Húmero Proximal', nameEn: 'Proximal Humerus', layer: 'bones', type: 'bone', description: 'Cabeza humeral esférica.', position: { top: '38%', left: '25%' }, relatedInjuries: ['Luxación de hombro'] },
    { id: 'acromion', name: 'Acromion', nameEn: 'Acromion', layer: 'bones', type: 'bone', description: 'Techo óseo del hombro.', position: { top: '15%', left: '48%' }, relatedInjuries: ['Síndrome subacromial', 'Bursitis subacromial'] },
    { id: 'glenoides', name: 'Cavidad Glenoidea', nameEn: 'Glenoid Cavity', layer: 'bones', type: 'cartilage', description: 'Cavidad articular de la escápula.', position: { top: '32%', left: '50%' }, relatedInjuries: ['Luxación de hombro', 'Artrosis de hombro'] },
    { id: 'axilar-artery', name: 'A. Axilar', nameEn: 'Axillary Artery', layer: 'vessels', type: 'artery', description: 'Arteria principal del hombro.', position: { top: '45%', left: '38%' }, relatedInjuries: [] },
    { id: 'axilar-nerve', name: 'N. Axilar', nameEn: 'Axillary Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva deltoides y redondo menor (C5-C6).', function: 'Abducción del brazo', position: { top: '35%', left: '22%' }, relatedInjuries: ['Luxación de hombro'] },
    { id: 'supraescapular-nerve', name: 'N. Supraescapular', nameEn: 'Suprascapular Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva supraespinoso e infraespinoso.', position: { top: '22%', left: '60%' }, relatedInjuries: ['Rotura del manguito rotador'] },
    { id: 'bolsa-subacromial', name: 'Bursa Subacromial', nameEn: 'Subacromial Bursa', layer: 'muscles', type: 'fascia', description: 'Bolsa sinovial bajo el acromion.', position: { top: '22%', left: '42%' }, relatedInjuries: ['Bursitis subacromial'] },
  ],
};

const CODO: AtlasRegion = {
  id: 'codo', name: 'Codo', nameEn: 'Elbow', icon: '💪',
  thumbnail: '/atlas/thumbnails/codo.png', views: ['front', 'lateral'],
  layers: { skin: '/atlas/codo/front-skin.png', muscles: '/atlas/codo/front-muscles.png', vessels: '/atlas/codo/front-vessels.png', nerves: '/atlas/codo/front-nerves.png', bones: '/atlas/codo/front-bones.png' },
  clickArea: { top: '30%', left: '28%', width: '44%', height: '10%' },
  injuries: ['Bursitis de codo', 'Dolor de codo', 'Epicondilitis (codo de tenista)', 'Epitrocleitis (codo de golfista)', 'Fractura de codo'],
  structures: [
    { id: 'biceps', name: 'Bíceps Braquial', nameEn: 'Biceps Brachii', layer: 'muscles', type: 'muscle', description: 'Músculo de dos cabezas del brazo anterior.', function: 'Flexión del codo, supinación', position: { top: '20%', left: '45%' }, relatedInjuries: [] },
    { id: 'triceps', name: 'Tríceps Braquial', nameEn: 'Triceps Brachii', layer: 'muscles', type: 'muscle', description: 'Músculo de tres cabezas posterior.', function: 'Extensión del codo', position: { top: '22%', left: '60%' }, relatedInjuries: [] },
    { id: 'braquiorradial', name: 'Braquiorradial', nameEn: 'Brachioradialis', layer: 'muscles', type: 'muscle', description: 'Músculo lateral del antebrazo.', function: 'Flexión del codo', position: { top: '45%', left: '35%' }, relatedInjuries: [] },
    { id: 'ext-carpo-radiales', name: 'Extensores Radiales', nameEn: 'Extensor Carpi Radialis', layer: 'muscles', type: 'muscle', description: 'Músculos del compartimento lateral.', function: 'Extensión de la muñeca', position: { top: '55%', left: '30%' }, relatedInjuries: ['Epicondilitis (codo de tenista)'] },
    { id: 'flex-carpo-cubital', name: 'Flexor Cubital', nameEn: 'Flexor Carpi Ulnaris', layer: 'muscles', type: 'muscle', description: 'Músculo del compartimento medial.', function: 'Flexión de la muñeca', position: { top: '55%', left: '62%' }, relatedInjuries: ['Epitrocleitis (codo de golfista)'] },
    { id: 'pronador', name: 'Pronador Redondo', nameEn: 'Pronator Teres', layer: 'muscles', type: 'muscle', description: 'Pronador del antebrazo.', function: 'Pronación', position: { top: '42%', left: '52%' }, relatedInjuries: ['Epitrocleitis (codo de golfista)'] },
    { id: 'epicondilo', name: 'Epicóndilo Lateral', nameEn: 'Lateral Epicondyle', layer: 'bones', type: 'bone', description: 'Prominencia ósea lateral del húmero.', position: { top: '35%', left: '32%' }, relatedInjuries: ['Epicondilitis (codo de tenista)'] },
    { id: 'epitroclea', name: 'Epitróclea', nameEn: 'Medial Epicondyle', layer: 'bones', type: 'bone', description: 'Prominencia ósea medial.', position: { top: '35%', left: '65%' }, relatedInjuries: ['Epitrocleitis (codo de golfista)'] },
    { id: 'olecranon', name: 'Olécranon', nameEn: 'Olecranon', layer: 'bones', type: 'bone', description: 'Punta del codo (cúbito proximal).', position: { top: '38%', left: '58%' }, relatedInjuries: ['Bursitis de codo', 'Fractura de codo'] },
    { id: 'radio-proximal', name: 'Radio Proximal', nameEn: 'Proximal Radius', layer: 'bones', type: 'bone', description: 'Cabeza del radio.', position: { top: '42%', left: '38%' }, relatedInjuries: ['Fractura de codo'] },
    { id: 'cubital-nerve', name: 'N. Cubital', nameEn: 'Ulnar Nerve', layer: 'nerves', type: 'nerve', description: 'Pasa por el canal cubital (hueso de la risa).', function: 'Sensibilidad 4to-5to dedo', position: { top: '38%', left: '68%' }, relatedInjuries: ['Epitrocleitis (codo de golfista)'] },
    { id: 'radial-nerve-codo', name: 'N. Radial', nameEn: 'Radial Nerve', layer: 'nerves', type: 'nerve', description: 'Pasa por el canal radial.', function: 'Extensión de muñeca y dedos', position: { top: '36%', left: '30%' }, relatedInjuries: ['Epicondilitis (codo de tenista)'] },
    { id: 'braquial-artery', name: 'A. Braquial', nameEn: 'Brachial Artery', layer: 'vessels', type: 'artery', description: 'Arteria principal del brazo.', position: { top: '35%', left: '48%' }, relatedInjuries: [] },
  ],
};

const MUNECA: AtlasRegion = {
  id: 'muneca', name: 'Muñeca y Manos', nameEn: 'Wrist & Hands', icon: '✋',
  thumbnail: '/atlas/thumbnails/muneca.png', views: ['front', 'back'],
  layers: { skin: '/atlas/muneca/front-skin.png', muscles: '/atlas/muneca/front-muscles.png', vessels: '/atlas/muneca/front-vessels.png', nerves: '/atlas/muneca/front-nerves.png', bones: '/atlas/muneca/front-bones.png' },
  clickArea: { top: '45%', left: '25%', width: '50%', height: '10%' },
  injuries: ['Artrosis del pulgar o Rizartrosis', 'Dedo en gatillo - dedo en resorte', 'Dolor de muñeca', 'Fractura de muñeca', 'Ganglión de muñeca o Quiste sinovial', 'Otras lesiones de muñeca y mano', 'Síndrome de Dupuytren', 'Síndrome de túnel carpiano', 'Tendinitis de Quervain'],
  structures: [
    { id: 'flex-digitorum', name: 'Flexor Digital Superficial', nameEn: 'Flexor Digitorum Superficialis', layer: 'muscles', type: 'muscle', description: 'Flexor de los dedos 2-5.', function: 'Flexión de falanges medias', position: { top: '15%', left: '50%' }, relatedInjuries: ['Dedo en gatillo - dedo en resorte'] },
    { id: 'abductor-pulgar', name: 'Abductor Largo del Pulgar', nameEn: 'Abductor Pollicis Longus', layer: 'muscles', type: 'muscle', description: 'Abduce el pulgar.', function: 'Abducción del pulgar', position: { top: '25%', left: '30%' }, relatedInjuries: ['Tendinitis de Quervain'] },
    { id: 'lumbricales', name: 'Lumbricales', nameEn: 'Lumbricals', layer: 'muscles', type: 'muscle', description: 'Músculos intrínsecos de la mano.', function: 'Flexión metacarpofalángica', position: { top: '55%', left: '52%' }, relatedInjuries: [] },
    { id: 'interoseos', name: 'Interóseos', nameEn: 'Interossei', layer: 'muscles', type: 'muscle', description: 'Músculos entre los metacarpianos.', function: 'Abducción/aducción de dedos', position: { top: '50%', left: '45%' }, relatedInjuries: [] },
    { id: 'escafoides', name: 'Escafoides', nameEn: 'Scaphoid', layer: 'bones', type: 'bone', description: 'Hueso del carpo más frecuentemente fracturado.', position: { top: '25%', left: '38%' }, relatedInjuries: ['Fractura de muñeca'] },
    { id: 'trapecio-hueso', name: 'Trapecio', nameEn: 'Trapezium', layer: 'bones', type: 'bone', description: 'Articula con el 1er metacarpiano.', position: { top: '32%', left: '30%' }, relatedInjuries: ['Artrosis del pulgar o Rizartrosis'] },
    { id: 'metacarpianos', name: 'Metacarpianos', nameEn: 'Metacarpals', layer: 'bones', type: 'bone', description: 'Huesos de la palma.', position: { top: '45%', left: '50%' }, relatedInjuries: [] },
    { id: 'falanges', name: 'Falanges', nameEn: 'Phalanges', layer: 'bones', type: 'bone', description: 'Huesos de los dedos.', position: { top: '65%', left: '52%' }, relatedInjuries: [] },
    { id: 'mediano-tunel', name: 'N. Mediano (Túnel Carpiano)', nameEn: 'Median Nerve', layer: 'nerves', type: 'nerve', description: 'Pasa por el túnel del carpo.', function: 'Sensibilidad dedos 1-3', position: { top: '22%', left: '48%' }, relatedInjuries: ['Síndrome de túnel carpiano'] },
    { id: 'cubital-muneca', name: 'N. Cubital', nameEn: 'Ulnar Nerve', layer: 'nerves', type: 'nerve', description: 'Pasa por el canal de Guyon.', function: 'Sensibilidad 5to dedo', position: { top: '22%', left: '60%' }, relatedInjuries: [] },
    { id: 'radial-artery-wrist', name: 'A. Radial', nameEn: 'Radial Artery', layer: 'vessels', type: 'artery', description: 'Palpable en la muñeca.', position: { top: '20%', left: '35%' }, relatedInjuries: [] },
    { id: 'retináculo-flexor', name: 'Retináculo Flexor', nameEn: 'Flexor Retinaculum', layer: 'muscles', type: 'fascia', description: 'Techo del túnel carpiano.', position: { top: '18%', left: '50%' }, relatedInjuries: ['Síndrome de túnel carpiano'] },
    { id: 'aponeurosis-palmar', name: 'Aponeurosis Palmar', nameEn: 'Palmar Aponeurosis', layer: 'muscles', type: 'fascia', description: 'Tejido fibroso de la palma.', position: { top: '42%', left: '48%' }, relatedInjuries: ['Síndrome de Dupuytren'] },
  ],
};

const DORSAL: AtlasRegion = {
  id: 'dorsal', name: 'Espalda / Dorsal', nameEn: 'Back / Thoracic', icon: '🔙',
  thumbnail: '/atlas/thumbnails/dorsal.png', views: ['back'],
  layers: { skin: '/atlas/dorsal/front-skin.png', muscles: '/atlas/dorsal/front-muscles.png', vessels: '/atlas/dorsal/front-vessels.png', nerves: '/atlas/dorsal/front-nerves.png', bones: '/atlas/dorsal/front-bones.png' },
  clickArea: { top: '20%', left: '38%', width: '24%', height: '15%' },
  injuries: ['Contractura muscular dorsal', 'Dolor dorsal', 'Dorsalgia', 'Escoliosis', 'Hernia discal dorsal'],
  structures: [
    { id: 'dorsal-ancho', name: 'Dorsal Ancho', nameEn: 'Latissimus Dorsi', layer: 'muscles', type: 'muscle', description: 'El músculo más ancho del cuerpo.', function: 'Aducción y extensión del brazo', position: { top: '55%', left: '30%' }, relatedInjuries: ['Dolor dorsal'] },
    { id: 'trapecio-medio', name: 'Trapecio Medio', nameEn: 'Middle Trapezius', layer: 'muscles', type: 'muscle', description: 'Porción media entre escápulas.', function: 'Retracción escapular', position: { top: '25%', left: '50%' }, relatedInjuries: ['Dorsalgia', 'Contractura muscular dorsal'] },
    { id: 'romboides', name: 'Romboides', nameEn: 'Rhomboids', layer: 'muscles', type: 'muscle', description: 'Entre columna y escápula.', function: 'Retracción y elevación escapular', position: { top: '30%', left: '38%' }, relatedInjuries: ['Contractura muscular dorsal', 'Dorsalgia'] },
    { id: 'erector-dorsal', name: 'Erector de la Columna', nameEn: 'Erector Spinae', layer: 'muscles', type: 'muscle', description: 'Grupo muscular profundo extensor.', function: 'Extensión de la columna', position: { top: '45%', left: '45%' }, relatedInjuries: ['Dorsalgia', 'Dolor dorsal'] },
    { id: 'vertebras-t1-t12', name: 'Vértebras T1-T12', nameEn: 'Thoracic Vertebrae', layer: 'bones', type: 'bone', description: '12 vértebras torácicas.', position: { top: '35%', left: '50%' }, relatedInjuries: ['Hernia discal dorsal', 'Escoliosis'] },
    { id: 'costillas', name: 'Costillas (1-12)', nameEn: 'Ribs', layer: 'bones', type: 'bone', description: '12 pares de huesos de la caja torácica.', position: { top: '40%', left: '30%' }, relatedInjuries: [] },
    { id: 'discos-dorsales', name: 'Discos Torácicos', nameEn: 'Thoracic Discs', layer: 'bones', type: 'cartilage', description: 'Discos entre vértebras torácicas.', position: { top: '38%', left: '55%' }, relatedInjuries: ['Hernia discal dorsal'] },
    { id: 'nervios-intercostales', name: 'N. Intercostales', nameEn: 'Intercostal Nerves', layer: 'nerves', type: 'nerve', description: 'Nervios de la pared torácica.', position: { top: '42%', left: '28%' }, relatedInjuries: ['Dolor dorsal'] },
    { id: 'aorta-toracica', name: 'Aorta Torácica', nameEn: 'Thoracic Aorta', layer: 'vessels', type: 'artery', description: 'Segmento torácico de la aorta.', position: { top: '45%', left: '52%' }, relatedInjuries: [] },
  ],
};

const LUMBAR: AtlasRegion = {
  id: 'lumbar', name: 'Lumbar / Espalda Baja', nameEn: 'Lumbar / Lower Back', icon: '🧍',
  thumbnail: '/atlas/thumbnails/lumbar.png', views: ['back', 'lateral'],
  layers: { skin: '/atlas/lumbar/front-skin.png', muscles: '/atlas/lumbar/front-muscles.png', vessels: '/atlas/lumbar/front-vessels.png', nerves: '/atlas/lumbar/front-nerves.png', bones: '/atlas/lumbar/front-bones.png' },
  clickArea: { top: '35%', left: '38%', width: '24%', height: '10%' },
  injuries: ['Ciática', 'Discopatía degenerativa', 'Dolor lumbar', 'Espondilolistesis', 'Hernia discal lumbar', 'Lumbalgia', 'Protrusión discal', 'Síndrome facetario'],
  structures: [
    { id: 'erector-lumbar', name: 'Erector de la Columna (Lumbar)', nameEn: 'Erector Spinae', layer: 'muscles', type: 'muscle', description: 'Grupo muscular extensor lumbar.', function: 'Extensión de la columna', position: { top: '30%', left: '40%' }, relatedInjuries: ['Lumbalgia', 'Dolor lumbar'] },
    { id: 'cuadrado-lumbar', name: 'Cuadrado Lumbar', nameEn: 'Quadratus Lumborum', layer: 'muscles', type: 'muscle', description: 'Músculo profundo abdominal posterior.', function: 'Flexión lateral, estabilización', position: { top: '40%', left: '30%' }, relatedInjuries: ['Lumbalgia', 'Dolor lumbar'] },
    { id: 'multifidos', name: 'Multífidos', nameEn: 'Multifidus', layer: 'muscles', type: 'muscle', description: 'Músculos profundos segmentarios.', function: 'Estabilización segmentaria', position: { top: '35%', left: '52%' }, relatedInjuries: ['Lumbalgia', 'Síndrome facetario'] },
    { id: 'psoas-mayor', name: 'Psoas Mayor', nameEn: 'Psoas Major', layer: 'muscles', type: 'muscle', description: 'Conecta columna lumbar con fémur.', function: 'Flexión de la cadera', position: { top: '55%', left: '38%' }, relatedInjuries: ['Lumbalgia', 'Ciática'] },
    { id: 'vertebras-l1-l5', name: 'Vértebras L1-L5', nameEn: 'Lumbar Vertebrae', layer: 'bones', type: 'bone', description: 'Las 5 vértebras más grandes.', position: { top: '30%', left: '50%' }, relatedInjuries: ['Hernia discal lumbar', 'Espondilolistesis', 'Protrusión discal'] },
    { id: 'sacro', name: 'Sacro', nameEn: 'Sacrum', layer: 'bones', type: 'bone', description: 'Hueso triangular de 5 vértebras fusionadas.', position: { top: '65%', left: '50%' }, relatedInjuries: [] },
    { id: 'discos-lumbares', name: 'Discos Lumbares', nameEn: 'Lumbar Discs', layer: 'bones', type: 'cartilage', description: 'Discos intervertebrales lumbares.', position: { top: '38%', left: '55%' }, relatedInjuries: ['Hernia discal lumbar', 'Protrusión discal', 'Discopatía degenerativa'] },
    { id: 'facetas-lumbares', name: 'Facetas Lumbares', nameEn: 'Lumbar Facet Joints', layer: 'bones', type: 'cartilage', description: 'Articulaciones facetarias.', position: { top: '32%', left: '60%' }, relatedInjuries: ['Síndrome facetario'] },
    { id: 'nervio-ciatico-origin', name: 'Raíces del Ciático', nameEn: 'Sciatic Nerve Roots', layer: 'nerves', type: 'nerve', description: 'Raíces L4-S3 del nervio ciático.', function: 'Inervación del miembro inferior', position: { top: '55%', left: '45%' }, relatedInjuries: ['Ciática', 'Hernia discal lumbar'] },
    { id: 'plexo-lumbar', name: 'Plexo Lumbar', nameEn: 'Lumbar Plexus', layer: 'nerves', type: 'nerve', description: 'Red nerviosa L1-L4.', position: { top: '40%', left: '35%' }, relatedInjuries: ['Ciática', 'Lumbalgia'] },
    { id: 'aorta-abdominal', name: 'Aorta Abdominal', nameEn: 'Abdominal Aorta', layer: 'vessels', type: 'artery', description: 'Aorta en el abdomen.', position: { top: '35%', left: '48%' }, relatedInjuries: [] },
  ],
};

const CADERA: AtlasRegion = {
  id: 'cadera', name: 'Cadera y Pierna', nameEn: 'Hip & Pelvis', icon: '🦴',
  thumbnail: '/atlas/thumbnails/cadera.png', views: ['front', 'back', 'lateral'],
  layers: { skin: '/atlas/cadera/front-skin.png', muscles: '/atlas/cadera/front-muscles.png', vessels: '/atlas/cadera/front-vessels.png', nerves: '/atlas/cadera/front-nerves.png', bones: '/atlas/cadera/front-bones.png' },
  clickArea: { top: '42%', left: '35%', width: '30%', height: '10%' },
  injuries: ['Artrosis de cadera', 'Dismetría o pierna corta', 'Dolor de cadera', 'Necrosis avascular de la cadera', 'Pubalgia', 'Otras lesiones de cadera, pelvis y pierna', 'Pinzamiento femoroacetabular', 'Prótesis de cadera', 'Rotura de fibras de aductor', 'Rotura de fibras de isquiotibial', 'Rotura de fibras de recto anterior del cuádriceps', 'Sacroileitis', 'Síndrome piramidal', 'Tendinitis del psoas', 'Trocanteritis - Bursitis trocanterea'],
  structures: [
    { id: 'gluteo-mayor', name: 'Glúteo Mayor', nameEn: 'Gluteus Maximus', layer: 'muscles', type: 'muscle', description: 'El músculo más grande del cuerpo.', function: 'Extensión de la cadera', position: { top: '30%', left: '65%' }, relatedInjuries: ['Dolor de cadera'] },
    { id: 'gluteo-medio', name: 'Glúteo Medio', nameEn: 'Gluteus Medius', layer: 'muscles', type: 'muscle', description: 'Abductor principal de la cadera.', function: 'Abducción, estabilización pélvica', position: { top: '22%', left: '25%' }, relatedInjuries: ['Trocanteritis - Bursitis trocanterea'] },
    { id: 'piriforme', name: 'Piriforme', nameEn: 'Piriformis', layer: 'muscles', type: 'muscle', description: 'Músculo profundo por donde pasa el ciático.', function: 'Rotación externa', position: { top: '38%', left: '60%' }, relatedInjuries: ['Síndrome piramidal', 'Ciática'] },
    { id: 'psoas-iliaco', name: 'Psoas-Ilíaco', nameEn: 'Iliopsoas', layer: 'muscles', type: 'muscle', description: 'Principal flexor de la cadera.', function: 'Flexión de la cadera', position: { top: '25%', left: '38%' }, relatedInjuries: ['Tendinitis del psoas'] },
    { id: 'aductores', name: 'Aductores', nameEn: 'Adductors', layer: 'muscles', type: 'muscle', description: 'Grupo de 5 músculos mediales.', function: 'Aducción de la cadera', position: { top: '50%', left: '45%' }, relatedInjuries: ['Rotura de fibras de aductor', 'Pubalgia'] },
    { id: 'isquiotibiales', name: 'Isquiotibiales', nameEn: 'Hamstrings', layer: 'muscles', type: 'muscle', description: '3 músculos posteriores del muslo.', function: 'Extensión de cadera, flexión de rodilla', position: { top: '55%', left: '65%' }, relatedInjuries: ['Rotura de fibras de isquiotibial'] },
    { id: 'recto-femoral', name: 'Recto Femoral', nameEn: 'Rectus Femoris', layer: 'muscles', type: 'muscle', description: 'Porción del cuádriceps biarticular.', function: 'Flexión cadera, extensión rodilla', position: { top: '50%', left: '35%' }, relatedInjuries: ['Rotura de fibras de recto anterior del cuádriceps'] },
    { id: 'pelvis', name: 'Hueso Coxal', nameEn: 'Hip Bone', layer: 'bones', type: 'bone', description: 'Formado por ilion, isquion y pubis.', position: { top: '20%', left: '40%' }, relatedInjuries: [] },
    { id: 'femur-proximal', name: 'Fémur Proximal', nameEn: 'Proximal Femur', layer: 'bones', type: 'bone', description: 'Cabeza del fémur.', position: { top: '35%', left: '38%' }, relatedInjuries: ['Necrosis avascular de la cadera', 'Artrosis de cadera'] },
    { id: 'trocanter-mayor', name: 'Trocánter Mayor', nameEn: 'Greater Trochanter', layer: 'bones', type: 'bone', description: 'Prominencia lateral del fémur.', position: { top: '38%', left: '25%' }, relatedInjuries: ['Trocanteritis - Bursitis trocanterea'] },
    { id: 'acetabulo', name: 'Acetábulo', nameEn: 'Acetabulum', layer: 'bones', type: 'cartilage', description: 'Cavidad articular de la cadera.', position: { top: '32%', left: '42%' }, relatedInjuries: ['Pinzamiento femoroacetabular', 'Artrosis de cadera'] },
    { id: 'sacroiliaca', name: 'Art. Sacroilíaca', nameEn: 'SI Joint', layer: 'bones', type: 'cartilage', description: 'Articulación sacro-ilíaca.', position: { top: '18%', left: '55%' }, relatedInjuries: ['Sacroileitis'] },
    { id: 'nervio-ciatico', name: 'Nervio Ciático', nameEn: 'Sciatic Nerve', layer: 'nerves', type: 'nerve', description: 'El nervio más largo del cuerpo.', function: 'Inervación de toda la pierna', position: { top: '42%', left: '55%' }, relatedInjuries: ['Ciática', 'Síndrome piramidal'] },
    { id: 'nervio-obturador', name: 'N. Obturador', nameEn: 'Obturator Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva los aductores.', position: { top: '45%', left: '45%' }, relatedInjuries: ['Pubalgia'] },
    { id: 'femoral-artery', name: 'A. Femoral', nameEn: 'Femoral Artery', layer: 'vessels', type: 'artery', description: 'Arteria principal del miembro inferior.', position: { top: '42%', left: '40%' }, relatedInjuries: [] },
  ],
};

const RODILLA: AtlasRegion = {
  id: 'rodilla', name: 'Rodilla', nameEn: 'Knee', icon: '🦵',
  thumbnail: '/atlas/thumbnails/rodilla.png', views: ['front', 'back', 'lateral'],
  layers: { skin: '/atlas/rodilla/front-skin.png', muscles: '/atlas/rodilla/front-muscles.png', vessels: '/atlas/rodilla/front-vessels.png', nerves: '/atlas/rodilla/front-nerves.png', bones: '/atlas/rodilla/front-bones.png' },
  clickArea: { top: '62%', left: '36%', width: '28%', height: '10%' },
  injuries: ['Artrosis de rodilla', 'Condromalacia rotuliana', 'Dolor de rodilla', 'Esguince de ligamento lateral', 'Lesión de ligamento cruzado anterior', 'Lesión de ligamento cruzado posterior', 'Lesión de menisco', 'Rotura de ligamento lateral', 'Síndrome de banda iliotibial', 'Tendinitis rotuliana'],
  structures: [
    { id: 'cuadriceps', name: 'Cuádriceps Femoral', nameEn: 'Quadriceps', layer: 'muscles', type: 'muscle', description: 'Grupo de 4 músculos, el más potente del cuerpo.', function: 'Extensión de la rodilla', position: { top: '15%', left: '45%' }, relatedInjuries: ['Dolor de rodilla'] },
    { id: 'vasto-medial', name: 'Vasto Medial', nameEn: 'Vastus Medialis', layer: 'muscles', type: 'muscle', description: 'Estabilizador medial de la rótula.', function: 'Extensión, estabilización rotuliana', position: { top: '30%', left: '58%' }, relatedInjuries: ['Condromalacia rotuliana'] },
    { id: 'banda-iliotibial', name: 'Banda Iliotibial', nameEn: 'ITB', layer: 'muscles', type: 'fascia', description: 'Banda fibrosa lateral del muslo.', function: 'Estabilización lateral', position: { top: '35%', left: '22%' }, relatedInjuries: ['Síndrome de banda iliotibial'] },
    { id: 'tendon-rotuliano', name: 'Tendón Rotuliano', nameEn: 'Patellar Tendon', layer: 'muscles', type: 'tendon', description: 'Conecta rótula con tuberosidad tibial.', position: { top: '52%', left: '48%' }, relatedInjuries: ['Tendinitis rotuliana'] },
    { id: 'rotula', name: 'Rótula', nameEn: 'Patella', layer: 'bones', type: 'bone', description: 'Hueso sesamoideo más grande.', position: { top: '42%', left: '48%' }, relatedInjuries: ['Condromalacia rotuliana'] },
    { id: 'femur-distal', name: 'Fémur Distal', nameEn: 'Distal Femur', layer: 'bones', type: 'bone', description: 'Cóndilos femorales.', position: { top: '25%', left: '50%' }, relatedInjuries: [] },
    { id: 'tibia-proximal', name: 'Tibia Proximal', nameEn: 'Proximal Tibia', layer: 'bones', type: 'bone', description: 'Meseta tibial.', position: { top: '55%', left: '52%' }, relatedInjuries: [] },
    { id: 'lca', name: 'LCA (Cruzado Anterior)', nameEn: 'ACL', layer: 'bones', type: 'ligament', description: 'Previene desplazamiento anterior de la tibia.', function: 'Estabilidad anterior', position: { top: '45%', left: '46%' }, relatedInjuries: ['Lesión de ligamento cruzado anterior'] },
    { id: 'lcp', name: 'LCP (Cruzado Posterior)', nameEn: 'PCL', layer: 'bones', type: 'ligament', description: 'Previene desplazamiento posterior.', function: 'Estabilidad posterior', position: { top: '48%', left: '52%' }, relatedInjuries: ['Lesión de ligamento cruzado posterior'] },
    { id: 'lli', name: 'Ligamento Lateral Interno', nameEn: 'MCL', layer: 'bones', type: 'ligament', description: 'Estabilizador medial.', position: { top: '42%', left: '62%' }, relatedInjuries: ['Esguince de ligamento lateral', 'Rotura de ligamento lateral'] },
    { id: 'lle', name: 'Ligamento Lateral Externo', nameEn: 'LCL', layer: 'bones', type: 'ligament', description: 'Estabilizador lateral.', position: { top: '42%', left: '30%' }, relatedInjuries: ['Esguince de ligamento lateral', 'Rotura de ligamento lateral'] },
    { id: 'menisco-medial', name: 'Menisco Medial', nameEn: 'Medial Meniscus', layer: 'bones', type: 'cartilage', description: 'Cartílago en C medial.', function: 'Amortiguación', position: { top: '50%', left: '58%' }, relatedInjuries: ['Lesión de menisco'] },
    { id: 'menisco-lateral', name: 'Menisco Lateral', nameEn: 'Lateral Meniscus', layer: 'bones', type: 'cartilage', description: 'Cartílago en O lateral.', function: 'Amortiguación', position: { top: '50%', left: '38%' }, relatedInjuries: ['Lesión de menisco'] },
    { id: 'poplitea-artery', name: 'A. Poplítea', nameEn: 'Popliteal Artery', layer: 'vessels', type: 'artery', description: 'Arteria de la fosa poplítea.', position: { top: '50%', left: '50%' }, relatedInjuries: [] },
    { id: 'peroneo-comun', name: 'N. Peroneo Común', nameEn: 'Common Peroneal Nerve', layer: 'nerves', type: 'nerve', description: 'Rama del ciático, vulnerable.', function: 'Dorsiflexión del pie', position: { top: '55%', left: '28%' }, relatedInjuries: [] },
  ],
};

const TOBILLO: AtlasRegion = {
  id: 'tobillo', name: 'Tobillo y Pantorrilla', nameEn: 'Ankle & Calf', icon: '🦵',
  thumbnail: '/atlas/thumbnails/tobillo.png', views: ['front', 'lateral'],
  layers: { skin: '/atlas/tobillo/front-skin.png', muscles: '/atlas/tobillo/front-muscles.png', vessels: '/atlas/tobillo/front-vessels.png', nerves: '/atlas/tobillo/front-nerves.png', bones: '/atlas/tobillo/front-bones.png' },
  clickArea: { top: '82%', left: '38%', width: '24%', height: '8%' },
  injuries: ['Dolor de tobillo', 'Esguince de tobillo', 'Fracturas de peroné', 'Fracturas de tibia', 'Tendinitis de Aquiles', 'Rotura del tendón de Aquiles'],
  structures: [
    { id: 'gastrocnemio', name: 'Gastrocnemio', nameEn: 'Gastrocnemius', layer: 'muscles', type: 'muscle', description: 'Gemelos de la pantorrilla.', function: 'Flexión plantar', position: { top: '20%', left: '50%' }, relatedInjuries: [] },
    { id: 'soleo', name: 'Sóleo', nameEn: 'Soleus', layer: 'muscles', type: 'muscle', description: 'Músculo profundo de la pantorrilla.', function: 'Flexión plantar postural', position: { top: '35%', left: '52%' }, relatedInjuries: [] },
    { id: 'tibial-anterior', name: 'Tibial Anterior', nameEn: 'Tibialis Anterior', layer: 'muscles', type: 'muscle', description: 'Cara anterior de la pierna.', function: 'Dorsiflexión, inversión', position: { top: '25%', left: '38%' }, relatedInjuries: [] },
    { id: 'peroneos', name: 'Peroneos', nameEn: 'Peroneals', layer: 'muscles', type: 'muscle', description: 'Músculos laterales de la pierna.', function: 'Eversión del pie', position: { top: '30%', left: '28%' }, relatedInjuries: ['Esguince de tobillo'] },
    { id: 'tendon-aquiles', name: 'Tendón de Aquiles', nameEn: 'Achilles Tendon', layer: 'muscles', type: 'tendon', description: 'El tendón más fuerte del cuerpo.', position: { top: '55%', left: '55%' }, relatedInjuries: ['Tendinitis de Aquiles', 'Rotura del tendón de Aquiles'] },
    { id: 'maleolo-medial', name: 'Maléolo Medial', nameEn: 'Medial Malleolus', layer: 'bones', type: 'bone', description: 'Prominencia medial del tobillo.', position: { top: '65%', left: '55%' }, relatedInjuries: ['Fracturas de tibia'] },
    { id: 'maleolo-lateral', name: 'Maléolo Lateral', nameEn: 'Lateral Malleolus', layer: 'bones', type: 'bone', description: 'Prominencia lateral del tobillo.', position: { top: '65%', left: '35%' }, relatedInjuries: ['Fracturas de peroné', 'Esguince de tobillo'] },
    { id: 'astragalo', name: 'Astrágalo', nameEn: 'Talus', layer: 'bones', type: 'bone', description: 'Articula con tibia y peroné.', position: { top: '72%', left: '48%' }, relatedInjuries: ['Esguince de tobillo'] },
    { id: 'calcaneo', name: 'Calcáneo', nameEn: 'Calcaneus', layer: 'bones', type: 'bone', description: 'Hueso del talón.', position: { top: '78%', left: '55%' }, relatedInjuries: ['Tendinitis de Aquiles'] },
    { id: 'lig-atfl', name: 'Lig. Peroneoastragalino Ant.', nameEn: 'ATFL', layer: 'bones', type: 'ligament', description: 'Ligamento lateral más lesionado.', position: { top: '70%', left: '32%' }, relatedInjuries: ['Esguince de tobillo'] },
    { id: 'lig-deltoideo', name: 'Lig. Deltoideo', nameEn: 'Deltoid Ligament', layer: 'bones', type: 'ligament', description: 'Ligamento medial fuerte.', position: { top: '70%', left: '60%' }, relatedInjuries: ['Esguince de tobillo'] },
    { id: 'tibial-nerve-tob', name: 'N. Tibial Posterior', nameEn: 'Post. Tibial Nerve', layer: 'nerves', type: 'nerve', description: 'Posterior al maléolo medial.', position: { top: '68%', left: '58%' }, relatedInjuries: [] },
    { id: 'dorsalis-pedis', name: 'A. Dorsal del Pie', nameEn: 'Dorsalis Pedis', layer: 'vessels', type: 'artery', description: 'Palpable en el dorso del pie.', position: { top: '75%', left: '42%' }, relatedInjuries: [] },
  ],
};

const PIE: AtlasRegion = {
  id: 'pie', name: 'Pie', nameEn: 'Foot', icon: '🦶',
  thumbnail: '/atlas/thumbnails/pie.png', views: ['front', 'lateral'],
  layers: { skin: '/atlas/pie/front-skin.png', muscles: '/atlas/pie/front-muscles.png', vessels: '/atlas/pie/front-vessels.png', nerves: '/atlas/pie/front-nerves.png', bones: '/atlas/pie/front-bones.png' },
  clickArea: { top: '90%', left: '36%', width: '28%', height: '8%' },
  injuries: ['Dedo en martillo', 'Dedos en garra', 'Dolor de pies', 'Espolón calcáneo', 'Fascitis plantar', 'Fractura de calcáneo', 'Fracturas de pie', 'Fracturas por estrés', 'Gota', 'Hallux Valgus - Juanete', 'Metatarsalgia', 'Neuroma de Morton', 'Pie cavo', 'Pie plano', 'Síndrome de Sever', 'Síndrome de túnel del tarso'],
  structures: [
    { id: 'fascia-plantar', name: 'Fascia Plantar', nameEn: 'Plantar Fascia', layer: 'muscles', type: 'fascia', description: 'Banda fibrosa de la planta.', function: 'Soporte del arco', position: { top: '50%', left: '50%' }, relatedInjuries: ['Fascitis plantar', 'Espolón calcáneo'] },
    { id: 'abductor-hallucis', name: 'Abductor del Hallux', nameEn: 'Abductor Hallucis', layer: 'muscles', type: 'muscle', description: 'Músculo medial plantar.', function: 'Abducción del dedo gordo', position: { top: '45%', left: '32%' }, relatedInjuries: ['Hallux Valgus - Juanete'] },
    { id: 'interoseos-pie', name: 'Interóseos del Pie', nameEn: 'Foot Interossei', layer: 'muscles', type: 'muscle', description: 'Músculos intrínsecos.', function: 'Movimiento de dedos', position: { top: '40%', left: '48%' }, relatedInjuries: ['Metatarsalgia'] },
    { id: 'calcaneo-pie', name: 'Calcáneo', nameEn: 'Calcaneus', layer: 'bones', type: 'bone', description: 'Hueso del talón.', position: { top: '25%', left: '45%' }, relatedInjuries: ['Fractura de calcáneo', 'Espolón calcáneo', 'Síndrome de Sever'] },
    { id: 'metatarsianos', name: 'Metatarsianos', nameEn: 'Metatarsals', layer: 'bones', type: 'bone', description: '5 huesos del antepié.', position: { top: '45%', left: '50%' }, relatedInjuries: ['Metatarsalgia', 'Fracturas de pie', 'Fracturas por estrés'] },
    { id: 'falanges-pie', name: 'Falanges del Pie', nameEn: 'Phalanges', layer: 'bones', type: 'bone', description: 'Huesos de los dedos.', position: { top: '65%', left: '52%' }, relatedInjuries: ['Dedo en martillo', 'Dedos en garra'] },
    { id: 'navicular', name: 'Navicular', nameEn: 'Navicular', layer: 'bones', type: 'bone', description: 'Clave para el arco del pie.', position: { top: '30%', left: '38%' }, relatedInjuries: ['Pie plano'] },
    { id: 'primera-mtf', name: 'Art. MTF del 1er Dedo', nameEn: '1st MTP Joint', layer: 'bones', type: 'cartilage', description: 'Articulación del dedo gordo.', position: { top: '55%', left: '32%' }, relatedInjuries: ['Hallux Valgus - Juanete', 'Gota'] },
    { id: 'arco-longitudinal', name: 'Arco Longitudinal', nameEn: 'Longitudinal Arch', layer: 'bones', type: 'ligament', description: 'Arco principal del pie.', function: 'Absorción de impactos', position: { top: '35%', left: '40%' }, relatedInjuries: ['Pie plano', 'Pie cavo', 'Fascitis plantar'] },
    { id: 'morton-nerve', name: 'N. Digital Plantar', nameEn: 'Interdigital Nerve', layer: 'nerves', type: 'nerve', description: 'Nervio entre metatarsianos.', position: { top: '52%', left: '52%' }, relatedInjuries: ['Neuroma de Morton'] },
    { id: 'tibial-plantar', name: 'N. Plantares', nameEn: 'Plantar Nerves', layer: 'nerves', type: 'nerve', description: 'Ramas terminales del tibial.', position: { top: '38%', left: '45%' }, relatedInjuries: ['Síndrome de túnel del tarso'] },
    { id: 'plantar-artery', name: 'A. Plantares', nameEn: 'Plantar Arteries', layer: 'vessels', type: 'artery', description: 'Irrigan la planta.', position: { top: '42%', left: '48%' }, relatedInjuries: [] },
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
