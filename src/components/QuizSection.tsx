import React, { useState } from "react";
import { Course, CourseMaterial, PracticeQuiz } from "../types";
import { BrainCircuit, Sparkles, RefreshCw, CheckCircle2, XCircle, ChevronRight, Award, Trophy } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Language } from "../lib/translations";

interface QuizSectionProps {
  course: Course;
  materials: CourseMaterial[];
  quizzes: PracticeQuiz[];
  onGenerateQuiz: (quizLength: number, difficulty: 'easy' | 'medium' | 'hard', quizType: 'multiple-choice' | 'typed', selectedFileIds?: string[]) => Promise<void>;
  onDeleteQuiz: (quizId: string) => void;
  isLoading: boolean;
  lang: Language;
}

const quizSectionTranslations: Record<Language, {
  quizLengthTitle: string;
  difficultyTitle: string;
  noMaterialsQuizWarning: string;
  availableQuizzesTitle: string;
  noQuizzesTitle: string;
  noQuizzesDesc: string;
  practiceQuizTitle: string;
  startArena: string;
  quitArena: string;
  questionLabel: string;
  correctClarification: string;
  coreDiscovery: string;
  checkAnswerBtn: string;
  finishQuizBtn: string;
  nextQuestionBtn: string;
  arenaCompleted: string;
  assessmentStats: string;
  masteryMessage: string;
  goodBaselineMessage: string;
  tryAgainMessage: string;
  retryQuizBtn: string;
  backToQuizzesBtn: string;
  quitConfirm: string;
  deleteBtn: string;
  generatingQuizBtn: string;
  generateQuizBtnText: string;
  ofLabel: string;
  quizTypeTitle: string;
  multipleChoiceLabel: string;
  typedLabel: string;
  typedInputPlaceholder: string;
  typedCheckEmpty: string;
  correctTypedLabel: string;
  incorrectTypedLabel: string;
  expectedAnswerLabel: string;
  yourAnswerLabel: string;
}> = {
  en: {
    quizLengthTitle: "Quiz Length",
    difficultyTitle: "Difficulty",
    noMaterialsQuizWarning: "No files uploaded yet. StudySync AI will generate a quiz based on your course details!",
    availableQuizzesTitle: "Available Quizzes",
    noQuizzesTitle: "No quizzes generated yet",
    noQuizzesDesc: "Adjust parameters on the left and click \"Generate Quiz\" to synthesize an active evaluation set.",
    practiceQuizTitle: "Practice Quiz",
    startArena: "Start Arena",
    quitArena: "Quit Arena",
    questionLabel: "Question",
    correctClarification: "✓ CORRECT CLARIFICATION",
    coreDiscovery: "✗ CORE DISCOVERY",
    checkAnswerBtn: "Check Answer",
    finishQuizBtn: "Finish Quiz",
    nextQuestionBtn: "Next Question",
    arenaCompleted: "Arena Assessment Completed!",
    assessmentStats: "You registered {correct} correct responses out of {total} parameters evaluated.",
    masteryMessage: "Absolute mastery! You answered every question perfectly. Keep up the flawless study streak!",
    goodBaselineMessage: "Great job! You have established a solid baseline understanding. Keep practicing to reach perfection!",
    tryAgainMessage: "Good try! Reading lectures and textbook segments will help patch up concept memory. Try generating another customized practice set!",
    retryQuizBtn: "Retry Quiz",
    backToQuizzesBtn: "Back to Quizzes",
    quitConfirm: "Quit quiz? Progress in this session will be lost.",
    deleteBtn: "Delete",
    generatingQuizBtn: "Generating Quiz...",
    generateQuizBtnText: "Generate Quiz",
    ofLabel: "of",
    quizTypeTitle: "Question Format",
    multipleChoiceLabel: "Multiple Choice",
    typedLabel: "Typed Answer",
    typedInputPlaceholder: "Type your answer here...",
    typedCheckEmpty: "Please type an answer first!",
    correctTypedLabel: "✓ CORRECT ANSWER",
    incorrectTypedLabel: "✗ INCORRECT ANSWER",
    expectedAnswerLabel: "Expected Answer",
    yourAnswerLabel: "Your Answer"
  },
  es: {
    quizLengthTitle: "Preguntas",
    difficultyTitle: "Dificultad",
    noMaterialsQuizWarning: "Aún no se han subido archivos. ¡StudySync IA generará un cuestionario basado en la información del curso!",
    availableQuizzesTitle: "Cuestionarios Disponibles",
    noQuizzesTitle: "Aún no hay cuestionarios generados",
    noQuizzesDesc: "Ajusta los parámetros de la izquierda y haz clic en \"Generar Cuestionario\" para sintetizar un conjunto de evaluación activa.",
    practiceQuizTitle: "Cuestionario de Práctica",
    startArena: "Iniciar Arena",
    quitArena: "Salir de la Arena",
    questionLabel: "Pregunta",
    correctClarification: "✓ EXPLICACIÓN CORRECTA",
    coreDiscovery: "✗ DESCUBRIMIENTO CENTRAL",
    checkAnswerBtn: "Comprobar Respuesta",
    finishQuizBtn: "Finalizar Cuestionario",
    nextQuestionBtn: "Siguiente Pregunta",
    arenaCompleted: "¡Evaluación de Arena Completada!",
    assessmentStats: "Registraste {correct} respuestas correctas de {total} parámetros evaluados.",
    masteryMessage: "¡Dominio absoluto! Respondiste cada pregunta a la perfección. ¡Mantén esa racha de estudio impecable!",
    goodBaselineMessage: "¡Excelente trabajo! Has establecido una base de comprensión sólida. ¡Sigue practicando para alcanzar la perfección!",
    tryAgainMessage: "¡Buen intento! Leer lecturas y diapositivas te ayudará a reforzar la memoria de conceptos. ¡Intenta generar otro juego de práctica!",
    retryQuizBtn: "Reintentar Cuestionario",
    backToQuizzesBtn: "Volver a Cuestionarios",
    quitConfirm: "¿Salir del cuestionario? Se perderá el progreso de esta sesión.",
    deleteBtn: "Eliminar",
    generatingQuizBtn: "Generando Cuestionario...",
    generateQuizBtnText: "Generar Cuestionario",
    ofLabel: "de",
    quizTypeTitle: "Formato de Pregunta",
    multipleChoiceLabel: "Opción Múltiple",
    typedLabel: "Respuesta Escrita",
    typedInputPlaceholder: "Escribe tu respuesta aquí...",
    typedCheckEmpty: "¡Por favor escribe una respuesta primero!",
    correctTypedLabel: "✓ RESPUESTA CORRECTA",
    incorrectTypedLabel: "✗ RESPUESTA INCORRECTA",
    expectedAnswerLabel: "Respuesta Esperada",
    yourAnswerLabel: "Tu Respuesta"
  },
  zh: {
    quizLengthTitle: "测验题目数量",
    difficultyTitle: "难度选择",
    noMaterialsQuizWarning: "尚未上传任何资料。StudySync AI 将根据您的学科详情直接生成一份测试！",
    availableQuizzesTitle: "可用测验列表",
    noQuizzesTitle: "尚未生成任何测验",
    noQuizzesDesc: "调整左侧的选项参数并点击“生成练习测试”按钮以构建一门评估套题。",
    practiceQuizTitle: "实践测验",
    startArena: "开始测评",
    quitArena: "退出测评",
    questionLabel: "问题",
    correctClarification: "✓ 回答正确",
    coreDiscovery: "✗ 核心解析",
    checkAnswerBtn: "检查答案",
    finishQuizBtn: "完成测验",
    nextQuestionBtn: "下一题",
    arenaCompleted: "测评已完成！",
    assessmentStats: "您在评估的 {total} 道题目中答对了 {correct} 道题。",
    masteryMessage: "绝对掌握！您完美地回答了每一个问题。请继续保持完美状态！",
    goodBaselineMessage: "非常棒！您已经建立了扎实的基础。继续练习，力求完美！",
    tryAgainMessage: "尝试得不错！阅读授课讲义和教科书段落会有助于修补概念记忆。尝试再生成一个自定义测验吧！",
    retryQuizBtn: "重新测试",
    backToQuizzesBtn: "返回测验列表",
    quitConfirm: "确认退出测验吗？本次会话的答题进度将会丢失。",
    deleteBtn: "删除",
    generatingQuizBtn: "正在生成测验...",
    generateQuizBtnText: "生成测验",
    ofLabel: "/",
    quizTypeTitle: "题目格式",
    multipleChoiceLabel: "单项选择题",
    typedLabel: "拼写/简答题",
    typedInputPlaceholder: "在此输入您的答案...",
    typedCheckEmpty: "请先输入答案！",
    correctTypedLabel: "✓ 回答正确",
    incorrectTypedLabel: "✗ 回答错误",
    expectedAnswerLabel: "参考答案",
    yourAnswerLabel: "您的答案"
  },
  fr: {
    quizLengthTitle: "Longueur du Quiz",
    difficultyTitle: "Difficulté",
    noMaterialsQuizWarning: "Aucun fichier téléversé. StudySync IA va générer un quiz basé sur la description de votre cours !",
    availableQuizzesTitle: "Quiz Disponibles",
    noQuizzesTitle: "Aucun quiz généré pour l'instant",
    noQuizzesDesc: "Ajustez les paramètres à gauche et cliquez sur \"Générer le Quiz\" pour obtenir un ensemble de questions.",
    practiceQuizTitle: "Quiz d'Entraînement",
    startArena: "Commencer l'Arène",
    quitArena: "Quitter l'Arène",
    questionLabel: "Question",
    correctClarification: "✓ EXPLICATION CORRECTE",
    coreDiscovery: "✗ DÉCOUVERTE CLÉ",
    checkAnswerBtn: "Vérifier la réponse",
    finishQuizBtn: "Terminer le Quiz",
    nextQuestionBtn: "Question Suivante",
    arenaCompleted: "Évaluation de l'Arène Terminée !",
    assessmentStats: "Vous avez enregistré {correct} réponses correctes sur {total} questions évaluées.",
    masteryMessage: "Maîtrise absolue ! Vous avez répondu parfaitement à chaque question. Continuez ainsi !",
    goodBaselineMessage: "Bon travail ! Vous avez établi une base de compréhension solide. Continuez à vous entraîner !",
    tryAgainMessage: "Bon essai ! Relire vos diapositives ou lectures vous aidera à combler les lacunes. Essayez de générer une nouvelle évaluation !",
    retryQuizBtn: "Réessayer le Quiz",
    backToQuizzesBtn: "Retour aux Quiz",
    quitConfirm: "Quitter le quiz ? Votre progression dans cette session sera perdue.",
    deleteBtn: "Supprimer",
    generatingQuizBtn: "Génération du Quiz...",
    generateQuizBtnText: "Générer le Quiz",
    ofLabel: "sur",
    quizTypeTitle: "Format de Question",
    multipleChoiceLabel: "Choix Multiple",
    typedLabel: "Réponse Écrite",
    typedInputPlaceholder: "Saisissez votre réponse ici...",
    typedCheckEmpty: "Veuillez d'abord saisir une réponse !",
    correctTypedLabel: "✓ RÉPONSE CORRECTE",
    incorrectTypedLabel: "✗ RÉPONSE INFORMATIVE",
    expectedAnswerLabel: "Réponse Attendue",
    yourAnswerLabel: "Votre Réponse"
  },
  de: {
    quizLengthTitle: "Fragenanzahl",
    difficultyTitle: "Schwierigkeitsgrad",
    noMaterialsQuizWarning: "Noch keine Dateien hochgeladen. StudySync KI generiert einen Quiz basierend auf Ihren Kursdetails!",
    availableQuizzesTitle: "Verfügbare Quizzes",
    noQuizzesTitle: "Noch keine Quizzes generiert",
    noQuizzesDesc: "Passen Sie die Parameter links an und klicken Sie auf „練習测试“, um ein aktives Quiz-Set zu erstellen.",
    practiceQuizTitle: "Übungs-Quiz",
    startArena: "Arena starten",
    quitArena: "Arena verlassen",
    questionLabel: "Frage",
    correctClarification: "✓ RICHTIGE ERKLÄRUNG",
    coreDiscovery: "✗ KERNENTDECKUNG",
    checkAnswerBtn: "Antwort überprüfen",
    finishQuizBtn: "Quiz beenden",
    nextQuestionBtn: "Nächste Frage",
    arenaCompleted: "Arena-Bewertung abgeschlossen!",
    assessmentStats: "Sie haben {correct} von {total} Fragen richtig beantwortet.",
    masteryMessage: "Absolutes Meisterwerk! Sie haben jede Frage perfekt beantwortet. Machen Sie weiter so!",
    goodBaselineMessage: "Gute Arbeit! Sie haben ein solides Grundverständnis aufgebaut. Üben Sie weiter, um Perfektion zu erreichen!",
    tryAgainMessage: "Guter Versuch! Das Lesen von Vorlesungsnotizen und Textbuchsegmenten hilft Ihnen, Ihr Gedächtnis aufzufrischen. Generieren Sie ein neues Quiz!",
    retryQuizBtn: "Quiz wiederholen",
    backToQuizzesBtn: "Zurück zu Quizzes",
    quitConfirm: "Quiz beenden? Ihr Fortschritt in dieser Sitzung geht verloren.",
    deleteBtn: "Löschen",
    generatingQuizBtn: "Quiz wird generiert...",
    generateQuizBtnText: "Quiz generieren",
    ofLabel: "von",
    quizTypeTitle: "Fragenformat",
    multipleChoiceLabel: "Mehrfachauswahl",
    typedLabel: "Eingetippte Antwort",
    typedInputPlaceholder: "Geben Sie Ihre Antwort ein...",
    typedCheckEmpty: "Bitte geben Sie zuerst eine Antwort ein!",
    correctTypedLabel: "✓ RICHTIGE ANTWORT",
    incorrectTypedLabel: "✗ FALSCHE ANTWORT",
    expectedAnswerLabel: "Erwartete Antwort",
    yourAnswerLabel: "Ihre Antwort"
  }
};

