import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  query, 
  where, 
  onSnapshot, 
  getDocs, 
  Timestamp, 
  writeBatch 
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { Notificacion, Usuario } from '../firebase/types';

/**
 * Solicita permiso de notificaciones push del sistema operativo (Android/Navegador).
 */
export const solicitarPermisoNotificacionesSistema = async (): Promise<boolean> => {
  if (typeof window !== 'undefined' && 'Notification' in window) {
    if (Notification.permission === 'granted') {
      return true;
    }
    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
  }
  return false;
};

/**
 * Muestra un banner de notificación flotante emergente nativa del sistema (WhatsApp style).
 */
export const mostrarBannerEmergenteNativo = (titulo: string, mensaje: string) => {
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(titulo, {
        body: mensaje,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: 'movecore-notification'
      });
    } catch (e) {
      console.warn('No se pudo mostrar banner emergente de navegador:', e);
    }
  }
};

/**
 * Crea una nueva notificación en Firestore para un usuario específico y emite la alerta del sistema.
 */
export const crearNotificacion = async (
  usuarioId: string,
  titulo: string,
  mensaje: string,
  tipo: Notificacion['tipo'],
  link?: string,
  metadata?: Record<string, any>
): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, 'notificaciones'), {
      usuario_id: usuarioId,
      titulo,
      mensaje,
      tipo,
      leida: false,
      fecha_creacion: Timestamp.now(),
      ...(link ? { link } : {}),
      ...(metadata ? { metadata } : {})
    });

    try {
      mostrarBannerEmergenteNativo(titulo, mensaje);
    } catch (e) {
      console.warn('Banner nativo no disponible:', e);
    }

    return docRef.id;
  } catch (error) {
    console.error('Error al crear notificación:', error);
    throw error;
  }
};

/**
 * Escucha notificaciones en tiempo real para un usuario dado.
 * Retorna la función de desuscripción de Firestore.
 */
export const suscribirNotificaciones = (
  usuarioId: string,
  onUpdate: (notificaciones: Notificacion[]) => void
) => {
  const q = query(
    collection(db, 'notificaciones'),
    where('usuario_id', '==', usuarioId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const notifs: Notificacion[] = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      })) as Notificacion[];

      // Ordenar en memoria por fecha_creacion desc para evitar requerir índices compuestos en Firestore
      notifs.sort((a, b) => {
        const getMillis = (ts: any) => {
          if (!ts) return 0;
          if (typeof ts.toMillis === 'function') return ts.toMillis();
          if (typeof ts.toDate === 'function') return ts.toDate().getTime();
          if (ts.seconds) return ts.seconds * 1000;
          return new Date(ts).getTime() || 0;
        };
        return getMillis(b.fecha_creacion) - getMillis(a.fecha_creacion);
      });

      onUpdate(notifs);
    },
    (err) => {
      console.warn('Error en listener de notificaciones:', err);
      onUpdate([]);
    }
  );
};

/**
 * Marca una notificación individual como leída.
 */
export const marcarComoLeida = async (notificacionId: string): Promise<void> => {
  try {
    const ref = doc(db, 'notificaciones', notificacionId);
    await updateDoc(ref, { leida: true });
  } catch (error) {
    console.error('Error al marcar notificación como leída:', error);
  }
};

/**
 * Marca todas las notificaciones pendientes del usuario como leídas.
 */
export const marcarTodasComoLeidas = async (usuarioId: string): Promise<void> => {
  try {
    const q = query(
      collection(db, 'notificaciones'),
      where('usuario_id', '==', usuarioId),
      where('leida', '==', false)
    );
    const snapshot = await getDocs(q);
    if (snapshot.empty) return;

    const batch = writeBatch(db);
    snapshot.docs.forEach((docSnap) => {
      batch.update(docSnap.ref, { leida: true });
    });
    await batch.commit();
  } catch (error) {
    console.error('Error al marcar todas las notificaciones como leídas:', error);
  }
};

/**
 * Verifica automáticamente las condiciones del paciente para generar notificaciones inteligentes:
 * 1. Alerta de riesgo de pérdida de racha (si tiene racha > 0 y no ha completado ejercicios hoy).
 * 2. Recordatorio de registro de dolor diario (si pasaron >24h desde el último registro).
 */
export const verificarAlertasAutomaticasPaciente = async (
  usuario: Usuario,
  ejerciciosDeHoyTotal: number,
  ejerciciosDeHoyCompletados: number,
  registrosDolorHoyCount: number
): Promise<void> => {
  if (!usuario || usuario.rol !== 'paciente') return;

  // Solicitar permiso de banners emergentes nativos al iniciar sesión en la app
  solicitarPermisoNotificacionesSistema().catch(() => {});

  const hoyStr = new Date().toISOString().split('T')[0];
  const horaActual = new Date().getHours();

  // 1. VERIFICAR ALERTA DE RACHA EN RIESGO (Si son más de las 17:00 / 5 PM y no ha terminado sus ejercicios hoy)
  if ((usuario.racha_ejercicios || 0) > 0 && ejerciciosDeHoyTotal > 0 && ejerciciosDeHoyCompletados < ejerciciosDeHoyTotal) {
    if (horaActual >= 17) {
      const keyStorage = `notif_racha_${usuario.id}_${hoyStr}`;
      if (!localStorage.getItem(keyStorage)) {
        await crearNotificacion(
          usuario.id,
          '¡Tu racha está en peligro! 🔥',
          `Tienes ${ejerciciosDeHoyTotal - ejerciciosDeHoyCompletados} ejercicios pendientes hoy. ¡Completalos antes de medianoche para mantener tu racha de ${usuario.racha_ejercicios} días!`,
          'racha',
          '/paciente/dashboard'
        );
        localStorage.setItem(keyStorage, 'true');
      }
    }
  }

  // 2. VERIFICAR REGISTRO DE DOLOR DIARIO PENDIENTE
  if (registrosDolorHoyCount === 0 && horaActual >= 12) {
    const keyStorageDolor = `notif_dolor_${usuario.id}_${hoyStr}`;
    if (!localStorage.getItem(keyStorageDolor)) {
      await crearNotificacion(
        usuario.id,
        '¿Cómo evoluciona tu molestia hoy? 📈',
        'Recuerda registrar tu nivel de dolor del día para que tu fisioterapeuta pueda dar seguimiento a tu evolución.',
        'dolor',
        '/paciente/dashboard'
      );
      localStorage.setItem(keyStorageDolor, 'true');
    }
  }
};
