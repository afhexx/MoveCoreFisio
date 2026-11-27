import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  updateDoc, 
  addDoc, 
  query, 
  where,
  Timestamp 
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || "TU_API_KEY_AQUI",
  authDomain: "movecorefisio.firebaseapp.com",
  projectId: "movecorefisio",
  storageBucket: "movecorefisio.firebasestorage.app",
  messagingSenderId: "915599975414",
  appId: "1:915599975414:web:b32bc10e2ec9f27a0eddd7"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const DIAGNOSTICOS = [
  {
    diag: "Lumbalgia Mecánica Crónica L4-L5",
    hist: "Paciente refiere dolor punzante en región lumbar baja de 4 meses de evolución, exacerbado tras bipedestación prolongada. Presenta contractura en musculatura paravertebral e hiperlordosis compensatoria.",
    zona: "Lumbar",
    discapacidad: "Movilidad lumbar restringida al flexionar tronco"
  },
  {
    diag: "Tendinitis Rotuliana Derecha (Rodilla del Saltador)",
    hist: "Atleta amateur con dolor localizado en el polo inferior de la rótula derecha posterior a entrenamientos de alta intensidad. Signo de Zohlen positivo leve.",
    zona: "Rodilla",
    discapacidad: "Molestia moderada al subir escaleras o realizar sentadillas"
  },
  {
    diag: "Síndrome de Pinzamiento Subacromial Izquierdo",
    hist: "Paciente de 42 años con dolor anterolateral en hombro izquierdo a la abducción mayor a 90°. Arco doloroso positivo entre 70° y 120°. Test de Neer positivo.",
    zona: "Hombro",
    discapacidad: "Limitación para elevar brazo izquierdo por encima del hombro"
  },
  {
    diag: "Esguince de Tobillo Derecho Grado II (Ligamento Peroneoastragalino Anterior)",
    hist: "Paciente presentó traumatismo en inversión forzada jugando fútbol hace 3 semanas. Edema residual moderado y déficit propioceptivo en apoyo unipodal.",
    zona: "Tobillo",
    discapacidad: "Dificultad leve para caminata rápida en terreno irregular"
  },
  {
    diag: "Cervicalgia Postural por Cefalea Tensional",
    hist: "Trabajador de oficina con 8 horas diarias frente a computador. Rigidez cervical bilateral con irradiación trapeciocervical y puntos gatillo activos en trapecio superior.",
    zona: "Cuello / Cervical",
    discapacidad: "Ninguna permanente, fatiga muscular vespertina"
  },
  {
    diag: "Fascitis Plantar Bilateral Resistente",
    hist: "Dolor punzante matutino en el talón al dar los primeros pasos. Espolón calcáneo descartado en RX. Retracción de la cadena posterior e isquiotibiales.",
    zona: "Pie / Talón",
    discapacidad: "Dolor intenso durante los primeros 10 minutos de marcha matutina"
  },
  {
    diag: "Epicondilitis Lateral Derecha (Codo de Tenista)",
    hist: "Molestia en inserción de extensores del antebrazo derecho con dolor a la prensión de objetos y extensión de muñeca contra resistencia. Test de Cozen positivo.",
    zona: "Codo",
    discapacidad: "Dificultad para levantar objetos pesados con la mano derecha"
  },
  {
    diag: "Post-Operatorio de Reconstrucción de Ligamento Cruzado Anterior (LCA)",
    hist: "Paciente en fase 2 de readaptación física (semana 8 post-cirugía). Rango articular 0°-120°. Trabajo enfocado en activación de cuadriceps e isquiotibiales.",
    zona: "Rodilla",
    discapacidad: "Uso eventual de rodillera mecánica protectora"
  },
  {
    diag: "Trocanteritis / Bursitis Trocantérea Cadera Derecha",
    hist: "Dolor sordo sobre el trocánter mayor derecho que se acentúa al decúbito lateral sobre el lado afectado y a la palpación directa de la bursa.",
    zona: "Cadera / Pelvis",
    discapacidad: "Dificultad para dormir sobre el costado derecho"
  },
  {
    diag: "Síndrome del Túnel Carpiano Mano Dominante",
    hist: "Parestesias e hipoestesia en territorio del nervio mediano (dedos pulgar, índice y medio). Signo de Tinel y Phalen positivos bilateralmente.",
    zona: "Muñeca / Mano",
    discapacidad: "Pérdida leve de fuerza de prensión fina"
  }
];