export default function QuizSection({
  course,
  materials,
  quizzes,
  onGenerateQuiz,
  onDeleteQuiz,
  isLoading,
  lang,
}: QuizSectionProps) {
  const [quizLength, setQuizLength] = useState<number>(5);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>("medium");
  const [quizType, setQuizType] = useState<'multiple-choice' | 'typed'>("multiple-choice");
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
  
  // Game state
  const [activeQuiz, setActiveQuiz] = useState<PracticeQuiz | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [typedAnswer, setTypedAnswer] = useState<string>("");
  const [isAnswerChecked, setIsAnswerChecked] = useState<boolean>(false);
  const [correctAnswersCount, setCorrectAnswersCount] = useState<number>(0);
  const [isQuizFinished, setIsQuizFinished] = useState<boolean>(false);

  // Stats arrays to display historical analysis of correct responses
  const [sessionResults, setSessionResults] = useState<{ questionIdx: number; selectedIdx: number; isCorrect: boolean }[]>([]);

  const handleStartQuiz = (quiz: PracticeQuiz) => {
    setActiveQuiz(quiz);
    setCurrentQuestionIdx(0);
    setSelectedOption(null);
    setTypedAnswer("");
    setIsAnswerChecked(false);
    setCorrectAnswersCount(0);
    setIsQuizFinished(false);
    setSessionResults([]);
  };

  const handleCheckAnswer = () => {
    if (!activeQuiz) return;
    const currentQuestion = activeQuiz.questions[currentQuestionIdx];
    const isTyped = currentQuestion.type === "typed" || activeQuiz.quizType === "typed";

    let isCorrect = false;
    if (isTyped) {
      if (!typedAnswer.trim()) return;
      const expected = (currentQuestion.correctAnswerText || "").trim().toLowerCase();
      const actual = typedAnswer.trim().toLowerCase();
      isCorrect = actual === expected;
    } else {
      if (selectedOption === null) return;
      isCorrect = selectedOption === currentQuestion.correctAnswerIndex;
    }
    
    if (isCorrect) {
      setCorrectAnswersCount((prev) => prev + 1);
    }

    setSessionResults((prev) => [
      ...prev,
      { questionIdx: currentQuestionIdx, selectedIdx: isTyped ? -1 : selectedOption!, isCorrect },
    ]);

    setIsAnswerChecked(true);
  };

  const handleNextQuestion = () => {
    if (!activeQuiz) return;
    setSelectedOption(null);
    setTypedAnswer("");
    setIsAnswerChecked(false);
    
    if (currentQuestionIdx + 1 < activeQuiz.questions.length) {
      setCurrentQuestionIdx((prev) => prev + 1);
    } else {
      setIsQuizFinished(true);
    }
  };

  const qt = quizSectionTranslations[lang || "en"];

  const diffLabels: Record<Language, Record<'easy' | 'medium' | 'hard', string>> = {
    en: { easy: "Easy", medium: "Medium", hard: "Hard" },
    es: { easy: "Fácil", medium: "Medio", hard: "Difícil" },
    zh: { easy: "简单", medium: "中等", hard: "困难" },
    fr: { easy: "Facile", medium: "Moyen", hard: "Difficile" },
    de: { easy: "Einfach", medium: "Mittel", hard: "Schwer" }
  };

  const handleFinishAndReset = () => {
    setActiveQuiz(null);
    setIsQuizFinished(false);
  };

  const currentQuestion = activeQuiz ? activeQuiz.questions[currentQuestionIdx] : null;
  const isTyped = currentQuestion ? (currentQuestion.type === "typed" || activeQuiz?.quizType === "typed") : false;
  const currentResult = sessionResults.find((r) => r.questionIdx === currentQuestionIdx);
  const isCurrentCorrect = currentResult?.isCorrect;

  return (
    <div className="space-y-6">
      {/* Quiz Screen controller */}
      {!activeQuiz ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Create Quiz Control Box */}
          <div className="lg:col-span-1 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/40 rounded-bl-[100px] -mr-8 -mt-8 pointer-events-none"></div>
            <div className="space-y-4 relative z-10">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl w-fit shadow-inner">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">Interactive Benchmarking</span>
                <h3 className="text-lg font-display font-extrabold text-slate-900 tracking-tight">{qt.generateQuizBtnText}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-normal font-medium">
                  Create custom interactive assessments from your course materials to benchmark your knowledge retention.
                </p>
                {materials.length === 0 && (
                  <p className="text-[10px] text-amber-600 bg-amber-50/50 border border-amber-100 p-2 rounded-xl font-semibold mt-2.5">
                    {qt.noMaterialsQuizWarning}
                  </p>
                )}
              </div>

              {/* Length selection */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">{qt.quizLengthTitle}</label>
                <div className="grid grid-cols-3 gap-2">
                  {[5, 10, 15].map((num) => (
                    <button
                      key={num}
                      onClick={() => setQuizLength(num)}
                      className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                        quizLength === num
                          ? "border-indigo-600 bg-indigo-50/30 text-indigo-700 ring-1 ring-indigo-600/20"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {num} Qs
                    </button>
                  ))}
                </div>
              </div>

              {/* Difficulty selection */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                    {qt.difficultyTitle}
                  </label>
                  <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border transition-all duration-300 ${
                    difficulty === "easy" 
                      ? "text-emerald-600 bg-emerald-50/50 border-emerald-200" 
                      : difficulty === "medium"
                      ? "text-indigo-600 bg-indigo-50/50 border-indigo-200"
                      : "text-rose-600 bg-rose-50/50 border-rose-200"
                  }`}>
                    {diffLabels[lang || "en"][difficulty]}
                  </span>
                </div>

                <div className="relative pt-4 pb-2 px-1">
                  {/* The Track Line */}
                  <div className="absolute top-[22px] left-3 right-3 h-2 rounded-full bg-slate-100 border border-slate-200 overflow-hidden">
                    {/* Active dynamic filled track with dynamic color depending on difficulty */}
                    <div 
                      className={`h-full transition-all duration-300 ${
                        difficulty === "easy"
                          ? "w-1/12 bg-emerald-500"
                          : difficulty === "medium"
                          ? "w-1/2 bg-indigo-600"
                          : "w-full bg-rose-500"
                      }`}
                    />
                  </div>

                  {/* Tick Dots */}
                  <div className="absolute top-4 left-3 right-3 flex justify-between pointer-events-none">
                    {([0, 1, 2] as const).map((val) => {
                      const diffValues = ["easy", "medium", "hard"] as const;
                      const currentDiffIndex = diffValues.indexOf(difficulty);
                      const isPastOrEqual = val <= currentDiffIndex;
                      const isCurrent = val === currentDiffIndex;
                      return (
                        <div 
                          key={val} 
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                            isCurrent
                              ? difficulty === "easy"
                                ? "bg-emerald-500 border-emerald-500 ring-4 ring-emerald-500/20"
                                : difficulty === "medium"
                                ? "bg-indigo-600 border-indigo-600 ring-4 ring-indigo-500/20"
                                : "bg-rose-500 border-rose-500 ring-4 ring-rose-500/20"
                              : isPastOrEqual
                              ? "bg-white border-slate-300"
                              : "bg-white border-slate-200"
                          }`}
                        />
                      );
                    })}
                  </div>

                  {/* Transparent slider input overlapping the custom styled bar for perfect dragging behavior */}
                  <input
                    type="range"
                    min="0"
                    max="2"
                    step="1"
                    value={["easy", "medium", "hard"].indexOf(difficulty)}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      const diffValues = ["easy", "medium", "hard"] as const;
                      setDifficulty(diffValues[val]);
                    }}
                    className="w-full h-8 opacity-0 cursor-pointer relative z-10"
                    style={{
                      WebkitAppearance: 'none',
                    }}
                  />

                  {/* Labels underneath */}
                  <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1 mt-1 select-none pointer-events-none">
                    <span className={`transition-colors duration-300 ${difficulty === "easy" ? "text-emerald-600 font-extrabold" : ""}`}>{diffLabels[lang || "en"]["easy"]}</span>
                    <span className={`transition-colors duration-300 ${difficulty === "medium" ? "text-indigo-600 font-extrabold" : ""}`}>{diffLabels[lang || "en"]["medium"]}</span>
                    <span className={`transition-colors duration-300 ${difficulty === "hard" ? "text-rose-600 font-extrabold" : ""}`}>{diffLabels[lang || "en"]["hard"]}</span>
                  </div>
                </div>
              </div>

              {/* Quiz Type selection */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">{qt.quizTypeTitle}</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    key="multiple-choice"
                    onClick={() => setQuizType("multiple-choice")}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      quizType === "multiple-choice"
                        ? "border-indigo-600 bg-indigo-50/30 text-indigo-700 ring-1 ring-indigo-600/20"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {qt.multipleChoiceLabel}
                  </button>
                  <button
                    key="typed"
                    onClick={() => setQuizType("typed")}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      quizType === "typed"
                        ? "border-indigo-600 bg-indigo-50/30 text-indigo-700 ring-1 ring-indigo-600/20"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {qt.typedLabel}
                  </button>
                </div>
              </div>

              {/* Grounding Source Materials selection */}
              {materials.length > 0 && (
                <div className="space-y-1.5 pt-1">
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
                  <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1.5 border border-slate-100 rounded-2xl bg-slate-50/30 scrollbar-none">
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
                          <span className="max-w-[100px] truncate">{m.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => onGenerateQuiz(quizLength, difficulty, quizType, selectedFileIds)}
              disabled={isLoading}
              className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md relative z-10"
              id="generate-quiz-btn"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  {qt.generatingQuizBtn}
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  {qt.generateQuizBtnText}
                </>
              )}
            </button>
          </div>

          {/* Previous Quizzes list */}
          <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/20 rounded-bl-[100px] -mr-8 -mt-8 pointer-events-none"></div>
            <h3 className="text-sm font-extrabold text-slate-400 uppercase tracking-wider relative z-10">{qt.availableQuizzesTitle} ({quizzes.length})</h3>

            {quizzes.length === 0 ? (
              <div className="h-48 border border-dashed border-slate-200 rounded-3xl flex flex-col justify-center items-center p-6 text-center bg-white shadow-inner relative z-10">
                <BrainCircuit className="w-8 h-8 text-slate-300 mb-2" />
                <p className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">{qt.noQuizzesTitle}</p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs leading-normal">
                  {qt.noQuizzesDesc}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[350px] overflow-y-auto pr-1 relative z-10 scrollbar-thin">
                {quizzes.map((quiz) => (
                  <div
                    key={quiz.id}
                    className="p-4 border border-slate-200 rounded-2xl bg-white hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between gap-3 group relative overflow-hidden"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black text-slate-400 uppercase font-mono tracking-wider">
                          {new Date(quiz.generatedAt).toLocaleDateString()}
                        </span>
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border uppercase tracking-widest ${
                          quiz.difficulty === "easy"
                            ? "bg-emerald-50 border-emerald-100 text-emerald-600"
                            : quiz.difficulty === "medium"
                            ? "bg-amber-50 border-amber-100 text-amber-600"
                            : "bg-rose-50 border-rose-100 text-rose-600"
                        }`}>
                          {diffLabels[lang || "en"][quiz.difficulty]}
                        </span>
                      </div>
                      <p className="text-sm font-extrabold text-slate-900 mt-2">
                        {qt.practiceQuizTitle} ({quiz.questions.length} Qs)
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-1">
                      <button
                        onClick={() => handleStartQuiz(quiz)}
                        className="text-xs font-extrabold text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5"
                      >
                        {qt.startArena}
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteQuiz(quiz.id)}
                        className="text-[10px] text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity font-extrabold uppercase tracking-wider"
                      >
                        {qt.deleteBtn}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ACTIVE QUIZ PLAYER VIEW - STUNNING HIGH-CONTRAST DARK BENTO GRID BLOCK */
        <div className="max-w-2xl mx-auto bg-slate-900 text-white rounded-3xl border border-slate-800 shadow-xl overflow-hidden relative">
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-bl-[150px] -mr-12 -mt-12 pointer-events-none z-0"></div>

          {/* Header Progress */}
          <div className="px-6 py-5 border-b border-slate-800 bg-slate-950/40 flex items-center justify-between relative z-10">
            <div>
              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Assessment Arena</span>
              <h3 className="text-base font-extrabold mt-0.5">
                {qt.questionLabel} {currentQuestionIdx + 1} {qt.ofLabel} {activeQuiz.questions.length}
              </h3>
            </div>
            
            <button
              onClick={() => {
                if (confirm(qt.quitConfirm)) {
                  handleFinishAndReset();
                }
              }}
              className="text-xs text-slate-400 hover:text-red-400 font-bold transition-colors uppercase tracking-wider"
            >
              {qt.quitArena}
            </button>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-950 h-1.5 relative z-10">
            <div
              className="bg-indigo-500 h-1.5 transition-all duration-300"
              style={{ width: `${((currentQuestionIdx) / activeQuiz.questions.length) * 100}%` }}
            ></div>
          </div>

          {/* Question / Options Form */}
          <AnimatePresence mode="wait">
            {!isQuizFinished ? (
              <motion.div
                key={currentQuestionIdx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-6 space-y-6 relative z-10"
              >
                {/* Question */}
                <p className="text-base font-extrabold leading-relaxed text-slate-100">
                  {activeQuiz.questions[currentQuestionIdx].question}
                </p>

                {/* Choices or typed answer */}
                {!isTyped ? (
                  <div className="space-y-3">
                    {activeQuiz.questions[currentQuestionIdx].options.map((option, idx) => {
                      const isSelected = selectedOption === idx;
                      const isCorrectAnswer = idx === activeQuiz.questions[currentQuestionIdx].correctAnswerIndex;
                      
                      let buttonClass = "border-slate-800 bg-slate-950/20 hover:border-indigo-500/50 hover:bg-slate-850/40 text-slate-300";
                      let badgeClass = "bg-slate-800 text-slate-400 border-slate-700";

                      if (isSelected && !isAnswerChecked) {
                        buttonClass = "border-indigo-500 bg-indigo-950/30 text-white ring-1 ring-indigo-500";
                        badgeClass = "bg-indigo-600 text-white border-indigo-500";
                      } else if (isAnswerChecked) {
                        if (isCorrectAnswer) {
                          buttonClass = "border-emerald-500 bg-emerald-950/30 text-emerald-300 ring-1 ring-emerald-500/40";
                          badgeClass = "bg-emerald-600 text-white border-emerald-500";
                        } else if (isSelected && !isCorrectAnswer) {
                          buttonClass = "border-red-500 bg-red-950/30 text-red-300 ring-1 ring-red-500/40";
                          badgeClass = "bg-red-600 text-white border-red-500";
                        } else {
                          buttonClass = "border-slate-800/50 bg-slate-900/10 text-slate-500 cursor-not-allowed";
                          badgeClass = "bg-slate-950 text-slate-600 border-slate-900";
                        }
                      }

                      return (
                        <button
                          key={idx}
                          onClick={() => !isAnswerChecked && setSelectedOption(idx)}
                          disabled={isAnswerChecked}
                          className={`w-full text-left p-4 rounded-2xl border text-sm font-bold transition-all flex items-center justify-between ${buttonClass}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-xs font-extrabold border ${badgeClass}`}>
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <span>{option}</span>
                          </div>

                          {/* Visual icons on check */}
                          {isAnswerChecked && isCorrectAnswer && (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                          )}
                          {isAnswerChecked && isSelected && !isCorrectAnswer && (
                            <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <input
                      type="text"
                      value={typedAnswer}
                      onChange={(e) => !isAnswerChecked && setTypedAnswer(e.target.value)}
                      disabled={isAnswerChecked}
                      placeholder={qt.typedInputPlaceholder}
                      className={`w-full px-4 py-3 bg-slate-950/40 border rounded-2xl text-sm font-bold text-white placeholder-slate-500 focus:outline-none focus:ring-1 transition-all ${
                        isAnswerChecked
                          ? isCurrentCorrect
                            ? "border-emerald-500 bg-emerald-950/20 text-emerald-300 focus:ring-emerald-500/40"
                            : "border-red-500 bg-red-950/20 text-red-300 focus:ring-red-500/40"
                          : "border-slate-800 hover:border-indigo-500/50 focus:border-indigo-500 focus:ring-indigo-500"
                      }`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !isAnswerChecked && typedAnswer.trim()) {
                          handleCheckAnswer();
                        }
                      }}
                    />

                    {isAnswerChecked && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-bold">
                        <div className="p-3.5 rounded-2xl bg-slate-950/40 border border-slate-800">
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">{qt.yourAnswerLabel}</span>
                          <span className={isCurrentCorrect ? "text-emerald-400" : "text-red-400"}>
                            {typedAnswer || "(Empty)"}
                          </span>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-indigo-950/20 border border-indigo-900/30">
                          <span className="text-[10px] text-indigo-400 uppercase tracking-wider block mb-1">{qt.expectedAnswerLabel}</span>
                          <span className="text-indigo-300">
                            {activeQuiz.questions[currentQuestionIdx].correctAnswerText}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Explanation feedback */}
                <AnimatePresence>
                  {isAnswerChecked && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-4 rounded-2xl border space-y-1.5 ${
                        isCurrentCorrect
                          ? "bg-emerald-950/40 border-emerald-800/80 text-emerald-300"
                          : "bg-red-950/40 border-red-800/80 text-red-300"
                      }`}
                    >
                      <h4 className="text-xs font-black uppercase tracking-widest">
                        {isCurrentCorrect
                          ? qt.correctClarification
                          : qt.coreDiscovery}
                      </h4>
                      <p className="text-xs font-bold leading-relaxed text-slate-200">
                        {activeQuiz.questions[currentQuestionIdx].explanation}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Action buttons */}
                <div className="flex justify-end pt-4 border-t border-slate-800">
                  {!isAnswerChecked ? (
                    <button
                      onClick={handleCheckAnswer}
                      disabled={isTyped ? !typedAnswer.trim() : selectedOption === null}
                      className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md"
                    >
                      {qt.checkAnswerBtn}
                    </button>
                  ) : (
                    <button
                      onClick={handleNextQuestion}
                      className="flex items-center gap-1.5 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md"
                    >
                      {currentQuestionIdx + 1 === activeQuiz.questions.length ? qt.finishQuizBtn : qt.nextQuestionBtn}
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            ) : (
              /* FINAL SCORING SUMMARY DASHBOARD */
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-8 text-center space-y-6 relative z-10"
              >
                <div className="p-4 bg-indigo-950/60 text-indigo-400 border border-indigo-900/50 rounded-2xl w-fit mx-auto shadow-inner">
                  {correctAnswersCount === activeQuiz.questions.length ? (
                    <Trophy className="w-12 h-12 text-yellow-400 animate-bounce" />
                  ) : (
                    <Award className="w-12 h-12" />
                  )}
                </div>

                <div className="space-y-1">
                  <h3 className="text-xl font-extrabold text-white tracking-tight">{qt.arenaCompleted}</h3>
                  <p className="text-xs text-slate-400">
                    {qt.assessmentStats.replace("{correct}", correctAnswersCount.toString()).replace("{total}", activeQuiz.questions.length.toString())}
                  </p>
                </div>

                {/* Score badge big */}
                <div className="inline-block py-4 px-10 bg-slate-950/60 border border-slate-800 rounded-3xl shadow-inner">
                  <span className="text-4xl font-black text-indigo-400 font-mono tracking-tight">
                    {Math.round((correctAnswersCount / activeQuiz.questions.length) * 100)}%
                  </span>
                </div>

                {/* Motivation message */}
                <p className="text-xs text-slate-350 max-w-sm mx-auto leading-relaxed font-bold">
                  {correctAnswersCount === activeQuiz.questions.length
                    ? qt.masteryMessage
                    : correctAnswersCount / activeQuiz.questions.length >= 0.7
                    ? qt.goodBaselineMessage
                    : qt.tryAgainMessage}
                </p>

                <div className="pt-6 border-t border-slate-800 flex justify-center gap-3">
                  <button
                    onClick={() => handleStartQuiz(activeQuiz)}
                    className="flex items-center gap-2 px-5 py-3 border border-indigo-800 text-indigo-400 font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-indigo-950/40 transition-all"
                  >
                    <RefreshCw className="w-4 h-4" />
                    {qt.retryQuizBtn}
                  </button>
                  <button
                    onClick={handleFinishAndReset}
                    className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
                  >
                    {qt.backToQuizzesBtn}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
