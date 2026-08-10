import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  deleteDoc, 
  query
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { AtlasRegionDoc, EstructuraAnatomicaDoc, PainEntryDoc } from '../firebase/types';
import { ATLAS_REGIONS, AtlasRegion, AnatomicalStructure } from '../data/atlasRegions';
import { PAIN_DICTIONARY, PainEntry } from '../data/painDictionary';

/**
 * Obtiene todas las regiones anatómicas y sus estructuras desde Firestore.
 * Si Firestore está vacío o falla, retorna ATLAS_REGIONS como fallback.
 */
export const getAtlasRegionsFromFirestore = async (): Promise<AtlasRegion[]> => {
  try {
    const qRegions = query(collection(db, 'atlas_regiones'));
    const snapshot = await getDocs(qRegions);

    if (snapshot.empty) {
      return ATLAS_REGIONS;
    }

    const regions: AtlasRegion[] = [];

    for (const regionDoc of snapshot.docs) {
      const regionData = regionDoc.data() as AtlasRegionDoc;
      const regionId = regionDoc.id;

      // Obtener subcolección de estructuras para esta región
      const qStructs = collection(db, 'atlas_regiones', regionId, 'estructuras');
      const structSnap = await getDocs(qStructs);

      const structures: AnatomicalStructure[] = structSnap.docs.map((sDoc) => {
        const sData = sDoc.data() as EstructuraAnatomicaDoc;
        return {
          id: sDoc.id,
          name: sData.name,
          nameEn: sData.nameEn || '',
          layer: sData.layer,
          type: sData.type,
          description: sData.description,
          function: sData.function,
          position: sData.position || { x: 500, y: 500 },
          relatedInjuries: sData.relatedInjuries || []
        };
      });

      regions.push({
        id: regionId,
        name: regionData.name,
        nameEn: regionData.nameEn || '',
        icon: regionData.icon || '👤',
        thumbnail: regionData.thumbnail || '',
        views: regionData.views || ['front'],
        layers: regionData.layers || {
          skin: '',
          muscles: '',
          vessels: '',
          nerves: '',
          bones: ''
        },
        clickAreas: regionData.clickAreas || [],
        injuries: regionData.injuries || [],
        structures: structures.length > 0 ? structures : (ATLAS_REGIONS.find(r => r.id === regionId)?.structures || [])
      });
    }

    // Mezclar con regiones locales por si se agregaron regiones en código que no están en Firestore aún
    const firestoreIds = new Set(regions.map(r => r.id));
    ATLAS_REGIONS.forEach(localRegion => {
      if (!firestoreIds.has(localRegion.id)) {
        regions.push(localRegion);
      }
    });

    return regions;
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
    for (const item of positions) {
      const ref = doc(db, 'atlas_regiones', regionId, 'estructuras', item.id);
      await setDoc(ref, { position: item.position }, { merge: true });
    }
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

