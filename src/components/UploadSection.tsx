import React, { useState, useRef } from "react";
import { Course, CourseMaterial, MaterialCategory, ActiveExtraction } from "../types";
import { UploadCloud, FileText, Trash2, ShieldAlert, CheckCircle2, AlertCircle, X, Eye } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Language, translations } from "../lib/translations";

interface UploadSectionProps {
  course: Course;
  materials: CourseMaterial[];
  onUploadMaterial: (material: Omit<CourseMaterial, "id" | "uploadedAt">) => void;
  onDeleteMaterial: (id: string) => void;
  lang: Language;
  activeExtractions: ActiveExtraction[];
  onStartExtraction: (file: File, category: MaterialCategory) => void;
  onReorderMaterials: (reordered: CourseMaterial[]) => void;
}

const CATEGORY_COLORS: Record<MaterialCategory, { color: string; bg: string }> = {
  ppt: { color: "text-amber-600 border-amber-200", bg: "bg-amber-50" },
  textbook: { color: "text-blue-600 border-blue-200", bg: "bg-blue-50" },
  assessment: { color: "text-red-600 border-red-200", bg: "bg-red-50" },
  homework: { color: "text-purple-600 border-purple-200", bg: "bg-purple-50" },
};

const uploadTranslations: Record<Language, {
  databaseTitle: string;
  dragDropText: string;
  browseLink: string;
  supportsText: string;
  targetCategory: string;
  dismiss: string;
  confirmDelete: string;
  analyzingWithAi: string;
  extractSuccess: string;
  extractError: string;
  limitedIndexSuccess: string;
  failedToRead: string;
  maxSizeError: string;
}> = {
  en: {
    databaseTitle: "Workspace Database",
    dragDropText: "Drag & drop your file here, or",
    browseLink: "browse files",
    supportsText: "Supports PDF, TXT, MD, PNG, JPG (Max 100MB)",
    targetCategory: "Target Category",
    dismiss: "Dismiss",
    confirmDelete: "Delete",
    analyzingWithAi: "Analyzing document and extracting text from",
    extractSuccess: "Successfully uploaded, transcribed, and indexed",
    extractError: "Failed to read file binary",
    limitedIndexSuccess: "Successfully uploaded (with limited AI indexing).",
    failedToRead: "Failed to read",
    maxSizeError: "is too large. Max size is 100MB to optimize performance.",
  },
  es: {
    databaseTitle: "Base de datos de trabajo",
    dragDropText: "Arrastra y suelta tu archivo aquí, o",
    browseLink: "busca archivos",
    supportsText: "Soporta PDF, TXT, MD, PNG, JPG (Máx 100MB)",
    targetCategory: "Categoría objetivo",
    dismiss: "Descartar",
    confirmDelete: "Eliminar",
    analyzingWithAi: "Analizando documento y extrayendo texto de",
    extractSuccess: "Subido, transcrito e indexado con éxito",
    extractError: "Error al leer el archivo binario",
    limitedIndexSuccess: "Subido con éxito (con indexación de IA limitada).",
    failedToRead: "No se pudo leer",
    maxSizeError: "es demasiado grande. El tamaño máximo es de 100 MB.",
  },
  zh: {
    databaseTitle: "工作区数据库",
    dragDropText: "拖拽文件到此处，或",
    browseLink: "浏览文件",
    supportsText: "支持 PDF, TXT, MD, PNG, JPG (最大 100MB)",
    targetCategory: "目标分类",
    dismiss: "忽略",
    confirmDelete: "删除",
    analyzingWithAi: "正在分析文档并提取文本：",
    extractSuccess: "成功上传、转录并索引文件",
    extractError: "读取文件二进制数据失败",
    limitedIndexSuccess: "成功上传（包含受限的 AI 索引）。",
    failedToRead: "读取失败",
    maxSizeError: "太大。最大支持 100MB 以优化性能。",
  },
  fr: {
    databaseTitle: "Base de données de l'espace",
    dragDropText: "Glissez-déposez votre fichier ici, ou",
    browseLink: "parcourez les fichiers",
    supportsText: "Prend en charge PDF, TXT, MD, PNG, JPG (Max 100Mo)",
    targetCategory: "Catégorie cible",
    dismiss: "Ignorer",
    confirmDelete: "Supprimer",
    analyzingWithAi: "Analyse du document et extraction du texte de",
    extractSuccess: "Téléversé, transcrit et indexé avec succès",
    extractError: "Échec de lecture binaire du fichier",
    limitedIndexSuccess: "Téléversé avec succès (avec indexation IA limitée).",
    failedToRead: "Échec de lecture",
    maxSizeError: "est trop volumineux. Taille max de 100Mo.",
  },
  de: {
    databaseTitle: "Arbeitsbereichsdatenbank",
    dragDropText: "Dateien hierhin ziehen oder",
    browseLink: "Dateien durchsuchen",
    supportsText: "Unterstützt PDF, TXT, MD, PNG, JPG (Max 100MB)",
    targetCategory: "Zielkategorie",
    dismiss: "Verwerfen",
    confirmDelete: "Löschen",
    analyzingWithAi: "Dokument wird analysiert und Text extrahiert aus",
    extractSuccess: "Erfolgreich hochgeladen, transkribiert und indiziert",
    extractError: "Fehler beim Lesen der Dateibinärdatei",
    limitedIndexSuccess: "Erfolgreich hochgeladen (mit eingeschränkter KI-Indizierung).",
    failedToRead: "Fehler beim Lesen von",
    maxSizeError: "ist zu groß. Die maximale Größe beträgt 100 MB.",
  }
};

