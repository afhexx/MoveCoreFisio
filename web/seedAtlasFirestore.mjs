import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { ATLAS_REGIONS } from './src/data/atlasRegions.ts';
import { PAIN_DICTIONARY } from './src/data/painDictionary.ts';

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

async function seedAtlas() {
  console.log('🔑 Autenticando administrador para migración...');
  await signInWithEmailAndPassword(auth, "mauricio.vaca@ister.edu.ec", "afhex.");
  console.log('🚀 Autenticación exitosa. Iniciando migración masiva de Atlas Anatómico y Diccionario...');

  // 1. Migrar Lesiones a /diccionario_lesiones
  console.log(`📦 Migrando ${PAIN_DICTIONARY.length} lesiones al Diccionario...`);
  let countLesiones = 0;
  for (const lesion of PAIN_DICTIONARY) {
    const lesionRef = doc(db, 'diccionario_lesiones', lesion.id);
    await setDoc(lesionRef, lesion, { merge: true });
    countLesiones++;
  }
  console.log(`✅ ${countLesiones} lesiones migradas exitosamente a /diccionario_lesiones`);

  // 2. Migrar Regiones y Estructuras a /atlas_regiones/{regionId}/estructuras/{estructuraId}
  console.log(`📦 Migrando ${ATLAS_REGIONS.length} regiones anatómicas...`);
  let countStructs = 0;

  for (const region of ATLAS_REGIONS) {
    const { structures, ...regionData } = region;
    
    // Guardar región principal
    const regionRef = doc(db, 'atlas_regiones', region.id);
    await setDoc(regionRef, regionData, { merge: true });

    // Guardar subcolección de estructuras
    if (structures && structures.length > 0) {
      for (const struct of structures) {
        const structRef = doc(db, 'atlas_regiones', region.id, 'estructuras', struct.id);
        await setDoc(structRef, struct, { merge: true });
        countStructs++;
      }
    }
  }

  console.log(`✅ ${ATLAS_REGIONS.length} regiones y ${countStructs} estructuras anatómicas migradas exitosamente a Firestore.`);
  console.log('🎉 ¡Migración del Atlas Anatómico finalizada con éxito!');
  process.exit(0);
}

seedAtlas().catch((err) => {
  console.error('❌ Error en el proceso de migración:', err);
  process.exit(1);
});
