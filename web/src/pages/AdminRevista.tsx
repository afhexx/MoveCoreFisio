import React, { useState } from 'react';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { FileText, Send, CheckCircle2, Upload, Paperclip } from 'lucide-react';

const AdminRevista: React.FC = () => {
  const { userProfile } = useAuth();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('prevencion');
  const [content, setContent] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setUploadProgress(0);

    try {
      let pdfUrl = '';
      let pdfNombre = '';
      let pdfSize = '';

      if (pdfFile) {
        const fileName = `${Date.now()}_${pdfFile.name.replace(/[^a-zA-Z0-9_.-]/g, '_')}`;
        const storageRef = ref(storage, `articulos/${fileName}`);
        const uploadTask = uploadBytesResumable(storageRef, pdfFile, { contentType: 'application/pdf' });

        await new Promise<void>((resolve, reject) => {
          uploadTask.on(
            'state_changed',
            (snapshot) => {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              setUploadProgress(progress);
            },
            (error) => {
              console.error('Error al subir PDF:', error);
              reject(error);
            },
            async () => {
              pdfUrl = await getDownloadURL(uploadTask.snapshot.ref);
              pdfNombre = pdfFile.name;
              pdfSize = `${(pdfFile.size / (1024 * 1024)).toFixed(1)} MB`;
              resolve();
            }
          );
        });
      }

      const nuevoArticulo = {
        titulo: title,
        autor: userProfile?.nombre || 'Fisioterapeuta',
        contenido: content,
        categoria: category,
        fecha_publicacion: Timestamp.now(),
        ...(pdfUrl ? { pdf_url: pdfUrl, pdf_nombre: pdfNombre, pdf_size: pdfSize } : {})
      };

      await addDoc(collection(db, 'articulos_revista'), nuevoArticulo);

      setTitle('');
      setContent('');
      setPdfFile(null);
      setUploadProgress(0);
      setSuccess(true);
    } catch (error) {
      console.error("Error al publicar artículo/documento:", error);
      alert("Hubo un error al intentar publicar el documento en Firebase.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 text-left bg-slate-50 min-h-[85vh]">
      {/* Cabecera */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-wide text-slate-800">Editor de Artículos y Biblioteca Digital</h1>
        <p className="text-slate-500 text-xs mt-1">Redacta publicaciones o adjunta documentos PDF (tesis, libros, proyectos académicos) para pacientes y estudiantes.</p>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="h-4.5 w-4.5" />
          <span>¡Publicación y documento PDF subidos con éxito a Firebase!</span>
        </div>
      )}

      {/* Formulario */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-200 bg-white shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Título */}
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Título de la Publicación / Documento</label>
              <input
                type="text"
                required
                placeholder="Ej. Proyecto de Tesis: Tratamiento Kinesiológico en Lesiones de Rodilla"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-semibold"
              />
            </div>

            {/* Categoría */}
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Temática / Categoría</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-semibold"
              >
                <option value="prevencion">Prevención de Lesiones</option>
                <option value="nutricion">Nutrición Deportiva</option>
                <option value="estiramientos">Estiramientos y Movilidad</option>
                <option value="casos_clinicos">Casos Clínicos / Tesis / Libros</option>
              </select>
            </div>
          </div>

          {/* Adjuntar Archivo PDF Grande */}
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Paperclip className="h-4.5 w-4.5 text-slate-400" /> Documento Adjunto (PDF, Tesis, Proyectos, Libros)
            </label>
            <div className="relative">
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                className="hidden"
                id="pdf-upload-input"
              />
              <label
                htmlFor="pdf-upload-input"
                className="w-full flex items-center justify-between px-4 py-3.5 bg-slate-50 border border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-emerald-500 hover:bg-slate-100 transition-all text-xs font-bold text-slate-600"
              >
                <div className="flex items-center gap-2">
                  <Upload className="h-4.5 w-4.5 text-emerald-600" />
                  <span>{pdfFile ? pdfFile.name : 'Seleccionar archivo PDF para subir a Firebase Storage'}</span>
                </div>
                {pdfFile ? (
                  <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-md">
                    {(pdfFile.size / (1024 * 1024)).toFixed(2)} MB
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-400 font-semibold uppercase">PDF o Libros Grandes</span>
                )}
              </label>
            </div>
          </div>

          {/* Barra de progreso de subida si hay PDF */}
          {loading && pdfFile && uploadProgress > 0 && (
            <div className="space-y-1.5 bg-emerald-50 border border-emerald-200 p-4 rounded-xl">
              <div className="flex justify-between text-xs font-extrabold text-emerald-800">
                <span>Subiendo documento a Firebase Cloud Storage...</span>
                <span>{Math.round(uploadProgress)}%</span>
              </div>
              <div className="w-full bg-emerald-200 rounded-full h-2.5 overflow-hidden">
                <div className="bg-emerald-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
              </div>
            </div>
          )}

          {/* Contenido (Textarea) */}
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <FileText className="h-4.5 w-4.5 text-slate-400" /> Resumen o Contenido del Artículo (Formato Markdown)
            </label>
            <textarea
              required
              placeholder="Escribe el resumen, introducción o contenido completo..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={8}
              className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-medium resize-none font-mono"
            />
          </div>

          {/* Botón de Enviar */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3.5 bg-emerald-600 text-white font-extrabold tracking-widest text-xs uppercase rounded-xl neon-button-glow hover:bg-emerald-700 transition-all flex items-center gap-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              ) : (
                <>
                  <Send className="h-4 w-4" /> PUBLICAR PUBLICACIÓN / DOCUMENTO
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminRevista;
