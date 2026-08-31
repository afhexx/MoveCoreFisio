import React, { useEffect, useState, useRef } from 'react';
import { collection, getDocs, doc, query, where, updateDoc, addDoc, Timestamp, getDoc } from 'firebase/firestore';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth, db } from '../firebase/config';
import { Usuario, Ejercicio, ProgresoPaciente, RegistroDolorDiario } from '../firebase/types';
import { generatePdfReport } from '../utils/generatePdfReport';
import { getCachedPatients, getCachedExercises, clearCache } from '../services/dataCache';
import { useAuth } from '../context/AuthContext';
import { generateSmartRoutine, AIRoutineResult } from '../services/aiRoutineService';
import { crearNotificacion } from '../services/notificationService';
import { 
  validarCedulaEcuador, 
  validarEdad, 
  validarPeso, 
  validarEstatura, 
  checkUnicidadCampo 
} from '../utils/validationUtils';
import { 
  Users, 
  UserCheck, 
  Calendar, 
  TrendingUp, 
  Dumbbell, 
  PlusCircle,
  FolderHeart,
  Save,
  CheckCircle2,
  Flame,
  Sparkles,
  HeartPulse,
  Download,
  Wand2,
  Upload,
  Bell,
  Send,
  X,
  KeyRound
} from 'lucide-react';

