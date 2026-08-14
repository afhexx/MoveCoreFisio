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
  apiKey: "AIzaSyBeiGPtLPrRbNYWpUUUFPcAF8tYLdykBlY",
  authDomain: "movecorefisio.firebaseapp.com",
  projectId: "movecorefisio",
  storageBucket: "movecorefisio.firebasestorage.app",
  messagingSenderId: "915599975414",
  appId: "1:915599975414:web:b32bc10e2ec9f27a0eddd7"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function cleanAndMigrateReports() {
  console.log("=== INICIANDO MIGRACION Y LIMPIEZA DE REPORTES DE DOLOR ===");
  try {
    await signInWithEmailAndPassword(auth, "mauricio.vaca@ister.edu.ec", "afhex.");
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

      // Si tiene zona_dolor o nivel_dolor viejos, migrar a los nombres estandar 'zona' y 'nivel'
      const finalZona = data.zona || data.zona_dolor;
      const finalNivel = data.nivel !== undefined ? data.nivel : data.nivel_dolor;

      if (data.zona === undefined || data.nivel === undefined) {
        if (finalZona && finalNivel !== undefined) {
          console.log(`🔄 Migrando documento ${id}: zona='${finalZona}', nivel=${finalNivel}`);
          await updateDoc(doc(db, 'registros_dolor_diario', id), {
            zona: finalZona,
            nivel: finalNivel
          });
          countMigrated++;
        }
      }
    }

    console.log(`\n🎉 PROCESO COMPLETADO: Se eliminaron ${countDeleted} documentos de prueba y se migraron ${countMigrated} documentos.`);
  } catch (error) {
    console.error("Error al realizar la limpieza y migración:", error);
  }
}

cleanAndMigrateReports();
