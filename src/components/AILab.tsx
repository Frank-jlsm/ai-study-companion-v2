import React, { useState, useEffect } from "react";
import { Course, CourseMaterial } from "../types";
import { 
  Sparkles, 
  HelpCircle, 
  Check, 
  RefreshCw, 
  BookOpen, 
  Layers, 
  FileText, 
  ChevronRight, 
  Languages, 
  Clipboard, 
  Activity, 
  AlertCircle 
} from "lucide-react";
import { Language } from "../lib/translations";
import { motion } from "motion/react";

interface AILabProps {
  course: Course;
  materials: CourseMaterial[];
  lang: Language;
}

type TaskType = "simplify" | "study-guide" | "gap-analysis" | "translate" | "analyze-image";

interface LabTranslation {
  title: string;
  subtitle: string;
  groundingLabel: string;
  selectAll: string;
  deselectAll: string;
  customPromptLabel: string;
  executeBtn: string;
  copyBtn: string;
  copiedBtn: string;
  emptyInputWarning: string;
  executedWith: string;
  
  simplifyTitle: string;
  simplifyDesc: string;
  simplifyPlaceholder: string;
  explainStyleLabel: string;
  styleEli5: string;
  styleMetaphor: string;
  styleAcademic: string;

  guideTitle: string;
  guideDesc: string;
  guidePlaceholder: string;

  gapTitle: string;
  gapDesc: string;
  gapPlaceholder: string;

  translateTitle: string;
  translateDesc: string;
  translatePlaceholder: string;
  targetLangLabel: string;

  analyzeTitle: string;
  analyzeDesc: string;
  analyzePlaceholder: string;
  uploadImageLabel: string;
  imageDragDropText: string;
  changeImageText: string;
  emptyImageWarning: string;
}

