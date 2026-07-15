import React, { useState } from "react";
import { GraduationCap, Calendar, Sparkles, X } from "lucide-react";
import { motion } from "motion/react";
import { translations, Language } from "../lib/translations";

interface OnboardingModalProps {
  onComplete: (profile: { grade: string; semester: string }) => void;
  onClose?: () => void;
  initialGrade?: string;
  initialSemester?: string;
  lang?: Language;
}

const GRADES_MAP: Record<Language, string[]> = {
  en: [
    "Grade 9",
    "Grade 10",
    "Grade 11",
    "Grade 12",
    "Undergraduate",
    "Graduate School",
    "Self-Learner"
  ],
  es: [
    "Grado 9",
    "Grado 10",
    "Grado 11",
    "Grado 12",
    "Pregrado",
    "Posgrado",
    "Autodidacta"
  ],
  zh: [
    "九年级",
    "十年级",
    "十一年级",
    "十二年级",
    "本科生",
    "研究生",
    "自学者"
  ],
  fr: [
    "9ème année",
    "10ème année",
    "11ème année",
    "12ème année",
    "Licence / Bachelor",
    "Master / Doctorat",
    "Autodidacte"
  ],
  de: [
    "9. Klasse",
    "10. Klasse",
    "11. Klasse",
    "12. Klasse",
    "Bachelor-Studium",
    "Master-Studium",
    "Selbstlerner"
  ]
};

const SEMESTERS_MAP: Record<Language, string[]> = {
  en: [
    "Semester 1",
    "Semester 2",
    "Semester 3",
    "Term 1",
    "Term 2",
    "Summer Session"
  ],
  es: [
    "Semestre 1",
    "Semestre 2",
    "Semestre 3",
    "Trimestre 1",
    "Trimestre 2",
    "Sesión de Verano"
  ],
  zh: [
    "第一学期",
    "第二学期",
    "第三学期",
    "阶段 1",
    "阶段 2",
    "暑期课程"
  ],
  fr: [
    "Semestre 1",
    "Semestre 2",
    "Semestre 3",
    "Trimestre 1",
    "Trimestre 2",
    "Session d'Été"
  ],
  de: [
    "1. Semester",
    "2. Semester",
    "3. Semester",
    "Termin 1",
    "Termin 2",
    "Sommerkurs"
  ]
};

export default function OnboardingModal({ 
  onComplete, 
  onClose,
  initialGrade = "",
  initialSemester = "",
  lang = "en"
}: OnboardingModalProps) {
  const [selectedGrade, setSelectedGrade] = useState(initialGrade);
  const [selectedSemester, setSelectedSemester] = useState(initialSemester);
  const [customSemester, setCustomSemester] = useState("");
  const [showCustomInput, setShowCustomInput] = useState(false);

  const t = translations[lang];

  const GRADES = GRADES_MAP[lang] || GRADES_MAP.en;
  const SEMESTERS = SEMESTERS_MAP[lang] || SEMESTERS_MAP.en;

  // Auto-correct initial selections if they don't match the localized ones, or fallback
  useState(() => {
    // If we have initial value, check if we need to map or set it
    if (initialGrade && !GRADES.includes(initialGrade)) {
      // Find index in English list and map to active language
      const idx = GRADES_MAP.en.indexOf(initialGrade);
      if (idx !== -1) setSelectedGrade(GRADES[idx]);
    }
    if (initialSemester && !SEMESTERS.includes(initialSemester)) {
      const idx = SEMESTERS_MAP.en.indexOf(initialSemester);
      if (idx !== -1) {
        setSelectedSemester(SEMESTERS[idx]);
      } else {
        // If not in the pre-defined semesters list, it is custom
        setCustomSemester(initialSemester);
        setShowCustomInput(true);
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalSemester = showCustomInput ? customSemester.trim() : selectedSemester;
    if (!selectedGrade || !finalSemester) return;

    onComplete({
      grade: selectedGrade,
      semester: finalSemester,
    });
  };

  const isFormValid = selectedGrade && (showCustomInput ? customSemester.trim() : selectedSemester);

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-50 p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden relative"
      >
        {onClose && (
          <button 
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 p-1.5 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-all border border-transparent hover:border-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Aesthetic design background */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-50/50 rounded-bl-[150px] pointer-events-none -z-10"></div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-2xl w-fit mx-auto shadow-inner border border-indigo-150/45">
              <GraduationCap className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-display font-extrabold text-slate-900 tracking-tight">
              {t.academicHubTitle}
            </h2>
            <p className="text-xs text-slate-500 font-medium max-w-sm mx-auto leading-relaxed">
              {t.onboardingDesc}
            </p>
          </div>

          <div className="space-y-4">
            {/* Grade selection */}
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-indigo-500" />
                {t.selectYear}
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {GRADES.map((grade) => {
                  const isSelected = selectedGrade === grade;
                  return (
                    <button
                      key={grade}
                      type="button"
                      onClick={() => setSelectedGrade(grade)}
                      className={`py-2 px-3 text-xs font-bold rounded-xl border text-center transition-all ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-50/30 text-indigo-700 ring-1 ring-indigo-600/20 shadow-sm"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {grade}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Semester selection */}
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                {t.selectPeriod}
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {SEMESTERS.map((sem) => {
                  const isSelected = selectedSemester === sem && !showCustomInput;
                  return (
                    <button
                      key={sem}
                      type="button"
                      onClick={() => {
                        setSelectedSemester(sem);
                        setShowCustomInput(false);
                      }}
                      className={`py-2 px-3 text-xs font-bold rounded-xl border text-center transition-all ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-50/30 text-indigo-700 ring-1 ring-indigo-600/20 shadow-sm"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {sem}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setShowCustomInput(true)}
                  className={`py-2 px-3 text-xs font-bold rounded-xl border text-center transition-all ${
                    showCustomInput
                      ? "border-indigo-600 bg-indigo-50/30 text-indigo-700 ring-1 ring-indigo-600/20 shadow-sm"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {t.custom}
                </button>
              </div>

              {showCustomInput && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2"
                >
                  <input
                    type="text"
                    value={customSemester}
                    onChange={(e) => setCustomSemester(e.target.value)}
                    placeholder={lang === "es" ? "ej. Semestre 1" : lang === "zh" ? "例如：第一学期" : lang === "fr" ? "ex. Semestre 1" : lang === "de" ? "z.B. 1. Semester" : "e.g. Semester 1"}
                    className="w-full px-3.5 py-2 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-xl text-xs font-semibold placeholder:text-slate-400"
                    maxLength={30}
                    required
                  />
                </motion.div>
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <button
              type="submit"
              disabled={!isFormValid}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md relative z-10"
            >
              <Sparkles className="w-4 h-4" />
              {t.initializeHub}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
