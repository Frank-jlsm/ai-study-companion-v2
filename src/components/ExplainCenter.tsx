import React, { useState, useRef, useEffect } from "react";
import { Course, CourseMaterial, ChatMessage } from "../types";
import { Sparkles, Bot, User, RefreshCw, HelpCircle } from "lucide-react";
import { Language } from "../lib/translations";

interface ExplainCenterProps {
  course: Course;
  materials: CourseMaterial[];
  chatHistory: ChatMessage[];
  onSendMessage: (question: string, activeFileIds: string[]) => Promise<void>;
  onClearChats: () => void;
  isLoading: boolean;
  lang: Language;
}

const CONVERSATION_STARTERS_MAP: Record<Language, string[]> = {
  en: [
    "Explain the core terms or concepts of this course.",
    "What is the most difficult topic in these materials and can you break it down?",
    "Check my understanding of the homework/assignment topics.",
    "Give me an active, real-world scenario applying these concepts."
  ],
  es: [
    "Explica los términos o conceptos clave de este curso.",
    "¿Cuál es el tema más difícil en estos materiales y puedes desglosarlo?",
    "Verifica mi comprensión de los temas de la tarea o asignación.",
    "Dame un escenario del mundo real para aplicar estos conceptos."
  ],
  zh: [
    "解释本课程的核心术语或概念。",
    "这些材料中最难的主题是什么？能否帮我拆解一下？",
    "检查我对作业/任务主题的理解。",
    "给我一个应用这些概念的实际真实场景。"
  ],
  fr: [
    "Expliquez les termes ou concepts clés de ce cours.",
    "Quel est le sujet le plus difficile dans ces documents et pouvez-vous le décomposer ?",
    "Vérifiez ma compréhension des sujets de devoirs.",
    "Donnez-moi un scénario réel et actif appliquant ces concepts."
  ],
  de: [
    "Erklären Sie die Kernbegriffe oder Konzepte dieses Kurses.",
    "Was ist das schwierigste Thema in diesen Materialien und können Sie es aufschlüsseln?",
    "Überprüfen Sie mein Verständnis der Hausaufgaben- und Aufgabenthemen.",
    "Geben Sie mir ein aktives, reales Szenario zur Anwendung dieser Konzepte."
  ]
};