const labTranslations: Record<Language, LabTranslation> = {
  en: {
    title: "AI Study Lab",
    subtitle: "Orchestrate specialized Gemini intelligence task models (from deep reasoning Pro to lightning-fast Lite) to master your coursework.",
    groundingLabel: "Grounding Context",
    selectAll: "Select All Files",
    deselectAll: "Deselect All",
    customPromptLabel: "Focus Topic / Custom Details",
    executeBtn: "Execute Gemini Intelligence",
    copyBtn: "Copy Response",
    copiedBtn: "Copied!",
    emptyInputWarning: "Please enter some topic details or text to process first.",
    executedWith: "Grounded & Executed using:",
    
    simplifyTitle: "Simplify & Deconstruct Concepts",
    simplifyDesc: "Leverages Pro models for reasoning. Breaks down hard topics using everyday metaphors.",
    simplifyPlaceholder: "Enter a tough term, formula, or textbook excerpt you want simplified...",
    explainStyleLabel: "Explanation Style",
    styleEli5: "Explain like I'm 5 (ELI5)",
    styleMetaphor: "Visual Metaphor",
    styleAcademic: "Step-by-Step Breakdown",

    guideTitle: "Generate Custom Exam Prep Kit",
    guideDesc: "Leverages Flash models for content synthesis. Produces focus checklists, challenge questions, and essay prompts.",
    guidePlaceholder: "E.g., Focus on chapter 3 chemical reactions, prioritize calculus proofs...",

    gapTitle: "Curriculum Gap & Planner Audit",
    gapDesc: "Leverages Pro models to review syllabus holes, pre-requisites, and formulate a day-by-step study schedule.",
    gapPlaceholder: "E.g., I have an exam in 4 days. Help me look for blind spots in my materials and map out a calendar...",

    translateTitle: "Rapid Academic Translator",
    translateDesc: "Leverages Lite models for instant multilingual translation while preserving complex academic schemas.",
    translatePlaceholder: "Paste lecture notes, questions, or definitions here to translate rapidly...",
    targetLangLabel: "Target Language",

    analyzeTitle: "Diagram & Visual Analyzer",
    analyzeDesc: "Leverages Pro models for visual understanding. Explain charts, diagrams, or questions in images.",
    analyzePlaceholder: "What is this diagram describing? Solve the formula in this image... (Optional)",
    uploadImageLabel: "Upload Photo / Visual Material",
    imageDragDropText: "Click or drag an image here to upload (PNG, JPG, JPEG)",
    changeImageText: "Change Image",
    emptyImageWarning: "Please upload or select an image to analyze first.",
  },
  es: {
    title: "Laboratorio de IA",
    subtitle: "Orquesta modelos de inteligencia de Gemini especializados (desde el razonamiento profundo de Pro hasta la rapidez de Lite) para dominar tus estudios.",
    groundingLabel: "Contexto de Base",
    selectAll: "Seleccionar todo",
    deselectAll: "Deseleccionar todo",
    customPromptLabel: "Tema de Enfoque / Detalles Personalizados",
    executeBtn: "Ejecutar Inteligencia Gemini",
    copyBtn: "Copiar Respuesta",
    copiedBtn: "¡Copiado!",
    emptyInputWarning: "Por favor, ingresa algunos detalles del tema o texto primero.",
    executedWith: "Basado y ejecutado usando:",

    simplifyTitle: "Simplificar y Desglosar Conceptos",
    simplifyDesc: "Utiliza modelos Pro para razonar. Explica temas complejos con analogías de la vida real.",
    simplifyPlaceholder: "Ingresa un término difícil, fórmula o fragmento de texto que quieras simplificar...",
    explainStyleLabel: "Estilo de Explicación",
    styleEli5: "Explícame como si tuviera 5 años",
    styleMetaphor: "Metáfora Visual",
    styleAcademic: "Desglose Paso a Paso",

    guideTitle: "Generar Kit de Preparación de Exámenes",
    guideDesc: "Utiliza modelos Flash para sintetizar contenido. Produce listas de enfoque, preguntas reto y temas de ensayo.",
    guidePlaceholder: "Ej. Enfocarse en reacciones químicas del capítulo 3, priorizar demostraciones de cálculo...",

    gapTitle: "Auditoría de Vacíos y Planificador",
    gapDesc: "Utiliza modelos Pro para revisar vacíos en el temario y formular un calendario de estudio paso a paso.",
    gapPlaceholder: "Ej. Tengo un examen en 4 días. Ayúdame a buscar puntos ciegos en mis archivos y planificar un calendario...",

    translateTitle: "Traductor Académico Rápido",
    translateDesc: "Utiliza modelos Lite para traducción instantánea multilingüe conservando esquemas académicos complejos.",
    translatePlaceholder: "Pega notas de clase, preguntas o definiciones aquí para traducirlas rápidamente...",
    targetLangLabel: "Idioma de Destino",

    analyzeTitle: "Analizador de Diagramas e Imágenes",
    analyzeDesc: "Utiliza modelos Pro para comprensión visual. Explica gráficos, diagramas o preguntas en imágenes.",
    analyzePlaceholder: "¿Qué describe este diagrama? Resuelve la fórmula en esta imagen... (Opcional)",
    uploadImageLabel: "Subir Foto / Material Visual",
    imageDragDropText: "Haz clic o arrastra una imagen aquí para subirla (PNG, JPG, JPEG)",
    changeImageText: "Cambiar Imagen",
    emptyImageWarning: "Por favor, sube o selecciona una imagen para analizar primero.",
  },
  zh: {
    title: "AI 实验室",
    subtitle: "调度专属 Gemini 智能任务模型（从深度推理的 Pro 到极速响应的 Lite）助您完美掌握课程。",
    groundingLabel: "背景上下文",
    selectAll: "选择所有文件",
    deselectAll: "取消全选",
    customPromptLabel: "关注主题 / 详细要求",
    executeBtn: "运行 Gemini 智能分析",
    copyBtn: "复制回答",
    copiedBtn: "已复制！",
    emptyInputWarning: "请先输入一些主题详情或处理文本。",
    executedWith: "运行引擎：",

    simplifyTitle: "概念简化与拆解",
    simplifyDesc: "调用 Pro 推理模型。用通俗易懂的比喻、故事化语言拆解晦涩难懂的学术概念。",
    simplifyPlaceholder: "输入你想简化的专业术语、定理公式或教科书片段...",
    explainStyleLabel: "讲解风格",
    styleEli5: "五岁孩子也能听懂 (ELI5)",
    styleMetaphor: "视觉图像化比喻",
    styleAcademic: "学术级步骤拆解",

    guideTitle: "定制备考工具包",
    guideDesc: "调用 Flash 高效合成模型。一键输出考点清单、思考型简答题及学术思考深度试题。",
    guidePlaceholder: "例如：着重于第三章化学反应，优先考虑微积分证明...",

    gapTitle: "知识盲区审计与学习规划",
    gapDesc: "调用 Pro 模型评估学习资料完整性、发现关联前置盲点并制定 5天速成冲刺表。",
    gapPlaceholder: "例如：我4天后有考试。帮我审查当前资料中的学术漏洞并规划日程...",

    translateTitle: "极速学术翻译器",
    translateDesc: "调用 Lite 高并发模型，极速翻译外语课件、公式推导 or 文献，保留原始排版与专业术语。",
    translatePlaceholder: "在此粘贴课堂讲义、问题或定义，以进行快速翻译...",
    targetLangLabel: "目标语言",

    analyzeTitle: "图表与视觉分析器",
    analyzeDesc: "调用 Pro 视觉模型。解析并说明图片中的图表、公式、逻辑图或题目。",
    analyzePlaceholder: "这个图表描述了什么？解答这张图片里的公式...（选填）",
    uploadImageLabel: "上传照片 / 视觉课件",
    imageDragDropText: "点击或拖拽图片到此处上传（PNG, JPG, JPEG）",
    changeImageText: "更换图片",
    emptyImageWarning: "请先上传或选择一张图片进行分析。",
  },
  fr: {
    title: "Labo d'IA",
    subtitle: "Pilotez des modèles d'intelligence Gemini spécialisés (du Pro à haute réflexion au Lite ultra-rapide) pour maîtriser vos cours.",
    groundingLabel: "Contexte de Base",
    selectAll: "Tout Sélectionner",
    deselectAll: "Tout Désélectionner",
    customPromptLabel: "Sujet d'Enfoque / Détails Personnalisés",
    executeBtn: "Exécuter l'Intelligence Gemini",
    copyBtn: "Copier la Réponse",
    copiedBtn: "Copié !",
    emptyInputWarning: "Veuillez saisir des détails sur le sujet ou du texte à traiter.",
    executedWith: "Ancré et exécuté avec :",

    simplifyTitle: "Simplifier & Décomposer des Concepts",
    simplifyDesc: "Utilise les modèles Pro pour le raisonnement. Décompose les sujets ardus avec des métaphores simples.",
    simplifyPlaceholder: "Entrez un terme technique, une formule ou un extrait de cours à simplifier...",
    explainStyleLabel: "Style d'Explication",
    styleEli5: "Explique-moi comme si j'avais 5 ans",
    styleMetaphor: "Métaphore Visuelle",
    styleAcademic: "Décomposition Académique",

    guideTitle: "Générer un Kit de Préparation d'Examen",
    guideDesc: "Utilise les modèles Flash pour la synthèse. Produit des checklists d'étude, des sujets de réflexion et des questions défis.",
    guidePlaceholder: "Ex. Focus sur le chapitre 3 des réactions chimiques, prioriser les démonstrations de calcul...",

    gapTitle: "Audit de Lacunes & Calendrier d'Étude",
    gapDesc: "Utilise les modèles Pro pour analyser les manques du cours et formuler un calendrier de révision structuré.",
    gapPlaceholder: "Ex. J'ai un examen dans 4 jours. Aide-moi à chercher les angles morts de mes fichiers et planifier des révisions...",

    translateTitle: "Traducteur Académique Ultra-Rapide",
    translateDesc: "Utilise les modèles Lite pour une traduction instantanée tout en préservant le jargon et le formatage.",
    translatePlaceholder: "Collez vos notes, questions ou définitions ici pour traduire rapidement...",
    targetLangLabel: "Langue de Destination",

    analyzeTitle: "Analyseur d'Images et de Diagrammes",
    analyzeDesc: "Utilise des modèles Pro pour la compréhension visuelle. Explique des graphiques, diagrammes ou questions en image.",
    analyzePlaceholder: "Que décrit ce diagramme ? Résous la formule dans cette image... (Optionnel)",
    uploadImageLabel: "Téléverser une Photo / Visuel",
    imageDragDropText: "Cliquez ou glissez une image ici pour téléverser (PNG, JPG, JPEG)",
    changeImageText: "Changer d'image",
    emptyImageWarning: "Veuillez d'abord téléverser ou sélectionner une image à analyser.",
  },
  de: {
    title: "KI-Studienlabor",
    subtitle: "Steuern Sie spezialisierte Gemini-Modelle (vom hochintelligenten Pro-Modell bis zum blitzschnellen Lite-Engine), um Ihre Kurse zu meistern.",
    groundingLabel: "Hintergrundkontext",
    selectAll: "Alle auswählen",
    deselectAll: "Auswahl aufheben",
    customPromptLabel: "Fokusthema / Spezifische Details",
    executeBtn: "Gemini-Intelligenz starten",
    copyBtn: "Antwort kopieren",
    copiedBtn: "Kopiert!",
    emptyInputWarning: "Bitte geben Sie zuerst einige Themendetails oder Text ein.",
    executedWith: "Ausgeführt mit Modell:",

    simplifyTitle: "Konzepte vereinfachen & zerlegen",
    simplifyDesc: "Nutzt Pro-Modelle für logisches Denken. Erklärt schwere Themen mit alltäglichen Vergleichen.",
    simplifyPlaceholder: "Geben Sie einen Begriff, eine Formel oder einen Textabschnitt ein, den Sie vereinfacht haben möchten...",
    explainStyleLabel: "Erklärungsstil",
    styleEli5: "Erkläre es mir, als wäre ich 5 (ELI5)",
    styleMetaphor: "Visuelle Metapher",
    styleAcademic: "Schritt-für-Schritt-Analyse",

    guideTitle: "Prüfungsvorbereitungs-Kit erstellen",
    guideDesc: "Nutzt Flash-Modelle zur Synthese. Erstellt Fokus-Checklisten, Essay-Fragen und Übungstests.",
    guidePlaceholder: "Z.B. Fokus auf Kapitel 3 chemische Reaktionen, Priorisierung mathematischer Beweise...",

    gapTitle: "Lernlücken-Analyse & Zeitplaner",
    gapDesc: "Nutzt Pro-Modelle, um fehlendes Vorwissen und Lücken aufzudecken und einen 5-Tage-Lernplan zu entwerfen.",
    gapPlaceholder: "Z.B. Ich habe in 4 Tagen eine Prüfung. Hilf mir, Schwachstellen in meinen Unterlagen zu finden und einen Zeitplan aufzustellen...",

    translateTitle: "Schneller akademischer Übersetzer",
    translateDesc: "Nutzt Lite-Modelle für superschnelle Übersetzungen unter Beibehaltung wissenschaftlicher Begriffe.",
    translatePlaceholder: "Fügen Sie Vorlesungsnotizen, Fragen oder Definitionen hier ein, um sie schnell zu übersetzen...",
    targetLangLabel: "Zielsprache",

    analyzeTitle: "Diagramm- & Bild-Analysator",
    analyzeDesc: "Nutzt Pro-Modelle für visuelles Verständnis. Erklärt Grafiken, Diagramme oder Fragen in Bildern.",
    analyzePlaceholder: "Was beschreibt dieses Diagramm? Löse die Formel in diesem Bild... (Optional)",
    uploadImageLabel: "Foto / Bild hochladen",
    imageDragDropText: "Klicken oder ziehen Sie ein Bild hierher zum Hochladen (PNG, JPG, JPEG)",
    changeImageText: "Bild ändern",
    emptyImageWarning: "Bitte laden Sie zuerst ein Bild hoch oder wählen Sie eines aus.",
  }
};