const PACIENTES_SEED = [
  { nombre: "Carlos Eduardo Mendoza", correo: "carlos.mendoza@gmail.com", edad: 34, sexo: "masculino", peso: 78, estatura: 175, cedula: "1724589632" },
  { nombre: "María Fernanda Jaramillo", correo: "maria.jaramillo@outlook.com", edad: 29, sexo: "femenino", peso: 62, estatura: 164, cedula: "0921458796" },
  { nombre: "Gaybriel Armas", correo: "gaybriel.armas@gmail.com", edad: 26, sexo: "masculino", peso: 72, estatura: 172, cedula: "1718529641" },
  { nombre: "Ana Sofía Benítez", correo: "ana.benitez@yahoo.com", edad: 41, sexo: "femenino", peso: 68, estatura: 160, cedula: "1709632587" },
  { nombre: "Diego Fernando Morales", correo: "diego.morales@hotmail.com", edad: 48, sexo: "masculino", peso: 84, estatura: 178, cedula: "1802547896" },
  { nombre: "Valeria Isabel Paredes", correo: "valeria.paredes@gmail.com", edad: 31, sexo: "femenino", peso: 56, estatura: 162, cedula: "1723654189" },
  { nombre: "Gonzalo Javier Andrade", correo: "gonzalo.andrade@gmail.com", edad: 55, sexo: "masculino", peso: 89, estatura: 173, cedula: "0914253678" },
  { nombre: "Lucía Valentina Torres", correo: "lucia.torres@gmail.com", edad: 23, sexo: "femenino", peso: 54, estatura: 165, cedula: "1728965412" },
  { nombre: "Mateo Sebastián Rueda", correo: "mateo.rueda@gmail.com", edad: 27, sexo: "masculino", peso: 75, estatura: 180, cedula: "1721478523" },
  { nombre: "Patricia Elizabeth Vaca", correo: "patricia.vaca@hotmail.com", edad: 52, sexo: "femenino", peso: 71, estatura: 158, cedula: "1002365478" },
  { nombre: "Esteban Xavier Salazar", correo: "esteban.salazar@gmail.com", edad: 39, sexo: "masculino", peso: 81, estatura: 176, cedula: "1714529638" },
  { nombre: "Camila Andrea Guerrero", correo: "camila.guerrero@gmail.com", edad: 35, sexo: "femenino", peso: 60, estatura: 167, cedula: "1725896341" },
  { nombre: "Jorge Luis Espinoza", correo: "jorge.espinoza@yahoo.com", edad: 62, sexo: "masculino", peso: 86, estatura: 170, cedula: "1102589634" },
  { nombre: "Daniela Paola Cárdenas", correo: "daniela.cardenas@outlook.com", edad: 30, sexo: "femenino", peso: 58, estatura: 161, cedula: "1723698541" },
  { nombre: "Gabriel Alejandro Moncayo", correo: "gabriel.moncayo@gmail.com", edad: 44, sexo: "masculino", peso: 79, estatura: 174, cedula: "1712365478" },
  { nombre: "Sofía Beatriz Villacís", correo: "sofia.villacis@gmail.com", edad: 28, sexo: "femenino", peso: 55, estatura: 163, cedula: "1726549831" },
  { nombre: "Ricardo Andrés Dávila", correo: "ricardo.davila@hotmail.com", edad: 50, sexo: "masculino", peso: 92, estatura: 182, cedula: "1708965234" },
  { nombre: "Elena Maria Borja", correo: "elena.borja@gmail.com", edad: 67, sexo: "femenino", peso: 65, estatura: 155, cedula: "1705632147" },
  { nombre: "Felipe Antonio Coronel", correo: "felipe.coronel@gmail.com", edad: 36, sexo: "masculino", peso: 77, estatura: 177, cedula: "1720365894" },
  { nombre: "Verónica Isabel Albán", correo: "veronica.alban@gmail.com", edad: 43, sexo: "femenino", peso: 66, estatura: 166, cedula: "1803652149" },
  { nombre: "Santiago Nicolas Terán", correo: "santiago.teran@outlook.com", edad: 25, sexo: "masculino", peso: 70, estatura: 175, cedula: "1728529631" },
  { nombre: "Isabela Doménica Medina", correo: "isabela.medina@gmail.com", edad: 22, sexo: "femenino", peso: 52, estatura: 160, cedula: "1729638521" },
  { nombre: "Hernán Rodrigo Chiriboga", correo: "hernan.chiriboga@gmail.com", edad: 58, sexo: "masculino", peso: 88, estatura: 172, cedula: "1706985236" },
  { nombre: "Melanie Cristina Alarcón", correo: "melanie.alarcon@gmail.com", edad: 33, sexo: "femenino", peso: 61, estatura: 168, cedula: "1724896325" },
  { nombre: "Francisco Xavier Ortiz", correo: "francisco.ortiz@yahoo.com", edad: 46, sexo: "masculino", peso: 83, estatura: 179, cedula: "1715896321" },
  { nombre: "Gissela Alejandra Sucre", correo: "gissela.sucre@gmail.com", edad: 38, sexo: "femenino", peso: 63, estatura: 164, cedula: "1721598634" },
  { nombre: "Pablo Enrique Freire", correo: "pablo.freire@gmail.com", edad: 51, sexo: "masculino", peso: 85, estatura: 171, cedula: "1709852364" },
  { nombre: "Adriana Jacqueline Ríos", correo: "adriana.rios@hotmail.com", edad: 47, sexo: "femenino", peso: 69, estatura: 159, cedula: "1801258963" },
  { nombre: "Christian Marcelo Bravo", correo: "christian.bravo@gmail.com", edad: 37, sexo: "masculino", peso: 80, estatura: 176, cedula: "1719632584" },
  { nombre: "Natalia Carolina Ponce", correo: "natalia.ponce@gmail.com", edad: 26, sexo: "femenino", peso: 57, estatura: 165, cedula: "1727896324" }
];