const explainTranslations: Record<Language, {
  assistantTitle: string;
  assistantDesc: string;
  clearChat: string;
  groundingContext: string;
  selectAll: string;
  deselectAll: string;
  meetPartner: string;
  meetPartnerDesc: string;
  databaseTipTitle: string;
  databaseTipDesc: string;
  placeholderWithFiles: string;
  placeholderNoFiles: string;
  sendBtn: string;
}> = {
  en: {
    assistantTitle: "AI Study Assistant",
    assistantDesc: "Context-aware clarifications grounded in your coursework",
    clearChat: "Clear Chat",
    groundingContext: "Grounding Context:",
    selectAll: "Select All Files",
    deselectAll: "Deselect All",
    meetPartner: "Meet your Study Partner",
    meetPartnerDesc: "Ask questions about lecture formulas, key parameters, or assignments. The AI assistant reviews your grounding context and provides structured answers.",
    databaseTipTitle: "Database Tip:",
    databaseTipDesc: "Upload materials in the Files tab first so the study partner can review custom parameters!",
    placeholderWithFiles: "Ask about your uploaded files...",
    placeholderNoFiles: "Ask your tutor anything...",
    sendBtn: "Send",
  },
  es: {
    assistantTitle: "Asistente de Estudio IA",
    assistantDesc: "Aclaraciones basadas en el contexto de tus cursos",
    clearChat: "Limpiar chat",
    groundingContext: "Contexto de base:",
    selectAll: "Seleccionar todos los archivos",
    deselectAll: "Deseleccionar todo",
    meetPartner: "Conoce a tu compañero de estudio",
    meetPartnerDesc: "Haz preguntas sobre fórmulas de clase, parámetros clave o tareas. El asistente de IA revisa tu contexto de base y ofrece respuestas estructuradas.",
    databaseTipTitle: "Consejo de Base de Datos:",
    databaseTipDesc: "¡Sube materiales en la pestaña de Archivos primero para que el compañero de estudio pueda revisar los parámetros personalizados!",
    placeholderWithFiles: "Pregunta sobre tus archivos subidos...",
    placeholderNoFiles: "Pregúntale cualquier cosa a tu tutor...",
    sendBtn: "Enviar",
  },
  zh: {
    assistantTitle: "AI 学习助手",
    assistantDesc: "基于您的课程内容提供上下文感知解答",
    clearChat: "清空聊天记录",
    groundingContext: "背景上下文：",
    selectAll: "选择所有文件",
    deselectAll: "取消全选",
    meetPartner: "结识您的学伴",
    meetPartnerDesc: "询问有关授课公式、关键参数 or 作业的问题。AI 助手会审视您提供的背景上下文，并给出结构化的回答。",
    databaseTipTitle: "数据库提示：",
    databaseTipDesc: "先在“文件”标签页中上传资料，以便学伴能查阅您的自定义参数！",
    placeholderWithFiles: "针对您上传的文件提问...",
    placeholderNoFiles: "向您的导师提问任何问题...",
    sendBtn: "发送",
  },
  fr: {
    assistantTitle: "Assistant d'étude IA",
    assistantDesc: "Clarifications adaptées au contexte de vos cours",
    clearChat: "Effacer la discussion",
    groundingContext: "Contexte de base :",
    selectAll: "Sélectionner tous les fichiers",
    deselectAll: "Désélectionner tout",
    meetPartner: "Rencontrez votre partenaire d'étude",
    meetPartnerDesc: "Posez des questions sur les formules de cours, les paramètres clés ou les devoirs. L'assistant IA examine votre contexte et fournit des réponses structurées.",
    databaseTipTitle: "Conseil Base de données :",
    databaseTipDesc: "Téléversez d'abord vos documents dans l'onglet Fichiers afin que le partenaire d'étude puisse analyser les paramètres personnalisés !",
    placeholderWithFiles: "Posez des questions sur vos fichiers téléversés...",
    placeholderNoFiles: "Demandez n'importe quoi à votre tuteur...",
    sendBtn: "Envoyer",
  },
  de: {
    assistantTitle: "KI-Lernassistent",
    assistantDesc: "Kontextbewusste Erklärungen basierend auf Ihren Kursmaterialien",
    clearChat: "Chat löschen",
    groundingContext: "Hintergrundkontext:",
    selectAll: "Alle Dateien auswählen",
    deselectAll: "Auswahl aufheben",
    meetPartner: "Lernen Sie Ihren Lernpartner kennen",
    meetPartnerDesc: "Stellen Sie Fragen zu Vorlesungsformeln, Schlüsselparametern oder Aufgaben. Der KI-Assistent prüft Ihren Hintergrundkontext und liefert strukturierte Antworten.",
    databaseTipTitle: "Datenbank-Tipp:",
    databaseTipDesc: "Laden Sie zuerst Materialien auf der Registerkarte Dateien hoch, damit der Lernpartner die benutzerdefinierten Parameter überprüfen kann!",
    placeholderWithFiles: "Fragen Sie zu Ihren hochgeladenen Dateien...",
    placeholderNoFiles: "Fragen Sie Ihren Tutor alles...",
    sendBtn: "Senden",
  }
};