const AdminRoutineAssigner: React.FC = () => {
  const { userProfile } = useAuth();
  const [patients, setPatients] = useState<Usuario[]>([]);
  const [exercises, setExercises] = useState<Ejercicio[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Usuario | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Estado para envío de Notificaciones Personalizadas
  const [isNotifModalOpen, setIsNotifModalOpen] = useState(false);
  const [notifTitulo, setNotifTitulo] = useState('Recordatorio de Rehabilitación 🩺');
  const [notifMensaje, setNotifMensaje] = useState('Hola, recuerda realizar tus ejercicios de hoy para mantener tu racha activa.');
  const [sendingNotif, setSendingNotif] = useState(false);
  const [notifSuccess, setNotifSuccess] = useState('');

  // Estados de Ficha Clínica
  const [resettingPass, setResettingPass] = useState(false);

  const handleAdminResetPassword = async () => {
    const correoDestino = selectedPatient?.correo || (selectedPatient as any)?.email;
    if (!selectedPatient || !correoDestino) {
      alert('El paciente seleccionado no tiene un correo electrónico registrado.');
      return;
    }

    const confirmSend = window.confirm(
      `¿Deseas enviar un enlace seguro para restablecer la contraseña a ${selectedPatient.nombre || 'este paciente'} (${correoDestino})?`
    );

    if (!confirmSend) return;

    setResettingPass(true);
    try {
      await sendPasswordResetEmail(auth, correoDestino);
      setMsgClinica(`¡Enlace seguro enviado a ${correoDestino}! El paciente podrá restablecer su clave.`);
      setTimeout(() => setMsgClinica(''), 5000);
    } catch (err: any) {
      console.error('Error enviando enlace de restablecimiento:', err);
      alert(`Error al enviar el correo: ${err.message || 'Inténtalo de nuevo.'}`);
    } finally {
      setResettingPass(false);
    }
  };
  const [cedula, setCedula] = useState('');
  const [edad, setEdad] = useState(0);
  const [peso, setPeso] = useState(0);
  const [estatura, setEstatura] = useState(0);
  const [sexo, setSexo] = useState<'masculino' | 'femenino' | 'otro'>('masculino');
  const [discapacidad, setDiscapacidad] = useState('Ninguna');
  const [diagnostico, setDiagnostico] = useState('');
  const [historialClinico, setHistorialClinico] = useState('');

  // Estadísticas del Paciente Seleccionado
  const [totalAsignados, setTotalAsignados] = useState(0);
  const [totalCompletados, setTotalCompletados] = useState(0);
  const [progresoSemanal, setProgresoSemanal] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]); // Lunes a Domingo

  // Estados de Asignación
  const [selectedExercises, setSelectedExercises] = useState<Set<string>>(new Set());
  const [prescriptions, setPrescriptions] = useState<Record<string, { series: number; repeticiones: number; descanso_segundos: number; indicaciones: string }>>({});
  const [assignDate, setAssignDate] = useState(() => {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0];
  });

  // Cambios en prescripciones por ejercicio
  const handlePrescriptionChange = (exId: string, field: string, value: any) => {
    setPrescriptions((prev) => {
      const current = prev[exId] || { series: 3, repeticiones: 12, descanso_segundos: 45, indicaciones: '' };
      return {
        ...prev,
        [exId]: {
          ...current,
          [field]: value
        }
      };
    });
  };

  const [loading, setLoading] = useState(true);
  const [savingClinic, setSavingClinic] = useState(false);
  const [assigningRoutine, setAssigningRoutine] = useState(false);
  const [msgClinica, setMsgClinica] = useState('');
  const [msgRutina, setMsgRutina] = useState('');

  // Historial de dolor del paciente
  const [dolorHistorial, setDolorHistorial] = useState<RegistroDolorDiario[]>([]);

  // PDF generation
  const [generatingPdf, setGeneratingPdf] = useState(false);

  // Smart routine
  const [smartLoading, setSmartLoading] = useState(false);
  const [smartMsg, setSmartMsg] = useState('');

  // Resultado de la IA (justificación y resumen)
  const [aiResult, setAiResult] = useState<AIRoutineResult | null>(null);

  // CSV Upload State
  const [uploadingCsv, setUploadingCsv] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingCsv(true);
    try {
      const text = await file.text();
      const rows = text.split('\n');
      const headers = rows[0].split(',').map(h => h.trim().toLowerCase());
      
      let count = 0;
      for (let i = 1; i < rows.length; i++) {
        if (!rows[i].trim()) continue;
        
        let row: string[] = [];
        let inQuotes = false;
        let currentCell = '';
        for (let char of rows[i]) {
          if (char === '"') {
            inQuotes = !inQuotes;
          } else if (char === ',' && !inQuotes) {
            row.push(currentCell.trim());
            currentCell = '';
          } else {
            currentCell += char;
          }
        }
        row.push(currentCell.trim());

        const data: any = { rol: 'paciente', fecha_registro: Timestamp.now() };
        headers.forEach((header, index) => {
          if (row[index]) {
            let val = row[index].replace(/^"|"$/g, '');
            if (header === 'edad' || header === 'peso' || header === 'estatura') {
              data[header] = Number(val) || 0;
            } else {
              data[header] = val;
            }
          }
        });

        if (data.nombre) {
          await addDoc(collection(db, 'usuarios'), data);
          count++;
        }
      }

      alert('Datos y pacientes agregados correctamente a la base de datos.');
      clearCache();
      loadData(true);
    } catch (err) {
      console.error('Error importando CSV:', err);
      alert('Error al importar el archivo CSV.');
    } finally {
      setUploadingCsv(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Cargar pacientes y ejercicios
  const loadData = async (forceRefresh = false) => {
    setLoading(true);
    try {
      // 1. Obtener pacientes
      const listPatients = await getCachedPatients(forceRefresh);
      setPatients(listPatients);

      // 2. Obtener ejercicios
      const listExercises = await getCachedExercises(forceRefresh);
      setExercises(listExercises);

    } catch (error) {
      console.error("Error cargando datos del asignador:", error);
      alert("Error de conexión al cargar datos. Verifica tu internet y recarga la página.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Al seleccionar un paciente, cargar su ficha clínica y consultar sus estadísticas
  useEffect(() => {
    if (!selectedPatient) return;

    // Rellenar campos de Ficha Clínica
    setCedula(selectedPatient.cedula || '');
    setEdad(selectedPatient.edad || 0);
    setPeso(selectedPatient.peso || 0);
    setEstatura(selectedPatient.estatura || 0);
    setSexo(selectedPatient.sexo || 'masculino');
    setDiscapacidad(selectedPatient.discapacidad || 'Ninguna');
    setDiagnostico(selectedPatient.diagnostico || '');
    setHistorialClinico(selectedPatient.historial_clinico || '');

    // Cargar historial de progreso para calcular estadísticas y rendimiento
    const loadPatientStats = async () => {
      try {
        const patientRef = doc(db, 'usuarios', selectedPatient.id);
        const qProgreso = query(
          collection(db, 'progreso_pacientes'),
          where('usuario_id', '==', patientRef)
        );
        const snapshot = await getDocs(qProgreso);
        const list: ProgresoPaciente[] = [];
        snapshot.forEach((d) => {
          list.push({ id: d.id, ...d.data() } as ProgresoPaciente);
        });

        // Calcular totales
        setTotalAsignados(list.length);
        const completados = list.filter(p => p.completado).length;
        setTotalCompletados(completados);

        // Calcular progreso semanal de los últimos 7 días (Lunes a Domingo)
        const semanalData = [0, 0, 0, 0, 0, 0, 0];
        const hoy = new Date();
        
        list.forEach(p => {
          if (p.completado && p.fecha) {
            const fechaCompletado = p.fecha.toDate();
            // Comprobar si está en la semana actual
            const diffTime = Math.abs(hoy.getTime() - fechaCompletado.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays <= 7) {
              // Obtener día de la semana (0: Domingo, 1: Lunes, etc.) y mapear (Lunes=0...Domingo=6)
              let dayIndex = fechaCompletado.getDay() - 1;
              if (dayIndex === -1) dayIndex = 6; // Domingo
              semanalData[dayIndex] += 1;
            }
          }
        });
        setProgresoSemanal(semanalData);

      } catch (error) {
        console.error("Error al cargar estadísticas del paciente:", error);
      }
    };

    // Cargar historial de dolor
    const loadDolorHistorial = async () => {
      try {
        const qDolor = query(
          collection(db, 'registros_dolor_diario'),
          where('usuario_id', '==', selectedPatient.id)
        );
        const snap = await getDocs(qDolor);
        const registros: RegistroDolorDiario[] = [];
        snap.forEach(d => {
          const data = d.data();
          const finalZona = data.zona || data.zona_dolor || '';
          const finalNivel = data.nivel !== undefined ? data.nivel : (data.nivel_dolor !== undefined ? data.nivel_dolor : 0);
          if (finalZona || finalNivel !== undefined) {
            registros.push({
              id: d.id,
              ...data,
              zona: finalZona,
              nivel: Number(finalNivel)
            } as RegistroDolorDiario);
          }
        });
        // Sort by fecha descending
        registros.sort((a, b) => b.fecha.seconds - a.fecha.seconds);
        setDolorHistorial(registros.slice(0, 20)); // last 20 entries
      } catch (error) {
        console.error('Error cargando dolor historial:', error);
      }
    };

    loadPatientStats();
    loadDolorHistorial();
    setSelectedExercises(new Set());
  }, [selectedPatient]);

  // Actualizar Ficha Clínica en Firestore
  const handleUpdateClinic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;
    setMsgClinica('');

    // 1. Validar Cédula Ecuatoriana si se ingresó
    if (cedula.trim()) {
      const valCedula = validarCedulaEcuador(cedula);
      if (!valCedula.isValid) {
        alert(valCedula.error || 'Cédula inválida.');
        return;
      }

      // Verificar unicidad en Firestore
      const cedulaCheck = await checkUnicidadCampo('cedula', cedula.trim(), selectedPatient.id);
      if (!cedulaCheck.isUnique) {
        alert(cedulaCheck.error || 'La cédula ya está registrada por otro paciente.');
        return;
      }
    }

    // 2. Validar Edad
    if (edad) {
      const valEdad = validarEdad(Number(edad));
      if (!valEdad.isValid) {
        alert(valEdad.error || 'Edad inválida.');
        return;
      }
    }

    // 3. Validar Peso
    if (peso) {
      const valPeso = validarPeso(Number(peso));
      if (!valPeso.isValid) {
        alert(valPeso.error || 'Peso inválido.');
        return;
      }
    }

    // 4. Validar Estatura
    if (estatura) {
      const valEstatura = validarEstatura(Number(estatura));
      if (!valEstatura.isValid) {
        alert(valEstatura.error || 'Estatura inválida.');
        return;
      }
    }

    setSavingClinic(true);

    try {
      const patientRef = doc(db, 'usuarios', selectedPatient.id);
      const updatedFields = {
        cedula: cedula.trim(),
        edad: Number(edad),
        peso: Number(peso),
        estatura: Number(estatura),
        sexo,
        discapacidad,
        diagnostico,
        historial_clinico: historialClinico
      };

      await updateDoc(patientRef, updatedFields);
      
      // Actualizar en el estado local de pacientes
      setPatients(prev => prev.map(p => p.id === selectedPatient.id ? { ...p, ...updatedFields } : p));
      setSelectedPatient(prev => prev ? { ...prev, ...updatedFields } : null);

      setMsgClinica('¡Ficha médica actualizada con éxito!');
      setTimeout(() => setMsgClinica(''), 3000);
    } catch (error) {
      console.error(error);
      alert("Error al actualizar la ficha clínica.");
    } finally {
      setSavingClinic(false);
    }
  };

  // Toggle selección de ejercicio
  const handleToggleExercise = (exId: string) => {
    const updated = new Set(selectedExercises);
    if (updated.has(exId)) {
      updated.delete(exId);
    } else {
      updated.add(exId);
      if (!prescriptions[exId]) {
        setPrescriptions(prev => ({
          ...prev,
          [exId]: { series: 3, repeticiones: 12, descanso_segundos: 45, indicaciones: '' }
        }));
      }
    }
    setSelectedExercises(updated);
  };

  // Asignar Rutina a Paciente
  const handleAssignRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || selectedExercises.size === 0) return;
    setAssigningRoutine(true);
    setMsgRutina('');

    try {
      const patientRef = doc(db, 'usuarios', selectedPatient.id);
      
      // Separar la fecha picker en componentes locales para evitar desfasaje de zona horaria
      const [year, month, day] = assignDate.split('-').map(Number);
      const targetDate = new Date(year, month - 1, day, 12, 0, 0); // Asignado a mediodía local

      for (const exId of selectedExercises) {
        const exerciseRef = doc(db, 'ejercicios', exId);
        const p = prescriptions[exId] || { series: 3, repeticiones: 12, descanso_segundos: 45, indicaciones: '' };
        await addDoc(collection(db, 'progreso_pacientes'), {
          usuario_id: patientRef,
          ejercicio_id: exerciseRef,
          fecha: Timestamp.fromDate(targetDate),
          completado: false,
          observaciones: '',
          series: Number(p.series) || 3,
          repeticiones: Number(p.repeticiones) || 12,
          descanso_segundos: Number(p.descanso_segundos) || 45,
          indicaciones: p.indicaciones || ''
        });
      }

      setMsgRutina(`¡${selectedExercises.size} ejercicio(s) prescritos con éxito!`);
      
      // Disparar notificación al paciente
      try {
        await crearNotificacion(
          selectedPatient.id,
          'Nueva Rutina Asignada 🩺',
          `Tu fisioterapeuta ha asignado ${selectedExercises.size} nuevo(s) ejercicio(s) para tu plan de rehabilitación.`,
          'rutina',
          '/paciente/dashboard'
        );
      } catch (notifErr) {
        console.warn('Error enviando notificación al paciente:', notifErr);
      }

      setSelectedExercises(new Set());
      
      // Recargar estadísticas del paciente
      const qProgreso = query(
        collection(db, 'progreso_pacientes'),
        where('usuario_id', '==', patientRef)
      );
      const snapshot = await getDocs(qProgreso);
      setTotalAsignados(snapshot.size);
      setTotalCompletados(snapshot.docs.filter(d => d.data().completado).length);

      setTimeout(() => setMsgRutina(''), 3000);
    } catch (error) {
      console.error(error);
      alert("Error al asignar la rutina.");
    } finally {
      setAssigningRoutine(false);
    }
  };

  // ─── Generador Inteligente de Rutinas (Gemini AI) ─────────────────
  const handleSmartRoutine = async () => {
    if (!selectedPatient || exercises.length === 0) return;
    setSmartLoading(true);
    setSmartMsg('🧠 Analizando perfil clínico con IA...');
    setAiResult(null);

    try {
      const patientContext = {
        nombre: selectedPatient.nombre,
        edad: selectedPatient.edad,
        peso: selectedPatient.peso,
        estatura: selectedPatient.estatura,
        sexo: selectedPatient.sexo,
        diagnostico,
        historial_clinico: historialClinico,
        discapacidad,
        dolorReciente: dolorHistorial.slice(0, 10).map(d => ({
          zona: d.zona,
          nivel: d.nivel,
          fecha: d.fecha_str,
        })),
      };

      const exercisesCatalog = exercises.map(ex => ({
        id: ex.id,
        titulo: ex.titulo,
        zona_anatomica: ex.zona_anatomica,
        tipo_lesion: ex.tipo_lesion,
        descripcion: ex.descripcion,
      }));

      const result = await generateSmartRoutine(patientContext, exercisesCatalog);
      setAiResult(result);

      // Auto-seleccionar y rellenar prescripciones con lo que sugiere la IA
      const newSet = new Set(result.ejercicios.map(e => e.ejercicio_id));
      setSelectedExercises(newSet);

      const newPrescriptions: Record<string, { series: number; repeticiones: number; descanso_segundos: number; indicaciones: string }> = {};
      for (const aiEx of result.ejercicios) {
        newPrescriptions[aiEx.ejercicio_id] = {
          series: aiEx.series,
          repeticiones: aiEx.repeticiones,
          descanso_segundos: aiEx.descanso_segundos,
          indicaciones: aiEx.indicaciones,
        };
      }
      setPrescriptions(prev => ({ ...prev, ...newPrescriptions }));

      setSmartMsg(`✨ IA sugirió ${result.ejercicios.length} ejercicios personalizados para ${selectedPatient.nombre}.`);
      setTimeout(() => setSmartMsg(''), 8000);
    } catch (error: any) {
      console.error('Error en generación IA:', error);
      setSmartMsg(`❌ Error: ${error.message || 'No se pudo conectar con la IA. Verifica tu API Key.'}`);
      setTimeout(() => setSmartMsg(''), 8000);
    } finally {
      setSmartLoading(false);
    }
  };

  // ─── Generar PDF Epicrisis ───────────────────────────────────────
  const handleGeneratePdf = async () => {
    if (!selectedPatient) return;
    setGeneratingPdf(true);
    try {
      const patientRef = doc(db, 'usuarios', selectedPatient.id);
      let qProgreso = query(
        collection(db, 'progreso_pacientes'),
        where('usuario_id', '==', patientRef)
      );
      let snapshot = await getDocs(qProgreso);
      if (snapshot.empty) {
        const qStr = query(
          collection(db, 'progreso_pacientes'),
          where('usuario_id', '==', selectedPatient.id as any)
        );
        snapshot = await getDocs(qStr);
      }

      const ejercicios: any[] = [];
      for (const d of snapshot.docs) {
        const data = d.data() as ProgresoPaciente;
        let tituloEx = 'Ejercicio de Rehabilitación';
        let zonaEx = 'General';

        if (data.ejercicio_id) {
          try {
            let exRef: any = data.ejercicio_id;
            if (typeof exRef === 'string') exRef = doc(db, 'ejercicios', exRef);
            const exDoc = await getDoc(exRef);
            if (exDoc.exists()) {
              const exData = exDoc.data() as Ejercicio;
              tituloEx = exData.titulo || tituloEx;
              zonaEx = exData.zona_anatomica || zonaEx;
            }
          } catch (error) {
            console.warn('Error fetching exercise for PDF', error);
          }
        }

        ejercicios.push({
          titulo: tituloEx,
          zona: zonaEx,
          series: data.series || 3,
          repeticiones: data.repeticiones || 12,
          descanso_segundos: data.descanso_segundos || 45,
          indicaciones: data.indicaciones || '',
          completado: !!data.completado,
        });
      }

      const adherencia = totalAsignados > 0 ? Math.round((totalCompletados / totalAsignados) * 100) : 0;
      await generatePdfReport({
        paciente: {
          nombre: selectedPatient.nombre,
          cedula: selectedPatient.cedula,
          edad: selectedPatient.edad,
          sexo: selectedPatient.sexo,
          peso: selectedPatient.peso,
          estatura: selectedPatient.estatura,
          diagnostico: selectedPatient.diagnostico,
          historial_clinico: selectedPatient.historial_clinico,
          discapacidad: selectedPatient.discapacidad,
        },
        estadisticas: {
          totalAsignados,
          totalCompletados,
          adherencia,
          rachaActual: selectedPatient.racha_ejercicios || 0,
        },
        ejerciciosPrescritos: ejercicios,
        dolorHistorial: dolorHistorial.map(d => ({
          fecha: d.fecha_str,
          zona: d.zona,
          nivel: d.nivel,
        })),
        fisioterapeuta: userProfile?.nombre || 'Fisioterapeuta Tratante',
        aiJustificacion: aiResult?.justificacion,
        aiResumenClinico: aiResult?.resumen_clinico,
      });
    } catch (error) {
      console.error('Error generando PDF:', error);
      alert('Error al generar el PDF.');
    } finally {
      setGeneratingPdf(false);
    }
  };

  // Calcular IMC
  const calcularIMC = () => {
    if (peso <= 0 || estatura <= 0) return '0.0';
    const alturaMetros = estatura / 100;
    return (peso / (alturaMetros * alturaMetros)).toFixed(1);
  };

  const getIMCColor = (imc: number) => {
    if (imc === 0) return 'text-slate-500';
    if (imc < 18.5) return 'text-amber-500';
    if (imc >= 18.5 && imc < 25) return 'text-emerald-600';
    if (imc >= 25 && imc < 30) return 'text-amber-500';
    return 'text-red-500';
  };

  const handleSendCustomNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || !notifTitulo.trim() || !notifMensaje.trim()) return;
    setSendingNotif(true);
    try {
      await crearNotificacion(
        selectedPatient.id,
        notifTitulo.trim(),
        notifMensaje.trim(),
        'rutina',
        '/dashboard'
      );
      setNotifSuccess(`¡Notificación enviada con éxito a ${selectedPatient.nombre}!`);
      setTimeout(() => {
        setNotifSuccess('');
        setIsNotifModalOpen(false);
      }, 1500);
    } catch (err: any) {
      console.error('Error al enviar la notificación:', err);
      alert(`Error al enviar la notificación: ${err?.message || 'Error desconocido'}`);
    } finally {
      setSendingNotif(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500 mx-auto"></div>
        <p className="text-slate-500 text-xs font-semibold tracking-wider mt-4">CARGANDO MÓDULO CLÍNICO...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left">
      {/* Cabecera */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-wide text-slate-800">Expediente Clínico & Rutinas</h1>
        <p className="text-slate-500 text-xs mt-1">Gestiona las fichas de salud de tus pacientes, analiza su evolución y prescríbeles ejercicios.</p>
      </div>

      <div className="grid lg:grid-cols-4 gap-6 items-start">
        
        {/* Columna 1: Panel de Pacientes */}
        <div className="lg:col-span-1 glass-panel p-4 rounded-3xl border border-slate-200 bg-white shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
              <Users className="h-4.5 w-4.5 text-emerald-600" /> Pacientes
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingCsv}
                className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                title="Sube archivos CSV únicamente"
              >
                <Upload className={`h-4 w-4 ${uploadingCsv ? 'animate-bounce' : ''}`} />
              </button>
              <input
                type="file"
                accept=".csv"
                ref={fileInputRef}
                onChange={handleCsvUpload}
                className="hidden"
              />
            </div>
          </div>

          <input
            type="text"
            placeholder="Buscar paciente..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all bg-slate-50 hover:bg-white"
          />

          {patients.length === 0 ? (
            <p className="text-slate-400 text-xs font-semibold py-8 text-center">NO HAY PACIENTES REGISTRADOS</p>
          ) : (
            <div className="space-y-1.5 max-h-[500px] overflow-y-auto pr-1">
              {patients.filter((pat) => {
                const query = searchQuery.toLowerCase().trim();
                const nombre = (pat.nombre || '').toLowerCase();
                const correo = (pat.correo || pat.email || '').toLowerCase();
                return nombre.includes(query) || correo.includes(query);
              }).map((pat) => {
                const nombreMostrar = pat.nombre || pat.correo || pat.email || 'Paciente sin nombre';
                const correoMostrar = pat.correo || pat.email || '';
                const inicial = nombreMostrar.trim().charAt(0).toUpperCase() || 'P';

                return (
                  <button
                    key={pat.id}
                    onClick={() => setSelectedPatient(pat)}
                    className={`w-full p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                      selectedPatient?.id === pat.id
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-extrabold'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                      selectedPatient?.id === pat.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {inicial}
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-xs truncate">{nombreMostrar}</p>
                      {correoMostrar && <p className="text-[10px] text-slate-400 font-semibold truncate">{correoMostrar}</p>}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Columnas 2 y 3: Detalles si se selecciona un paciente */}
        {selectedPatient ? (
          <>
            {/* Columna 2: Ficha Clínica y Estadísticas */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Formulario Ficha Clínica */}
              <div className="glass-panel p-6 rounded-3xl border border-slate-200 bg-white shadow-sm space-y-6">
                <div className="flex flex-wrap items-center justify-between border-b border-slate-100 pb-3 gap-2">
                  <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                    <FolderHeart className="h-4.5 w-4.5 text-emerald-600" /> Ficha Clínica de Salud
                  </h3>
                  
                  <div className="flex items-center gap-2">
                    {userProfile?.rol === 'admin' && (
                      <button
                        type="button"
                        onClick={handleAdminResetPassword}
                        disabled={resettingPass}
                        className="px-3 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-xs rounded-xl border border-amber-200 flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                        title="Enviar correo seguro para que el paciente restablezca su clave"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                        <span>{resettingPass ? 'Enviando...' : 'Resetear Clave'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsNotifModalOpen(true)}
                      className="px-3 py-1 bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold text-xs rounded-xl border border-teal-200 flex items-center gap-1.5 shadow-sm transition-all"
                    >
                      <Bell className="w-3.5 h-3.5 text-teal-600" />
                      Enviar Notificación Directa
                    </button>
                    <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-600 border border-emerald-100">
                      ID: {selectedPatient.id.substring(0,6)}
                    </span>
                  </div>
                </div>

                {msgClinica && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="h-4.5 w-4.5 animate-bounce" />
                    <span>{msgClinica}</span>
                  </div>
                )}

                <form onSubmit={handleUpdateClinic} className="space-y-4">
                  {/* Grid Cédula, Edad, Peso, Talla */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Cédula de Identidad</label>
                      <input
                        type="text"
                        placeholder="1712345678"
                        value={cedula}
                        onChange={(e) => setCedula(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-xs font-semibold text-slate-700"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Edad</label>
                      <input
                        type="number"
                        placeholder="22"
                        value={edad || ''}
                        onChange={(e) => setEdad(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-xs font-semibold text-slate-700"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Peso (kg)</label>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="70.5"
                        value={peso || ''}
                        onChange={(e) => setPeso(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-xs font-semibold text-slate-700"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Estatura (cm)</label>
                      <input
                        type="number"
                        placeholder="175"
                        value={estatura || ''}
                        onChange={(e) => setEstatura(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-xs font-semibold text-slate-700"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Sexo Biológico</label>
                      <select
                        value={sexo}
                        onChange={(e) => setSexo(e.target.value as any)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-xs font-semibold text-slate-700"
                      >
                        <option value="masculino">Masculino</option>
                        <option value="femenino">Femenino</option>
                        <option value="otro">Otro</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Discapacidad</label>
                      <input
                        type="text"
                        placeholder="Ninguna / Física leve"
                        value={discapacidad}
                        onChange={(e) => setDiscapacidad(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-xs font-semibold text-slate-700"
                      />
                    </div>
                  </div>

                  {/* Diagnóstico */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Diagnóstico Clínico Kinesiológico</label>
                    <input
                      type="text"
                      placeholder="Esguince de rodilla grado II o Tendinitis rotuliana"
                      value={diagnostico}
                      onChange={(e) => setDiagnostico(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-xs font-semibold text-slate-700"
                    />
                  </div>

                  {/* Historial Clínico Notas */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Notas e Historial Clínico</label>
                    <textarea
                      placeholder="Antecedentes quirúrgicos, observaciones de dolor, patologías previas..."
                      value={historialClinico}
                      onChange={(e) => setHistorialClinico(e.target.value)}
                      rows={3}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-xs font-semibold text-slate-700 resize-none"
                    />
                  </div>

                  {/* IMC Automático e Info */}
                  <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-2xl">
                    <div className="text-left">
                      <span className="text-[9px] font-extrabold uppercase text-slate-400">IMC Estimado</span>
                      <p className={`text-base font-extrabold ${getIMCColor(Number(calcularIMC()))}`}>{calcularIMC()} kg/m²</p>
                    </div>
                    <button
                      type="submit"
                      disabled={savingClinic}
                      className="flex items-center gap-1 px-4 py-2.5 text-xs font-bold uppercase tracking-wider bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl transition-all shadow"
                    >
                      <Save className="h-4 w-4" /> {savingClinic ? 'Guardando...' : 'Actualizar Ficha'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Módulo de Gráficos de Evolución */}
              <div className="glass-panel p-6 rounded-3xl border border-slate-200 bg-white shadow-sm space-y-6">
                <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
                  <TrendingUp className="h-4.5 w-4.5 text-emerald-600" /> Estadísticas y Adherencia al Tratamiento
                </h3>

                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl">
                    <span className="text-[9px] font-extrabold text-slate-400 uppercase">Ejercicios Asignados</span>
                    <p className="text-xl font-extrabold text-slate-800 mt-0.5">{totalAsignados}</p>
                  </div>
                  <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl">
                    <span className="text-[9px] font-extrabold text-slate-400 uppercase">Ejercicios Completados</span>
                    <p className="text-xl font-extrabold text-emerald-600 mt-0.5">{totalCompletados}</p>
                  </div>
                  <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl">
                    <span className="text-[9px] font-extrabold text-slate-400 uppercase">Adherencia Total</span>
                    <p className="text-xl font-extrabold text-blue-600 mt-0.5">
                      {totalAsignados > 0 ? `${Math.round((totalCompletados / totalAsignados) * 100)}%` : '0%'}
                    </p>
                  </div>
                </div>

                {/* Gráfico de barras SVG (Progreso Semanal) */}
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide block">Desempeño Semanal (Ejercicios completados por día)</span>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-end justify-between h-40 pt-8">
                    {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((dia, index) => {
                      const cantidad = progresoSemanal[index];
                      // Altura máxima 80px para valor = 4. Si es más, escala.
                      const maxVal = Math.max(...progresoSemanal, 2);
                      const barHeight = (cantidad / maxVal) * 80;
                      return (
                        <div key={index} className="flex flex-col items-center gap-2 flex-1 group">
                          {/* Indicador de valor al pasar cursor */}
                          <span className="text-[10px] font-extrabold text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity">
                            {cantidad}
                          </span>
                          {/* Barra de gráfico */}
                          <div 
                            style={{ height: `${Math.max(barHeight, 4)}px` }}
                            className={`w-8 rounded-t-lg transition-all ${
                              cantidad > 0 ? 'bg-gradient-to-t from-emerald-500 to-emerald-400' : 'bg-slate-200'
                            }`}
                          />
                          <span className="text-[10px] font-bold text-slate-400">{dia}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* ─── Historial de Dolor Registrado ────────────── */}
                {dolorHistorial.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide flex items-center gap-1">
                      <HeartPulse className="h-3.5 w-3.5 text-rose-500" /> Historial de Dolor Reportado
                    </span>
                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 space-y-1.5 max-h-[200px] overflow-y-auto">
                      {dolorHistorial.map((reg, idx) => (
                        <div key={idx} className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-white border border-slate-100">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-bold text-slate-400">{reg.fecha_str}</span>
                            <span className="text-[10px] font-bold text-slate-600 capitalize">{reg.zona}</span>
                          </div>
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                            reg.nivel <= 3 ? 'bg-emerald-100 text-emerald-600' :
                            reg.nivel <= 6 ? 'bg-amber-100 text-amber-600' :
                            'bg-red-100 text-red-600'
                          }`}>
                            {reg.nivel}/10
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ─── Racha del Paciente ──────────────────────── */}
                <div className="flex items-center gap-3 p-3 bg-orange-50 border border-orange-200 rounded-2xl">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center shadow-md">
                    <Flame className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-[9px] font-extrabold text-orange-600 uppercase tracking-wider">Racha del Paciente</p>
                    <p className="text-lg font-extrabold text-slate-800">{selectedPatient.racha_ejercicios || 0} días 🔥</p>
                  </div>
                </div>
              </div>

              {/* ─── Botón PDF Epicrisis ─────────────────────── */}
              <div className="glass-panel p-4 rounded-3xl border border-slate-200 bg-white shadow-sm">
                <button
                  onClick={handleGeneratePdf}
                  disabled={generatingPdf}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-extrabold uppercase tracking-wider hover:shadow-lg hover:shadow-blue-500/25 transition-all disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  {generatingPdf ? 'Generando PDF...' : 'Descargar Epicrisis PDF'}
                </button>
                <p className="text-[9px] text-slate-400 font-medium text-center mt-2">
                  Genera un reporte clínico profesional con la ficha, progreso y dolor del paciente.
                </p>
              </div>

            </div>

            {/* Columna 3: Asignador de Ejercicios */}
            <div className="lg:col-span-1 glass-panel p-6 rounded-3xl border border-slate-200 bg-white shadow-sm space-y-6">
              <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
                <Dumbbell className="h-4.5 w-4.5 text-emerald-600" /> Prescribir Ejercicios
              </h3>

              {/* Botón Autogenerar Rutina Inteligente */}
              <button
                onClick={handleSmartRoutine}
                disabled={smartLoading || exercises.length === 0}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white text-[10px] font-extrabold uppercase tracking-wider hover:shadow-lg hover:shadow-purple-500/25 transition-all disabled:opacity-40"
              >
                <Wand2 className="w-3.5 h-3.5" />
                {smartLoading ? 'Analizando...' : 'Autogenerar Rutina Inteligente'}
              </button>

              {smartMsg && (
                <div className={`p-2.5 rounded-xl border text-[10px] font-bold flex items-center gap-2 ${
                  smartMsg.startsWith('❌') 
                    ? 'bg-red-50 border-red-200 text-red-700' 
                    : 'bg-violet-50 border-violet-200 text-violet-700'
                }`}>
                  <Sparkles className="h-3.5 w-3.5 flex-shrink-0" />
                  <span>{smartMsg}</span>
                </div>
              )}

              {/* Justificación de la IA */}
              {aiResult && (
                <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-200 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-lg bg-violet-600 flex items-center justify-center">
                      <Sparkles className="h-3.5 w-3.5 text-white" />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-violet-700">Recomendación de Bobby (IA)</span>
                  </div>
                  <p className="text-[11px] font-semibold text-violet-900 leading-relaxed">{aiResult.resumen_clinico}</p>
                  <details className="group">
                    <summary className="text-[10px] font-extrabold text-violet-600 cursor-pointer hover:text-violet-800 transition-colors">
                      Ver justificación clínica completa ▾
                    </summary>
                    <p className="mt-2 text-[10px] font-medium text-violet-800 leading-relaxed bg-white/60 p-3 rounded-xl border border-violet-100">
                      {aiResult.justificacion}
                    </p>
                  </details>
                </div>
              )}

              {msgRutina && (
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 animate-bounce" />
                  <span>{msgRutina}</span>
                </div>
              )}

              <form onSubmit={handleAssignRoutine} className="space-y-4">
                {/* Selector de fecha */}
                <div className="space-y-1 text-left">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" /> Fecha Programada
                  </label>
                  <input
                    type="date"
                    required
                    value={assignDate}
                    onChange={(e) => setAssignDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 text-xs font-semibold text-slate-700"
                  />
                </div>

                {/* Catálogo Checkbox */}
                <div className="space-y-2">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">Ejercicios Disponibles</label>
                  
                  {exercises.length === 0 ? (
                    <p className="text-slate-400 text-xs font-semibold py-8 text-center">NO HAY EJERCICIOS REGISTRADOS</p>
                  ) : (
                    <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                      {exercises.map((ex) => (
                        <div 
                          key={ex.id}
                          onClick={() => handleToggleExercise(ex.id)}
                          className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all flex items-start gap-2.5 ${
                            selectedExercises.has(ex.id)
                              ? 'bg-blue-50 border-blue-200 text-blue-700 font-bold'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedExercises.has(ex.id)}
                            onChange={() => {}} // Manejado por el onClick del contenedor
                            className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 accent-blue-600"
                          />
                          <div className="overflow-hidden">
                            <p className="text-[11px] font-extrabold truncate">{ex.titulo}</p>
                            <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">{ex.zona_anatomica}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Panel de Configuración de Prescripción por Ejercicio */}
                {selectedExercises.size > 0 && (
                  <div className="space-y-3 pt-2 border-t border-slate-200">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600 flex items-center gap-1">
                      📋 Prescripción Clínica ({selectedExercises.size} Seleccionado{selectedExercises.size > 1 ? 's' : ''})
                    </span>

                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                      {Array.from(selectedExercises).map((exId) => {
                        const exObj = exercises.find((e) => e.id === exId);
                        if (!exObj) return null;
                        const p = prescriptions[exId] || { series: 3, repeticiones: 12, descanso_segundos: 45, indicaciones: '' };

                        return (
                          <div key={exId} className="p-3 bg-blue-50/60 border border-blue-200 rounded-2xl text-left space-y-2">
                            <p className="text-xs font-extrabold text-blue-900 truncate">{exObj.titulo}</p>
                            
                            <div className="grid grid-cols-3 gap-2 text-center">
                              <div>
                                <label className="text-[9px] font-bold text-slate-500 block uppercase">Series</label>
                                <input
                                  type="number"
                                  min="1"
                                  max="15"
                                  value={p.series}
                                  onChange={(e) => handlePrescriptionChange(exId, 'series', Number(e.target.value))}
                                  className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold text-center"
                                />
                              </div>
                              <div>
                                <label className="text-[9px] font-bold text-slate-500 block uppercase">Reps</label>
                                <input
                                  type="number"
                                  min="1"
                                  max="100"
                                  value={p.repeticiones}
                                  onChange={(e) => handlePrescriptionChange(exId, 'repeticiones', Number(e.target.value))}
                                  className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold text-center"
                                />
                              </div>
                              <div>
                                <label className="text-[9px] font-bold text-slate-500 block uppercase">Descanso (s)</label>
                                <input
                                  type="number"
                                  min="0"
                                  max="300"
                                  step="5"
                                  value={p.descanso_segundos}
                                  onChange={(e) => handlePrescriptionChange(exId, 'descanso_segundos', Number(e.target.value))}
                                  className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold text-center"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="text-[9px] font-bold text-slate-500 block uppercase mb-0.5">Indicación Clínica / Frecuencia</label>
                              <input
                                type="text"
                                placeholder="Ej: 2 veces al día, sin forzar el dolor"
                                value={p.indicaciones}
                                onChange={(e) => handlePrescriptionChange(exId, 'indicaciones', e.target.value)}
                                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-medium text-slate-700 placeholder:text-slate-400"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Botón de Enviar */}
                <button
                  type="submit"
                  disabled={assigningRoutine || selectedExercises.size === 0}
                  className="w-full py-3.5 bg-blue-600 text-white font-extrabold tracking-widest text-xs uppercase rounded-xl shadow-md hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none transition-all flex items-center justify-center gap-1.5"
                >
                  <PlusCircle className="h-4.5 w-4.5" /> 
                  {assigningRoutine ? 'Prescribiendo...' : 'Prescribir Rutina'}
                </button>
              </form>
            </div>
          </>
        ) : (
          /* Mensaje de Bienvenida / Seleccionar Paciente */
          <div className="lg:col-span-3 py-36 text-center bg-white rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="inline-flex bg-emerald-50 text-emerald-600 p-4 rounded-3xl border border-emerald-100">
              <UserCheck className="h-8 w-8" />
            </div>
            <h3 className="font-extrabold text-slate-800 text-lg">GESTIÓN CLÍNICA DE PACIENTES</h3>
            <p className="text-slate-500 text-xs max-w-sm mx-auto">
              Selecciona un paciente del menú izquierdo para visualizar su Ficha Clínica, editar su expediente y prescribir sus rutinas semanales.
            </p>
          </div>
        )}

      </div>

      {/* ─────────────────────────────────────────────────────────────────────────────
          MODAL: ENVIAR NOTIFICACIÓN DIRECTA AL PACIENTE
         ───────────────────────────────────────────────────────────────────────────── */}
      {isNotifModalOpen && selectedPatient && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="px-5 py-4 bg-teal-600 text-white flex items-center justify-between">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Bell className="w-4 h-4" />
                Enviar Notificación Directa
              </h3>
              <button onClick={() => setIsNotifModalOpen(false)} className="text-teal-100 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendCustomNotification} className="p-5 space-y-4">
              <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl text-xs text-teal-900">
                <span>Destinatario: </span>
                <span className="font-bold">{selectedPatient.nombre}</span>
              </div>

              {notifSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-700 animate-pulse">
                  {notifSuccess}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Título de la Notificación *</label>
                <input
                  type="text"
                  required
                  value={notifTitulo}
                  onChange={(e) => setNotifTitulo(e.target.value)}
                  placeholder="Ej: Recordatorio de Ejercicios 🩺"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mensaje para el Paciente *</label>
                <textarea
                  required
                  rows={3}
                  value={notifMensaje}
                  onChange={(e) => setNotifMensaje(e.target.value)}
                  placeholder="Escribe el aviso personalizado..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              {/* Ajustes rápidos */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Mensajes Rápidos Predeterminados:</label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifTitulo('Recordatorio de Racha 🔥');
                      setNotifMensaje('¡Tu racha está por terminar hoy! Completa tus ejercicios antes de medianoche.');
                    }}
                    className="px-2 py-1 bg-amber-50 text-amber-800 text-[10px] font-bold rounded-lg border border-amber-200 hover:bg-amber-100"
                  >
                    🔥 Racha
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifTitulo('Nueva Rutina Asignada 🩺');
                      setNotifMensaje('Tu fisioterapeuta ha actualizado tu plan de ejercicios. ¡Ingresa a revisarlo!');
                    }}
                    className="px-2 py-1 bg-teal-50 text-teal-800 text-[10px] font-bold rounded-lg border border-teal-200 hover:bg-teal-100"
                  >
                    🩺 Nueva Rutina
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifTitulo('Registro de Dolor Pendiente 📊');
                      setNotifMensaje('Recuerda calificar tu nivel de dolor diario para ajustar tu plan kinesiológico.');
                    }}
                    className="px-2 py-1 bg-rose-50 text-rose-800 text-[10px] font-bold rounded-lg border border-rose-200 hover:bg-rose-100"
                  >
                    📊 Dolor Pendiente
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNotifModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={sendingNotif}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-teal-600/20"
                >
                  <Send className="w-3.5 h-3.5" />
                  {sendingNotif ? 'Enviando...' : 'Enviar Notificación'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRoutineAssigner;