async function seedDatabase() {
  console.log("🔑 Autenticando con cuenta de administrador...");
  const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "";
  await signInWithEmailAndPassword(auth, adminEmail, adminPassword);
  console.log("🚀 Iniciando actualización y siembra de 30 pacientes completos en Firestore...");

  // 1. Obtener catálogo de ejercicios de la base de datos
  const ejerciciosSnap = await getDocs(collection(db, 'ejercicios'));
  const ejerciciosRefs = ejerciciosSnap.docs.map(d => doc(db, 'ejercicios', d.id));

  // 2. Obtener usuarios existentes en Firestore
  const usuariosSnap = await getDocs(collection(db, 'usuarios'));
  const existingUsersMap = new Map();
  usuariosSnap.docs.forEach(d => {
    const data = d.data();
    if (data.correo) existingUsersMap.set(data.correo.toLowerCase(), { id: d.id, ...data });
  });

  let countUpdated = 0;
  let countCreated = 0;

  for (let i = 0; i < PACIENTES_SEED.length; i++) {
    const seed = PACIENTES_SEED[i];
    const diagData = DIAGNOSTICOS[i % DIAGNOSTICOS.length];

    const key = seed.correo.toLowerCase();
    let userId = '';

    if (existingUsersMap.has(key)) {
      // Actualizar usuario existente con datos clínicos completos
      const existing = existingUsersMap.get(key);
      userId = existing.id;
      const userRef = doc(db, 'usuarios', userId);

      await updateDoc(userRef, {
        nombre: seed.nombre,
        cedula: seed.cedula,
        edad: seed.edad,
        sexo: seed.sexo,
        peso: seed.peso,
        estatura: seed.estatura,
        diagnostico: diagData.diag,
        historial_clinico: diagData.hist,
        discapacidad: diagData.discapacidad,
        rol: 'paciente',
        racha_ejercicios: Math.floor(Math.random() * 8) + 2,
      });
      countUpdated++;
    } else {
      // Crear nuevo documento de usuario en Firestore
      const newRef = doc(collection(db, 'usuarios'));
      userId = newRef.id;

      await setDoc(newRef, {
        id: userId,
        nombre: seed.nombre,
        correo: seed.correo,
        cedula: seed.cedula,
        edad: seed.edad,
        sexo: seed.sexo,
        peso: seed.peso,
        estatura: seed.estatura,
        diagnostico: diagData.diag,
        historial_clinico: diagData.hist,
        discapacidad: diagData.discapacidad,
        rol: 'paciente',
        racha_ejercicios: Math.floor(Math.random() * 8) + 2,
        fecha_registro: Timestamp.now()
      });
      countCreated++;
    }

    const patientDocRef = doc(db, 'usuarios', userId);

    // 3. Crear 2 o 3 rutinas prescritas (progreso_pacientes) si no tiene suficientes
    const qProg = query(collection(db, 'progreso_pacientes'), where('usuario_id', '==', patientDocRef));
    const progSnap = await getDocs(qProg);

    if (progSnap.empty && ejerciciosRefs.length > 0) {
      const numEx = Math.min(3, ejerciciosRefs.length);
      for (let j = 0; j < numEx; j++) {
        const exRef = ejerciciosRefs[(i + j) % ejerciciosRefs.length];
        const isCompletado = j === 0; // Primer ejercicio completado
        await addDoc(collection(db, 'progreso_pacientes'), {
          usuario_id: patientDocRef,
          ejercicio_id: exRef,
          series: 3,
          repeticiones: 10 + (j * 2),
          descanso_segundos: 45,
          indicaciones: `Realizar con movimiento controlado en zona ${diagData.zona}. Evitar compensaciones posturales.`,
          completado: isCompletado,
          fecha: Timestamp.now()
        });
      }
    }

    // 4. Crear registros de dolor diario (registros_dolor_diario)
    const qDolor = query(collection(db, 'registros_dolor_diario'), where('usuario_id', '==', userId));
    const dolorSnap = await getDocs(qDolor);

    if (dolorSnap.empty) {
      const hoy = new Date();
      const niveles = [Math.floor(Math.random() * 3) + 6, Math.floor(Math.random() * 3) + 4, Math.floor(Math.random() * 3) + 2];
      for (let k = 0; k < 3; k++) {
        const f = new Date(hoy);
        f.setDate(f.getDate() - (k * 3));
        const fStr = `${String(f.getDate()).padStart(2, '0')}/${String(f.getMonth() + 1).padStart(2, '0')}/${f.getFullYear()}`;

        await addDoc(collection(db, 'registros_dolor_diario'), {
          usuario_id: userId,
          fecha: Timestamp.fromDate(f),
          fecha_str: fStr,
          zona: diagData.zona,
          nivel: niveles[k]
        });
      }
    }
  }

  // 5. Asegurar que las cuentas de Admin/Fisioterapeuta tengan rol explicito
  for (const [correo, userData] of existingUsersMap.entries()) {
    if (correo.includes('admin') || correo.includes('fisio') || correo.includes('alejandro')) {
      const uRef = doc(db, 'usuarios', userData.id);
      await updateDoc(uRef, { rol: 'admin' });
      console.log(`🛡️ Rol 'admin' asegurado para: ${userData.nombre} (${correo})`);
    }
  }

  console.log(`✅ ¡Proceso completado exitosamente!`);
  console.log(`   - Pacientes actualizados con datos completos: ${countUpdated}`);
  console.log(`   - Nuevos pacientes creados: ${countCreated}`);
  console.log(`   - Total pacientes en sistema: ${countUpdated + countCreated}`);
}

seedDatabase().catch(err => console.error("❌ Error en siembra:", err));
