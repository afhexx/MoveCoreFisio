// Diccionario de dolor por zona corporal para tarjetas educativas interactivas
// Información médica orientada a pacientes de fisioterapia

/** Tipo para cada entrada del diccionario de dolor */
export interface PainEntry {
  id: string;
  zona: string;
  titulo: string;
  sintoma: string;
  causas: string[];
  prevencion: string[];
  emoji: string;
  severidad: 'leve' | 'moderada' | 'alta';
}

/** Diccionario completo de dolor organizado por zona corporal */
export const PAIN_DICTIONARY: PainEntry[] = [
  // ─── CABEZA ────────────────────────────────────────────────
  {
    id: 'cabeza-cefalea-tensional',
    zona: 'cabeza',
    titulo: 'Cefalea Tensional',
    sintoma:
      'Siento una presión constante en ambos lados de la cabeza, como si llevara una banda apretada alrededor.',
    causas: [
      'Tensión muscular en cuello y hombros por mala postura',
      'Estrés emocional o ansiedad prolongada',
      'Pasar muchas horas frente a pantallas sin descanso',
    ],
    prevencion: [
      'Realizar pausas activas cada 45 minutos frente a la pantalla',
      'Practicar técnicas de relajación y respiración diafragmática',
      'Mantener una postura cervical neutra al trabajar',
    ],
    emoji: '🤕',
    severidad: 'leve',
  },
  {
    id: 'cabeza-migrana-cervicogenica',
    zona: 'cabeza',
    titulo: 'Migraña Cervicogénica',
    sintoma:
      'Siento un dolor pulsátil que empieza en la nuca y se irradia hacia un lado de la cabeza, a veces con mareo.',
    causas: [
      'Disfunción articular de las vértebras cervicales superiores (C1-C3)',
      'Contractura severa de la musculatura suboccipital',
      'Antecedente de latigazo cervical o traumatismo',
    ],
    prevencion: [
      'Fortalecer la musculatura profunda del cuello con ejercicios específicos',
      'Evitar posiciones sostenidas de flexión cervical',
      'Acudir a fisioterapia manual ante los primeros síntomas',
    ],
    emoji: '😵',
    severidad: 'moderada',
  },

  // ─── CUELLO ────────────────────────────────────────────────
  {
    id: 'cuello-cervicalgia-mecanica',
    zona: 'cuello',
    titulo: 'Cervicalgia Mecánica',
    sintoma:
      'Siento rigidez y dolor en el cuello que empeora al girar la cabeza, especialmente por las mañanas.',
    causas: [
      'Postura inadecuada al dormir o al usar el móvil ("text neck")',
      'Debilidad de la musculatura estabilizadora cervical',
      'Permanecer muchas horas en la misma posición',
    ],
    prevencion: [
      'Usar una almohada que mantenga la alineación cervical',
      'Realizar ejercicios de movilidad cervical suave a diario',
      'Ajustar la altura de la pantalla del ordenador a nivel de los ojos',
    ],
    emoji: '😣',
    severidad: 'leve',
  },
  {
    id: 'cuello-radiculopatia-cervical',
    zona: 'cuello',
    titulo: 'Radiculopatía Cervical',
    sintoma:
      'Siento un dolor agudo que baja desde el cuello hacia el brazo, con hormigueo y a veces pérdida de fuerza en la mano.',
    causas: [
      'Hernia o protrusión discal cervical que comprime una raíz nerviosa',
      'Estenosis foraminal por artrosis cervical',
      'Traumatismo cervical previo',
    ],
    prevencion: [
      'Mantener una buena higiene postural en el trabajo',
      'Fortalecer la musculatura del cuello y la cintura escapular',
      'Evitar cargar peso excesivo sobre los hombros',
    ],
    emoji: '⚡',
    severidad: 'alta',
  },
  {
    id: 'cuello-torticulis',
    zona: 'cuello',
    titulo: 'Tortícolis Aguda',
    sintoma:
      'Me desperté con el cuello bloqueado hacia un lado y me resulta imposible girarlo sin dolor intenso.',
    causas: [
      'Espasmo muscular involuntario del esternocleidomastoideo',
      'Exposición a corrientes de aire frío durante el sueño',
      'Movimiento brusco inesperado del cuello',
    ],
    prevencion: [
      'Evitar dormir en posiciones forzadas del cuello',
      'Calentar la musculatura cervical antes de actividades deportivas',
      'Aplicar calor local ante los primeros signos de rigidez',
    ],
    emoji: '🔒',
    severidad: 'moderada',
  },

  // ─── HOMBRO ────────────────────────────────────────────────
  {
    id: 'hombro-manguito-rotador',
    zona: 'hombro',
    titulo: 'Tendinitis del Manguito Rotador',
    sintoma:
      'Siento un dolor profundo en el hombro al levantar el brazo por encima de la cabeza, especialmente al peinarme o vestirme.',
    causas: [
      'Movimientos repetitivos del brazo por encima del hombro',
      'Desequilibrio muscular entre rotadores internos y externos',
      'Degeneración progresiva del tendón por la edad',
    ],
    prevencion: [
      'Fortalecer los rotadores externos con banda elástica',
      'Calentar adecuadamente antes de actividades que involucren el hombro',
      'Evitar dormir sobre el hombro afectado',
    ],
    emoji: '💪',
    severidad: 'moderada',
  },
  {
    id: 'hombro-congelado',
    zona: 'hombro',
    titulo: 'Hombro Congelado (Capsulitis Adhesiva)',
    sintoma:
      'Siento que el hombro se va poniendo cada vez más rígido y me cuesta realizar movimientos cotidianos como abrocharme el cinturón.',
    causas: [
      'Inflamación y engrosamiento de la cápsula articular del hombro',
      'Inmovilización prolongada tras una cirugía o fractura',
      'Asociación con enfermedades metabólicas como la diabetes',
    ],
    prevencion: [
      'Mantener la movilidad del hombro con ejercicios pendulares suaves',
      'No inmovilizar el hombro más tiempo del estrictamente necesario',
      'Consultar al fisioterapeuta ante pérdida progresiva de movimiento',
    ],
    emoji: '🥶',
    severidad: 'alta',
  },
  {
    id: 'hombro-bursitis',
    zona: 'hombro',
    titulo: 'Bursitis Subacromial',
    sintoma:
      'Siento un dolor agudo en la parte lateral del hombro que aparece al separar el brazo del cuerpo entre 60° y 120°.',
    causas: [
      'Pinzamiento repetitivo de la bursa entre el acromion y el húmero',
      'Sobrecarga por actividades deportivas o laborales repetitivas',
      'Calcificaciones en el espacio subacromial',
    ],
    prevencion: [
      'Corregir la técnica deportiva en movimientos de lanzamiento',
      'Realizar ejercicios de control escapular a diario',
      'Aplicar hielo tras actividades intensas del hombro',
    ],
    emoji: '🔥',
    severidad: 'moderada',
  },

  // ─── CODO ──────────────────────────────────────────────────
  {
    id: 'codo-epicondilitis',
    zona: 'codo',
    titulo: 'Epicondilitis (Codo de Tenista)',
    sintoma:
      'Siento un dolor punzante en la parte externa del codo que se intensifica al agarrar objetos o girar el pomo de una puerta.',
    causas: [
      'Uso excesivo de los músculos extensores de la muñeca',
      'Técnica incorrecta en deportes de raqueta',
      'Trabajo manual repetitivo (uso del ratón, herramientas)',
    ],
    prevencion: [
      'Usar una codera de contrapresión durante actividades de riesgo',
      'Realizar estiramientos de extensores de muñeca después de trabajar',
      'Fortalecer progresivamente la musculatura del antebrazo',
    ],
    emoji: '🎾',
    severidad: 'moderada',
  },
  {
    id: 'codo-epitrocleitis',
    zona: 'codo',
    titulo: 'Epitrocleítis (Codo de Golfista)',
    sintoma:
      'Siento dolor en la parte interna del codo que se agrava al cerrar el puño con fuerza o al flexionar la muñeca.',
    causas: [
      'Sobrecarga de los músculos flexores y pronadores del antebrazo',
      'Gestos deportivos de agarre y lanzamiento repetitivos',
      'Trabajo con herramientas manuales pesadas',
    ],
    prevencion: [
      'Calentar el antebrazo antes de actividades de agarre intenso',
      'Alternar la mano dominante en tareas repetitivas cuando sea posible',
      'Realizar ejercicios excéntricos de los flexores de muñeca',
    ],
    emoji: '⛳',
    severidad: 'moderada',
  },

  // ─── MUÑECA ────────────────────────────────────────────────
  {
    id: 'muneca-tunel-carpiano',
    zona: 'muneca',
    titulo: 'Síndrome del Túnel Carpiano',
    sintoma:
      'Siento hormigueo y entumecimiento en los dedos pulgar, índice y medio, sobre todo por las noches.',
    causas: [
      'Compresión del nervio mediano en el canal del carpo',
      'Movimientos repetitivos de flexo-extensión de muñeca (teclado, ratón)',
      'Retención de líquidos o cambios hormonales',
    ],
    prevencion: [
      'Usar un soporte ergonómico para la muñeca al teclear',
      'Realizar ejercicios de deslizamiento nervioso y tendinoso',
      'Hacer pausas frecuentes durante el trabajo con ordenador',
    ],
    emoji: '🖐️',
    severidad: 'moderada',
  },
  {
    id: 'muneca-tendinitis-de-quervain',
    zona: 'muneca',
    titulo: 'Tendinitis de De Quervain',
    sintoma:
      'Siento dolor en el lado del pulgar de la muñeca al agarrar objetos o al girar la mano.',
    causas: [
      'Inflamación de los tendones del pulgar (abductor largo y extensor corto)',
      'Uso excesivo del pulgar al escribir en el móvil',
      'Movimientos repetitivos de pinza y agarre',
    ],
    prevencion: [
      'Reducir el uso prolongado del móvil con una sola mano',
      'Usar férula de reposo nocturno para el pulgar cuando haya molestias',
      'Fortalecer la musculatura del pulgar con ejercicios isométricos',
    ],
    emoji: '📱',
    severidad: 'leve',
  },

  // ─── DORSAL ────────────────────────────────────────────────
  {
    id: 'dorsal-dorsalgia-postural',
    zona: 'dorsal',
    titulo: 'Dorsalgia Postural',
    sintoma:
      'Siento un dolor sordo entre los omóplatos que empeora al final del día después de estar sentado mucho tiempo.',
    causas: [
      'Cifosis dorsal aumentada por mala postura sedentaria',
      'Debilidad de los músculos romboides y trapecio medio',
      'Uso prolongado de dispositivos electrónicos con la cabeza adelantada',
    ],
    prevencion: [
      'Realizar ejercicios de extensión torácica con foam roller',
      'Fortalecer la musculatura interescapular con remos',
      'Configurar un puesto de trabajo ergonómico adecuado',
    ],
    emoji: '🪑',
    severidad: 'leve',
  },
  {
    id: 'dorsal-contractura-trapecio',
    zona: 'dorsal',
    titulo: 'Contractura del Trapecio',
    sintoma:
      'Siento nudos musculares dolorosos en la zona alta de la espalda y los hombros con sensación de peso constante.',
    causas: [
      'Estrés emocional que genera tensión muscular involuntaria',
      'Elevación sostenida de los hombros al trabajar sin apoyabrazos',
      'Cargar mochilas o bolsos pesados de un solo lado',
    ],
    prevencion: [
      'Practicar relajación muscular progresiva de Jacobson',
      'Usar apoyabrazos a la altura correcta al trabajar',
      'Distribuir el peso de las cargas de forma simétrica',
    ],
    emoji: '😰',
    severidad: 'leve',
  },
  {
    id: 'dorsal-neuralgia-intercostal',
    zona: 'dorsal',
    titulo: 'Neuralgia Intercostal',
    sintoma:
      'Siento un dolor agudo que sigue el recorrido de una costilla y se intensifica al respirar profundamente o toser.',
    causas: [
      'Irritación de un nervio intercostal por bloqueo vertebral dorsal',
      'Traumatismo torácico o esfuerzo físico intenso',
      'Herpes zóster en la zona torácica',
    ],
    prevencion: [
      'Mantener la movilidad de la columna dorsal con rotaciones suaves',
      'Evitar movimientos bruscos de torsión del tronco',
      'Consultar ante dolor torácico persistente para descartar otras causas',
    ],
    emoji: '🫁',
    severidad: 'alta',
  },

  // ─── LUMBAR ────────────────────────────────────────────────
  {
    id: 'lumbar-lumbalgia-mecanica',
    zona: 'lumbar',
    titulo: 'Lumbalgia Mecánica',
    sintoma:
      'Siento un dolor difuso en la parte baja de la espalda que empeora al estar de pie mucho tiempo o al agacharme.',
    causas: [
      'Sobrecarga muscular por levantamiento inadecuado de pesos',
      'Sedentarismo prolongado y debilidad del core abdominal',
      'Descompensación muscular entre abdominales y paravertebrales',
    ],
    prevencion: [
      'Fortalecer el core con ejercicios como la plancha abdominal',
      'Aprender la técnica correcta de levantamiento de cargas',
      'Evitar estar sentado más de 1 hora sin levantarse',
    ],
    emoji: '🏋️',
    severidad: 'moderada',
  },
  {
    id: 'lumbar-hernia-discal',
    zona: 'lumbar',
    titulo: 'Hernia Discal Lumbar',
    sintoma:
      'Siento un dolor intenso en la espalda baja que se irradia hacia la pierna, con sensación de descarga eléctrica.',
    causas: [
      'Degeneración del disco intervertebral con protrusión del núcleo pulposo',
      'Esfuerzos repetidos de flexión y rotación lumbar con carga',
      'Factores genéticos y envejecimiento del disco',
    ],
    prevencion: [
      'Mantener un peso corporal saludable para reducir la carga discal',
      'Realizar ejercicios de estabilización lumbar (método McKenzie)',
      'Evitar flexión lumbar combinada con rotación al levantar peso',
    ],
    emoji: '💥',
    severidad: 'alta',
  },
  {
    id: 'lumbar-ciatica',
    zona: 'lumbar',
    titulo: 'Ciática',
    sintoma:
      'Siento un dolor que baja desde el glúteo por la parte posterior de la pierna hasta el pie, con hormigueo.',
    causas: [
      'Compresión del nervio ciático por hernia discal o estenosis',
      'Síndrome del piriforme por contractura del músculo piramidal',
      'Espondilolistesis o inestabilidad lumbar',
    ],
    prevencion: [
      'Estirar regularmente el piriforme y los isquiotibiales',
      'Evitar sentarse sobre la cartera o el móvil en el bolsillo trasero',
      'Realizar ejercicios de neurodinamia del nervio ciático',
    ],
    emoji: '⚡',
    severidad: 'alta',
  },

  // ─── CADERA ────────────────────────────────────────────────
  {
    id: 'cadera-trocanteritis',
    zona: 'cadera',
    titulo: 'Trocanteritis (Bursitis Trocantérea)',
    sintoma:
      'Siento un dolor punzante en la parte lateral de la cadera que me impide dormir de ese lado.',
    causas: [
      'Inflamación de la bursa del trocánter mayor del fémur',
      'Debilidad del glúteo medio que genera fricción excesiva',
      'Dismetría de miembros inferiores o alteración de la marcha',
    ],
    prevencion: [
      'Fortalecer el glúteo medio con ejercicios de abducción',
      'Evitar cruzar las piernas al sentarse',
      'Usar calzado con buena amortiguación y soporte',
    ],
    emoji: '🦴',
    severidad: 'moderada',
  },
  {
    id: 'cadera-pinzamiento-femoroacetabular',
    zona: 'cadera',
    titulo: 'Pinzamiento Femoroacetabular',
    sintoma:
      'Siento dolor en la ingle al sentarme mucho tiempo o al flexionar la cadera profundamente, como al ponerme los zapatos.',
    causas: [
      'Morfología anormal del fémur o del acetábulo (tipo CAM o Pincer)',
      'Actividades deportivas con flexión extrema de cadera',
      'Predisposición anatómica congénita',
    ],
    prevencion: [
      'Evitar sentarse en sillas muy bajas que fuercen la flexión de cadera',
      'Fortalecer la musculatura estabilizadora de la cadera',
      'Consultar ante dolor inguinal persistente para diagnóstico temprano',
    ],
    emoji: '🩻',
    severidad: 'moderada',
  },

  // ─── RODILLA ───────────────────────────────────────────────
  {
    id: 'rodilla-condromalacia',
    zona: 'rodilla',
    titulo: 'Condromalacia Rotuliana',
    sintoma:
      'Siento dolor detrás de la rótula al subir escaleras, al estar sentado mucho tiempo o al agacharme.',
    causas: [
      'Desgaste o reblandecimiento del cartílago de la rótula',
      'Desalineación de la rótula por desequilibrio del cuádriceps',
      'Sobrecarga por actividades de impacto repetitivo',
    ],
    prevencion: [
      'Fortalecer el vasto interno del cuádriceps con ejercicios específicos',
      'Evitar posiciones prolongadas de flexión de rodilla',
      'Usar calzado deportivo con buena amortiguación',
    ],
    emoji: '🦵',
    severidad: 'moderada',
  },
  {
    id: 'rodilla-tendinitis-rotuliana',
    zona: 'rodilla',
    titulo: 'Tendinitis Rotuliana (Rodilla de Saltador)',
    sintoma:
      'Siento dolor justo debajo de la rótula que aparece al saltar, correr o subir escaleras.',
    causas: [
      'Sobrecarga del tendón rotuliano por saltos repetitivos',
      'Aumento brusco de la intensidad del entrenamiento deportivo',
      'Rigidez del cuádriceps e isquiotibiales',
    ],
    prevencion: [
      'Realizar ejercicios excéntricos en plano inclinado para el tendón',
      'Progresar gradualmente la carga de entrenamiento (regla del 10%)',
      'Estirar cuádriceps e isquiotibiales después de cada sesión',
    ],
    emoji: '🏀',
    severidad: 'moderada',
  },
  {
    id: 'rodilla-menisco',
    zona: 'rodilla',
    titulo: 'Lesión de Menisco',
    sintoma:
      'Siento dolor en la línea articular de la rodilla con bloqueos ocasionales y sensación de que la rodilla cede.',
    causas: [
      'Traumatismo rotacional con el pie fijo en el suelo',
      'Degeneración progresiva del menisco por desgaste',
      'Sentadillas profundas o cambios de dirección bruscos en deportes',
    ],
    prevencion: [
      'Fortalecer la musculatura del cuádriceps y los isquiotibiales',
      'Mejorar la propiocepción con ejercicios de equilibrio',
      'Evitar giros bruscos de rodilla con el pie fijo en el suelo',
    ],
    emoji: '🔄',
    severidad: 'alta',
  },

  // ─── TOBILLO ───────────────────────────────────────────────
  {
    id: 'tobillo-esguince',
    zona: 'tobillo',
    titulo: 'Esguince de Tobillo',
    sintoma:
      'Siento dolor e hinchazón en la parte externa del tobillo después de una torcedura, con dificultad para apoyar el pie.',
    causas: [
      'Inversión forzada del pie al pisar en terreno irregular',
      'Debilidad de los músculos peroneos estabilizadores',
      'Antecedentes de esguinces previos con rehabilitación incompleta',
    ],
    prevencion: [
      'Realizar ejercicios de propiocepción sobre superficies inestables',
      'Fortalecer los peroneos con bandas elásticas de resistencia',
      'Usar tobillera deportiva en actividades de riesgo si hay antecedentes',
    ],
    emoji: '🩹',
    severidad: 'moderada',
  },
  {
    id: 'tobillo-tendinitis-aquilea',
    zona: 'tobillo',
    titulo: 'Tendinitis Aquílea',
    sintoma:
      'Siento dolor y rigidez en el tendón de Aquiles, sobre todo al dar los primeros pasos por la mañana.',
    causas: [
      'Sobrecarga del tendón por correr en exceso o cambiar de calzado',
      'Acortamiento del tríceps sural (gemelos y sóleo)',
      'Aumento súbito del volumen o intensidad de entrenamiento',
    ],
    prevencion: [
      'Realizar ejercicios excéntricos de talón (protocolo de Alfredson)',
      'Estirar los gemelos y el sóleo después de cada entrenamiento',
      'Incrementar la carga de entrenamiento de forma gradual',
    ],
    emoji: '🏃',
    severidad: 'moderada',
  },
  {
    id: 'tobillo-inestabilidad-cronica',
    zona: 'tobillo',
    titulo: 'Inestabilidad Crónica de Tobillo',
    sintoma:
      'Siento que el tobillo "se me va" frecuentemente al caminar en terreno irregular o al practicar deporte.',
    causas: [
      'Lesión ligamentosa residual por esguinces repetidos',
      'Déficit propioceptivo por rehabilitación incompleta',
      'Laxitud ligamentosa constitucional',
    ],
    prevencion: [
      'Completar siempre el programa de rehabilitación tras un esguince',
      'Entrenar el equilibrio sobre una pierna diariamente',
      'Considerar el uso de tobillera funcional durante el deporte',
    ],
    emoji: '⚠️',
    severidad: 'moderada',
  },

  // ─── PIE ───────────────────────────────────────────────────
  {
    id: 'pie-fascitis-plantar',
    zona: 'pie',
    titulo: 'Fascitis Plantar',
    sintoma:
      'Siento un dolor punzante en la planta del pie, especialmente en el talón, al dar los primeros pasos por la mañana.',
    causas: [
      'Inflamación de la fascia plantar por sobrecarga mecánica',
      'Uso de calzado sin soporte adecuado del arco plantar',
      'Acortamiento del tendón de Aquiles y la cadena posterior',
    ],
    prevencion: [
      'Estirar la fascia plantar rodando una botella fría bajo el pie',
      'Usar calzado con buen soporte del arco y amortiguación',
      'Mantener un peso corporal saludable para reducir la carga plantar',
    ],
    emoji: '🦶',
    severidad: 'moderada',
  },
  {
    id: 'pie-metatarsalgia',
    zona: 'pie',
    titulo: 'Metatarsalgia',
    sintoma:
      'Siento dolor ardiente en la parte delantera de la planta del pie, como si pisara piedras al caminar.',
    causas: [
      'Sobrecarga de las cabezas metatarsianas por calzado inadecuado',
      'Uso frecuente de tacones altos que desplazan el peso al antepié',
      'Pie cavo o dedos en garra que alteran la distribución de presión',
    ],
    prevencion: [
      'Usar calzado con puntera ancha y suela amortiguada',
      'Colocar almohadillas metatarsales para redistribuir la presión',
      'Realizar ejercicios de fortalecimiento de los músculos intrínsecos del pie',
    ],
    emoji: '👟',
    severidad: 'leve',
  },
  {
    id: 'pie-espolon-calcaneo',
    zona: 'pie',
    titulo: 'Espolón Calcáneo',
    sintoma:
      'Siento un dolor intenso y localizado en el talón al apoyar el pie, como si clavaran un clavo en el hueso.',
    causas: [
      'Calcificación por tracción crónica de la fascia plantar en su inserción',
      'Fascitis plantar de larga evolución sin tratamiento adecuado',
      'Actividades de impacto repetitivo en superficies duras',
    ],
    prevencion: [
      'Tratar la fascitis plantar de forma temprana para evitar la calcificación',
      'Usar taloneras de silicona para amortiguar el impacto en el talón',
      'Evitar caminar descalzo en superficies duras durante mucho tiempo',
    ],
    emoji: '📌',
    severidad: 'alta',
  },
];
