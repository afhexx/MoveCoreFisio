import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Ejercicio, Usuario, ProgresoPaciente } from '../firebase/types';

interface CacheState {
  exercises: Ejercicio[] | null;
  patients: Usuario[] | null;
  patientRoutine: Record<string, any[]>;
  exercisesLastFetch: number;
  patientsLastFetch: number;
  patientRoutineLastFetch: Record<string, number>;
}

const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

const cache: CacheState = {
  exercises: null,
  patients: null,
  patientRoutine: {},
  exercisesLastFetch: 0,
  patientsLastFetch: 0,
  patientRoutineLastFetch: {}
};

export const getCachedExercises = async (forceRefresh = false): Promise<Ejercicio[]> => {
  const now = Date.now();
  if (!forceRefresh && cache.exercises && (now - cache.exercisesLastFetch < CACHE_TTL)) {
    return cache.exercises;
  }
  
  const querySnapshot = await getDocs(collection(db, 'ejercicios'));
  const list: Ejercicio[] = [];
  querySnapshot.forEach((d) => {
    list.push({ id: d.id, ...d.data() } as Ejercicio);
  });
  
  cache.exercises = list;
  cache.exercisesLastFetch = Date.now();
  return list;
};

export const getCachedPatients = async (forceRefresh = false): Promise<Usuario[]> => {
  const now = Date.now();
  if (!forceRefresh && cache.patients && (now - cache.patientsLastFetch < CACHE_TTL)) {
    return cache.patients;
  }

  const qPatients = query(collection(db, 'usuarios'), where('rol', '==', 'paciente'));
  const snapshotPatients = await getDocs(qPatients);
  const list: Usuario[] = [];
  snapshotPatients.forEach((d) => {
    list.push({ id: d.id, ...d.data() } as Usuario);
  });

  cache.patients = list;
  cache.patientsLastFetch = Date.now();
  return list;
};

export const getCachedPatientRoutine = async (userId: string, forceRefresh = false): Promise<any[]> => {
  const now = Date.now();
  if (!forceRefresh && cache.patientRoutine[userId] && cache.patientRoutineLastFetch[userId] && (now - cache.patientRoutineLastFetch[userId] < CACHE_TTL)) {
    return cache.patientRoutine[userId];
  }

  const patientRef = doc(db, 'usuarios', userId);
  let q = query(
    collection(db, 'progreso_pacientes'),
    where('usuario_id', '==', patientRef)
  );

  let snapshot = await getDocs(q);

  if (snapshot.empty) {
    const qStr = query(
      collection(db, 'progreso_pacientes'),
      where('usuario_id', '==', userId as any)
    );
    snapshot = await getDocs(qStr);
  }

  const list = await Promise.all(
    snapshot.docs.map(async (d) => {
      const data = d.data() as ProgresoPaciente;
      
      let titulo = 'Ejercicio General';
      let zona = 'General';
      let desc = '';
      let url = '';
      
      if (data.ejercicio_id) {
        try {
          let exRef: any = data.ejercicio_id;
          if (typeof exRef === 'string') {
            exRef = doc(db, 'ejercicios', exRef);
          }
          const exDoc = await getDoc(exRef);
          if (exDoc.exists()) {
            const exData = exDoc.data() as Ejercicio;
            titulo = exData.titulo || titulo;
            zona = exData.zona_anatomica || zona;
            desc = exData.descripcion || desc;
            url = exData.multimedia_url || url;
          }
        } catch (exErr) {
          console.error("Error al obtener detalle del ejercicio:", exErr);
        }
      }

      return {
        ...data,
        id: d.id,
        tituloEjercicio: titulo,
        zonaEjercicio: zona,
        descripcionEjercicio: desc,
        multimediaUrl: url
      };
    })
  );

  list.sort((a, b) => a.fecha.seconds - b.fecha.seconds);
  cache.patientRoutine[userId] = list;
  cache.patientRoutineLastFetch[userId] = Date.now();

  return list;
};

export const clearCache = () => {
  cache.exercises = null;
  cache.patients = null;
  cache.patientRoutine = {};
  cache.exercisesLastFetch = 0;
  cache.patientsLastFetch = 0;
  cache.patientRoutineLastFetch = {};
};
