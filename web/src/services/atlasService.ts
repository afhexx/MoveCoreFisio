import { 
  collection, 
  getDocs, 
  getDoc,
  doc, 
  setDoc, 
  deleteDoc, 
  query
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { AtlasRegionDoc, PainEntryDoc } from '../firebase/types';
import { ATLAS_REGIONS, AtlasRegion, AnatomicalStructure } from '../data/atlasRegions';
import { PAIN_DICTIONARY, PainEntry } from '../data/painDictionary';

/**
 * Obtiene todas las regiones anatómicas y sus estructuras desde Firestore.
 * Combina la información local por defecto con los datos (ej. coordenadas) guardados en Firestore.
 */
export const getAtlasRegionsFromFirestore = async (): Promise<AtlasRegion[]> => {
  try {
    const regionPromises = ATLAS_REGIONS.map(async (localRegion) => {
      const regionId = localRegion.id;
      
      // Intentamos obtener datos de la región desde Firestore
      const regionRef = doc(db, 'atlas_regiones', regionId);
      const qStructs = collection(db, 'atlas_regiones', regionId, 'estructuras');
      
      const [regionDoc, structSnap] = await Promise.all([
        getDoc(regionRef),
        getDocs(qStructs)
      ]);
      
      let regionData = { ...localRegion };
      
      if (regionDoc.exists()) {
        const d = regionDoc.data() as AtlasRegionDoc;
        regionData = {
          ...localRegion,
          name: d.name || localRegion.name,
          nameEn: d.nameEn || localRegion.nameEn,
          icon: d.icon || localRegion.icon,
          thumbnail: d.thumbnail || localRegion.thumbnail,
          views: d.views || localRegion.views,
          layers: d.layers || localRegion.layers,
          clickAreas: d.clickAreas || localRegion.clickAreas,
          injuries: d.injuries || localRegion.injuries,
        };
      }

      const firestoreStructs = new Map<string, any>();
      structSnap.forEach(sDoc => {
        firestoreStructs.set(sDoc.id, sDoc.data());
      });

      // Mezclar estructuras locales con las de Firestore
      const mergedStructures: AnatomicalStructure[] = localRegion.structures.map(localStruct => {
        if (firestoreStructs.has(localStruct.id)) {
          const fsData = firestoreStructs.get(localStruct.id)!;
          return {
            ...localStruct,
            name: fsData.name || localStruct.name,
            nameEn: fsData.nameEn || localStruct.nameEn,
            layer: fsData.layer || localStruct.layer,
            type: fsData.type || localStruct.type,
            description: fsData.description || localStruct.description,
            function: fsData.function || localStruct.function,
            position: fsData.position || localStruct.position,
            relatedInjuries: fsData.relatedInjuries || localStruct.relatedInjuries
          };
        }
        return localStruct;
      });

      // Si en Firestore hay estructuras nuevas que no están en local, agregarlas
      firestoreStructs.forEach((fsData, id) => {
        if (!localRegion.structures.find(s => s.id === id)) {
          mergedStructures.push({
            id,
            name: fsData.name || '',
            nameEn: fsData.nameEn || '',
            layer: fsData.layer || 'muscles',
            type: fsData.type || 'muscle',
            description: fsData.description || '',
            function: fsData.function || '',
            position: fsData.position || { x: 500, y: 500 },
            relatedInjuries: fsData.relatedInjuries || []
          });
        }
      });

      return {
        ...regionData,
        structures: mergedStructures
      };
    });

    return await Promise.all(regionPromises);
  } catch (error) {
    console.warn('Fallo al obtener atlas de Firestore. Usando constante estática fallback:', error);
    return ATLAS_REGIONS;
  }
};

/**
 * Obtiene el diccionario de lesiones desde Firestore.
 * Si Firestore está vacío o falla, retorna PAIN_DICTIONARY como fallback.
 */
export const getPainDictionaryFromFirestore = async (): Promise<PainEntry[]> => {
  try {
    const qLesions = query(collection(db, 'diccionario_lesiones'));
    const snapshot = await getDocs(qLesions);

    if (snapshot.empty) {
      return PAIN_DICTIONARY;
    }

    const lesions: PainEntry[] = snapshot.docs.map((dSnap) => {
      const data = dSnap.data() as PainEntryDoc;
      return {
        id: dSnap.id,
        zona: data.zona,
        titulo: data.titulo,
        sintoma: data.sintoma,
        causas: data.causas || [],
        prevencion: data.prevencion || [],
        emoji: data.emoji || '🩹',
        severidad: data.severidad || 'leve'
      };
    });

    // Mezclar con lesiones locales si faltan
    const firestoreIds = new Set(lesions.map(l => l.id));
    PAIN_DICTIONARY.forEach(localItem => {
      if (!firestoreIds.has(localItem.id)) {
        lesions.push(localItem);
      }
    });

    return lesions;
  } catch (error) {
    console.warn('Fallo al obtener lesiones de Firestore. Usando constante estática fallback:', error);
    return PAIN_DICTIONARY;
  }
};

/**
 * Guarda o actualiza una entrada de lesión en el diccionario de Firestore.
 */
export const savePainEntryInFirestore = async (entry: PainEntry): Promise<void> => {
  try {
    const ref = doc(db, 'diccionario_lesiones', entry.id);
    await setDoc(ref, entry, { merge: true });
  } catch (error) {
    console.error('Error al guardar lesión en Firestore:', error);
    throw error;
  }
};

/**
 * Elimina una lesión del diccionario de Firestore.
 */
export const deletePainEntryInFirestore = async (lesionId: string): Promise<void> => {
  try {
    const ref = doc(db, 'diccionario_lesiones', lesionId);
    await deleteDoc(ref);
  } catch (error) {
    console.error('Error al eliminar lesión en Firestore:', error);
    throw error;
  }
};

/**
 * Guarda o actualiza una estructura anatómica en una región específica.
 */
export const saveAnatomicalStructureInFirestore = async (
  regionId: string,
  structure: AnatomicalStructure
): Promise<void> => {
  try {
    const ref = doc(db, 'atlas_regiones', regionId, 'estructuras', structure.id);
    await setDoc(ref, structure, { merge: true });
  } catch (error) {
    console.error('Error al guardar estructura anatómica en Firestore:', error);
    throw error;
  }
};

/**
 * Elimina una estructura anatómica de una región.
 */
export const deleteAnatomicalStructureFromFirestore = async (
  regionId: string,
  structureId: string
): Promise<void> => {
  try {
    const ref = doc(db, 'atlas_regiones', regionId, 'estructuras', structureId);
    await deleteDoc(ref);
  } catch (error) {
    console.error('Error al eliminar estructura anatómica en Firestore:', error);
    throw error;
  }
};

/**
 * Guarda masivamente las posiciones actualizadas {x, y} de múltiples estructuras anatómicas en una región.
 */
export const saveMultipleStructurePositionsInFirestore = async (
  regionId: string,
  positions: Array<{ id: string; position: { x: number; y: number } }>
): Promise<void> => {
  try {
    const savePromises = positions.map(item => {
      const ref = doc(db, 'atlas_regiones', regionId, 'estructuras', item.id);
      return setDoc(ref, { position: item.position }, { merge: true });
    });
    await Promise.all(savePromises);
  } catch (error) {
    console.error('Error al actualizar posiciones de estructuras en Firestore:', error);
    throw error;
  }
};

/**
 * Guarda o actualiza la configuración de una región anatómica (URLs de capas, iconos, áreas de clic).
 */
export const saveAtlasRegionConfigInFirestore = async (
  regionId: string,
  regionData: Partial<AtlasRegionDoc>
): Promise<void> => {
  try {
    const ref = doc(db, 'atlas_regiones', regionId);
    await setDoc(ref, regionData, { merge: true });
  } catch (error) {
    console.error('Error al guardar configuración de región en Firestore:', error);
    throw error;
  }
};

