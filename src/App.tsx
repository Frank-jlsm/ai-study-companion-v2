import React, { useState, useEffect } from "react";
import { Course, CourseMaterial, CourseSummary, PracticeQuiz, ChatMessage, UserAccount, ActiveExtraction, MaterialCategory } from "./types";
import { dbService } from "./lib/db";
import Sidebar from "./components/Sidebar";
import UploadSection from "./components/UploadSection";
import ExplainCenter from "./components/ExplainCenter";
import Summarizer from "./components/Summarizer";
import QuizSection from "./components/QuizSection";
import AILab from "./components/AILab";
import OnboardingModal from "./components/OnboardingModal";
import LoginModal from "./components/LoginModal";
import SettingsModal from "./components/SettingsModal";
import { FileText, Sparkles, BookMarked, BrainCircuit, GraduationCap, ArrowRight, BookOpen, Beaker } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { translations, Language } from "./lib/translations";

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  
  // Year/semester editing and onboarding state
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  // Data lists relative to selected course
  const [materials, setMaterials] = useState<CourseMaterial[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [summary, setSummary] = useState<CourseSummary | null>(null);
  const [quizzes, setQuizzes] = useState<PracticeQuiz[]>([]);

  // Tab navigation
  const [activeTab, setActiveTab] = useState<"materials" | "explain" | "summary" | "quizzes" | "ai-lab">("materials");
  const [activeExtractions, setActiveExtractions] = useState<ActiveExtraction[]>([]);

  // Loading states
  const [isExplaining, setIsExplaining] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isQuizzing, setIsQuizzing] = useState(false);

  // Active language setting
  const [lang, setLang] = useState<Language>("en");
  const t = translations[lang];

  // Load active user session on start
  useEffect(() => {
    async function loadUserSession() {
      const savedUserJson = localStorage.getItem("current_user");
      if (savedUserJson) {
        try {
          const parsed = JSON.parse(savedUserJson);
          const user = await dbService.getUser(parsed.username);
          if (user) {
            setCurrentUser(user);
            setLang((user.language as Language) || "en");
            
            // Load courses for this specific user
            const loadedCourses = await dbService.getCourses(user.username);
            setCourses(loadedCourses);
            if (loadedCourses.length > 0) {
              setSelectedCourse(loadedCourses[0]);
            }
          } else {
            localStorage.removeItem("current_user");
          }
        } catch (e) {
          console.error("Failed to parse user session", e);
        }
      }
      setIsInitializing(false);
    }
    loadUserSession();
  }, []);

  // Sync details when selected course shifts
  useEffect(() => {
    if (!selectedCourse) {
      setMaterials([]);
      setChatHistory([]);
      setSummary(null);
      setQuizzes([]);
      return;
    }

    async function syncCourseDetails() {
      try {
        const [mats, chats, summ, qz] = await Promise.all([
          dbService.getMaterials(selectedCourse.id),
          dbService.getChats(selectedCourse.id),
          dbService.getSummary(selectedCourse.id),
          dbService.getQuizzes(selectedCourse.id),
        ]);

        setMaterials(mats);
        setChatHistory(chats);
        setSummary(summ);
        setQuizzes(qz);
      } catch (error) {
        console.error("Failed to sync course details:", error);
      }
    }

    syncCourseDetails();
  }, [selectedCourse]);

  const handleLoginSuccess = async (user: UserAccount) => {
    setCurrentUser(user);
    setLang((user.language as Language) || "en");
    localStorage.setItem("current_user", JSON.stringify({ username: user.username }));
    
    // Load courses for this specific user
    try {
      const loadedCourses = await dbService.getCourses(user.username);
      setCourses(loadedCourses);
      if (loadedCourses.length > 0) {
        setSelectedCourse(loadedCourses[0]);
      } else {
        setSelectedCourse(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCourses([]);
    setSelectedCourse(null);
    localStorage.removeItem("current_user");
  };

  const handleLanguageChange = async (newLang: Language) => {
    if (!currentUser) return;
    setLang(newLang);
    const updatedUser = { ...currentUser, language: newLang };
    setCurrentUser(updatedUser);
    await dbService.saveUser(updatedUser);
  };

  // Course actions
  const handleCreateCourse = async (name: string, description: string, semester: string) => {
    if (!currentUser) return;

    const newCourse: Course = {
      id: crypto.randomUUID(),
      userId: currentUser.username,
      name,
      description,
      semester: semester || `${currentUser.grade} ${currentUser.semester}`,
      createdAt: Date.now(),
    };

    try {
      await dbService.addCourse(newCourse);
      setCourses((prev) => [...prev, newCourse]);
      setSelectedCourse(newCourse);
      setActiveTab("materials");
    } catch (error) {
      alert("Error creating course: " + error);
    }
  };

  const handleSettingsSave = async (updatedUser: UserAccount) => {
    if (!currentUser) return;
    await dbService.saveUser(updatedUser);
    setCurrentUser(updatedUser);
    setLang(updatedUser.language as Language);
  };

  const handleDeleteCourse = async (id: string) => {
    try {
      await dbService.deleteCourse(id);
      setCourses((prev) => prev.filter((c) => c.id !== id));
      if (selectedCourse?.id === id) {
        const remaining = courses.filter((c) => c.id !== id);
        setSelectedCourse(remaining.length > 0 ? remaining[0] : null);
      }
    } catch (error) {
      alert("Error deleting course: " + error);
    }
  };

  // Material actions
  const handleUploadMaterial = async (rawMat: Omit<CourseMaterial, "id" | "uploadedAt">) => {
    const newMat: CourseMaterial = {
      ...rawMat,
      id: crypto.randomUUID(),
      uploadedAt: Date.now(),
    };

    try {
      await dbService.addMaterial(newMat);
      setMaterials((prev) => [...prev, newMat]);
    } catch (error) {
      alert("Error saving file: " + error);
    }
  };

  const handleStartExtraction = async (file: File, category: MaterialCategory) => {
    if (!selectedCourse) return;

    // Enforce size limit of 100MB to keep base64 and IndexedDB size efficient
    const extractionId = crypto.randomUUID();
    const isText =
      file.type.startsWith("text/") ||
      file.name.endsWith(".txt") ||
      file.name.endsWith(".md") ||
      file.name.endsWith(".json") ||
      file.name.endsWith(".csv");

    const newExtraction: ActiveExtraction = {
      id: extractionId,
      courseId: selectedCourse.id,
      name: file.name,
      type: file.type || (isText ? "text/plain" : "application/octet-stream"),
      category,
      size: file.size,
      status: "reading",
    };

    setActiveExtractions((prev) => [...prev, newExtraction]);

    if (file.size > 100 * 1024 * 1024) {
      const sizeErr = lang === "de"
        ? "ist zu groß. Die maximale Größe beträgt 100 MB."
        : lang === "es"
        ? "es demasiado grande. El tamaño máximo es de 100 MB."
        : lang === "fr"
        ? "est trop grand. La taille maximale est de 100 Mo."
        : lang === "zh"
        ? "文件太大。最大支持 100MB。"
        : "is too large. Max size is 100MB.";

      setActiveExtractions((prev) =>
        prev.map((x) => (x.id === extractionId ? { ...x, status: "error", errorMessage: sizeErr } : x))
      );
      return;
    }

    const fileReader = new FileReader();

    if (isText) {
      fileReader.readAsText(file);
      fileReader.onload = async () => {
        const textContent = fileReader.result as string;
        try {
          setActiveExtractions((prev) =>
            prev.map((x) => (x.id === extractionId ? { ...x, status: "extracting" } : x))
          );

          const newMat: CourseMaterial = {
            id: crypto.randomUUID(),
            courseId: selectedCourse.id,
            name: file.name,
            type: file.type || "text/plain",
            category,
            size: file.size,
            text: textContent,
            uploadedAt: Date.now(),
          };

          await dbService.addMaterial(newMat);
          setMaterials((prev) => [...prev, newMat]);

          setActiveExtractions((prev) =>
            prev.map((x) => (x.id === extractionId ? { ...x, status: "success" } : x))
          );
          setTimeout(() => {
            setActiveExtractions((prev) => prev.filter((x) => x.id !== extractionId));
          }, 3000);
        } catch (err: any) {
          console.error(err);
          setActiveExtractions((prev) =>
            prev.map((x) =>
              x.id === extractionId ? { ...x, status: "error", errorMessage: err.message || "Failed to save file" } : x
            )
          );
        }
      };
      fileReader.onerror = () => {
        setActiveExtractions((prev) =>
          prev.map((x) =>
            x.id === extractionId ? { ...x, status: "error", errorMessage: "Failed to read file contents" } : x
          )
        );
      };
    } else {
      fileReader.readAsDataURL(file);
      fileReader.onload = async () => {
        const dataUrl = fileReader.result as string;
        const base64Content = dataUrl.split(",")[1];

        setActiveExtractions((prev) =>
          prev.map((x) => (x.id === extractionId ? { ...x, status: "extracting" } : x))
        );

        try {
          const response = await fetch("/api/study/extract-text", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              file: {
                name: file.name,
                type: file.type || "application/octet-stream",
                base64: base64Content,
              },
            }),
          });

          if (!response.ok) {
            throw new Error("Failed to extract text from file");
          }

          const data = await response.json();
          const newMat: CourseMaterial = {
            id: crypto.randomUUID(),
            courseId: selectedCourse.id,
            name: file.name,
            type: file.type || "application/octet-stream",
            category,
            size: file.size,
            base64: base64Content,
            text: data.text || undefined,
            uploadedAt: Date.now(),
          };

          await dbService.addMaterial(newMat);
          setMaterials((prev) => [...prev, newMat]);

          setActiveExtractions((prev) =>
            prev.map((x) => (x.id === extractionId ? { ...x, status: "success" } : x))
          );
          setTimeout(() => {
            setActiveExtractions((prev) => prev.filter((x) => x.id !== extractionId));
          }, 3000);
        } catch (err: any) {
          console.error("Extraction failed, falling back to raw upload:", err);
          try {
            const newMat: CourseMaterial = {
              id: crypto.randomUUID(),
              courseId: selectedCourse.id,
              name: file.name,
              type: file.type || "application/octet-stream",
              category,
              size: file.size,
              base64: base64Content,
              uploadedAt: Date.now(),
            };

            await dbService.addMaterial(newMat);
            setMaterials((prev) => [...prev, newMat]);

            setActiveExtractions((prev) =>
              prev.map((x) => (x.id === extractionId ? { ...x, status: "success" } : x))
            );
            setTimeout(() => {
              setActiveExtractions((prev) => prev.filter((x) => x.id !== extractionId));
            }, 3000);
          } catch (fallbackErr: any) {
            setActiveExtractions((prev) =>
              prev.map((x) =>
                x.id === extractionId ? { ...x, status: "error", errorMessage: fallbackErr.message || "Extraction and Fallback failed" } : x
              )
            );
          }
        }
      };
      fileReader.onerror = () => {
        setActiveExtractions((prev) =>
          prev.map((x) =>
            x.id === extractionId ? { ...x, status: "error", errorMessage: "Failed to read binary file" } : x
          )
        );
      };
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    try {
      await dbService.deleteMaterial(id);
      setMaterials((prev) => prev.filter((m) => m.id !== id));
    } catch (error) {
      alert("Error deleting file: " + error);
    }
  };

  const handleReorderMaterials = async (reordered: CourseMaterial[]) => {
    setMaterials(reordered);
    try {
      await dbService.updateMaterialsPositions(reordered);
    } catch (err) {
      console.error("Failed to persist materials order:", err);
    }
  };

  // Explanation Chat action
  const handleSendMessage = async (question: string, activeFileIds: string[]) => {
    if (!selectedCourse) return;

    // Save user chat immediately to IndexedDB & UI
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      courseId: selectedCourse.id,
      role: "user",
      content: question,
      timestamp: Date.now(),
    };

    const updatedHistory = [...chatHistory, userMessage];
    setChatHistory(updatedHistory);
    setIsExplaining(true);

    try {
      await dbService.addChat(userMessage);

      // Select matching grounding files to send to the server
      const groundingFiles = materials
        .filter((m) => activeFileIds.includes(m.id))
        .map((m) => ({
          name: m.name,
          type: m.type,
          category: m.category,
          text: m.text,
          base64: m.text ? undefined : m.base64,
        }));

      const response = await fetch("/api/study/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseName: selectedCourse.name,
          question: question,
          chatHistory: chatHistory.map((h) => ({ role: h.role, content: h.content })),
          files: groundingFiles,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate AI response");
      }

      const data = await response.json();

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        courseId: selectedCourse.id,
        role: "assistant",
        content: data.text,
        timestamp: Date.now(),
      };

      await dbService.addChat(assistantMessage);
      setChatHistory((prev) => [...prev, assistantMessage]);
    } catch (error: any) {
      console.error("AI Explainer Error:", error);
      const errMessage: ChatMessage = {
        id: crypto.randomUUID(),
        courseId: selectedCourse.id,
        role: "assistant",
        content: `Error: ${error.message || "An unexpected error occurred. Please verify your Gemini API key in Secrets."}`,
        timestamp: Date.now(),
      };
      setChatHistory((prev) => [...prev, errMessage]);
    } finally {
      setIsExplaining(false);
    }
  };

  const handleClearChats = async () => {
    if (!selectedCourse) return;
    try {
      await dbService.clearChats(selectedCourse.id);
      setChatHistory([]);
    } catch (error) {
      console.error("Failed to clear chat history:", error);
    }
  };

  // Summarize Action
  const handleGenerateSummary = async (selectedFileIds?: string[]) => {
    if (!selectedCourse) return;

    setIsSummarizing(true);
    try {
      const activeMaterials = selectedFileIds
        ? materials.filter((m) => selectedFileIds.includes(m.id))
        : materials;

      // Map materials to server payload format
      const serverFiles = activeMaterials.map((m) => ({
        name: m.name,
        type: m.type,
        category: m.category,
        text: m.text,
        base64: m.text ? undefined : m.base64,
      }));

      const response = await fetch("/api/study/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseName: selectedCourse.name,
          courseDescription: selectedCourse.description,
          files: serverFiles,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate course summary");
      }

      const data = await response.json();

      const generatedSummary: CourseSummary = {
        courseId: selectedCourse.id,
        overview: data.overview || "No overview provided.",
        concepts: data.concepts || [],
        formulaeOrRules: data.formulaeOrRules || [],
        flashcards: data.flashcards || [],
        generatedAt: Date.now(),
      };

      await dbService.saveSummary(generatedSummary);
      setSummary(generatedSummary);
    } catch (error: any) {
      alert("AI Summary Generation Failed: " + (error.message || error));
    } finally {
      setIsSummarizing(false);
    }
  };

  // Quiz Action
  const handleGenerateQuiz = async (
    quizLength: number,
    difficulty: 'easy' | 'medium' | 'hard',
    quizType: 'multiple-choice' | 'typed' = "multiple-choice",
    selectedFileIds?: string[]
  ) => {
    if (!selectedCourse) return;

    setIsQuizzing(true);
    try {
      const activeMaterials = selectedFileIds
        ? materials.filter((m) => selectedFileIds.includes(m.id))
        : materials;

      const serverFiles = activeMaterials.map((m) => ({
        name: m.name,
        type: m.type,
        category: m.category,
        text: m.text,
        base64: m.text ? undefined : m.base64,
      }));

      const response = await fetch("/api/study/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseName: selectedCourse.name,
          courseDescription: selectedCourse.description,
          files: serverFiles,
          quizLength,
          difficulty,
          quizType,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate quiz");
      }

      const questions = await response.json();

      const newQuiz: PracticeQuiz = {
        id: crypto.randomUUID(),
        courseId: selectedCourse.id,
        difficulty,
        quizType,
        questions: questions || [],
        generatedAt: Date.now(),
      };

      await dbService.addQuiz(newQuiz);
      setQuizzes((prev) => [newQuiz, ...prev]);
    } catch (error: any) {
      alert("AI Quiz Generation Failed: " + (error.message || error));
    } finally {
      setIsQuizzing(false);
    }
  };

  const handleDeleteQuiz = async (quizId: string) => {
    try {
      await dbService.deleteQuiz(quizId);
      setQuizzes((prev) => prev.filter((q) => q.id !== quizId));
    } catch (error) {
      alert("Error deleting quiz: " + error);
    }
  };

  if (isInitializing) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin"></div>
          <span className="text-xs font-black text-slate-400 uppercase tracking-widest animate-pulse">Initializing Hub...</span>
        </div>
      </div>
    );
  }

  // Enforce log-in requirement
  if (!currentUser) {
    return <LoginModal onLoginSuccess={handleLoginSuccess} />;
  }

  const userProfileData = {
    grade: currentUser.grade,
    semester: currentUser.semester
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800 antialiased overflow-hidden relative">
      {/* Ambient background animations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <motion.div
          animate={{
            x: [0, 40, -20, 0],
            y: [0, -30, 20, 0],
            scale: [1, 1.1, 0.95, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -top-10 -left-10 w-80 h-80 rounded-full bg-indigo-300/15 blur-3xl"
        />
        <motion.div
          animate={{
            x: [0, -30, 40, 0],
            y: [0, 40, -30, 0],
            scale: [1, 0.9, 1.15, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-1/3 left-1/2 w-[450px] h-[450px] rounded-full bg-sky-200/15 blur-3xl -translate-x-1/2"
        />
        <motion.div
          animate={{
            x: [0, 30, -30, 0],
            y: [0, 45, -20, 0],
            scale: [1, 1.1, 0.9, 1],
          }}
          transition={{
            duration: 22,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -bottom-10 right-10 w-[350px] h-[350px] rounded-full bg-violet-200/15 blur-3xl"
        />
      </div>

      {/* Sidebar Navigation */}
      <Sidebar
        courses={courses}
        selectedCourse={selectedCourse}
        onSelectCourse={setSelectedCourse}
        onCreateCourse={handleCreateCourse}
        onDeleteCourse={handleDeleteCourse}
        materialsCount={materials.length}
        quizzesCount={quizzes.length}
        hasSummary={!!summary}
        userProfile={userProfileData}
        onUpdateProfile={() => setShowEditProfile(true)}
        lang={lang}
        onLanguageChange={handleLanguageChange}
        onLogout={handleLogout}
        onSelectTab={setActiveTab}
      />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative z-10">
        {selectedCourse ? (
          <>
            {/* Top Navigation Bar / Breadcrumb */}
            <header className="h-16 border-b border-slate-200 bg-white px-8 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-600" />
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">{t.workspaceCore}</span>
                <span className="text-xs text-slate-300">/</span>
                <span className="text-sm font-bold text-slate-800 font-display">{selectedCourse.name}</span>
              </div>

              {/* Workspace Navigation Tabs */}
              <div className="flex gap-1.5 bg-slate-100/80 border border-slate-200 p-1 rounded-xl overflow-x-auto max-w-full">
                {[
                  { id: "materials", label: lang === "zh" ? "资料管理" : lang === "es" ? "Archivos" : lang === "fr" ? "Fichiers" : lang === "de" ? "Dateien" : "Files", icon: FileText },
                  { id: "explain", label: lang === "zh" ? "AI 答疑" : lang === "es" ? "Explicador IA" : lang === "fr" ? "Explicateur IA" : lang === "de" ? "KI-Erklärer" : "AI Explainer", icon: Sparkles },
                  { id: "summary", label: lang === "zh" ? "知识卡片" : lang === "es" ? "Resumen" : lang === "fr" ? "Résumé" : lang === "de" ? "Karteikarten" : "Concept Deck", icon: BookMarked },
                  { id: "quizzes", label: lang === "zh" ? "智能测试" : lang === "es" ? "Cuestionario" : lang === "fr" ? "Quiz d'Évaluation" : lang === "de" ? "Wissenstest" : "Quiz Arena", icon: BrainCircuit },
                  { id: "ai-lab", label: lang === "zh" ? "AI 实验室" : lang === "es" ? "Laboratorio IA" : lang === "fr" ? "Labo IA" : lang === "de" ? "KI-Labor" : "AI Lab", icon: Beaker },
                ].map((tab) => {
                  const isActive = activeTab === tab.id;
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        isActive
                          ? "bg-white text-indigo-600 shadow-md border border-slate-200/50"
                          : "text-slate-500 hover:text-slate-900 hover:bg-slate-50/80"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </header>

            {/* Scrollable Workspace Container */}
            <main className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
              <div className="max-w-4xl mx-auto h-full">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.2 }}
                    className="h-full"
                  >
                    {activeTab === "materials" && (
                      <UploadSection
                        course={selectedCourse}
                        materials={materials}
                        onUploadMaterial={handleUploadMaterial}
                        onDeleteMaterial={handleDeleteMaterial}
                        lang={lang}
                        activeExtractions={activeExtractions}
                        onStartExtraction={handleStartExtraction}
                        onReorderMaterials={handleReorderMaterials}
                      />
                    )}

                    {activeTab === "explain" && (
                      <ExplainCenter
                        course={selectedCourse}
                        materials={materials}
                        chatHistory={chatHistory}
                        onSendMessage={handleSendMessage}
                        onClearChats={handleClearChats}
                        isLoading={isExplaining}
                        lang={lang}
                      />
                    )}

                    {activeTab === "summary" && (
                      <Summarizer
                        course={selectedCourse}
                        materials={materials}
                        summary={summary}
                        onGenerateSummary={handleGenerateSummary}
                        isLoading={isSummarizing}
                        lang={lang}
                      />
                    )}

                    {activeTab === "quizzes" && (
                      <QuizSection
                        course={selectedCourse}
                        materials={materials}
                        quizzes={quizzes}
                        onGenerateQuiz={handleGenerateQuiz}
                        onDeleteQuiz={handleDeleteQuiz}
                        isLoading={isQuizzing}
                        lang={lang}
                      />
                    )}

                    {activeTab === "ai-lab" && (
                      <AILab
                        course={selectedCourse}
                        materials={materials}
                        lang={lang}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </main>
          </>
        ) : (
          /* EMPTY STATE (NO SELECTED COURSE) */
          <div className="flex-1 flex flex-col justify-center items-center bg-slate-50 text-center px-4">
            <div className="p-5 bg-indigo-50 text-indigo-600 rounded-2xl mb-5">
              <GraduationCap className="w-12 h-12" />
            </div>
            <h2 className="text-xl font-display font-extrabold text-gray-900 tracking-tight">{t.welcomeTitle}</h2>
            <p className="text-sm text-gray-500 mt-2 max-w-sm">
              {t.welcomeDesc}
            </p>
            <div className="mt-6 p-4 border border-dashed border-gray-200 rounded-xl flex items-center gap-3 bg-white max-w-sm text-left">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
                <ArrowRight className="w-4 h-4 animate-pulse" />
              </div>
              <span className="text-xs text-gray-600 font-semibold leading-relaxed">
                {t.welcomePromptPrefix}<strong>{t.welcomePromptStrong}</strong>{t.welcomePromptSuffix}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Profile Modification & Settings dialog */}
      <AnimatePresence>
        {showEditProfile && (
          <SettingsModal 
            currentUser={currentUser}
            lang={lang}
            onClose={() => setShowEditProfile(false)}
            onSave={handleSettingsSave}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
