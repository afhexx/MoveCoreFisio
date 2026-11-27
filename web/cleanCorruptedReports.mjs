import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  doc, 
  deleteDoc,
  updateDoc 
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || "YOUR_AUTH_DOMAIN",
  projectId: process.env.FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "YOUR_STORAGE_BUCKET",
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "YOUR_MESSAGING_SENDER_ID",
  appId: process.env.FIREBASE_APP_ID || "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function cleanAndMigrateReports() {
  console.log("=== INICIANDO MIGRACION Y LIMPIEZA DE REPORTES DE DOLOR ===");
  try {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";
    const adminPassword = process.env.ADMIN_PASSWORD || "";
    await signInWithEmailAndPassword(auth, adminEmail, adminPassword);
    console.log("✅ Autenticado correctamente.");

    const querySnapshot = await getDocs(collection(db, 'registros_dolor_diario'));
    console.log(`Total de documentos en registros_dolor_diario: ${querySnapshot.size}`);

    let countDeleted = 0;
    let countMigrated = 0;

    // Los 3 IDs especificos creados durante pruebas desde la app movil vieja
    const idsToDelete = new Set([
      'AkOQ30TKyqcWiiitkmzK',
      'Pr0eQXYn7r4EGZkGramE',
      'vhGKPvDKEunNnds4p2t7'
    ]);

    for (const d of querySnapshot.docs) {
      const data = d.data();
      const id = d.id;

      if (idsToDelete.has(id)) {
        console.log(`❌ Eliminando reporte de prueba viejo con ID: ${id}`);
        await deleteDoc(doc(db, 'registros_dolor_diario', id));
        countDeleted++;
        continue;
      }

      const updates = {};

      // 1. Corregir id corrupto vacío
      if (data.id !== id) {
        updates.id = id;
      }

      // 2. Si tiene zona_dolor o nivel_dolor viejos, migrar a los nombres estándar 'zona' y 'nivel'
      const finalZona = data.zona || data.zona_dolor;
      const finalNivel = data.nivel !== undefined ? data.nivel : data.nivel_dolor;

      if (data.zona === undefined && finalZona !== undefined) {
        updates.zona = finalZona;
      }
      if (data.nivel === undefined && finalNivel !== undefined) {
        updates.nivel = finalNivel;
      }

      // 3. Normalizar estado y revisado
      const isRevisado = data.revisado === true || data.revisado === 'true' || data.estado === 'revisada' || data.estado === 'revisado';
      if (data.revisado !== isRevisado) {
        updates.revisado = isRevisado;
      }
      const expectedEstado = isRevisado ? 'revisada' : 'pendiente';
      if (data.estado !== expectedEstado) {
        updates.estado = expectedEstado;
      }

      if (Object.keys(updates).length > 0) {
        console.log(`🔄 Reparando documento ${id}:`, updates);
        await updateDoc(doc(db, 'registros_dolor_diario', id), updates);
        countMigrated++;
      }
    }

    console.log(`\n🎉 PROCESO COMPLETADO: Se eliminaron ${countDeleted} documentos de prueba y se repararon/migraron ${countMigrated} documentos.`);
  } catch (error) {
    console.error("Error al realizar la limpieza y migración:", error);
  }
}

cleanAndMigrateReports();
