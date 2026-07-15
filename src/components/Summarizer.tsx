import React, { useState } from "react";
import { Course, CourseMaterial, CourseSummary } from "../types";
import { BookMarked, Sparkles, Layers, BrainCircuit, RefreshCw, ChevronLeft, ChevronRight, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Language } from "../lib/translations";

interface SummarizerProps {
  course: Course;
  materials: CourseMaterial[];
  summary: CourseSummary | null;
  onGenerateSummary: (selectedFileIds?: string[]) => Promise<void>;
  isLoading: boolean;
  lang: Language;
}

type TabType = "overview" | "concepts" | "rules" | "flashcards";

const summarizerTranslations: Record<Language, {
  workspaceCore: string;
  conceptDeckTitle: string;
  conceptDeckDesc: string;
  noMaterialsWarning: string;
  generateConceptDeck: string;
  analyzingDb: string;
  analyzingFilesTitle: string;
  analyzingFilesDesc: string;
  activeRecallResource: string;
  aiConceptDeckTitle: string;
  regenerateDeck: string;
  formulasTabLabel: string;
  executiveOverview: string;
  studyAdviceTitle: string;
  studyAdviceDesc: string;
  conceptLabel: string;
  exampleLabel: string;
  useCaseLabel: string;
  noFormulasTitle: string;
  noFormulasDesc: string;
  recallQuestion: string;
  coreAnswer: string;
  clickToFlip: string;
  clickToFlipBack: string;
  cardLabel: string;
}> = {
  en: {
    workspaceCore: "Workspace Core",
    conceptDeckTitle: "AI Core Concept Deck",
    conceptDeckDesc: "Synthesize your course study concepts, formulas, and interactive recall flashcards.",
    noMaterialsWarning: "No materials uploaded yet. StudySync AI will generate a standard concept deck based on your course details!",
    generateConceptDeck: "GENERATE CONCEPT DECK",
    analyzingDb: "Analyzing DB Corpus",
    analyzingFilesTitle: "Analyzing Course Files...",
    analyzingFilesDesc: "Our AI is currently reviewing slides, textbooks, and homework to extract central terms, equations, and active recall cards. This may take up to 20 seconds.",
    activeRecallResource: "Active Recall Resource",
    aiConceptDeckTitle: "AI Concept Deck & Summary",
    regenerateDeck: "REGENERATE DECK",
    formulasTabLabel: "Formulas & Rules",
    executiveOverview: "Executive Overview",
    studyAdviceTitle: "Study Advice",
    studyAdviceDesc: "Use the \"Concepts\" tab to learn vocabulary with distinct color-coding, browse key equations, and practice with our high-contrast \"Flashcards\" for active recall.",
    conceptLabel: "Concept",
    exampleLabel: "Example:",
    useCaseLabel: "Use Case:",
    noFormulasTitle: "No formulas or rules extracted",
    noFormulasDesc: "This is common for non-technical or qualitative course materials (e.g. general prose, history).",
    recallQuestion: "Recall Question",
    coreAnswer: "Core Answer",
    clickToFlip: "Click card to flip & reveal answer",
    clickToFlipBack: "Click to flip back",
    cardLabel: "Card",
  },
  es: {
    workspaceCore: "Núcleo de Trabajo",
    conceptDeckTitle: "Mazo de Conceptos IA",
    conceptDeckDesc: "Sintetiza los conceptos de estudio de tu curso, fórmulas y tarjetas de repaso interactivas.",
    noMaterialsWarning: "Aún no se han subido materiales. ¡StudySync IA generará un mazo estándar basado en la información del curso!",
    generateConceptDeck: "GENERAR MAZO DE CONCEPTOS",
    analyzingDb: "Analizando corpus",
    analyzingFilesTitle: "Analizando archivos del curso...",
    analyzingFilesDesc: "Nuestra IA está revisando diapositivas, libros de texto y tareas para extraer términos centrales, ecuaciones y tarjetas de repaso. Esto puede tardar unos 20 segundos.",
    activeRecallResource: "Recurso de Repaso Activo",
    aiConceptDeckTitle: "Mazo de Conceptos y Resumen IA",
    regenerateDeck: "REGENERAR MAZO",
    formulasTabLabel: "Fórmulas y Reglas",
    executiveOverview: "Resumen Ejecutivo",
    studyAdviceTitle: "Consejo de Estudio",
    studyAdviceDesc: "Utiliza la pestaña \"Conceptos\" para aprender vocabulario codificado por colores, examina ecuaciones clave y practica con las \"Tarjetas de memoria\" de alto contraste.",
    conceptLabel: "Concepto",
    exampleLabel: "Ejemplo:",
    useCaseLabel: "Caso de uso:",
    noFormulasTitle: "No se extrajeron fórmulas ni reglas",
    noFormulasDesc: "Esto es común para materiales de cursos no técnicos o cualitativos (por ejemplo, prosa general, historia).",
    recallQuestion: "Pregunta de Memoria",
    coreAnswer: "Respuesta Principal",
    clickToFlip: "Haz clic para voltear y ver la respuesta",
    clickToFlipBack: "Haz clic para voltear hacia atrás",
    cardLabel: "Tarjeta",
  },
  zh: {
    workspaceCore: "核心工作区",
    conceptDeckTitle: "AI 核心概念学习包",
    conceptDeckDesc: "系统性提炼和总结您的课程核心概念、公式和用于主动记忆的智能抽认卡。",
    noMaterialsWarning: "尚未上传任何资料。StudySync AI 将根据您的科目详情生成标准的概念学习包！",
    generateConceptDeck: "生成概念学习包",
    analyzingDb: "正在分析数据库语料",
    analyzingFilesTitle: "正在分析课程文件...",
    analyzingFilesDesc: "我们的 AI 正在审查幻灯片、教科书和作业，以提炼核心词汇、关键公式和主动召回卡片。这大约需要 20 秒。",
    activeRecallResource: "主动召回学习资源",
    aiConceptDeckTitle: "AI 概念卡片与总结",
    regenerateDeck: "重新生成卡片包",
    formulasTabLabel: "公式与规则",
    executiveOverview: "内容概述",
    studyAdviceTitle: "学习建议",
    studyAdviceDesc: "使用“关键概念”标签页学习彩色编码词汇，浏览核心公式，并利用高对比度的“抽认卡”进行主动记忆测试。",
    conceptLabel: "概念",
    exampleLabel: "示例：",
    useCaseLabel: "使用场景：",
    noFormulasTitle: "未提取到公式或规则",
    noFormulasDesc: "对于非技术或偏文科类的课程资料（如散文、历史等），这种情况很常见。",
    recallQuestion: "记忆提问",
    coreAnswer: "核心答案",
    clickToFlip: "点击卡片翻面以显示答案",
    clickToFlipBack: "点击翻回正面",
    cardLabel: "抽认卡",
  },
  fr: {
    workspaceCore: "Espace de Travail",
    conceptDeckTitle: "Mazo de Concepts Clés IA",
    conceptDeckDesc: "Synthétisez les concepts d'étude de votre cours, vos formules et vos fiches de révision interactives.",
    noMaterialsWarning: "Aucun document téléversé. StudySync IA va générer un mazo standard basé sur la description de votre cours !",
    generateConceptDeck: "GÉNÉRER LE DECK DE CONCEPTS",
    analyzingDb: "Analyse du corpus de données",
    analyzingFilesTitle: "Analyse des fichiers de cours...",
    analyzingFilesDesc: "Notre IA examine actuellement vos diapositives, manuels et devoirs pour extraire les termes clés, les équations et les cartes de révision. Cela peut prendre environ 20 secondes.",
    activeRecallResource: "Ressource de Récupération Active",
    aiConceptDeckTitle: "Deck de Concepts & Résumé IA",
    regenerateDeck: "RÉGÉNÉRER LE DECK",
    formulasTabLabel: "Formules & Règles",
    executiveOverview: "Aperçu de Synthèse",
    studyAdviceTitle: "Conseil d'Étude",
    studyAdviceDesc: "Utilisez l'onglet \"Concepts\" pour apprendre le vocabulaire avec un code couleur distinct, parcourez les équations clés et entraînez-vous avec nos \"Cartes\" à fort contraste.",
    conceptLabel: "Concept",
    exampleLabel: "Exemple :",
    useCaseLabel: "Cas d'utilisation :",
    noFormulasTitle: "Aucune formule ou règle extraite",
    noFormulasDesc: "Ceci est fréquent pour les matières non scientifiques ou qualitatives (ex. prose générale, histoire).",
    recallQuestion: "Question de Révision",
    coreAnswer: "Réponse Clé",
    clickToFlip: "Cliquez sur la carte pour voir la réponse",
    clickToFlipBack: "Cliquez pour retourner la carte",
    cardLabel: "Carte",
  },
  de: {
    workspaceCore: "Arbeitsbereich",
    conceptDeckTitle: "KI Kernkonzept-Deck",
    conceptDeckDesc: "Synthetisieren Sie Ihre Kurskonzepte, Formeln und interaktiven Karteikarten zur aktiven Erinnerung.",
    noMaterialsWarning: "Noch keine Materialien hochgeladen. StudySync KI generiert ein Standardkonzept-Deck basierend auf Ihren Kursdetails!",
    generateConceptDeck: "KONZEPT-DECK GENERIEREN",
    analyzingDb: "Datenbank analysieren",
    analyzingFilesTitle: "Kursdateien werden analysiert...",
    analyzingFilesDesc: "Unsere KI überprüft derzeit Folien, Lehrbücher und Hausaufgaben, um zentrale Begriffe, Gleichungen und Lernkarten zu extrahieren. Dies kann bis zu 20 Sekunden dauern.",
    activeRecallResource: "Ressource zur aktiven Erinnerung",
    aiConceptDeckTitle: "KI Konzept-Deck & Zusammenfassung",
    regenerateDeck: "DECK REGENERIEREN",
    formulasTabLabel: "Formeln & Regeln",
    executiveOverview: "Zusammenfassung",
    studyAdviceTitle: "Lern-Tipp",
    studyAdviceDesc: "Verwenden Sie die Registerkarte „Konzepte“, um Vokabeln mit Farbcodierung zu lernen, Schlüsselgleichungen zu durchsuchen und mit unseren „Karteikarten“ für aktive Erinnerung zu üben.",
    conceptLabel: "Konzept",
    exampleLabel: "Beispiel:",
    useCaseLabel: "Anwendungsfall:",
    noFormulasTitle: "Keine Formeln oder Regeln extrahiert",
    noFormulasDesc: "Dies ist bei nicht-technischen oder qualitativen Kursmaterialien (z. B. allgemeine Prosa, Geschichte) üblich.",
    recallQuestion: "Frage",
    coreAnswer: "Antwort",
    clickToFlip: "Klicken Sie auf die Karte, um die Antwort anzuzeigen",
    clickToFlipBack: "Klicken Sie, um zurückzuflippen",
    cardLabel: "Karte",
  }
};