const extractionTranslations = {
  en: {
    reading: "Reading file...",
    extracting: "Analyzing & extracting text with AI...",
    success: "Successfully processed!",
    error: "Failed: ",
  },
  es: {
    reading: "Leyendo archivo...",
    extracting: "Analizando y extrayendo texto con IA...",
    success: "¡Procesado con éxito!",
    error: "Error: ",
  },
  zh: {
    reading: "正在读取文件...",
    extracting: "AI 正在分析并提取文本...",
    success: "处理成功！",
    error: "失败: ",
  },
  fr: {
    reading: "Lecture du fichier...",
    extracting: "Analyse et extraction de texte par l'IA...",
    success: "Traité avec succès !",
    error: "Échec : ",
  },
  de: {
    reading: "Datei wird gelesen...",
    extracting: "KI analysiert und extrahiert Text...",
    success: "Erfolgreich verarbeitet!",
    error: "Fehlgeschlagen: ",
  },
};

export default function UploadSection({
  course,
  materials,
  onUploadMaterial,
  onDeleteMaterial,
  lang,
  activeExtractions,
  onStartExtraction,
  onReorderMaterials,
}: UploadSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<MaterialCategory>("ppt");
  const [dragActive, setDragActive] = useState(false);
  const [deletingMaterialId, setDeletingMaterialId] = useState<string | null>(null);
  const [previewFile, setPreviewFile] = useState<CourseMaterial | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (!draggedId || draggedId === id) return;

    const draggedIdx = materials.findIndex((m) => m.id === draggedId);
    const targetIdx = materials.findIndex((m) => m.id === id);

    if (draggedIdx !== -1 && targetIdx !== -1) {
      const newMaterials = [...materials];
      const [draggedItem] = newMaterials.splice(draggedIdx, 1);
      newMaterials.splice(targetIdx, 0, draggedItem);
      onReorderMaterials(newMaterials);
    }
  };

  const handleDragEnd = () => {
    setDraggedId(null);
  };

  const t = translations[lang || "en"];
  const ut = uploadTranslations[lang || "en"];

  const getCategoryLabel = (cat: MaterialCategory) => {
    switch (lang) {
      case "es":
        if (cat === "ppt") return "Presentaciones / PPT";
        if (cat === "textbook") return "Libro de Texto / Lecturas";
        if (cat === "assessment") return "Evaluaciones / Exámenes";
        return "Tareas / Deberes";
      case "zh":
        if (cat === "ppt") return "课件幻灯片 / PPT";
        if (cat === "textbook") return "教科书 / 阅读材料";
        if (cat === "assessment") return "测验 / 考试";
        return "家庭作业 / 任务";
      case "fr":
        if (cat === "ppt") return "Diapositives / PPT";
        if (cat === "textbook") return "Manuel / Lectures";
        if (cat === "assessment") return "Évaluations / Examens";
        return "Devoirs / Travaux";
      case "de":
        if (cat === "ppt") return "Vorlesungsfolien / PPT";
        if (cat === "textbook") return "Lehrbuch / Lesungen";
        if (cat === "assessment") return "Prüfungen / Klausuren";
        return "Hausaufgaben / Aufgaben";
      default:
        if (cat === "ppt") return "Lecture Slides / PPT";
        if (cat === "textbook") return "Textbook / Readings";
        if (cat === "assessment") return "Assessments / Exams";
        return "Homeworks / Assignments";
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      Array.from(e.dataTransfer.files).forEach((file) => {
        onStartExtraction(file as File, selectedCategory);
      });
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      Array.from(e.target.files).forEach((file) => {
        onStartExtraction(file as File, selectedCategory);
      });
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-widest">{ut.databaseTitle}</span>
        <h2 className="text-xl font-display font-extrabold text-slate-950 tracking-tight">{t.materialsManager}</h2>
        <p className="text-sm text-slate-500">
          {t.materialsDesc}
        </p>
      </div>

      {/* Category Selection as Bento Blocks */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(["ppt", "textbook", "assessment", "homework"] as MaterialCategory[]).map((cat) => {
          const isSelected = selectedCategory === cat;
          
          let bentoBadgeBg = "bg-slate-100 text-slate-500";
          if (cat === "ppt") bentoBadgeBg = "bg-orange-100 text-orange-600";
          if (cat === "textbook") bentoBadgeBg = "bg-blue-100 text-blue-600";
          if (cat === "assessment") bentoBadgeBg = "bg-red-100 text-red-600";
          if (cat === "homework") bentoBadgeBg = "bg-purple-100 text-purple-600";

          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`p-4 rounded-3xl border text-left transition-all flex flex-col justify-between h-24 shadow-sm relative overflow-hidden ${
                isSelected
                  ? `border-indigo-600 bg-white ring-2 ring-indigo-600/10`
                  : `border-slate-200 bg-white hover:bg-slate-50/80`
              }`}
            >
              <div className="flex justify-between items-center w-full">
                <span className={`text-[10px] font-black uppercase tracking-widest ${isSelected ? "text-indigo-600" : "text-slate-400"}`}>
                  {cat}
                </span>
                <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-extrabold ${bentoBadgeBg}`}>
                  {cat === "ppt" ? "PPT" : cat === "textbook" ? "PDF" : cat === "assessment" ? "EXAM" : "HW"}
                </span>
              </div>
              <span className="text-xs font-extrabold text-slate-800 truncate w-full mt-2">{getCategoryLabel(cat)}</span>
            </button>
          );
        })}
      </div>

      {/* Drag & Drop Box */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerFileInput}
        className={`relative border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer transition-all overflow-hidden ${
          dragActive
            ? "border-indigo-600 bg-indigo-50/40"
            : "border-slate-200 hover:border-indigo-400 hover:bg-slate-50/50 bg-white shadow-sm"
        }`}
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/40 rounded-bl-[100px] -mr-8 -mt-8 pointer-events-none"></div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleChange}
          accept=".pdf,.txt,.md,.json,.png,.jpg,.jpeg,.csv,.pptx,.docx,.xlsx,.doc,.xls,.ppt"
        />

        <div className="flex flex-col items-center gap-3 relative z-10">
          <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl shadow-inner">
            <UploadCloud className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">
              {ut.dragDropText} <span className="text-indigo-600 font-extrabold hover:underline">{ut.browseLink}</span>
            </p>
            <p className="text-xs text-slate-400 mt-1 font-medium">
              {ut.supportsText}
            </p>
          </div>
          <div className="mt-1 text-[10px] font-bold text-indigo-600 px-3 py-1 bg-indigo-50/80 rounded-full uppercase tracking-wider">
            {ut.targetCategory}: <span className="font-black text-indigo-700">{getCategoryLabel(selectedCategory)}</span>
          </div>
        </div>
      </div>

      {/* ACTIVE EXTRACTIONS IN PROGRESS */}
      {activeExtractions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-3xl bg-slate-50 border border-slate-100 shadow-sm">
          {activeExtractions.map((ext) => {
            const extT = extractionTranslations[lang || "en"];
            const isError = ext.status === "error";
            const isSuccess = ext.status === "success";

            return (
              <div
                key={ext.id}
                className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                  isError
                    ? "bg-rose-50 border-rose-200 text-rose-800"
                    : isSuccess
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-white border-slate-150 text-slate-800 shadow-sm"
                }`}
              >
                <div className="flex items-center gap-3 overflow-hidden w-full">
                  <div className="shrink-0">
                    {isError ? (
                      <AlertCircle className="w-4 h-4 text-rose-500" />
                    ) : isSuccess ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 animate-bounce" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-indigo-200 border-t-indigo-600 animate-spin"></div>
                    )}
                  </div>
                  <div className="overflow-hidden flex-1">
                    <p className="text-xs font-extrabold truncate text-slate-700" title={ext.name}>
                      {ext.name}
                    </p>
                    <p className={`text-[10px] font-bold mt-0.5 ${isError ? "text-rose-600" : isSuccess ? "text-emerald-600" : "text-indigo-600"}`}>
                      {ext.status === "reading" && extT.reading}
                      {ext.status === "extracting" && extT.extracting}
                      {ext.status === "success" && extT.success}
                      {ext.status === "error" && `${extT.error} ${ext.errorMessage || ""}`}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List of uploaded materials */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-sm font-extrabold text-slate-400 uppercase tracking-wider">{t.uploadedFiles} ({materials.length})</h3>
        </div>

        {materials.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-slate-200 rounded-3xl bg-white shadow-sm">
            <ShieldAlert className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.noFiles}</p>
            <p className="text-xs text-slate-500 mt-2 max-w-sm mx-auto">
              {t.noFilesDesc}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {materials.map((file) => {
              const { color, bg } = CATEGORY_COLORS[file.category];
              
              let bentoBadgeBg = "bg-slate-100 text-slate-500";
              let bentoLabel = "DOC";
              if (file.category === "ppt") {
                bentoBadgeBg = "bg-orange-100 text-orange-600";
                bentoLabel = "PPT";
              } else if (file.category === "textbook") {
                bentoBadgeBg = "bg-blue-100 text-blue-600";
                bentoLabel = "PDF";
              } else if (file.category === "assessment") {
                bentoBadgeBg = "bg-red-100 text-red-600";
                bentoLabel = "EXAM";
              } else if (file.category === "homework") {
                bentoBadgeBg = "bg-purple-100 text-purple-600";
                bentoLabel = "HW";
              }

              const isDragged = draggedId === file.id;

              return (
                <div
                  key={file.id}
                  draggable={deletingMaterialId === null}
                  onDragStart={(e) => handleDragStart(e, file.id)}
                  onDragOver={(e) => handleDragOver(e, file.id)}
                  onDragEnd={handleDragEnd}
                  onDoubleClick={() => setPreviewFile(file)}
                  className={`flex items-center justify-between p-4 bg-white border rounded-2xl transition-all group select-none ${
                    isDragged 
                      ? "opacity-30 border-dashed border-indigo-400 bg-indigo-50/20 cursor-grabbing" 
                      : "border-slate-200 hover:shadow-md hover:border-slate-300 cursor-grab active:cursor-grabbing"
                  }`}
                  title={`${file.name} (Double-click/Double-tap to open & view file details)`}
                >
                  <div className="flex items-center gap-3 overflow-hidden flex-1">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black shrink-0 ${bentoBadgeBg}`}>
                      {bentoLabel}
                    </div>
                    <div className="overflow-hidden flex-1">
                      <p className="text-sm font-bold text-slate-800 truncate" title={file.name}>
                        {file.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border uppercase tracking-wider ${color} ${bg}`}>
                          {getCategoryLabel(file.category)}
                        </span>
                        <span className="text-xs text-slate-400 font-bold">{formatSize(file.size)}</span>
                        <span className="text-[10px] text-slate-300 font-medium hidden group-hover:inline transition-opacity duration-300">
                          • Double-click to open
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    {deletingMaterialId === file.id ? (
                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => {
                            onDeleteMaterial(file.id);
                            setDeletingMaterialId(null);
                          }}
                          className="px-2.5 py-1 text-xs font-bold text-white bg-red-500 hover:bg-red-600 rounded-lg transition-all shadow-sm shrink-0"
                        >
                          {ut.confirmDelete}
                        </button>
                        <button
                          onClick={() => setDeletingMaterialId(null)}
                          className="px-2 py-1 text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 rounded-lg transition-all shrink-0"
                        >
                          {t.cancel}
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setPreviewFile(file)}
                          className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                          title="Open/Preview File"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeletingMaterialId(file.id);
                          }}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all shrink-0"
                          title="Delete File"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* GORGEOUS ACCESSIBLE FILE PREVIEW MODAL */}
      <AnimatePresence>
        {previewFile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreviewFile(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
            />

            {/* Modal Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[85vh] z-10"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-3 overflow-hidden pr-4">
                  <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="text-sm font-black text-slate-800 truncate" title={previewFile.name}>
                      {previewFile.name}
                    </h4>
                    <p className="text-[10px] font-bold text-slate-400 mt-0.5 uppercase tracking-wider">
                      {previewFile.type} • {formatSize(previewFile.size)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setPreviewFile(null)}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all shrink-0"
                  title="Close Preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Content body */}
              <div className="p-6 overflow-y-auto flex-1 space-y-4">
                {previewFile.type.startsWith("image/") && previewFile.base64 ? (
                  <div className="flex justify-center bg-slate-50 p-4 rounded-2xl border border-slate-150">
                    <img
                      src={`data:${previewFile.type};base64,${previewFile.base64}`}
                      alt={previewFile.name}
                      className="max-h-[50vh] object-contain rounded-xl shadow-sm"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                ) : previewFile.text ? (
                  <div className="space-y-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Extracted Document Text (AI Grounding Context)</span>
                    <div className="bg-slate-50 border border-slate-150 p-5 rounded-2xl max-h-[50vh] overflow-y-auto text-xs font-mono text-slate-700 leading-relaxed whitespace-pre-wrap select-text">
                      {previewFile.text}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 px-6 bg-slate-50 border border-dashed border-slate-200 rounded-2xl space-y-3">
                    <ShieldAlert className="w-8 h-8 text-amber-500 mx-auto" />
                    <h5 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">No Extracted Preview Text</h5>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      This file was uploaded as dynamic metadata. Text extraction is not directly viewable, but the file is fully active as part of your study course syllabus.
                    </p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-3 p-4 border-t border-slate-100 bg-slate-50/55 shrink-0">
                <button
                  onClick={() => setPreviewFile(null)}
                  className="px-4 py-2 bg-slate-800 text-white text-xs font-extrabold rounded-xl hover:bg-slate-700 transition-all shadow-sm"
                >
                  Close Viewer
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
