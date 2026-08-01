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
    { id: 'masetero', name: 'Músculo Masetero', nameEn: 'Masseter', layer: 'muscles', type: 'muscle', description: 'Músculo cuadrilátero de la masticación, el más superficial.', function: 'Elevación de la mandíbula', position: { x: 280, y: 550 }, relatedInjuries: ['Disfunción de la ATM / Mandíbula', 'Bruxismo céntrico / excéntrico', 'Trismo mandibular', 'Síndrome de dolor miofascial orofacial'] },
    { id: 'orbicular-oculi', name: 'Orbicular del Ojo', nameEn: 'Orbicularis Oculi', layer: 'muscles', type: 'muscle', description: 'Músculo circular que rodea la órbita del ojo.', function: 'Cierre de los párpados', position: { x: 380, y: 320 }, relatedInjuries: ['Parálisis facial de Bell', 'Blefarospasmo / Tics oculares', 'Fatiga muscular periocular', 'Lagooftalmos por debilidad facial'] },
    { id: 'orbicular-oris', name: 'Orbicular de la Boca', nameEn: 'Orbicularis Oris', layer: 'muscles', type: 'muscle', description: 'Músculo circular que controla los labios.', function: 'Cierre de los labios', position: { x: 500, y: 650 }, relatedInjuries: ['Parálisis facial (asimetría labial)', 'Incompetencia de sellado labial', 'Disartria muscular facial', 'Disfunción peribucal post-traumática'] },
    { id: 'cigomatico-mayor', name: 'Cigomático Mayor', nameEn: 'Zygomaticus Major', layer: 'muscles', type: 'muscle', description: 'Músculo de la sonrisa.', function: 'Elevación de la comisura labial', position: { x: 560, y: 520 }, relatedInjuries: ['Parálisis facial de Bell', 'Espasmo hemifacial', 'Asimetría en la sonrisa (paresia facial)', 'Contractura del tercio medio facial'] },
    { id: 'buccinador', name: 'Buccinador', nameEn: 'Buccinator', layer: 'muscles', type: 'muscle', description: 'Músculo profundo de la mejilla.', function: 'Compresión de las mejillas', position: { x: 320, y: 580 }, relatedInjuries: ['Disfunción de la ATM / Mandíbula', 'Disfagia muscular orofacial', 'Hipotonía de la mejilla (mordedura interna)', 'Parálisis del nervio facial'] },
    { id: 'procer', name: 'Músculo Prócer', nameEn: 'Procerus', layer: 'muscles', type: 'muscle', description: 'Músculo piramidal de la nariz.', function: 'Tracciona el entrecejo hacia abajo.', position: { x: 499, y: 424 }, relatedInjuries: ['Cefalea supranasal / tensional', 'Sobrecarga del entrecejo por estrés', 'Cefalea sinusal frontal', 'Disfunción mimética nasal'] },
    { id: 'elevador-labio-ala-nariz', name: 'Elevador del Labio Sup. y Ala Nariz', nameEn: 'Levator Labii Superioris Alaeque Nasi', layer: 'muscles', type: 'muscle', description: 'Músculo facial superficial.', function: 'Eleva labio superior y dilata narinas.', position: { x: 429, y: 443 }, relatedInjuries: ['Parálisis facial (caída del surco nasogeniano)', 'Restricción del flujo aéreo nasal', 'Sobrecarga facial media'] },
    { id: 'cigomatico-menor', name: 'Cigomático Menor', nameEn: 'Zygomaticus Minor', layer: 'muscles', type: 'muscle', description: 'Músculo facial que eleva el labio.', function: 'Elevación del labio superior.', position: { x: 480, y: 536 }, relatedInjuries: ['Parálisis facial de Bell', 'Espasmo hemifacial', 'Disfunción de la expresión del labio superior'] },
    { id: 'risorio', name: 'Músculo Risorio', nameEn: 'Risorius', layer: 'muscles', type: 'muscle', description: 'Músculo de la sonrisa franca.', function: 'Retrae la comisura labial.', position: { x: 557, y: 573 }, relatedInjuries: ['Paresia facial periférica', 'Tensión excessive peribucal', 'Espasmo hemifacial lateral'] },
    { id: 'depresor-angulo-boca', name: 'Depresor del Ángulo de la Boca', nameEn: 'Depressor Anguli Oris', layer: 'muscles', type: 'muscle', description: 'Músculo triangular de los labios.', function: 'Deprime la comisura labial.', position: { x: 549, y: 381 }, relatedInjuries: ['Parálisis facial de Bell', 'Asimetría del labio inferior', 'Hipertonía depresora perioral'] },
    { id: 'depresor-labio-inferior', name: 'Depresor del Labio Inferior', nameEn: 'Depressor Labii Inferioris', layer: 'muscles', type: 'muscle', description: 'Músculo cuadrado del mentón.', function: 'Deprime el labio inferior.', position: { x: 403, y: 471 }, relatedInjuries: ['Disfunción motora del labio inferior', 'Incompetencia labial inferior', 'Parálisis de la rama marginal de la mandíbula'] },
    { id: 'platisma-cara', name: 'Músculo Platisma', nameEn: 'Platysma', layer: 'muscles', type: 'muscle', description: 'Músculo superficial del cuello y parte inferior de la cara.', function: 'Tensa la piel del cuello.', position: { x: 565, y: 352 }, relatedInjuries: ['Síndrome de tensión cérvico-facial', 'Bandas platismales dolorosas', 'Rigidez anterolateral del cuello y cara'] },
    { id: 'corrugador-superciliar', name: 'Corrugador Superciliar', nameEn: 'Corrugator Supercilii', layer: 'muscles', type: 'muscle', description: 'Músculo profundo bajo el frontal.', function: 'Junta las cejas (fruncir el ceño).', position: { x: 407, y: 537 }, relatedInjuries: ['Cefalea supraorbitaria', 'Cefalea tensional del entrecejo', 'Neuralgia supratroclear', 'Fatiga visual refractiva'] },
    { id: 'auricular-superior', name: 'Auricular Superior', nameEn: 'Superior Auricular', layer: 'muscles', type: 'muscle', description: 'Músculo extrínseco del oído.', function: 'Movilidad de la oreja.', position: { x: 515, y: 392 }, relatedInjuries: ['Tensión fascial aurículotemporal', 'Neuralgia occipital anterior', 'Dolor referido pericraneal'] },
    { id: 'auricular-anterior', name: 'Auricular Anterior', nameEn: 'Anterior Auricular', layer: 'muscles', type: 'muscle', description: 'Músculo extrínseco del oído.', function: 'Tracciona la oreja hacia adelante.', position: { x: 466, y: 532 }, relatedInjuries: ['Disfunción fascial preauricular', 'Tensión pericraneal por ATM', 'Otalgia referida muscular'] },
    { id: 'musculo-nasal', name: 'Músculo Nasal', nameEn: 'Nasalis', layer: 'muscles', type: 'muscle', description: 'Comprime o dilata las narinas.', function: 'Movilidad nasal.', position: { x: 458, y: 567 }, relatedInjuries: ['Disfunción del esfínter nasal', 'Rinitis vasomotora secundaria a hipertonía', 'Debilidad alar post-cirugía facial'] },
    { id: 'elevador-labio-superior', name: 'Elevador del Labio Superior', nameEn: 'Levator Labii Superioris', layer: 'muscles', type: 'muscle', description: 'Eleva el labio superior.', function: 'Expresión facial.', position: { x: 448, y: 599 }, relatedInjuries: ['Parálisis facial (pérdida de elevación labial)', 'Asimetría del surco nasolabial', 'Espasmo perinasal'] },
    { id: 'mentoniano', name: 'Músculo Mentoniano', nameEn: 'Mentalis', layer: 'muscles', type: 'muscle', description: 'Músculo en el vértice del mentón.', function: 'Eleva y protruye el labio inferior.', position: { x: 524, y: 417 }, relatedInjuries: ['Bruxismo (hipertonía del mentón)', 'Incompetencia del sellado labial inferior', 'Disquinesia mentoniana'] },

    // ── NERVIOS DE LA CABEZA Y CARA ──
    { id: 'trigemino', name: 'Nervio Trigémino (V)', nameEn: 'Trigeminal Nerve', layer: 'nerves', type: 'nerve', description: 'Principal nervio sensitivo de la cara.', function: 'Sensibilidad facial, masticación', position: { x: 250, y: 380 }, relatedInjuries: ['Neuralgia del Trigémino (V1, V2, V3)', 'Dolor de cabeza y cara', 'Cefalea en racimos', 'Disestesia / Entumecimiento facial'] },
    { id: 'facial-nerve', name: 'Nervio Facial (VII)', nameEn: 'Facial Nerve', layer: 'nerves', type: 'nerve', description: 'Controla los músculos de la expresión facial.', function: 'Inervación motora de la cara', position: { x: 220, y: 450 }, relatedInjuries: ['Parálisis facial de Bell (periférica)', 'Espasmo hemifacial', 'Asimetría en la expresión facial', 'Paresia post-viral del nervio facial'] },
    { id: 'occipital-mayor', name: 'N. Occipital Mayor', nameEn: 'Greater Occipital Nerve', layer: 'nerves', type: 'nerve', description: 'Nervio sensitivo de la región occipital.', position: { x: 650, y: 80 }, relatedInjuries: ['Neuralgia de Arnold (Occipital)', 'Cefalea tensional suboccipital', 'Migraña cervicogénica', 'Parestesia occipital'] },
    { id: 'nervio-supratroclear', name: 'Nervio Supratroclear', nameEn: 'Supratrochlear Nerve', layer: 'nerves', type: 'nerve', description: 'Rama sensitiva frontal.', position: { x: 432, y: 347 }, relatedInjuries: ['Neuralgia Supratroclear', 'Dolor de cabeza (fronto-orbitario)', 'Cefalea tensional frontal', 'Entumecimiento del puente nasal'] },
    { id: 'nervio-infraorbital', name: 'Nervio Infraorbital', nameEn: 'Infraorbital Nerve', layer: 'nerves', type: 'nerve', description: 'Nervio sensitivo de la mejilla y labio superior.', position: { x: 536, y: 465 }, relatedInjuries: ['Neuralgia Infraorbitaria (V2)', 'Entumecimiento / Parestesia de mejilla y labio superior', 'Dolor facial neuropático paranasal'] },
    { id: 'nervio-mentoniano', name: 'Nervio Mentoniano', nameEn: 'Mental Nerve', layer: 'nerves', type: 'nerve', description: 'Rama sensitiva para el labio inferior y mentón.', position: { x: 514, y: 568 }, relatedInjuries: ['Síndrome del mentón entumecido', 'Neuralgia Mentoniana', 'Neuropatía mentoniana por trauma o cirugía mandibular'] },
    { id: 'nervio-supraorbital', name: 'Nervio Supraorbital', nameEn: 'Supraorbital Nerve', layer: 'nerves', type: 'nerve', description: 'Nervio de la frente y cuero cabelludo.', position: { x: 565, y: 486 }, relatedInjuries: ['Neuralgia Supraorbitaria', 'Dolor de cabeza (Cefalea frontal)', 'Migraña y Cefaleas refractarias', 'Disestesia del cuero cabelludo anterior'] },
    { id: 'nervio-temporal', name: 'Nervio Temporal', nameEn: 'Temporal Nerve Branches', layer: 'nerves', type: 'nerve', description: 'Ramas para la región temporal.', position: { x: 514, y: 458 }, relatedInjuries: ['Neuralgia Auriculotemporal', 'Cefalea tensional temporal', 'Atrapamiento del nervio temporal', 'Dolor temporomandibular neurógeno'] },
    { id: 'nervio-cigomatico', name: 'Nervio Cigomático', nameEn: 'Zygomatic Nerve Branches', layer: 'nerves', type: 'nerve', description: 'Ramas faciales cigomáticas.', position: { x: 473, y: 423 }, relatedInjuries: ['Neuralgia Cigomaticofacial', 'Dolor neuropático cigomaticotemporal', 'Parestesia de pómulo y sien'] },
    { id: 'nervio-bucal', name: 'Nervio Bucal', nameEn: 'Buccal Nerve Branches', layer: 'nerves', type: 'nerve', description: 'Ramas sensitivas/motoras bucales.', position: { x: 587, y: 318 }, relatedInjuries: ['Neuralgia del Nervio Bucal', 'Dolor neuropático en la mucosa bucal', 'Parestesia de la mejilla inferior'] },
    { id: 'nervio-mandibular', name: 'Nervio Mandibular', nameEn: 'Mandibular Nerve Branches', layer: 'nerves', type: 'nerve', description: 'Ramas a lo largo del maxilar inferior.', position: { x: 540, y: 510 }, relatedInjuries: ['Disfunción de la ATM / Mandíbula', 'Neuralgia del Nervio Alveolar Inferior', 'Trismo neurogénico', 'Parestesia del labio y mentón (V3)'] },

    // ── SISTEMA CARDIOVASCULAR (VASOS SANGUÍNEOS) ──
    { id: 'temporal-superficial', name: 'A. Temporal Superficial', nameEn: 'Superficial Temporal Artery', layer: 'vessels', type: 'artery', description: 'Rama terminal de la carótida externa.', position: { x: 200, y: 220 }, relatedInjuries: ['Arteritis de células gigantes / Arteritis temporal', 'Migraña y Cefaleas pulsátiles', 'Cefalea tensional vascular'] },
    { id: 'facial-artery', name: 'Arteria Facial', nameEn: 'Facial Artery', layer: 'vessels', type: 'artery', description: 'Irriga la cara.', position: { x: 350, y: 600 }, relatedInjuries: ['Isquemia o insuficiencia arterial facial', 'Vasospasmo facial', 'Hematoma / Aneurisma facial post-traumático'] },
    { id: 'arteria-facial-rama', name: 'Arteria Facial (Ramas)', nameEn: 'Facial Artery Branches', layer: 'vessels', type: 'artery', description: 'Ramas principales que irrigan la cara.', position: { x: 450, y: 550 }, relatedInjuries: ['Claudicación vascular de los músculos faciales', 'Congestión / Alteración microvascular facial', 'Vasospasmo arterial'] },
    { id: 'arteria-temporal-sup-rama', name: 'Arteria Temporal Superficial', nameEn: 'Superficial Temporal Artery', layer: 'vessels', type: 'artery', description: 'Irriga la región temporal y cuero cabelludo.', position: { x: 400, y: 350 }, relatedInjuries: ['Arteritis temporal', 'Migraña y Cefaleas pulsátiles', 'Dolor vascular parietotemporal'] },
    { id: 'vena-facial', name: 'Vena Facial', nameEn: 'Facial Vein', layer: 'vessels', type: 'vein', description: 'Principal vena de drenaje de la cara.', position: { x: 550, y: 560 }, relatedInjuries: ['Tromboflebitis de la vena facial', 'Trombosis del seno cavernoso (por triángulo de la muerte facial)', 'Edema / Congestión venosa facial'] },
    { id: 'arteria-maxilar', name: 'Arteria Maxilar', nameEn: 'Maxillary Artery', layer: 'vessels', type: 'artery', description: 'Irriga estructuras profundas de la cara.', position: { x: 500, y: 480 }, relatedInjuries: ['Isquemia profunda orofacial', 'Vasospasmo de la arteria meníngea media (Cefalea vascular)', 'Epistaxis severa posterior'] },
    { id: 'arteria-angular', name: 'Arteria Angular', nameEn: 'Angular Artery', layer: 'vessels', type: 'artery', description: 'Rama terminal de la arteria facial cerca del ojo.', position: { x: 480, y: 400 }, relatedInjuries: ['Oclusión arterial nasogeniana', 'Vasospasmo angular periorbitario', 'Trombosis venosa/arterial facial medial'] },
    { id: 'arteria-supraorbitaria', name: 'Arteria Supraorbitaria', nameEn: 'Supraorbital Artery', layer: 'vessels', type: 'artery', description: 'Irriga la frente y órbita superior.', position: { x: 520, y: 320 }, relatedInjuries: ['Cefalea supraorbitaria vascular', 'Claudicación de vasos frontales', 'Isquemia del cuero cabelludo frontal'] },
    { id: 'vena-retromandibular', name: 'Vena Retromandibular', nameEn: 'Retromandibular Vein', layer: 'vessels', type: 'vein', description: 'Drena la región temporal y maxilar.', position: { x: 420, y: 500 }, relatedInjuries: ['Congestión venosa parotídea y mandibular', 'Flebitis retromandibular', 'Edema facial posterior'] },

    // ── HUESOS DE LA CABEZA Y CARA ──
    { id: 'frontal-bone', name: 'Hueso Frontal', nameEn: 'Frontal Bone', layer: 'bones', type: 'bone', description: 'Forma la frente y parte superior de las órbitas.', position: { x: 500, y: 150 }, relatedInjuries: ['Dolor de cabeza', 'Fractura del hueso frontal', 'Sinusitis frontal', 'Osteítis / Dolor periostico frontal'] },
    { id: 'parietal', name: 'Hueso Parietal', nameEn: 'Parietal Bone', layer: 'bones', type: 'bone', description: 'Par de huesos que forman el techo del cráneo.', position: { x: 300, y: 100 }, relatedInjuries: ['Traumatismo craneoencefálico leve (TCE)', 'Fractura parietal', 'Cefalohematoma o Cefalea sutural'] },
    { id: 'temporal-bone', name: 'Hueso Temporal', nameEn: 'Temporal Bone', layer: 'bones', type: 'bone', description: 'Aloja el oído y parte de la base del cráneo.', position: { x: 180, y: 300 }, relatedInjuries: ['Vértigo y Mareo de origen cervical', 'Disfunción temporomandibular otógena', 'Fractura de peñasco del temporal', 'Mastoiditis'] },
    { id: 'cigomatico', name: 'Hueso Cigomático', nameEn: 'Zygomatic Bone', layer: 'bones', type: 'bone', description: 'Forma la prominencia del pómulo.', position: { x: 280, y: 420 }, relatedInjuries: ['Fractura del complejo cigomático-maxilar', 'Asimetría del pómulo post-traumática', 'Neuralgia por fisura malar'] },
    { id: 'mandibula', name: 'Mandíbula', nameEn: 'Mandible', layer: 'bones', type: 'bone', description: 'Hueso móvil que forma la parte inferior de la cara.', function: 'Masticación, habla', position: { x: 450, y: 720 }, relatedInjuries: ['Disfunción de la ATM / Mandíbula', 'Fractura de mandíbula', 'Luxación mandibular', 'Osteomiélitis mandibular / Bruxismo'] },
    { id: 'atm', name: 'Articulación Temporomandibular', nameEn: 'TMJ', layer: 'bones', type: 'cartilage', description: 'Articulación que conecta la mandíbula con el cráneo.', function: 'Apertura y cierre de la boca', position: { x: 200, y: 420 }, relatedInjuries: ['Disfunción de la ATM / Mandíbula', 'Luxación articular temporomandibular', 'Artritis / Artrosis de la ATM', 'Chasquido y Bloqueo mandibular'] },
    { id: 'glabela-frontal', name: 'Glabela (Frontal)', nameEn: 'Glabella', layer: 'bones', type: 'bone', description: 'Área lisa entre las cejas.', position: { x: 587, y: 574 }, relatedInjuries: ['Contusión o traumatismo glabelar', 'Sinusitis frontal medial', 'Dolor supraorbitario central'] },
    { id: 'foramen-supraorbitario', name: 'Foramen Supraorbitario', nameEn: 'Supraorbital Foramen', layer: 'bones', type: 'bone', description: 'Orificio en el borde superior de la órbita.', position: { x: 534, y: 450 }, relatedInjuries: ['Atrapamiento del nervio supraorbitario', 'Neuralgia supraorbitaria en la escotadura', 'Puntos dolorosos de Valleix (V1)'] },
    { id: 'cara-orbitaria-frontal', name: 'Cara Orbitaria (Frontal)', nameEn: 'Orbital Surface of Frontal Bone', layer: 'bones', type: 'bone', description: 'Techo de la cavidad orbitaria.', position: { x: 514, y: 454 }, relatedInjuries: ['Fractura del techo de la órbita', 'Hematoma retrobulbar post-traumático', 'Cefalea orbitaria profunda'] },
    { id: 'ala-menor-esfenoides', name: 'Ala Menor del Esfenoides', nameEn: 'Lesser Wing of Sphenoid', layer: 'bones', type: 'bone', description: 'Parte del hueso esfenoides en la órbita.', position: { x: 426, y: 530 }, relatedInjuries: ['Síndrome de hendidura esfenoidal', 'Cefalea retrorbitaria profunda', 'Traumatismo de la base del cráneo'] },
    { id: 'proceso-frontal-maxilar', name: 'Proceso Frontal del Maxilar', nameEn: 'Frontal Process of Maxilla', layer: 'bones', type: 'bone', description: 'Articula con el hueso frontal.', position: { x: 436, y: 596 }, relatedInjuries: ['Fractura naso-etmoido-maxilar', 'Disfunción del conducto nasolacrimal', 'Trauma mediacial'] },
    { id: 'hueso-esfenoides', name: 'Hueso Esfenoides', nameEn: 'Sphenoid Bone', layer: 'bones', type: 'bone', description: 'Hueso impar en la base del cráneo.', position: { x: 423, y: 519 }, relatedInjuries: ['Sinusitis esfenoidal', 'Síndrome del seno cavernoso', 'Cefalea craneal profunda basal'] },
    { id: 'proceso-temporal-cigomatico', name: 'Proceso Temporal del Cigomático', nameEn: 'Temporal Process of Zygomatic Bone', layer: 'bones', type: 'bone', description: 'Articula con el hueso temporal.', position: { x: 514, y: 312 }, relatedInjuries: ['Fractura del arco cigomático', 'Atrapamiento del músculo temporal', 'Trismo por depresión del arco malar'] },
    { id: 'hueso-etmoides', name: 'Hueso Etmoides', nameEn: 'Ethmoid Bone', layer: 'bones', type: 'bone', description: 'Hueso del cráneo en el techo de la cavidad nasal.', position: { x: 581, y: 508 }, relatedInjuries: ['Sinusitis etmoidal', 'Fractura de lámina cribosa (Rinorrea de LCR)', 'Fístula de líquido cefalorraquídeo'] },
    { id: 'rama-mandibula', name: 'Rama de la Mandíbula', nameEn: 'Ramus of Mandible', layer: 'bones', type: 'bone', description: 'Parte ascendente de la mandíbula.', position: { x: 553, y: 578 }, relatedInjuries: ['Disfunción de la ATM / Mandíbula', 'Fractura de la rama ascendente mandibular', 'Espasmo severo del masetero'] },
    { id: 'espina-nasal-anterior', name: 'Espina Nasal Anterior', nameEn: 'Anterior Nasal Spine', layer: 'bones', type: 'bone', description: 'Proyección ósea del maxilar.', position: { x: 512, y: 472 }, relatedInjuries: ['Traumatismo nasal inferior', 'Desviación septal anterior', 'Fisura maxilo-nasal'] },
    { id: 'proceso-alveolar-maxilar', name: 'Proceso Alveolar del Maxilar', nameEn: 'Alveolar Process of Maxilla', layer: 'bones', type: 'bone', description: 'Contiene los dientes superiores.', position: { x: 739, y: 339 }, relatedInjuries: ['Trauma alvéolo-dentario superior', 'Periodontitis / Dolor referido dental', 'Fisura del arco alveolar'] },
    { id: 'hueso-nasal', name: 'Hueso Nasal', nameEn: 'Nasal Bone', layer: 'bones', type: 'bone', description: 'Hueso par que forma el puente de la nariz.', position: { x: 532, y: 536 }, relatedInjuries: ['Fractura propia de huesos nasales', 'Deformidad post-traumática nasal', 'Epistaxis traumática'] },
    { id: 'lamina-orbitaria-etmoides', name: 'Lámina Orbitaria (Etmoides)', nameEn: 'Orbital Lamina of Ethmoid', layer: 'bones', type: 'bone', description: 'Forma la pared medial de la órbita.', position: { x: 453, y: 441 }, relatedInjuries: ['Fractura por estallido orbitario (Blow-out)', 'Enfisema orbitario secundario', 'Celulitis orbitaria por etmoiditis'] },
    { id: 'sutura-coronal', name: 'Sutura Coronal', nameEn: 'Coronal Suture', layer: 'bones', type: 'bone', description: 'Articulación entre frontal y parietales.', position: { x: 508, y: 521 }, relatedInjuries: ['Craneosinostosis coronal', 'Cefalea sutural o tensional pericraneal', 'Traumatismo craneal parietofrontal'] },
    { id: 'proceso-frontal-cigomatico', name: 'Proceso Frontal del Cigomático', nameEn: 'Frontal Process of Zygomatic Bone', layer: 'bones', type: 'bone', description: 'Articula con el hueso frontal.', position: { x: 449, y: 556 }, relatedInjuries: ['Disyunción cigomático-frontal', 'Fractura del reborde orbitario lateral', 'Traumatismo malar superior'] },
    { id: 'ala-mayor-esfenoides', name: 'Ala Mayor del Esfenoides', nameEn: 'Greater Wing of Sphenoid', layer: 'bones', type: 'bone', description: 'Parte del hueso esfenoides.', position: { x: 596, y: 300 }, relatedInjuries: ['Pteroartrosis / Cefalea del pterion', 'Fractura de fosa craneal media', 'Cefalea en sien'] },
    { id: 'cara-orbitaria-cigomatico', name: 'Cara Orbitaria del Cigomático', nameEn: 'Orbital Surface of Zygomatic Bone', layer: 'bones', type: 'bone', description: 'Parte del suelo orbitario.', position: { x: 545, y: 326 }, relatedInjuries: ['Fractura del suelo y pared lateral orbitaria', 'Diplopía por atrapamiento muscular orbitario'] },
    { id: 'cara-orbitaria-maxilar', name: 'Cara Orbitaria del Maxilar', nameEn: 'Orbital Surface of Maxilla', layer: 'bones', type: 'bone', description: 'Forma el suelo de la órbita.', position: { x: 555, y: 688 }, relatedInjuries: ['Fractura del suelo de la órbita (Blow-out)', 'Atrapamiento del músculo recto inferior', 'Hipestesia del nervio infraorbitario'] },
    { id: 'proceso-cigomatico-maxilar', name: 'Proceso Cigomático del Maxilar', nameEn: 'Zygomatic Process of Maxilla', layer: 'bones', type: 'bone', description: 'Articula con el hueso cigomático.', position: { x: 589, y: 485 }, relatedInjuries: ['Fractura Le Fort I/II', 'Trauma del tercio medio facial', 'Hipotrofia cigomato-maxilar'] },
    { id: 'foramen-infraorbitario', name: 'Foramen Infraorbitario', nameEn: 'Infraorbital Foramen', layer: 'bones', type: 'bone', description: 'Orificio en el maxilar para el nervio infraorbitario.', position: { x: 470, y: 582 }, relatedInjuries: ['Neuralgia Infraorbitaria en el foramen', 'Compresión post-fractura maxilar', 'Punto doloroso Valleix infraorbitario'] },
    { id: 'foramen-mentoniano', name: 'Foramen Mentoniano', nameEn: 'Mental Foramen', layer: 'bones', type: 'bone', description: 'Orificio en la mandíbula.', position: { x: 594, y: 318 }, relatedInjuries: ['Neuralgia Mentoniana en el foramen', 'Atrapamiento nervioso por prótesis / cirugía mandibular', 'Punto doloroso Valleix mandibular'] },
    { id: 'cuerpo-mandibula', name: 'Cuerpo de la Mandíbula', nameEn: 'Body of Mandible', layer: 'bones', type: 'bone', description: 'Porción horizontal de la mandíbula.', position: { x: 383, y: 319 }, relatedInjuries: ['Disfunción de la ATM / Mandíbula', 'Fractura del cuerpo mandibular', 'Osteonecrosis mandibular / Bruxismo severo'] },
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
    { id: 'escalenos', name: 'Músculos Escalenos', nameEn: 'Scalene Muscles', layer: 'muscles', type: 'muscle', description: 'Grupo de tres músculos del cuello lateral.', function: 'Flexión lateral del cuello', position: { x: 350, y: 500 }, relatedInjuries: ['Cervicalgia'] },
    { id: 'esplenio', name: 'Esplenio de la Cabeza', nameEn: 'Splenius Capitis', layer: 'muscles', type: 'muscle', description: 'Músculo posterior del cuello.', function: 'Extensión y rotación de la cabeza', position: { x: 650, y: 300 }, relatedInjuries: ['Cervicalgia', 'Tortícolis'] },
    { id: 'suboccipitales', name: 'Músculos Suboccipitales', nameEn: 'Suboccipital Muscles', layer: 'muscles', type: 'muscle', description: '4 músculos profundos entre C1-C2 y el occipital.', function: 'Extensión fina y rotación', position: { x: 550, y: 150 }, relatedInjuries: ['Cefalea tensional', 'Cervicalgia'] },
    { id: 'atlas-c1', name: 'Atlas (C1)', nameEn: 'Atlas (C1)', layer: 'bones', type: 'bone', description: 'Primera vértebra cervical.', function: 'Flexión/extensión de la cabeza', position: { x: 500, y: 180 }, relatedInjuries: ['Cervicalgia'] },
    { id: 'axis-c2', name: 'Axis (C2)', nameEn: 'Axis (C2)', layer: 'bones', type: 'bone', description: 'Segunda vértebra cervical con proceso odontoides.', function: 'Rotación de la cabeza', position: { x: 500, y: 250 }, relatedInjuries: ['Cervicalgia'] },
    { id: 'c3-c7', name: 'Vértebras C3-C7', nameEn: 'Cervical Vertebrae C3-C7', layer: 'bones', type: 'bone', description: 'Vértebras cervicales inferiores.', position: { x: 500, y: 450 }, relatedInjuries: ['Hernia discal cervical', 'Protrusión discal cervical'] },
    { id: 'disco-cervical', name: 'Discos Cervicales', nameEn: 'Cervical Discs', layer: 'bones', type: 'cartilage', description: 'Discos fibrocartilaginosos cervicales.', position: { x: 550, y: 350 }, relatedInjuries: ['Hernia discal cervical', 'Protrusión discal cervical'] },
    { id: 'carotida-comun', name: 'A. Carótida Común', nameEn: 'Common Carotid Artery', layer: 'vessels', type: 'artery', description: 'Arteria principal del cuello.', position: { x: 400, y: 400 }, relatedInjuries: [] },
    { id: 'yugular-interna', name: 'V. Yugular Interna', nameEn: 'Internal Jugular Vein', layer: 'vessels', type: 'vein', description: 'Vena principal de drenaje.', position: { x: 350, y: 420 }, relatedInjuries: [] },
    { id: 'vertebral-artery', name: 'A. Vertebral', nameEn: 'Vertebral Artery', layer: 'vessels', type: 'artery', description: 'Asciende al cerebro por los forámenes cervicales.', position: { x: 450, y: 300 }, relatedInjuries: ['Vértigo y Mareo de origen cervical'] },
    { id: 'plexo-cervical', name: 'Plexo Cervical', nameEn: 'Cervical Plexus', layer: 'nerves', type: 'nerve', description: 'Red nerviosa C1-C4.', function: 'Inervación del cuello', position: { x: 300, y: 350 }, relatedInjuries: ['Cervicalgia', 'Dolor cervical'] },
    { id: 'accesorio-espinal', name: 'Nervio Accesorio (XI)', nameEn: 'Accessory Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva el ECM y el trapecio.', function: 'Rotación de la cabeza', position: { x: 220, y: 380 }, relatedInjuries: ['Tortícolis'] },

    // === NUEVOS VASOS (IMAGEN 1) ===
    { id: 'arteria-cervical-ascendente', name: 'Arteria Cervical Ascendente', nameEn: 'Ascending Cervical Artery', layer: 'vessels', type: 'artery', description: 'Rama del tronco tirocervical.', position: { x: 425, y: 480 }, relatedInjuries: [] },
    { id: 'arteria-tiroidea-inferior', name: 'Arteria Tiroidea Inferior', nameEn: 'Inferior Thyroid Artery', layer: 'vessels', type: 'artery', description: 'Irriga la glándula tiroides.', position: { x: 410, y: 510 }, relatedInjuries: [] },
    { id: 'tronco-cervicodorsal', name: 'Tronco Cervicodorsal', nameEn: 'Cervicodorsal Trunk', layer: 'vessels', type: 'artery', description: 'Arteria cervical transversa.', position: { x: 550, y: 415 }, relatedInjuries: [] },
    { id: 'tronco-tirocervical', name: 'Tronco Tirocervical', nameEn: 'Thyrocervical Trunk', layer: 'vessels', type: 'artery', description: 'Rama de la arteria subclavia.', position: { x: 430, y: 490 }, relatedInjuries: [] },
    { id: 'arteria-supraescapular', name: 'Arteria Supraescapular', nameEn: 'Suprascapular Artery', layer: 'vessels', type: 'artery', description: 'Irriga músculos del hombro.', position: { x: 580, y: 530 }, relatedInjuries: [] },
    { id: 'tronco-costocervical', name: 'Tronco Costocervical', nameEn: 'Costocervical Trunk', layer: 'vessels', type: 'artery', description: 'Rama posterior de la arteria subclavia.', position: { x: 490, y: 580 }, relatedInjuries: [] },
    { id: 'arteria-subclavia', name: 'Arteria Subclavia', nameEn: 'Subclavian Artery', layer: 'vessels', type: 'artery', description: 'Arteria principal del miembro superior.', position: { x: 520, y: 610 }, relatedInjuries: [] },
    { id: 'arteria-toracica-interna', name: 'Arteria Torácica Interna', nameEn: 'Internal Thoracic Artery', layer: 'vessels', type: 'artery', description: 'Desciende hacia el tórax.', position: { x: 470, y: 650 }, relatedInjuries: [] },
    { id: 'arteria-axilar', name: 'Arteria Axilar', nameEn: 'Axillary Artery', layer: 'vessels', type: 'artery', description: 'Continuación de la subclavia.', position: { x: 620, y: 640 }, relatedInjuries: [] },
    { id: 'tronco-braquiocefalico', name: 'Tronco Braquiocefálico', nameEn: 'Brachiocephalic Trunk', layer: 'vessels', type: 'artery', description: 'Rama del arco aórtico (lado derecho).', position: { x: 450, y: 690 }, relatedInjuries: [] },

    // === NUEVOS MÚSCULOS Y TRIÁNGULOS (IMAGEN 2) ===
    { id: 'triangulo-submandibular', name: 'Triángulo Submandibular', nameEn: 'Submandibular Triangle', layer: 'muscles', type: 'muscle', description: 'Región anterior del cuello.', position: { x: 485, y: 412 }, relatedInjuries: [] },
    { id: 'triangulo-submentoniano', name: 'Triángulo Submentoniano', nameEn: 'Submental Triangle', layer: 'muscles', type: 'muscle', description: 'Región anterior bajo el mentón.', position: { x: 525, y: 440 }, relatedInjuries: [] },
    { id: 'triangulo-muscular', name: 'Triángulo Muscular', nameEn: 'Muscular Triangle', layer: 'muscles', type: 'muscle', description: 'Contiene músculos infrahioideos.', position: { x: 470, y: 480 }, relatedInjuries: [] },
    { id: 'triangulo-occipital', name: 'Triángulo Occipital', nameEn: 'Occipital Triangle', layer: 'muscles', type: 'muscle', description: 'Parte del triángulo posterior del cuello.', position: { x: 590, y: 430 }, relatedInjuries: [] },
    { id: 'triangulo-omoclavicular', name: 'Triángulo Omoclavicular', nameEn: 'Omoclavicular Triangle', layer: 'muscles', type: 'muscle', description: 'Triángulo supraclavicular.', position: { x: 670, y: 755 }, relatedInjuries: [] },
    { id: 'musculo-estilohioideo', name: 'Músculo Estilohioideo', nameEn: 'Stylohyoid Muscle', layer: 'muscles', type: 'muscle', description: 'Eleva el hueso hioides.', function: 'Deglución.', position: { x: 450, y: 390 }, relatedInjuries: [] },
    { id: 'musculo-digastrico', name: 'Músculo Digástrico', nameEn: 'Digastric Muscle', layer: 'muscles', type: 'muscle', description: 'Abre la mandíbula y eleva el hioides.', function: 'Apertura de la boca.', position: { x: 490, y: 400 }, relatedInjuries: [] },
    { id: 'musculo-hiogloso', name: 'Músculo Hiogloso', nameEn: 'Hyoglossus Muscle', layer: 'muscles', type: 'muscle', description: 'Deprime la lengua.', function: 'Movimiento de la lengua.', position: { x: 460, y: 420 }, relatedInjuries: [] },
    { id: 'musculo-milohioideo', name: 'Músculo Milohioideo', nameEn: 'Mylohyoid Muscle', layer: 'muscles', type: 'muscle', description: 'Forma el suelo de la boca.', function: 'Eleva suelo de la boca.', position: { x: 500, y: 430 }, relatedInjuries: [] },
    { id: 'musculo-tirohioideo', name: 'Músculo Tirohioideo', nameEn: 'Thyrohyoid Muscle', layer: 'muscles', type: 'muscle', description: 'Deprime el hioides.', function: 'Deglución.', position: { x: 440, y: 450 }, relatedInjuries: [] },
    { id: 'musculo-trapecio', name: 'Músculo Trapecio', nameEn: 'Trapezius Muscle', layer: 'muscles', type: 'muscle', description: 'Músculo superficial del cuello posterior.', function: 'Extensión y elevación.', position: { x: 600, y: 500 }, relatedInjuries: ['Cervicalgia', 'Dolor cervical'] },
    { id: 'musculo-omohioideo', name: 'Músculo Omohioideo', nameEn: 'Omohyoid Muscle', layer: 'muscles', type: 'muscle', description: 'Músculo infrahioideo.', function: 'Deprime el hioides.', position: { x: 550, y: 490 }, relatedInjuries: [] },
    { id: 'musculo-esternohioideo', name: 'Músculo Esternohioideo', nameEn: 'Sternohyoid Muscle', layer: 'muscles', type: 'muscle', description: 'Músculo anterior del cuello.', function: 'Deprime el hioides.', position: { x: 373, y: 741 }, relatedInjuries: [] },
    { id: 'elevador-escapula', name: 'Elevador de la Escápula', nameEn: 'Levator Scapulae', layer: 'muscles', type: 'muscle', description: 'Eleva la escápula.', function: 'Elevación de hombros.', position: { x: 580, y: 450 }, relatedInjuries: ['Cervicalgia'] },
    { id: 'escaleno-medio', name: 'Músculo Escaleno Medio', nameEn: 'Middle Scalene', layer: 'muscles', type: 'muscle', description: 'Flexor lateral del cuello.', function: 'Flexión lateral.', position: { x: 530, y: 460 }, relatedInjuries: [] },
    { id: 'escaleno-posterior', name: 'Músculo Escaleno Posterior', nameEn: 'Posterior Scalene', layer: 'muscles', type: 'muscle', description: 'Músculo profundo del cuello.', function: 'Flexión lateral.', position: { x: 560, y: 470 }, relatedInjuries: [] },
    { id: 'escaleno-anterior', name: 'Músculo Escaleno Anterior', nameEn: 'Anterior Scalene', layer: 'muscles', type: 'muscle', description: 'Músculo profundo del cuello.', function: 'Flexión del cuello.', position: { x: 281, y: 804 }, relatedInjuries: [] },

    // === NUEVOS NERVIOS (IMAGEN 3) ===
    { id: 'nervio-occipital-menor', name: 'Nervio Occipital Menor', nameEn: 'Lesser Occipital Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva piel posterior a la oreja (C2).', position: { x: 460, y: 410 }, relatedInjuries: [] },
    { id: 'tercer-nervio-occipital', name: 'Tercer Nervio Occipital', nameEn: 'Third Occipital Nerve', layer: 'nerves', type: 'nerve', description: 'Rama dorsal de C3.', position: { x: 540, y: 420 }, relatedInjuries: [] },
    { id: 'nervio-auricular-mayor', name: 'Nervio Auricular Mayor', nameEn: 'Great Auricular Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva piel de la oreja y parótida (C2-C3).', position: { x: 480, y: 440 }, relatedInjuries: [] },
    { id: 'nervio-cervical-transverso', name: 'Nervio Cervical Transverso', nameEn: 'Transverse Cervical Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva piel anterior del cuello (C2-C3).', position: { x: 510, y: 460 }, relatedInjuries: [] },
    { id: 'nervio-supraclavicular', name: 'Nervio Supraclavicular', nameEn: 'Supraclavicular Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva piel sobre la clavícula (C3-C4).', position: { x: 530, y: 520 }, relatedInjuries: [] },
    { id: 'ramos-posteriores-cervicales', name: 'Ramos Posteriores Cervicales', nameEn: 'Posterior Cervical Rami', layer: 'nerves', type: 'nerve', description: 'Ramas sensitivas y motoras posteriores.', position: { x: 590, y: 500 }, relatedInjuries: [] },

    // === NUEVOS HUESOS (IMAGEN 4) ===
    { id: 'vertebra-c3', name: 'Vértebra C3', nameEn: 'C3 Vertebra', layer: 'bones', type: 'bone', description: 'Tercera vértebra cervical.', position: { x: 490, y: 400 }, relatedInjuries: ['Cervicalgia'] },
    { id: 'vertebra-c4', name: 'Vértebra C4', nameEn: 'C4 Vertebra', layer: 'bones', type: 'bone', description: 'Cuarta vértebra cervical.', position: { x: 490, y: 440 }, relatedInjuries: ['Cervicalgia'] },
    { id: 'vertebra-c5', name: 'Vértebra C5', nameEn: 'C5 Vertebra', layer: 'bones', type: 'bone', description: 'Quinta vértebra cervical.', position: { x: 490, y: 480 }, relatedInjuries: ['Cervicalgia'] },
    { id: 'vertebra-c6', name: 'Vértebra C6', nameEn: 'C6 Vertebra', layer: 'bones', type: 'bone', description: 'Sexta vértebra cervical.', position: { x: 490, y: 520 }, relatedInjuries: ['Cervicalgia'] },
    { id: 'vertebra-c7', name: 'Vértebra C7 (Prominente)', nameEn: 'C7 Vertebra', layer: 'bones', type: 'bone', description: 'Séptima vértebra cervical.', position: { x: 490, y: 560 }, relatedInjuries: ['Cervicalgia'] },
    { id: 'vertebra-t1', name: 'Vértebra T1', nameEn: 'T1 Vertebra', layer: 'bones', type: 'bone', description: 'Primera vértebra torácica.', position: { x: 490, y: 600 }, relatedInjuries: [] },
    { id: 'hueso-hioides', name: 'Hueso Hioides', nameEn: 'Hyoid Bone', layer: 'bones', type: 'bone', description: 'Hueso flotante anterior en el cuello.', position: { x: 430, y: 410 }, relatedInjuries: [] },
    { id: 'primera-costilla', name: 'Primera Costilla', nameEn: 'First Rib', layer: 'bones', type: 'bone', description: 'Anillo superior del tórax.', position: { x: 550, y: 610 }, relatedInjuries: [] },
    { id: 'clavicula', name: 'Clavícula', nameEn: 'Clavicle', layer: 'bones', type: 'bone', description: 'Hueso del cuello inferior / hombro.', position: { x: 590, y: 630 }, relatedInjuries: [] },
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
    { id: 'infraespinoso', name: 'Infraespinoso', nameEn: 'Infraspinatus', layer: 'muscles', type: 'muscle', description: 'Manguito rotador posterior.', function: 'Rotación externa', position: { x: 650, y: 400 }, relatedInjuries: ['Rotura del manguito rotador'] },
    { id: 'subescapular', name: 'Subescapular', nameEn: 'Subscapularis', layer: 'muscles', type: 'muscle', description: 'Manguito rotador anterior.', function: 'Rotación interna', position: { x: 400, y: 420 }, relatedInjuries: ['Rotura del manguito rotador'] },
    { id: 'pectoral-mayor', name: 'Pectoral Mayor', nameEn: 'Pectoralis Major', layer: 'muscles', type: 'muscle', description: 'Músculo grande del pecho.', function: 'Aducción y flexión del brazo', position: { x: 300, y: 480 }, relatedInjuries: ['Dolor de hombro'] },
    { id: 'trapecio', name: 'Trapecio', nameEn: 'Trapezius', layer: 'muscles', type: 'muscle', description: 'Músculo superficial grande de la espalda.', function: 'Movimientos de la escápula', position: { x: 700, y: 200 }, relatedInjuries: ['Dolor de hombro'] },
    { id: 'clavicula', name: 'Clavícula', nameEn: 'Clavicle', layer: 'bones', type: 'bone', description: 'Conecta esternón con escápula.', position: { x: 350, y: 150 }, relatedInjuries: [] },
    { id: 'escapula', name: 'Escápula', nameEn: 'Scapula', layer: 'bones', type: 'bone', description: 'Hueso plano triangular posterior.', position: { x: 700, y: 350 }, relatedInjuries: [] },
    { id: 'humero-proximal', name: 'Húmero Proximal', nameEn: 'Proximal Humerus', layer: 'bones', type: 'bone', description: 'Cabeza humeral esférica.', position: { x: 250, y: 380 }, relatedInjuries: ['Luxación de hombro'] },
    { id: 'acromion', name: 'Acromion', nameEn: 'Acromion', layer: 'bones', type: 'bone', description: 'Techo óseo del hombro.', position: { x: 480, y: 150 }, relatedInjuries: ['Síndrome subacromial', 'Bursitis subacromial'] },
    { id: 'glenoides', name: 'Cavidad Glenoidea', nameEn: 'Glenoid Cavity', layer: 'bones', type: 'cartilage', description: 'Cavidad articular de la escápula.', position: { x: 500, y: 320 }, relatedInjuries: ['Luxación de hombro', 'Artrosis de hombro'] },
    { id: 'axilar-artery', name: 'A. Axilar', nameEn: 'Axillary Artery', layer: 'vessels', type: 'artery', description: 'Arteria principal del hombro.', position: { x: 380, y: 450 }, relatedInjuries: [] },
    { id: 'axilar-nerve', name: 'N. Axilar', nameEn: 'Axillary Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva deltoides y redondo menor (C5-C6).', function: 'Abducción del brazo', position: { x: 814, y: 250 }, relatedInjuries: ['Luxación de hombro'] },
    { id: 'supraescapular-nerve', name: 'N. Supraescapular', nameEn: 'Suprascapular Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva supraespinoso e infraespinoso.', position: { x: 600, y: 220 }, relatedInjuries: ['Rotura del manguito rotador'] },
    { id: 'bolsa-subacromial', name: 'Bursa Subacromial', nameEn: 'Subacromial Bursa', layer: 'muscles', type: 'fascia', description: 'Bolsa sinovial bajo el acromion.', position: { x: 420, y: 220 }, relatedInjuries: ['Bursitis subacromial'] },

    // === NUEVOS HUESOS (IMAGENES HOMBRO) ===
    { id: 'apofisis-coracoides', name: 'Apófisis Coracoides', nameEn: 'Coracoid Process', layer: 'bones', type: 'bone', description: 'Proyección en forma de gancho de la escápula.', position: { x: 450, y: 260 }, relatedInjuries: [] },
    { id: 'cabeza-humero', name: 'Cabeza del Húmero', nameEn: 'Head of Humerus', layer: 'bones', type: 'bone', description: 'Extremo esférico del húmero que articula con la escápula.', position: { x: 380, y: 310 }, relatedInjuries: ['Luxación de hombro'] },
    { id: 'humero', name: 'Húmero', nameEn: 'Humerus', layer: 'bones', type: 'bone', description: 'Hueso largo del brazo.', position: { x: 320, y: 460 }, relatedInjuries: [] },

    // === NUEVOS MÚSCULOS (IMAGENES HOMBRO) ===
    { id: 'musculo-redondo-menor', name: 'Músculo Redondo Menor', nameEn: 'Teres Minor', layer: 'muscles', type: 'muscle', description: 'Músculo posterior del manguito rotador.', function: 'Rotación externa del brazo.', position: { x: 520, y: 420 }, relatedInjuries: ['Rotura del manguito rotador'] },
    { id: 'musculo-redondo-mayor', name: 'Músculo Redondo Mayor', nameEn: 'Teres Major', layer: 'muscles', type: 'muscle', description: 'Músculo inferior a la escápula.', function: 'Aducción y rotación interna.', position: { x: 550, y: 460 }, relatedInjuries: [] },
    { id: 'musculo-triceps-braquial', name: 'Músculo Tríceps Braquial', nameEn: 'Triceps Brachii', layer: 'muscles', type: 'muscle', description: 'Músculo posterior del brazo.', function: 'Extensión del codo y hombro.', position: { x: 300, y: 550 }, relatedInjuries: [] },
    { id: 'musculo-anconeo', name: 'Músculo Ancóneo', nameEn: 'Anconeus', layer: 'muscles', type: 'muscle', description: 'Músculo pequeño en la cara posterior del codo/brazo.', function: 'Estabiliza el codo.', position: { x: 340, y: 620 }, relatedInjuries: [] },
    { id: 'musculo-coracobraquial', name: 'Músculo Coracobraquial', nameEn: 'Coracobrachialis', layer: 'muscles', type: 'muscle', description: 'Músculo de la axila al brazo.', function: 'Flexión y aducción del brazo.', position: { x: 420, y: 440 }, relatedInjuries: [] },
    { id: 'musculo-biceps-braquial', name: 'Músculo Bíceps Braquial', nameEn: 'Biceps Brachii', layer: 'muscles', type: 'muscle', description: 'Músculo anterior del brazo.', function: 'Flexión del codo y hombro.', position: { x: 380, y: 520 }, relatedInjuries: [] },
    { id: 'musculo-braquial', name: 'Músculo Braquial', nameEn: 'Brachialis', layer: 'muscles', type: 'muscle', description: 'Músculo profundo bajo el bíceps.', function: 'Flexor potente del codo.', position: { x: 360, y: 570 }, relatedInjuries: [] },

    // === NUEVOS VASOS (IMAGENES HOMBRO) ===
    { id: 'arteria-toracica-superior', name: 'Arteria Torácica Superior', nameEn: 'Superior Thoracic Artery', layer: 'vessels', type: 'artery', description: 'Rama de la primera porción de la arteria axilar.', position: { x: 500, y: 350 }, relatedInjuries: [] },
    { id: 'arteria-toracica-lateral', name: 'Arteria Torácica Lateral', nameEn: 'Lateral Thoracic Artery', layer: 'vessels', type: 'artery', description: 'Irriga la pared torácica lateral.', position: { x: 540, y: 450 }, relatedInjuries: [] },
    { id: 'tronco-toracoacromial', name: 'Tronco Toracoacromial', nameEn: 'Thoracoacromial Trunk', layer: 'vessels', type: 'artery', description: 'Arteria corta que se divide en varias ramas para el hombro.', position: { x: 460, y: 310 }, relatedInjuries: [] },
    { id: 'arteria-subescapular-hombro', name: 'Arteria Subescapular', nameEn: 'Subscapular Artery', layer: 'vessels', type: 'artery', description: 'Rama más grande de la arteria axilar.', position: { x: 480, y: 420 }, relatedInjuries: [] },
    { id: 'arteria-humeral-circunfleja', name: 'Arteria Humeral Circunfleja', nameEn: 'Circumflex Humeral Artery', layer: 'vessels', type: 'artery', description: 'Rodea el cuello quirúrgico del húmero.', position: { x: 370, y: 380 }, relatedInjuries: [] },

    // === NUEVOS NERVIOS (IMAGENES HOMBRO) ===
    { id: 'nervio-subescapular', name: 'Nervio Subescapular', nameEn: 'Subscapular Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva los músculos subescapular y redondo mayor.', position: { x: 288, y: 341 }, relatedInjuries: [] },
    { id: 'nervio-musculocutaneo', name: 'Nervio Musculocutáneo', nameEn: 'Musculocutaneous Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva el coracobraquial, bíceps y braquial.', position: { x: 410, y: 460 }, relatedInjuries: [] },
    { id: 'nervio-radial-hombro', name: 'Nervio Radial', nameEn: 'Radial Nerve', layer: 'nerves', type: 'nerve', description: 'Recorre la cara posterior del brazo.', position: { x: 330, y: 530 }, relatedInjuries: [] },
    { id: 'nervio-mediano-hombro', name: 'Nervio Mediano', nameEn: 'Median Nerve', layer: 'nerves', type: 'nerve', description: 'Desciende por el brazo medial.', position: { x: 430, y: 550 }, relatedInjuries: [] },
    { id: 'nervio-cubital-hombro', name: 'Nervio Cubital', nameEn: 'Ulnar Nerve', layer: 'nerves', type: 'nerve', description: 'Pasa por el lado medial del codo y brazo.', position: { x: 460, y: 580 }, relatedInjuries: [] },

    // === ESTRUCTURAS DE PLEXO BRAQUIAL Y LIGAMENTOS/TENDONES (NUEVA IMAGEN) ===
    { id: 'nervio-toracico-anterior-ext', name: 'N. Torácico Anterior Ext.', nameEn: 'External Anterior Thoracic Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva el pectoral mayor.', position: { x: 510, y: 320 }, relatedInjuries: [] },
    { id: 'nervio-toracico-anterior-int', name: 'N. Torácico Anterior Int.', nameEn: 'Internal Anterior Thoracic Nerve', layer: 'nerves', type: 'nerve', description: 'Inerva el pectoral menor y mayor.', position: { x: 530, y: 350 }, relatedInjuries: [] },
    { id: 'nervio-cutaneo-interno', name: 'N. Cutáneo Interno', nameEn: 'Internal Cutaneous Nerve', layer: 'nerves', type: 'nerve', description: 'Sensitivo para la cara medial del brazo/antebrazo.', position: { x: 440, y: 490 }, relatedInjuries: [] },
    { id: 'nervio-interoseo-posterior', name: 'N. Interóseo Posterior', nameEn: 'Posterior Interosseous Nerve', layer: 'nerves', type: 'nerve', description: 'Rama motora profunda del nervio radial.', position: { x: 360, y: 600 }, relatedInjuries: [] },
    { id: 'nervio-interoseo-anterior', name: 'N. Interóseo Anterior', nameEn: 'Anterior Interosseous Nerve', layer: 'nerves', type: 'nerve', description: 'Rama motora del nervio mediano.', position: { x: 410, y: 620 }, relatedInjuries: [] },

    { id: 'ligamento-coracoacromial', name: 'Ligamento Coracoacromial', nameEn: 'Coracoacromial Ligament', layer: 'bones', type: 'cartilage', description: 'Conecta la apófisis coracoides con el acromion formando el arco coracoacromial.', position: { x: 440, y: 230 }, relatedInjuries: ['Síndrome subacromial'] },
    { id: 'espacio-subacromial', name: 'Espacio Subacromial', nameEn: 'Subacromial Space', layer: 'bones', type: 'cartilage', description: 'Espacio comprendido entre el arco acromial y la cabeza del húmero.', position: { x: 420, y: 250 }, relatedInjuries: ['Síndrome subacromial', 'Bursitis subacromial'] },
    { id: 'tendon-cabeza-larga-biceps', name: 'Tendón Cabeza Larga del Bíceps', nameEn: 'Long Head Biceps Tendon', layer: 'muscles', type: 'muscle', description: 'Pasa por el surco intertubercular del húmero hasta el labrum superior.', position: { x: 390, y: 340 }, relatedInjuries: ['Dolor de hombro', 'Rotura del manguito rotador'] },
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
    { id: 'braquiorradial', name: 'Braquiorradial', nameEn: 'Brachioradialis', layer: 'muscles', type: 'muscle', description: 'Músculo lateral del antebrazo.', function: 'Flexión del codo', position: { x: 350, y: 450 }, relatedInjuries: [] },
    { id: 'ext-carpo-radiales', name: 'Extensores Radiales', nameEn: 'Extensor Carpi Radialis', layer: 'muscles', type: 'muscle', description: 'Músculos del compartimento lateral.', function: 'Extensión de la muñeca', position: { x: 300, y: 550 }, relatedInjuries: ['Epicondilitis (codo de tenista)'] },
    { id: 'flex-carpo-cubital', name: 'Flexor Cubital', nameEn: 'Flexor Carpi Ulnaris', layer: 'muscles', type: 'muscle', description: 'Músculo del compartimento medial.', function: 'Flexión de la muñeca', position: { x: 620, y: 550 }, relatedInjuries: ['Epitrocleitis (codo de golfista)'] },
    { id: 'pronador', name: 'Pronador Redondo', nameEn: 'Pronator Teres', layer: 'muscles', type: 'muscle', description: 'Pronador del antebrazo.', function: 'Pronación', position: { x: 520, y: 420 }, relatedInjuries: ['Epitrocleitis (codo de golfista)'] },
    { id: 'epicondilo', name: 'Epicóndilo Lateral', nameEn: 'Lateral Epicondyle', layer: 'bones', type: 'bone', description: 'Prominencia ósea lateral del húmero.', position: { x: 320, y: 350 }, relatedInjuries: ['Epicondilitis (codo de tenista)'] },
    { id: 'epitroclea', name: 'Epitróclea', nameEn: 'Medial Epicondyle', layer: 'bones', type: 'bone', description: 'Prominencia ósea medial.', position: { x: 650, y: 350 }, relatedInjuries: ['Epitrocleitis (codo de golfista)'] },
    { id: 'olecranon', name: 'Olécranon', nameEn: 'Olecranon', layer: 'bones', type: 'bone', description: 'Punta del codo (cúbito proximal).', position: { x: 580, y: 380 }, relatedInjuries: ['Bursitis de codo', 'Fractura de codo'] },
    { id: 'radio-proximal', name: 'Radio Proximal', nameEn: 'Proximal Radius', layer: 'bones', type: 'bone', description: 'Cabeza del radio.', position: { x: 380, y: 420 }, relatedInjuries: ['Fractura de codo'] },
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
    { id: 'lumbricales', name: 'Lumbricales', nameEn: 'Lumbricals', layer: 'muscles', type: 'muscle', description: 'Músculos intrínsecos de la mano.', function: 'Flexión metacarpofalángica', position: { x: 520, y: 550 }, relatedInjuries: [] },
    { id: 'interoseos', name: 'Interóseos', nameEn: 'Interossei', layer: 'muscles', type: 'muscle', description: 'Músculos entre los metacarpianos.', function: 'Abducción/aducción de dedos', position: { x: 450, y: 500 }, relatedInjuries: [] },
    { id: 'escafoides', name: 'Escafoides', nameEn: 'Scaphoid', layer: 'bones', type: 'bone', description: 'Hueso del carpo más frecuentemente fracturado.', position: { x: 380, y: 250 }, relatedInjuries: ['Fractura de muñeca'] },
    { id: 'trapecio-hueso', name: 'Trapecio', nameEn: 'Trapezium', layer: 'bones', type: 'bone', description: 'Articula con el 1er metacarpiano.', position: { x: 300, y: 320 }, relatedInjuries: ['Artrosis del pulgar o Rizartrosis'] },
    { id: 'metacarpianos', name: 'Metacarpianos', nameEn: 'Metacarpals', layer: 'bones', type: 'bone', description: 'Huesos de la palma.', position: { x: 500, y: 450 }, relatedInjuries: [] },
    { id: 'falanges', name: 'Falanges', nameEn: 'Phalanges', layer: 'bones', type: 'bone', description: 'Huesos de los dedos.', position: { x: 520, y: 650 }, relatedInjuries: [] },
    { id: 'mediano-tunel', name: 'N. Mediano (Túnel Carpiano)', nameEn: 'Median Nerve', layer: 'nerves', type: 'nerve', description: 'Pasa por el túnel del carpo.', function: 'Sensibilidad dedos 1-3', position: { x: 480, y: 220 }, relatedInjuries: ['Síndrome de túnel carpiano'] },
    { id: 'cubital-muneca', name: 'N. Cubital', nameEn: 'Ulnar Nerve', layer: 'nerves', type: 'nerve', description: 'Pasa por el canal de Guyon.', function: 'Sensibilidad 5to dedo', position: { x: 600, y: 220 }, relatedInjuries: [] },
    { id: 'radial-artery-wrist', name: 'A. Radial', nameEn: 'Radial Artery', layer: 'vessels', type: 'artery', description: 'Palpable en la muñeca.', position: { x: 350, y: 200 }, relatedInjuries: [] },
    { id: 'retináculo-flexor', name: 'Retináculo Flexor', nameEn: 'Flexor Retinaculum', layer: 'muscles', type: 'fascia', description: 'Techo del túnel carpiano.', position: { x: 500, y: 180 }, relatedInjuries: ['Síndrome de túnel carpiano'] },
    { id: 'aponeurosis-palmar', name: 'Aponeurosis Palmar', nameEn: 'Palmar Aponeurosis', layer: 'muscles', type: 'fascia', description: 'Tejido fibroso de la palma.', position: { x: 480, y: 420 }, relatedInjuries: ['Síndrome de Dupuytren'] },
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
    { id: 'romboides', name: 'Romboides', nameEn: 'Rhomboids', layer: 'muscles', type: 'muscle', description: 'Entre columna y escápula.', function: 'Retracción y elevación escapular', position: { x: 226, y: 291 }, relatedInjuries: ['Contractura muscular dorsal', 'Dorsalgia'] },
    { id: 'erector-dorsal', name: 'Erector de la Columna', nameEn: 'Erector Spinae', layer: 'muscles', type: 'muscle', description: 'Grupo muscular profundo extensor.', function: 'Extensión de la columna', position: { x: 450, y: 450 }, relatedInjuries: ['Dorsalgia', 'Dolor dorsal'] },
    { id: 'vertebras-t1-t12', name: 'Vértebras T1-T12', nameEn: 'Thoracic Vertebrae', layer: 'bones', type: 'bone', description: '12 vértebras torácicas.', position: { x: 500, y: 350 }, relatedInjuries: ['Hernia discal dorsal', 'Escoliosis'] },
    { id: 'costillas', name: 'Costillas (1-12)', nameEn: 'Ribs', layer: 'bones', type: 'bone', description: '12 pares de huesos de la caja torácica.', position: { x: 300, y: 400 }, relatedInjuries: [] },
    { id: 'discos-dorsales', name: 'Discos Torácicos', nameEn: 'Thoracic Discs', layer: 'bones', type: 'cartilage', description: 'Discos entre vértebras torácicas.', position: { x: 550, y: 380 }, relatedInjuries: ['Hernia discal dorsal'] },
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
    { id: 'multifidos', name: 'Multífidos', nameEn: 'Multifidus', layer: 'muscles', type: 'muscle', description: 'Músculos profundos segmentarios.', function: 'Estabilización segmentaria', position: { x: 632, y: 397 }, relatedInjuries: ['Lumbalgia', 'Síndrome facetario'] },
    { id: 'psoas-mayor', name: 'Psoas Mayor', nameEn: 'Psoas Major', layer: 'muscles', type: 'muscle', description: 'Conecta columna lumbar con fémur.', function: 'Flexión de la cadera', position: { x: 500, y: 499 }, relatedInjuries: ['Lumbalgia', 'Ciática'] },
    { id: 'vertebras-l1-l5', name: 'Vértebras L1-L5', nameEn: 'Lumbar Vertebrae', layer: 'bones', type: 'bone', description: 'Las 5 vértebras más grandes.', position: { x: 500, y: 300 }, relatedInjuries: ['Hernia discal lumbar', 'Espondilolistesis', 'Protrusión discal'] },
    { id: 'sacro', name: 'Sacro', nameEn: 'Sacrum', layer: 'bones', type: 'bone', description: 'Hueso triangular de 5 vértebras fusionadas.', position: { x: 500, y: 650 }, relatedInjuries: [] },
    { id: 'discos-lumbares', name: 'Discos Lumbares', nameEn: 'Lumbar Discs', layer: 'bones', type: 'cartilage', description: 'Discos intervertebrales lumbares.', position: { x: 550, y: 380 }, relatedInjuries: ['Hernia discal lumbar', 'Protrusión discal', 'Discopatía degenerativa'] },
    { id: 'facetas-lumbares', name: 'Facetas Lumbares', nameEn: 'Lumbar Facet Joints', layer: 'bones', type: 'cartilage', description: 'Articulaciones facetarias.', position: { x: 600, y: 320 }, relatedInjuries: ['Síndrome facetario'] },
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
    { id: 'piriforme', name: 'Piriforme', nameEn: 'Piriformis', layer: 'muscles', type: 'muscle', description: 'Músculo profundo por donde pasa el ciático.', function: 'Rotación externa', position: { x: 600, y: 380 }, relatedInjuries: ['Síndrome piramidal', 'Ciática'] },
    { id: 'psoas-iliaco', name: 'Psoas-Ilíaco', nameEn: 'Iliopsoas', layer: 'muscles', type: 'muscle', description: 'Principal flexor de la cadera.', function: 'Flexión de la cadera', position: { x: 380, y: 250 }, relatedInjuries: ['Tendinitis del psoas'] },
    { id: 'aductores', name: 'Aductores', nameEn: 'Adductors', layer: 'muscles', type: 'muscle', description: 'Grupo de 5 músculos mediales.', function: 'Aducción de la cadera', position: { x: 450, y: 500 }, relatedInjuries: ['Rotura de fibras de aductor', 'Pubalgia'] },
    { id: 'isquiotibiales', name: 'Isquiotibiales', nameEn: 'Hamstrings', layer: 'muscles', type: 'muscle', description: '3 músculos posteriores del muslo.', function: 'Extensión de cadera, flexión de rodilla', position: { x: 650, y: 550 }, relatedInjuries: ['Rotura de fibras de isquiotibial'] },
    { id: 'recto-femoral', name: 'Recto Femoral', nameEn: 'Rectus Femoris', layer: 'muscles', type: 'muscle', description: 'Porción del cuádriceps biarticular.', function: 'Flexión cadera, extensión rodilla', position: { x: 350, y: 500 }, relatedInjuries: ['Rotura de fibras de recto anterior del cuádriceps'] },
    { id: 'pelvis', name: 'Hueso Coxal', nameEn: 'Hip Bone', layer: 'bones', type: 'bone', description: 'Formado por ilion, isquion y pubis.', position: { x: 400, y: 200 }, relatedInjuries: [] },
    { id: 'femur-proximal', name: 'Fémur Proximal', nameEn: 'Proximal Femur', layer: 'bones', type: 'bone', description: 'Cabeza del fémur.', position: { x: 380, y: 350 }, relatedInjuries: ['Necrosis avascular de la cadera', 'Artrosis de cadera'] },
    { id: 'trocanter-mayor', name: 'Trocánter Mayor', nameEn: 'Greater Trochanter', layer: 'bones', type: 'bone', description: 'Prominencia lateral del fémur.', position: { x: 250, y: 380 }, relatedInjuries: ['Trocanteritis - Bursitis trocanterea'] },
    { id: 'acetabulo', name: 'Acetábulo', nameEn: 'Acetabulum', layer: 'bones', type: 'cartilage', description: 'Cavidad articular de la cadera.', position: { x: 420, y: 320 }, relatedInjuries: ['Pinzamiento femoroacetabular', 'Artrosis de cadera'] },
    { id: 'sacroiliaca', name: 'Art. Sacroilíaca', nameEn: 'SI Joint', layer: 'bones', type: 'cartilage', description: 'Articulación sacro-ilíaca.', position: { x: 550, y: 180 }, relatedInjuries: ['Sacroileitis'] },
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
    { id: 'banda-iliotibial', name: 'Banda Iliotibial', nameEn: 'ITB', layer: 'muscles', type: 'fascia', description: 'Banda fibrosa lateral del muslo.', function: 'Estabilización lateral', position: { x: 220, y: 350 }, relatedInjuries: ['Síndrome de banda iliotibial'] },
    { id: 'tendon-rotuliano', name: 'Tendón Rotuliano', nameEn: 'Patellar Tendon', layer: 'muscles', type: 'tendon', description: 'Conecta rótula con tuberosidad tibial.', position: { x: 480, y: 520 }, relatedInjuries: ['Tendinitis rotuliana'] },
    { id: 'rotula', name: 'Rótula', nameEn: 'Patella', layer: 'bones', type: 'bone', description: 'Hueso sesamoideo más grande.', position: { x: 480, y: 420 }, relatedInjuries: ['Condromalacia rotuliana'] },
    { id: 'femur-distal', name: 'Fémur Distal', nameEn: 'Distal Femur', layer: 'bones', type: 'bone', description: 'Cóndilos femorales.', position: { x: 500, y: 250 }, relatedInjuries: [] },
    { id: 'tibia-proximal', name: 'Tibia Proximal', nameEn: 'Proximal Tibia', layer: 'bones', type: 'bone', description: 'Meseta tibial.', position: { x: 520, y: 550 }, relatedInjuries: [] },
    { id: 'lca', name: 'LCA (Cruzado Anterior)', nameEn: 'ACL', layer: 'bones', type: 'ligament', description: 'Previene desplazamiento anterior de la tibia.', function: 'Estabilidad anterior', position: { x: 460, y: 450 }, relatedInjuries: ['Lesión de ligamento cruzado anterior'] },
    { id: 'lcp', name: 'LCP (Cruzado Posterior)', nameEn: 'PCL', layer: 'bones', type: 'ligament', description: 'Previene desplazamiento posterior.', function: 'Estabilidad posterior', position: { x: 520, y: 480 }, relatedInjuries: ['Lesión de ligamento cruzado posterior'] },
    { id: 'lli', name: 'Ligamento Lateral Interno', nameEn: 'MCL', layer: 'bones', type: 'ligament', description: 'Estabilizador medial.', position: { x: 620, y: 420 }, relatedInjuries: ['Esguince de ligamento lateral', 'Rotura de ligamento lateral'] },
    { id: 'lle', name: 'Ligamento Lateral Externo', nameEn: 'LCL', layer: 'bones', type: 'ligament', description: 'Estabilizador lateral.', position: { x: 300, y: 420 }, relatedInjuries: ['Esguince de ligamento lateral', 'Rotura de ligamento lateral'] },
    { id: 'menisco-medial', name: 'Menisco Medial', nameEn: 'Medial Meniscus', layer: 'bones', type: 'cartilage', description: 'Cartílago en C medial.', function: 'Amortiguación', position: { x: 580, y: 500 }, relatedInjuries: ['Lesión de menisco'] },
    { id: 'menisco-lateral', name: 'Menisco Lateral', nameEn: 'Lateral Meniscus', layer: 'bones', type: 'cartilage', description: 'Cartílago en O lateral.', function: 'Amortiguación', position: { x: 380, y: 500 }, relatedInjuries: ['Lesión de menisco'] },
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
    { id: 'tibial-anterior', name: 'Tibial Anterior', nameEn: 'Tibialis Anterior', layer: 'muscles', type: 'muscle', description: 'Cara anterior de la pierna.', function: 'Dorsiflexión, inversión', position: { x: 380, y: 250 }, relatedInjuries: [] },
    { id: 'peroneos', name: 'Peroneos', nameEn: 'Peroneals', layer: 'muscles', type: 'muscle', description: 'Músculos laterales de la pierna.', function: 'Eversión del pie', position: { x: 280, y: 300 }, relatedInjuries: ['Esguince de tobillo'] },
    { id: 'tendon-aquiles', name: 'Tendón de Aquiles', nameEn: 'Achilles Tendon', layer: 'muscles', type: 'tendon', description: 'El tendón más fuerte del cuerpo.', position: { x: 550, y: 550 }, relatedInjuries: ['Tendinitis de Aquiles', 'Rotura del tendón de Aquiles'] },
    { id: 'maleolo-medial', name: 'Maléolo Medial', nameEn: 'Medial Malleolus', layer: 'bones', type: 'bone', description: 'Prominencia medial del tobillo.', position: { x: 550, y: 650 }, relatedInjuries: ['Fracturas de tibia'] },
    { id: 'maleolo-lateral', name: 'Maléolo Lateral', nameEn: 'Lateral Malleolus', layer: 'bones', type: 'bone', description: 'Prominencia lateral del tobillo.', position: { x: 350, y: 650 }, relatedInjuries: ['Fracturas de peroné', 'Esguince de tobillo'] },
    { id: 'astragalo', name: 'Astrágalo', nameEn: 'Talus', layer: 'bones', type: 'bone', description: 'Articula con tibia y peroné.', position: { x: 480, y: 720 }, relatedInjuries: ['Esguince de tobillo'] },
    { id: 'calcaneo', name: 'Calcáneo', nameEn: 'Calcaneus', layer: 'bones', type: 'bone', description: 'Hueso del talón.', position: { x: 550, y: 780 }, relatedInjuries: ['Tendinitis de Aquiles'] },
    { id: 'lig-atfl', name: 'Lig. Peroneoastragalino Ant.', nameEn: 'ATFL', layer: 'bones', type: 'ligament', description: 'Ligamento lateral más lesionado.', position: { x: 320, y: 700 }, relatedInjuries: ['Esguince de tobillo'] },
    { id: 'lig-deltoideo', name: 'Lig. Deltoideo', nameEn: 'Deltoid Ligament', layer: 'bones', type: 'ligament', description: 'Ligamento medial fuerte.', position: { x: 600, y: 700 }, relatedInjuries: ['Esguince de tobillo'] },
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
    { id: 'interoseos-pie', name: 'Interóseos del Pie', nameEn: 'Foot Interossei', layer: 'muscles', type: 'muscle', description: 'Músculos intrínsecos.', function: 'Movimiento de dedos', position: { x: 480, y: 400 }, relatedInjuries: ['Metatarsalgia'] },
    { id: 'calcaneo-pie', name: 'Calcáneo', nameEn: 'Calcaneus', layer: 'bones', type: 'bone', description: 'Hueso del talón.', position: { x: 450, y: 250 }, relatedInjuries: ['Fractura de calcáneo', 'Espolón calcáneo', 'Síndrome de Sever'] },
    { id: 'metatarsianos', name: 'Metatarsianos', nameEn: 'Metatarsals', layer: 'bones', type: 'bone', description: '5 huesos del antepié.', position: { x: 500, y: 450 }, relatedInjuries: ['Metatarsalgia', 'Fracturas de pie', 'Fracturas por estrés'] },
    { id: 'falanges-pie', name: 'Falanges del Pie', nameEn: 'Phalanges', layer: 'bones', type: 'bone', description: 'Huesos de los dedos.', position: { x: 520, y: 650 }, relatedInjuries: ['Dedo en martillo', 'Dedos en garra'] },
    { id: 'navicular', name: 'Navicular', nameEn: 'Navicular', layer: 'bones', type: 'bone', description: 'Clave para el arco del pie.', position: { x: 380, y: 300 }, relatedInjuries: ['Pie plano'] },
    { id: 'primera-mtf', name: 'Art. MTF del 1er Dedo', nameEn: '1st MTP Joint', layer: 'bones', type: 'cartilage', description: 'Articulación del dedo gordo.', position: { x: 320, y: 550 }, relatedInjuries: ['Hallux Valgus - Juanete', 'Gota'] },
    { id: 'arco-longitudinal', name: 'Arco Longitudinal', nameEn: 'Longitudinal Arch', layer: 'bones', type: 'ligament', description: 'Arco principal del pie.', function: 'Absorción de impactos', position: { x: 400, y: 350 }, relatedInjuries: ['Pie plano', 'Pie cavo', 'Fascitis plantar'] },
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