export default function Summarizer({
  course,
  materials,
  summary,
  onGenerateSummary,
  isLoading,
  lang,
}: SummarizerProps) {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);

  // Sync selected file IDs whenever materials list changes
  React.useEffect(() => {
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

  const st = summarizerTranslations[lang || "en"];

  const tabLabels: Record<Language, Record<TabType, string>> = {
    en: {
      overview: "Overview",
      concepts: "Concepts",
      rules: st.formulasTabLabel,
      flashcards: "Flashcards"
    },
    es: {
      overview: "Visión General",
      concepts: "Conceptos Clave",
      rules: st.formulasTabLabel,
      flashcards: "Tarjetas de Memoria"
    },
    zh: {
      overview: "内容概述",
      concepts: "核心概念",
      rules: st.formulasTabLabel,
      flashcards: "抽认卡"
    },
    fr: {
      overview: "Aperçu",
      concepts: "Concepts",
      rules: st.formulasTabLabel,
      flashcards: "Fiches"
    },
    de: {
      overview: "Übersicht",
      concepts: "Konzepte",
      rules: st.formulasTabLabel,
      flashcards: "Karteikarten"
    }
  };

  const handleNextCard = () => {
    if (!summary) return;
    setIsCardFlipped(false);
    setTimeout(() => {
      setCurrentCardIndex((prev) => (prev + 1) % summary.flashcards.length);
    }, 150);
  };

  const handlePrevCard = () => {
    if (!summary) return;
    setIsCardFlipped(false);
    setTimeout(() => {
      setCurrentCardIndex((prev) => (prev - 1 + summary.flashcards.length) % summary.flashcards.length);
    }, 150);
  };

  return (
    <div className="space-y-6">
      {/* Summarizer Action State */}
      {!summary && !isLoading ? (
        <div className="p-10 border border-slate-200 rounded-3xl bg-white text-center space-y-5 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/40 rounded-bl-[100px] -mr-8 -mt-8 pointer-events-none"></div>
          <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl w-fit mx-auto relative z-10 shadow-inner">
            <BookMarked className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-2 relative z-10">
            <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{st.workspaceCore}</span>
            <h3 className="text-lg font-display font-extrabold text-slate-900 tracking-tight">{st.conceptDeckTitle}</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              {st.conceptDeckDesc}
            </p>
            {materials.length === 0 && (
              <p className="text-[11px] text-amber-600 bg-amber-50/55 border border-amber-150 p-2.5 rounded-xl font-medium mt-2 max-w-sm mx-auto">
                {st.noMaterialsWarning}
              </p>
            )}
          </div>

          {materials.length > 0 && (
            <div className="max-w-md mx-auto space-y-2.5 pt-4 pb-2 text-left relative z-10 border-t border-slate-100 mt-4">
              <div className="flex justify-between items-center">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Grounding Files ({selectedFileIds.length})
                </label>
                <button
                  onClick={handleToggleAllFiles}
                  className="text-[10px] font-bold text-indigo-600 hover:underline"
                >
                  {selectedFileIds.length === materials.length ? "Deselect All" : "Select All"}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 p-1 bg-slate-50/30 border border-slate-100 rounded-2xl max-h-36 overflow-y-auto">
                {materials.map((m) => {
                  const isSelected = selectedFileIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      onClick={() => handleToggleFile(m.id)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-bold border transition-all ${
                        isSelected
                          ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                          : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? "bg-indigo-600" : "bg-slate-300"}`}></span>
                      <span className="max-w-[120px] truncate">{m.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            onClick={() => onGenerateSummary(selectedFileIds)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white text-xs font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-md relative z-10"
            id="generate-summary-btn"
          >
            <Sparkles className="w-4 h-4" />
            {st.generateConceptDeck}
          </button>
        </div>
      ) : isLoading ? (
        <div className="p-16 border border-slate-200 rounded-3xl bg-white text-center space-y-5 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/20 rounded-bl-[100px] -mr-8 -mt-8 pointer-events-none"></div>
          <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full w-fit mx-auto animate-spin relative z-10">
            <RefreshCw className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-2 relative z-10">
            <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest animate-pulse">{st.analyzingDb}</span>
            <h3 className="text-lg font-display font-extrabold text-slate-900 tracking-tight">{st.analyzingFilesTitle}</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              {st.analyzingFilesDesc}
            </p>
          </div>
        </div>
      ) : (
        summary && (
          <div className="space-y-6">
            {/* Header / Meta */}
            <div className="flex flex-col gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/30 rounded-bl-[100px] -mr-8 -mt-8 pointer-events-none"></div>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3 relative z-10">
                  <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl shadow-inner">
                    <BookMarked className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">{st.activeRecallResource}</span>
                    <h2 className="text-lg font-display font-extrabold text-slate-900 tracking-tight">{st.aiConceptDeckTitle}</h2>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                      Generated: {new Date(summary.generatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onGenerateSummary(selectedFileIds)}
                  className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-indigo-600 border border-slate-200 bg-white hover:bg-slate-50 rounded-xl transition-all relative z-10 shadow-sm"
                  id="re-generate-summary-btn"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {st.regenerateDeck}
                </button>
              </div>

              {materials.length > 0 && (
                <div className="border-t border-slate-100 pt-3 mt-1 space-y-1.5 relative z-10">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Grounding Files ({selectedFileIds.length})</span>
                    <button
                      onClick={handleToggleAllFiles}
                      className="text-[10px] font-bold text-indigo-600 hover:underline"
                    >
                      {selectedFileIds.length === materials.length ? "Deselect All" : "Select All"}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1 scrollbar-none">
                    {materials.map((m) => {
                      const isSelected = selectedFileIds.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          onClick={() => handleToggleFile(m.id)}
                          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[10px] font-bold border transition-all ${
                            isSelected
                              ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                              : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? "bg-indigo-600" : "bg-slate-300"}`}></span>
                          <span className="max-w-[120px] truncate">{m.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Segmented Tabs */}
            <div className="flex border-b border-slate-200 bg-white/40 p-1 rounded-2xl border">
              <div className="flex gap-1 w-full">
                {(["overview", "concepts", "rules", "flashcards"] as TabType[]).map((tab) => {
                  const isActive = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`flex-1 text-center py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${
                        isActive
                          ? "bg-white text-indigo-600 shadow-sm border border-slate-200/50"
                          : "text-slate-400 hover:text-slate-700"
                      }`}
                    >
                      {tabLabels[lang || "en"][tab]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tab Contents */}
            <div className="min-h-[300px]">
              <AnimatePresence mode="wait">
                {activeTab === "overview" && (
                  <motion.div
                    key="overview"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50/30 rounded-bl-[100px] -mr-8 -mt-8 pointer-events-none"></div>
                    <div className="flex items-center gap-2 relative z-10">
                      <span className="text-emerald-500 font-bold">◈</span>
                      <h3 className="text-sm font-extrabold text-slate-400 uppercase tracking-wider">{st.executiveOverview}</h3>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed relative z-10 font-medium">{summary.overview}</p>
                    
                    <div className="mt-6 p-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl relative z-10">
                      <h4 className="text-xs font-bold text-indigo-800 uppercase tracking-wider mb-1">{st.studyAdviceTitle}</h4>
                      <p className="text-xs text-indigo-700 leading-relaxed font-medium">
                        {st.studyAdviceDesc}
                      </p>
                    </div>
                  </motion.div>
                )}

                {activeTab === "concepts" && (
                  <motion.div
                    key="concepts"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                  >
                    {summary.concepts.map((concept, idx) => {
                      // Alternate bento colors based on the design spec (emerald, blue, orange, purple)
                      const colorArr = [
                        { bar: "bg-emerald-400", badge: "bg-emerald-50 text-emerald-600 border-emerald-100" },
                        { bar: "bg-blue-400", badge: "bg-blue-50 text-blue-600 border-blue-100" },
                        { bar: "bg-orange-400", badge: "bg-orange-50 text-orange-600 border-orange-100" },
                        { bar: "bg-purple-400", badge: "bg-purple-50 text-purple-600 border-purple-100" },
                      ];
                      const selectedColor = colorArr[idx % colorArr.length];

                      return (
                        <div
                          key={idx}
                          className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300 transition-all flex gap-3.5 relative overflow-hidden"
                        >
                          {/* Vertical Color Indicator from the Bento Design HTML */}
                          <div className={`w-1 h-auto ${selectedColor.bar} rounded-full shrink-0`}></div>
                          
                          <div className="space-y-2 flex-1">
                            <span className={`inline-flex items-center px-2.5 py-0.5 border text-[9px] font-black rounded-full uppercase tracking-wider ${selectedColor.badge}`}>
                              {st.conceptLabel} {idx + 1}
                            </span>
                            <h4 className="text-sm font-extrabold text-slate-900 tracking-tight">{concept.term}</h4>
                            <p className="text-xs text-slate-650 leading-relaxed font-medium">{concept.definition}</p>
                            {concept.example && (
                              <p className="text-xs text-slate-500 font-bold italic border-t border-slate-100 pt-2 mt-2">
                                <span className="text-indigo-600 uppercase text-[9px] font-black not-italic mr-1.5">{st.exampleLabel}</span> 
                                {concept.example}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </motion.div>
                )}

                {activeTab === "rules" && (
                  <motion.div
                    key="rules"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-4"
                  >
                    {summary.formulaeOrRules && summary.formulaeOrRules.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {summary.formulaeOrRules.map((rule, idx) => (
                          <div
                            key={idx}
                            className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3 flex gap-3 relative overflow-hidden"
                          >
                            <div className="w-1 h-auto bg-indigo-400 rounded-full shrink-0"></div>
                            <div className="space-y-2.5 flex-1">
                              <h4 className="text-sm font-extrabold text-slate-950 tracking-tight">{rule.name}</h4>
                              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 font-mono text-xs text-indigo-700 font-bold break-all shadow-inner">
                                {rule.details}
                              </div>
                              <p className="text-xs text-slate-500 font-medium">
                                <strong className="text-slate-700">{st.useCaseLabel}</strong> {rule.useCase}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-white p-10 border border-dashed border-slate-200 rounded-3xl text-center shadow-sm">
                        <Layers className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{st.noFormulasTitle}</p>
                        <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                          {st.noFormulasDesc}
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === "flashcards" && (
                  <motion.div
                    key="flashcards"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-6 max-w-xl mx-auto"
                  >
                    {/* Active Recall Card Container */}
                    <div className="relative h-64 w-full perspective cursor-pointer" onClick={() => setIsCardFlipped(!isCardFlipped)}>
                      <div className={`relative w-full h-full duration-500 preserve-3d transition-transform ${isCardFlipped ? "rotate-y-180" : ""}`}>
                        {/* Card Front Face */}
                        <div className={`absolute inset-0 backface-hidden bg-white border border-slate-200 rounded-3xl p-6 shadow-md flex flex-col justify-between overflow-hidden transition-all duration-300 ${isCardFlipped ? "opacity-0 pointer-events-none z-0" : "opacity-100 z-10"}`}>
                          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/30 rounded-bl-[100px] -mr-8 -mt-8 pointer-events-none"></div>
                          <div className="flex justify-between items-start relative z-10">
                            <span className="text-[9px] font-black text-indigo-600 uppercase tracking-wider bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100/40">
                              {st.recallQuestion}
                            </span>
                            <BrainCircuit className="w-5 h-5 text-indigo-400" />
                          </div>
                          
                          <div className="text-center my-auto relative z-10 px-4">
                            <p className="text-base font-extrabold text-slate-900 leading-snug">
                              {summary.flashcards[currentCardIndex]?.question}
                            </p>
                          </div>

                          <div className="text-center text-[10px] text-slate-400 font-extrabold uppercase tracking-widest relative z-10">
                            {st.clickToFlip}
                          </div>
                        </div>

                        {/* Card Back Face - Styled High Contrast Dark Slate exactly like Bento spec Quiz block */}
                        <div className={`absolute inset-0 backface-hidden bg-slate-900 border border-slate-800 text-white rounded-3xl p-6 shadow-xl flex flex-col justify-between rotate-y-180 overflow-hidden transition-all duration-300 ${isCardFlipped ? "opacity-100 z-10" : "opacity-0 pointer-events-none z-0"}`}>
                          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-bl-[100px] -mr-8 -mt-8 pointer-events-none"></div>
                          <div className="flex justify-between items-start relative z-10">
                            <span className="text-[9px] font-black text-indigo-300 uppercase tracking-wider bg-indigo-950/50 px-2.5 py-1 rounded-full border border-indigo-900/60">
                              {st.coreAnswer}
                            </span>
                            <HelpCircle className="w-5 h-5 text-indigo-400" />
                          </div>
                          
                          <div className="text-center my-auto overflow-y-auto max-h-36 px-2 scrollbar-thin relative z-10">
                            <p className="text-sm leading-relaxed font-bold text-slate-100">
                              {summary.flashcards[currentCardIndex]?.answer}
                            </p>
                          </div>

                          <div className="text-center text-[10px] text-indigo-400 font-black uppercase tracking-widest relative z-10">
                            {st.clickToFlipBack}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Navigation Controls */}
                    <div className="flex items-center justify-between bg-white border border-slate-200 px-4 py-3 rounded-2xl shadow-sm">
                      <button
                        onClick={handlePrevCard}
                        className="p-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-600 transition-colors"
                        title="Previous Card"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <span className="text-xs text-slate-500 font-extrabold font-mono uppercase tracking-wider">
                        {st.cardLabel} {currentCardIndex + 1} / {summary.flashcards.length}
                      </span>
                      <button
                        onClick={handleNextCard}
                        className="p-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-600 transition-colors"
                        title="Next Card"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )
      )}
    </div>
  );
}