// Light-weight, safe markdown-to-HTML parser matching our workspace
function renderLabMarkdown(md: string): string {
  if (!md) return "";

  let html = md;

  // Escape HTML tags to prevent XSS
  html = html
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Code blocks
  html = html.replace(/```([\s\S]*?)```/g, (match, code) => {
    return `<pre class="bg-slate-900 text-slate-100 p-4 rounded-xl my-3 overflow-x-auto border border-slate-800"><code class="font-mono text-xs block whitespace-pre">${code.trim()}</code></pre>`;
  });

  // Inline code
  html = html.replace(/`([^`]+)`/g, "<code class='bg-slate-100 text-indigo-600 px-1.5 py-0.5 rounded text-xs font-mono font-bold'>$1</code>");

  // Bold headings
  html = html.replace(/^### (.*$)/gim, "<h3 class='text-xs font-black text-indigo-700 uppercase tracking-wide mt-5 mb-2'>$1</h3>");
  html = html.replace(/^## (.*$)/gim, "<h2 class='text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-1.5 mt-6 mb-3'>$1</h2>");
  html = html.replace(/^# (.*$)/gim, "<h1 class='text-base font-black text-slate-900 mt-8 mb-4'>$1</h1>");

  // Bold text
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong class='font-bold text-slate-900'>$1</strong>");

  // Bullet items
  html = html.replace(/^\s*[\*\-]\s+(.*$)/gim, "<li class='list-disc list-inside ml-4 text-xs text-slate-600 my-1.5 leading-relaxed'>$1</li>");

  // Line breaks
  html = html.replace(/\n/g, "<br />");

  return html;
}

export default function AILab({ course, materials, lang }: AILabProps) {
  const [activeTask, setActiveTask] = useState<TaskType>("simplify");
  const [inputText, setInputText] = useState("");
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);
  const [explanationStyle, setExplanationStyle] = useState<"eli5" | "metaphor" | "academic">("eli5");
  const [targetLanguage, setTargetLanguage] = useState("English");
  
  // Image understanding states
  const [selectedImage, setSelectedImage] = useState<{ base64: string; mimeType: string; name: string } | null>(null);

  // Execution status
  const [result, setResult] = useState<string | null>(null);
  const [usedModel, setUsedModel] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const lt = labTranslations[lang] || labTranslations.en;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file (PNG, JPG, JPEG)");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.split(",")[1];
      setSelectedImage({
        base64,
        mimeType: file.type,
        name: file.name,
      });
    };
    reader.readAsDataURL(file);
  };

  // Sync selected file IDs whenever materials list changes
  useEffect(() => {
    // 1. Remove IDs that are no longer in materials
    const validIds = selectedFileIds.filter((id) => materials.some((m) => m.id === id));
    
    // 2. Add any newly added materials that aren't in the list yet
    const newIds = materials
      .filter((m) => !selectedFileIds.includes(m.id))
      .map((m) => m.id);
    
    // 3. Update if there is any difference or if empty
    if (newIds.length > 0 || validIds.length !== selectedFileIds.length || (materials.length > 0 && validIds.length === 0)) {
      setSelectedFileIds([...validIds, ...newIds]);
    }
  }, [materials]);

  // Adjust placeholder and clear input depending on task toggle
  useEffect(() => {
    setInputText("");
    setResult(null);
    setErrorMessage(null);
    setSelectedImage(null);
  }, [activeTask]);

  const handleToggleFile = (id: string) => {
    setSelectedFileIds((prev) =>
      prev.includes(id) ? prev.filter((fid) => fid !== id) : [...prev, id]
    );
  };

  const handleToggleAllFiles = () => {
    if (selectedFileIds.length === materials.length) {
      setSelectedFileIds([]);
    } else {
      setSelectedFileIds(materials.map((m) => m.id));
    }
  };

  const handleExecute = async () => {
    if (!inputText.trim() && activeTask !== "gap-analysis" && activeTask !== "analyze-image") {
      setErrorMessage(lt.emptyInputWarning);
      return;
    }

    if (activeTask === "analyze-image" && !selectedImage) {
      setErrorMessage(lt.emptyImageWarning);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setResult(null);
    setUsedModel(null);

    try {
      // Map files to payload
      const activeMaterials = materials.filter((m) => selectedFileIds.includes(m.id));
      const payloadFiles = activeMaterials.map((m) => ({
        name: m.name,
        category: m.category,
        text: m.text,
      }));

      const response = await fetch("/api/study/ai-lab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseName: course.name,
          taskType: activeTask,
          input: inputText,
          files: payloadFiles,
          explanationStyle,
          targetLanguage,
          image: selectedImage ? {
            base64: selectedImage.base64,
            mimeType: selectedImage.mimeType,
            name: selectedImage.name
          } : undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to process AI Lab task.");
      }

      const data = await response.json();
      setResult(data.text);
      setUsedModel(data.actualModel);
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error.message || "An error occurred with Gemini.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyToClipboard = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getTaskPlaceholder = () => {
    switch (activeTask) {
      case "simplify":
        return lt.simplifyPlaceholder;
      case "study-guide":
        return lt.guidePlaceholder;
      case "gap-analysis":
        return lt.gapPlaceholder;
      case "translate":
        return lt.translatePlaceholder;
      case "analyze-image":
        return lt.analyzePlaceholder;
      default:
        return "";
    }
  };

  // Get active model indicator for loading state
  const getModelLabel = () => {
    switch (activeTask) {
      case "simplify":
      case "gap-analysis":
        return "gemini-3.5-flash (High Reasoning)";
      case "study-guide":
        return "gemini-3.5-flash (Balanced Synthesis)";
      case "translate":
        return "gemini-3.5-flash (Ultra-Fast Translation)";
      case "analyze-image":
        return "gemini-3.1-pro-preview (Advanced Vision & Multimodal Reasoning)";
      default:
        return "gemini-3.5-flash";
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Card */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/20 rounded-bl-[100px] -mr-8 -mt-8 pointer-events-none"></div>
        <div className="flex items-center gap-3 relative z-10">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl shadow-inner">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-display font-black text-slate-900 tracking-tight">{lt.title}</h1>
            <p className="text-xs text-slate-400 font-bold mt-0.5">{lt.subtitle}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left column: Controls */}
        <div className="md:col-span-1 space-y-4">
          {/* Task selectors */}
          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-2">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">Select AI Agent</span>
            
            <button
              onClick={() => setActiveTask("simplify")}
              className={`w-full flex flex-col items-start p-3 rounded-2xl border text-left transition-all ${
                activeTask === "simplify"
                  ? "bg-indigo-50/50 border-indigo-200 text-indigo-900 ring-1 ring-indigo-200"
                  : "bg-white border-slate-100 hover:bg-slate-50 text-slate-700"
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs">
                <BookOpen className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>{lt.simplifyTitle}</span>
              </div>
              <span className="text-[10px] text-slate-400 mt-1 leading-normal font-medium">{lt.simplifyDesc}</span>
            </button>

            <button
              onClick={() => setActiveTask("study-guide")}
              className={`w-full flex flex-col items-start p-3 rounded-2xl border text-left transition-all ${
                activeTask === "study-guide"
                  ? "bg-indigo-50/50 border-indigo-200 text-indigo-900 ring-1 ring-indigo-200"
                  : "bg-white border-slate-100 hover:bg-slate-50 text-slate-700"
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs">
                <FileText className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>{lt.guideTitle}</span>
              </div>
              <span className="text-[10px] text-slate-400 mt-1 leading-normal font-medium">{lt.guideDesc}</span>
            </button>

            <button
              onClick={() => setActiveTask("gap-analysis")}
              className={`w-full flex flex-col items-start p-3 rounded-2xl border text-left transition-all ${
                activeTask === "gap-analysis"
                  ? "bg-indigo-50/50 border-indigo-200 text-indigo-900 ring-1 ring-indigo-200"
                  : "bg-white border-slate-100 hover:bg-slate-50 text-slate-700"
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs">
                <Layers className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>{lt.gapTitle}</span>
              </div>
              <span className="text-[10px] text-slate-400 mt-1 leading-normal font-medium">{lt.gapDesc}</span>
            </button>

            <button
              onClick={() => setActiveTask("translate")}
              className={`w-full flex flex-col items-start p-3 rounded-2xl border text-left transition-all ${
                activeTask === "translate"
                  ? "bg-indigo-50/50 border-indigo-200 text-indigo-900 ring-1 ring-indigo-200"
                  : "bg-white border-slate-100 hover:bg-slate-50 text-slate-700"
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs">
                <Languages className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>{lt.translateTitle}</span>
              </div>
              <span className="text-[10px] text-slate-400 mt-1 leading-normal font-medium">{lt.translateDesc}</span>
            </button>

            <button
              onClick={() => setActiveTask("analyze-image")}
              className={`w-full flex flex-col items-start p-3 rounded-2xl border text-left transition-all ${
                activeTask === "analyze-image"
                  ? "bg-indigo-50/50 border-indigo-200 text-indigo-900 ring-1 ring-indigo-200"
                  : "bg-white border-slate-100 hover:bg-slate-50 text-slate-700"
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>{lt.analyzeTitle}</span>
              </div>
              <span className="text-[10px] text-slate-400 mt-1 leading-normal font-medium">{lt.analyzeDesc}</span>
            </button>
          </div>

          {/* Grounding Materials Panel */}
          {materials.length > 0 && (
            <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{lt.groundingLabel} ({selectedFileIds.length})</span>
                <button
                  onClick={handleToggleAllFiles}
                  className="text-[10px] font-bold text-indigo-600 hover:underline"
                >
                  {selectedFileIds.length === materials.length ? lt.deselectAll : lt.selectAll}
                </button>
              </div>
              <div className="flex flex-col gap-1 max-h-40 overflow-y-auto pr-1">
                {materials.map((m) => {
                  const isSelected = selectedFileIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      onClick={() => handleToggleFile(m.id)}
                      className={`flex items-center justify-between w-full p-2 rounded-xl text-left text-xs border transition-all ${
                        isSelected
                          ? "bg-indigo-50/40 border-indigo-100 text-indigo-900 font-bold"
                          : "bg-white border-slate-100 text-slate-500 font-medium hover:bg-slate-50"
                      }`}
                    >
                      <span className="truncate max-w-[130px]">{m.name}</span>
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center border transition-all ${
                        isSelected 
                          ? "bg-indigo-600 border-indigo-600 text-white" 
                          : "border-slate-300"
                      }`}>
                        {isSelected && <Check className="w-2.5 h-2.5" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right column: Interactive Input and Result panels */}
        <div className="md:col-span-2 space-y-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            {/* Task specific options */}
            {activeTask === "simplify" && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{lt.explainStyleLabel}</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { style: "eli5", label: lt.styleEli5 },
                    { style: "metaphor", label: lt.styleMetaphor },
                    { style: "academic", label: lt.styleAcademic }
                  ].map((opt) => (
                    <button
                      key={opt.style}
                      onClick={() => setExplanationStyle(opt.style as any)}
                      className={`py-2 px-3 border rounded-xl text-[10px] font-bold transition-all text-center ${
                        explanationStyle === opt.style
                          ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                          : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTask === "translate" && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{lt.targetLangLabel}</label>
                <div className="grid grid-cols-5 gap-1.5">
                  {["English", "Spanish", "Chinese", "French", "German"].map((langName) => (
                    <button
                      key={langName}
                      onClick={() => setTargetLanguage(langName)}
                      className={`py-1.5 px-1 border rounded-xl text-[10px] font-bold transition-all text-center ${
                        targetLanguage === langName
                          ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                          : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      {langName}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTask === "analyze-image" && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{lt.uploadImageLabel}</label>
                  
                  {!selectedImage ? (
                    <div className="border-2 border-dashed border-slate-200 hover:border-indigo-400 transition-colors rounded-2xl p-6 bg-slate-50/50 text-center relative cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      <div className="flex flex-col items-center gap-2">
                        <div className="p-2.5 bg-white text-slate-400 rounded-xl shadow-sm border border-slate-100">
                          <Sparkles className="w-5 h-5 text-indigo-500" />
                        </div>
                        <span className="text-xs font-bold text-slate-600">{lt.imageDragDropText}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/30 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={`data:${selectedImage.mimeType};base64,${selectedImage.base64}`}
                          alt="To analyze"
                          className="w-16 h-16 object-cover rounded-xl border border-slate-200 shadow-sm"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 truncate max-w-[180px]">{selectedImage.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase">{selectedImage.mimeType.split("/")[1]}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setSelectedImage(null)}
                        className="px-3 py-1.5 border border-slate-200 hover:border-red-200 text-slate-500 hover:text-red-600 hover:bg-red-50/30 text-[10px] font-bold rounded-xl transition-all"
                      >
                        {lt.changeImageText}
                      </button>
                    </div>
                  )}
                </div>

                {materials.filter(m => m.type?.startsWith("image/") || m.name?.match(/\.(png|jpe?g|webp|gif)$/i)).length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Or select an existing course image:</span>
                    <div className="flex gap-2 overflow-x-auto pb-1 max-w-full">
                      {materials
                        .filter(m => m.type?.startsWith("image/") || m.name?.match(/\.(png|jpe?g|webp|gif)$/i))
                        .map((m) => (
                          <button
                            key={m.id}
                            onClick={() => {
                              if (m.base64) {
                                setSelectedImage({
                                  base64: m.base64,
                                  mimeType: m.type || "image/png",
                                  name: m.name
                                });
                              }
                            }}
                            className={`flex items-center gap-2 p-1.5 border rounded-xl bg-white shrink-0 hover:bg-slate-50 transition-all ${
                              selectedImage?.name === m.name ? "border-indigo-400 ring-1 ring-indigo-400" : "border-slate-200"
                            }`}
                          >
                            {m.base64 && (
                              <img
                                src={`data:${m.type || "image/png"};base64,${m.base64}`}
                                alt={m.name}
                                className="w-8 h-8 object-cover rounded-lg border border-slate-100"
                                referrerPolicy="no-referrer"
                              />
                            )}
                            <span className="text-[10px] font-bold text-slate-600 truncate max-w-[100px]">{m.name}</span>
                          </button>
                        ))
                      }
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Main Input Text Area */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{lt.customPromptLabel}</label>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={getTaskPlaceholder()}
                className="w-full h-32 border border-slate-200 rounded-2xl p-4 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 placeholder-slate-400 bg-slate-50/20"
              />
            </div>

            {errorMessage && (
              <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 border border-red-100 rounded-2xl text-[11px] font-bold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              onClick={handleExecute}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all shadow-md relative z-10"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{lt.executeBtn}</span>
                </>
              )}
            </button>
          </div>

          {/* Loading Skeleton */}
          {isLoading && (
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 animate-pulse">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-600 animate-pulse" />
                  <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Active Model: {getModelLabel()}</span>
                </div>
                <div className="w-20 h-3 bg-slate-100 rounded"></div>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-slate-100 rounded-md w-3/4"></div>
                <div className="h-4 bg-slate-100 rounded-md w-5/6"></div>
                <div className="h-4 bg-slate-100 rounded-md w-full"></div>
                <div className="h-4 bg-slate-100 rounded-md w-2/3"></div>
              </div>
            </div>
          )}

          {/* Result Block */}
          {result && !isLoading && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex flex-col">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">AI Lab Response</span>
                  {usedModel && (
                    <span className="text-[10px] text-emerald-600 font-bold mt-0.5">
                      ✓ {lt.executedWith} <code className="bg-emerald-50 px-1 py-0.5 rounded text-[9px] font-mono">{usedModel}</code>
                    </span>
                  )}
                </div>
                
                <button
                  onClick={handleCopyToClipboard}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition-all shadow-sm"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-600">{lt.copiedBtn}</span>
                    </>
                  ) : (
                    <>
                      <Clipboard className="w-3.5 h-3.5" />
                      <span>{lt.copyBtn}</span>
                    </>
                  )}
                </button>
              </div>

              <div 
                className="text-xs text-slate-700 leading-relaxed max-h-[450px] overflow-y-auto pr-2"
                dangerouslySetInnerHTML={{ __html: renderLabMarkdown(result) }}
              />
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
