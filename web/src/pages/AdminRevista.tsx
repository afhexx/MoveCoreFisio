import React, { useEffect, useState } from 'react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, Timestamp } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { generateArticleDetails } from '../services/aiContentService';
import { 
  Search, Filter, Plus, Edit, Trash2, X, Upload, Paperclip, CheckCircle, FileText, Eye, BookOpen
} from 'lucide-react';

const CATEGORIAS_LIST = [
  { id: 'prevencion', label: 'Prevención de Lesiones' },
  { id: 'nutricion', label: 'Nutrición Deportiva' },
  { id: 'estiramientos', label: 'Estiramientos y Movilidad' },
  { id: 'casos_clinicos', label: 'Casos Clínicos / Tesis / Libros' },
];

interface Articulo {
  id: string;
  titulo: string;
  autor: string;
  contenido: string;
  categoria: string;
  fecha_publicacion: any;
  pdf_url?: string;
  pdf_nombre?: string;
  pdf_size?: string;
}

const AdminRevista: React.FC = () => {
  const { userProfile } = useAuth();
  const [articles, setArticles] = useState<Articulo[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<Articulo[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('todas');

  // Modal / Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('prevencion');
  const [content, setContent] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  
  const [previewPdf, setPreviewPdf] = useState<{ url: string; title: string } | null>(null);
  
  const [existingPdfUrl, setExistingPdfUrl] = useState('');
  const [existingPdfName, setExistingPdfName] = useState('');
  const [existingPdfSize, setExistingPdfSize] = useState('');

  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState('');

  // AI States
  const [aiPromptOpen, setAiPromptOpen] = useState(false);
  const [aiPromptText, setAiPromptText] = useState('');
  const [generatingAI, setGeneratingAI] = useState(false);
  const [aiError, setAiError] = useState('');

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, 'articulos_revista'));
      const list: Articulo[] = [];
      querySnapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as Articulo);
      });
      // Sort by date descending
      list.sort((a, b) => {
        const timeA = a.fecha_publicacion?.seconds || 0;
        const timeB = b.fecha_publicacion?.seconds || 0;
        return timeB - timeA;
      });
      setArticles(list);
      setFilteredArticles(list);
    } catch (err) {
      console.error("Error cargando artículos:", err);
      alert("Error al cargar la biblioteca digital.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  useEffect(() => {
    let result = articles;
    if (searchTerm.trim() !== '') {
      result = result.filter(a => 
        a.titulo.toLowerCase().includes(searchTerm.toLowerCase()) || 
        a.contenido.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (a.pdf_nombre && a.pdf_nombre.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    if (filterCategory !== 'todas') {
      result = result.filter(a => a.categoria === filterCategory);
    }
    setFilteredArticles(result);
  }, [searchTerm, filterCategory, articles]);

  const openCreateModal = () => {
    setEditingId(null);
    setTitle('');
    setAuthor(userProfile?.nombre || '');
    setCategory('prevencion');
    setContent('');
    setPdfFile(null);
    setExistingPdfUrl('');
    setExistingPdfName('');
    setExistingPdfSize('');
    setUploadProgress(0);
    setIsModalOpen(true);
  };

  const openEditModal = (art: Articulo) => {
    setEditingId(art.id);
    setTitle(art.titulo);
    setAuthor(art.autor || '');
    setCategory(art.categoria);
    setContent(art.contenido);
    setPdfFile(null);
    setExistingPdfUrl(art.pdf_url || '');
    setExistingPdfName(art.pdf_nombre || '');
    setExistingPdfSize(art.pdf_size || '');
    setUploadProgress(0);
    setIsModalOpen(true);
  };

  const handleGenerateAI = async () => {
    setGeneratingAI(true);
    setAiError('');
    try {
      const result = await generateArticleDetails(
        aiPromptText,
        pdfFile ? pdfFile.name : existingPdfName
      );
      setTitle(result.titulo);
      setCategory(result.categoria);
      setContent(result.contenido);
      setAiPromptOpen(false);
      setAiPromptText('');
    } catch (err: any) {
      setAiError(err.message || 'Error al generar contenido con IA.');
    } finally {
      setGeneratingAI(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setUploadProgress(0);
    setProgressMsg('Procesando documento...');

    try {
      let finalPdfUrl = existingPdfUrl;
      let finalPdfNombre = existingPdfName;
      let finalPdfSize = existingPdfSize;

      if (pdfFile) {
        setProgressMsg('Subiendo documento PDF a Firebase Storage...');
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
              finalPdfUrl = await getDownloadURL(uploadTask.snapshot.ref);
              finalPdfNombre = pdfFile.name;
              finalPdfSize = `${(pdfFile.size / (1024 * 1024)).toFixed(1)} MB`;
              resolve();
            }
          );
        });
      }

      const articleData: any = {
        titulo: title,
        autor: author || 'Desconocido',
        contenido: content,
        categoria: category,
        ...(finalPdfUrl ? { pdf_url: finalPdfUrl, pdf_nombre: finalPdfNombre, pdf_size: finalPdfSize } : {})
      };

      if (editingId) {
        setProgressMsg('Actualizando datos en Firestore...');
        await updateDoc(doc(db, 'articulos_revista', editingId), articleData);
      } else {
        setProgressMsg('Registrando publicación en Firestore...');
        articleData.fecha_publicacion = Timestamp.now();
        await addDoc(collection(db, 'articulos_revista'), articleData);
      }

      setIsModalOpen(false);
      fetchArticles();
    } catch (error) {
      console.error("Error al publicar artículo/documento:", error);
      alert("Hubo un error al guardar el documento.");
    } finally {
      setSaving(false);
      setProgressMsg('');
    }
  };

  const handleDelete = async (art: Articulo) => {
    if (!window.confirm(`¿Estás seguro de eliminar el documento "${art.titulo}"?`)) return;

    try {
      if (art.pdf_url && art.pdf_url.startsWith('https://firebasestorage')) {
        try {
          const fileRef = ref(storage, art.pdf_url);
          await deleteObject(fileRef);
        } catch (e) {
          console.warn("No se pudo eliminar el archivo en Storage:", e);
        }
      }
      
      await deleteDoc(doc(db, 'articulos_revista', art.id));
      fetchArticles();
    } catch (err) {
      console.error("Error al eliminar documento:", err);
      alert("Error al eliminar el documento de Firestore.");
    }
  };

  const getCategoryLabel = (id: string) => {
    return CATEGORIAS_LIST.find(c => c.id === id)?.label || id;
  };

  return (
    <div className="space-y-8 text-left">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-wide text-slate-800">Gestor de Revista Digital</h1>
          <p className="text-slate-500 text-xs mt-1">Administra publicaciones y documentos PDF para la biblioteca clínica.</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-1.5 px-5 py-3.5 text-xs font-bold tracking-widest bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all uppercase shadow-md"
        >
          <Plus className="h-4.5 w-4.5 font-extrabold" /> NUEVO DOCUMENTO
        </button>
      </div>

      {/* Buscador y Filtros */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-4 top-3.5 h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por título, contenido o nombre de archivo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-semibold"
          />
        </div>

        <div className="relative">
          <Filter className="absolute left-4 top-3.5 h-4.5 w-4.5 text-slate-400" />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-semibold appearance-none"
          >
            <option value="todas">Todas las Categorías</option>
            {CATEGORIAS_LIST.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabla */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500 mx-auto"></div>
          <p className="text-slate-500 text-xs font-semibold tracking-wider mt-4">CARGANDO BIBLIOTECA...</p>
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-3xl border border-slate-200 shadow-sm">
          <BookOpen className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-400 text-xs font-extrabold tracking-wider">NO SE ENCONTRARON DOCUMENTOS</p>
        </div>
      ) : (
        <div className="glass-panel rounded-3xl border border-slate-200 overflow-hidden bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
                  <th className="py-4.5 px-6">Documento</th>
                  <th className="py-4.5 px-6">Categoría</th>
                  <th className="py-4.5 px-6">Archivo Adjunto</th>
                  <th className="py-4.5 px-6">Autor</th>
                  <th className="py-4.5 px-6 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {filteredArticles.map((art) => (
                  <tr key={art.id} className="hover:bg-slate-50 transition-all font-semibold text-xs">
                    <td className="py-4 px-6 max-w-sm">
                      <div>
                        <div className="text-slate-800 text-sm font-extrabold">{art.titulo}</div>
                        <div className="text-[11px] text-slate-500 font-medium line-clamp-1 mt-0.5">{art.contenido}</div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider uppercase rounded-md bg-emerald-50 text-emerald-600 border border-emerald-100">
                        {getCategoryLabel(art.categoria)}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      {art.pdf_url ? (
                        <button
                          type="button"
                          onClick={() => setPreviewPdf({ url: art.pdf_url!, title: art.titulo })}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 hover:bg-blue-100 hover:scale-105 transition-all text-xs font-extrabold shadow-sm active:scale-95 cursor-pointer max-w-[200px]"
                          title="Visualizar PDF"
                        >
                          <Eye className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{art.pdf_nombre}</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-medium italic flex items-center gap-1">
                          Sin archivo adjunto
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-slate-500">{art.autor}</td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(art)}
                          className="p-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 hover:text-emerald-600 transition-all text-slate-500"
                          title="Editar"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(art)}
                          className="p-2.5 rounded-xl bg-white border border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all text-slate-500"
                          title="Eliminar"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal CRUD Formulario */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-3xl shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-150 mb-6">
              <h2 className="text-xl font-extrabold tracking-wide text-slate-800 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-emerald-600" />
                {editingId ? 'EDITAR DOCUMENTO' : 'NUEVO DOCUMENTO / PUBLICACIÓN'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {saving && (
              <div className="mb-6 p-4 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 text-xs font-bold flex items-center gap-3">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent"></div>
                <span>{progressMsg}</span>
              </div>
            )}

            <div className="mb-6">
              <button
                type="button"
                onClick={() => { setAiPromptOpen(true); setAiError(''); }}
                disabled={generatingAI}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-50 to-violet-50 border border-indigo-200/80 text-indigo-700 text-xs font-bold hover:from-indigo-100 hover:to-violet-100 hover:border-indigo-300 transition-all active:scale-[0.98] disabled:opacity-50"
              >
                {generatingAI ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-indigo-500 border-t-transparent" />
                    Generando...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">smart_toy</span>
                    Generar con IA
                  </>
                )}
              </button>
            </div>

            {aiPromptOpen && (
              <div className="mb-6 p-4 rounded-2xl bg-indigo-50/80 border border-indigo-200 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold text-indigo-800 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">smart_toy</span>
                    Describe brevemente el documento o libro
                  </p>
                  <button
                    type="button"
                    onClick={() => setAiPromptOpen(false)}
                    className="p-1 rounded-lg text-indigo-400 hover:text-indigo-700 hover:bg-indigo-100 transition-all"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  placeholder="Ej: Este libro trata sobre la biomecánica funcional del hombro, enfocado en lesiones..."
                  value={aiPromptText}
                  onChange={(e) => setAiPromptText(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2.5 bg-white border border-indigo-200 rounded-xl focus:border-indigo-500 focus:outline-none text-xs text-slate-700 font-medium resize-none"
                />
                {aiError && (
                  <p className="text-[11px] font-bold text-rose-600 bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-200">{aiError}</p>
                )}
                <button
                  type="button"
                  disabled={!aiPromptText.trim() || generatingAI}
                  onClick={handleGenerateAI}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-all disabled:opacity-40 active:scale-[0.98]"
                >
                  {generatingAI ? (
                    <>
                      <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
                      Analizando y generando...
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
                      Generar detalles
                    </>
                  )}
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Título del Documento</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Proyecto de Tesis: Rodilla"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-semibold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Autor</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Dr. Juan Pérez"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-semibold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Temática / Categoría</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-semibold"
                  >
                    {CATEGORIAS_LIST.map(c => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Paperclip className="h-4 w-4 text-slate-400" /> Archivo Adjunto (PDF)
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
                      className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 border border-dashed border-slate-350 rounded-xl cursor-pointer hover:border-emerald-500/50 hover:bg-slate-100 transition-all text-xs font-bold text-slate-500"
                    >
                      <div className="flex items-center gap-2">
                        <Upload className="h-4.5 w-4.5" /> 
                        <span>
                          {pdfFile ? pdfFile.name : existingPdfName ? `Actual: ${existingPdfName}` : 'Subir Documento PDF'}
                        </span>
                      </div>
                      {(pdfFile || existingPdfSize) && (
                        <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-700 px-2 py-1 rounded-md">
                          {pdfFile ? `${(pdfFile.size / (1024 * 1024)).toFixed(2)} MB` : existingPdfSize}
                        </span>
                      )}
                    </label>
                  </div>
                  {uploadProgress > 0 && uploadProgress < 100 && (
                    <div className="mt-2 w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${uploadProgress}%` }} />
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-slate-400" /> Contenido / Resumen (Markdown)
                </label>
                <textarea
                  required
                  placeholder="Escribe el resumen, introducción o contenido completo..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={6}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-medium resize-none font-mono"
                />
              </div>

              <div className="pt-4 border-t border-slate-150 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-3 text-xs font-extrabold uppercase tracking-widest bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-xl transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 text-xs font-extrabold uppercase tracking-widest bg-emerald-600 text-white neon-button-glow hover:bg-emerald-700 rounded-xl transition-all flex items-center gap-1.5"
                >
                  <CheckCircle className="h-4.5 w-4.5" /> 
                  {editingId ? 'GUARDAR CAMBIOS' : 'PUBLICAR DOCUMENTO'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Visualizador PDF */}
      {previewPdf && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
          <div className="w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-3xl overflow-hidden shadow-2xl relative">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900">
              <h3 className="text-white font-extrabold text-sm flex items-center gap-2">
                <FileText className="h-4 w-4 text-emerald-400" />
                {previewPdf.title}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewPdf(null)}
                className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-0 flex items-center justify-center bg-white h-[75vh]">
              <iframe
                src={previewPdf.url}
                className="w-full h-full border-0"
                title="Visualizador PDF"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRevista;