// Light-weight, high-performance, and safe markdown-to-HTML parser
function renderMarkdown(md: string): string {
  if (!md) return "";

  let html = md;

  // Escape HTML tags to prevent XSS
  html = html
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Code blocks
  html = html.replace(/```([\s\S]*?)```/g, (match, code) => {
    return `<pre><code class="font-mono text-xs block whitespace-pre overflow-x-auto">${code.trim()}</code></pre>`;
  });

  // Inline code
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");

  // Headers (Order is important!)
  html = html.replace(/^### (.*$)/gim, "<h3>$1</h3>");
  html = html.replace(/^## (.*$)/gim, "<h2>$1</h2>");
  html = html.replace(/^# (.*$)/gim, "<h1>$1</h1>");

  // Bullet points
  // Match lines starting with - or * and wrap them
  let inList = false;
  const lines = html.split("\n");
  const processedLines = lines.map((line) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      const content = trimmed.substring(2);
      let res = "";
      if (!inList) {
        inList = true;
        res += '<ul class="list-disc pl-5 mb-2">';
      }
      res += `<li>${content}</li>`;
      return res;
    } else {
      let res = "";
      if (inList) {
        inList = false;
        res += "</ul>";
      }
      return res + line;
    }
  });
  if (inList) {
    processedLines.push("</ul>");
  }
  html = processedLines.join("\n");

  // Ordered lists
  let inOrderedList = false;
  const olLines = html.split("\n");
  const olProcessed = olLines.map((line) => {
    const trimmed = line.trim();
    const match = trimmed.match(/^(\d+)\.\s(.*)$/);
    if (match) {
      const content = match[2];
      let res = "";
      if (!inOrderedList) {
        inOrderedList = true;
        res += '<ol class="list-decimal pl-5 mb-2">';
      }
      res += `<li>${content}</li>`;
      return res;
    } else {
      let res = "";
      if (inOrderedList) {
        inOrderedList = false;
        res += "</ol>";
      }
      return res + line;
    }
  });
  if (inOrderedList) {
    olProcessed.push("</ol>");
  }
  html = olProcessed.join("\n");

  // Bold
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

  // Paragraphs
  html = html
    .split(/\n{2,}/)
    .map((p) => {
      p = p.trim();
      if (p.startsWith("<h") || p.startsWith("<pre") || p.startsWith("<ul") || p.startsWith("<ol")) {
        return p;
      }
      return `<p>${p.replace(/\n/g, "<br />")}</p>`;
    })
    .join("\n");

  return html;
}

export default function ExplainCenter({
  course,
  materials,
  chatHistory,
  onSendMessage,
  onClearChats,
  isLoading,
  lang,
}: ExplainCenterProps) {
  const [question, setQuestion] = useState("");
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const et = explainTranslations[lang || "en"];
  const starters = CONVERSATION_STARTERS_MAP[lang || "en"];

  // Auto-select all files when files are updated
  useEffect(() => {
    if (materials.length > 0 && selectedFileIds.length === 0) {
      setSelectedFileIds(materials.map((m) => m.id));
    }
  }, [materials]);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isLoading]);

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

  const handleSend = async (textToSend?: string) => {
    const finalQuestion = textToSend || question;
    if (!finalQuestion.trim() || isLoading) return;

    setQuestion("");
    await onSendMessage(finalQuestion.trim(), selectedFileIds);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm relative">
      {/* Playful background design element like the Design HTML */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/40 rounded-bl-[100px] -mr-8 -mt-8 pointer-events-none z-0"></div>

      {/* Explain Header */}
      <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/50 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl shadow-sm border border-indigo-100/30">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>
              <h2 className="text-sm font-bold text-slate-950 uppercase tracking-wider">{et.assistantTitle}</h2>
            </div>
            <p className="text-xs text-slate-500 font-medium">{et.assistantDesc}</p>
          </div>
        </div>
        
        {chatHistory.length > 0 && (
          <button
            onClick={onClearChats}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:border-red-200 hover:bg-red-50 text-slate-500 hover:text-red-600 text-xs font-bold rounded-lg transition-all"
            id="clear-chat-btn"
          >
            <RefreshCw className="w-3 h-3" />
            {et.clearChat}
          </button>
        )}
      </div>

      {/* Select Course Materials context banner */}
      {materials.length > 0 && (
        <div className="px-6 py-3 border-b border-slate-200 bg-slate-50/20 flex flex-wrap items-center gap-2.5 relative z-10">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider shrink-0">{et.groundingContext}</span>
          <button
            onClick={handleToggleAllFiles}
            className="text-[10px] font-bold text-indigo-600 hover:underline shrink-0"
          >
            {selectedFileIds.length === materials.length ? et.deselectAll : et.selectAll}
          </button>
          <div className="flex flex-wrap gap-1.5 items-center">
            {materials.map((m) => {
              const isSelected = selectedFileIds.includes(m.id);
              return (
                <button
                  key={m.id}
                  onClick={() => handleToggleFile(m.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all ${
                    isSelected
                      ? "bg-indigo-50 text-indigo-700 border-indigo-200/80"
                      : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {isSelected ? (
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600"></span>
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                  )}
                  <span className="max-w-[120px] truncate">{m.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Chat Messages Sandbox */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 min-h-0 bg-slate-50/30 relative z-10">
        {chatHistory.length === 0 ? (
          <div className="h-full flex flex-col justify-center items-center py-10 max-w-lg mx-auto text-center">
            <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full mb-4 shadow-sm">
              <Bot className="w-10 h-10 animate-bounce" />
            </div>
            <h3 className="text-lg font-display font-extrabold text-slate-900 tracking-tight">{et.meetPartner}</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              {et.meetPartnerDesc}
            </p>

            {materials.length === 0 && (
              <div className="mt-4 p-3.5 bg-amber-50 border border-amber-100 rounded-2xl flex items-start gap-2.5 text-left text-xs text-slate-700 font-medium leading-normal">
                <HelpCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                <span>
                  <strong>{et.databaseTipTitle}</strong> {et.databaseTipDesc}
                </span>
              </div>
            )}

            {/* Starter Prompts */}
            <div className="grid grid-cols-1 gap-2.5 w-full mt-6">
              {starters.map((starter, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(starter)}
                  className="p-3.5 bg-white hover:bg-indigo-50/20 border border-slate-200 hover:border-indigo-200 rounded-2xl text-left text-xs font-bold text-slate-700 hover:text-indigo-900 transition-all shadow-sm"
                >
                  <span className="text-indigo-500 mr-2">◈</span> {starter}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {chatHistory.map((msg) => {
              const isAi = msg.role === "assistant";
              return (
                <div key={msg.id} className={`flex gap-4 ${isAi ? "" : "flex-row-reverse"}`}>
                  <div
                    className={`p-2 rounded-xl shrink-0 h-10 w-10 flex items-center justify-center border font-bold text-sm ${
                      isAi
                        ? "bg-indigo-100 border-indigo-200 text-indigo-600"
                        : "bg-slate-200 border-slate-300 text-slate-700"
                    }`}
                  >
                    {isAi ? "AI" : "ME"}
                  </div>

                  <div className={`flex flex-col max-w-[80%] ${isAi ? "items-start" : "items-end"}`}>
                    {isAi ? (
                      <div
                        className="p-4 rounded-2xl shadow-sm text-sm leading-relaxed bg-white border border-slate-200 text-slate-800 markdown-body rounded-tl-none"
                        dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }}
                      />
                    ) : (
                      <div
                        className="p-4 rounded-2xl shadow-sm text-sm leading-relaxed bg-indigo-600 text-white rounded-tr-none shadow-md"
                      >
                        {msg.content}
                      </div>
                    )}
                    <span className="text-[10px] text-slate-400 font-bold mt-1 px-1">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex gap-4">
                <div className="p-2 rounded-xl shrink-0 h-10 w-10 flex items-center justify-center border bg-indigo-100 border-indigo-200 text-indigo-600 font-bold text-sm">
                  AI
                </div>
                <div className="bg-white border border-slate-200 shadow-sm p-4 rounded-2xl rounded-tl-none flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                  <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                  <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        )}
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-4 border-t border-slate-200 bg-white flex items-center gap-3 relative z-10"
      >
        <input
          type="text"
          placeholder={
            materials.length > 0
              ? `${et.placeholderWithFiles.replace("{count}", selectedFileIds.length.toString())}`
              : et.placeholderNoFiles
          }
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={isLoading}
          className="flex-1 px-4 py-3 bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm text-slate-800 font-medium disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!question.trim() || isLoading}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-md transition-all shrink-0"
          title="Send message"
        >
          {et.sendBtn}
        </button>
      </form>
    </div>
  );
}
