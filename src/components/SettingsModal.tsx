import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, 
  GraduationCap, 
  Calendar, 
  Languages, 
  Lock, 
  Check, 
  Sparkles, 
  User, 
  CheckCircle,
  Eye,
  EyeOff
} from "lucide-react";
import { UserAccount } from "../types";
import { translations, Language } from "../lib/translations";

interface SettingsModalProps {
  currentUser: UserAccount;
  lang: Language;
  onClose: () => void;
  onSave: (updatedUser: UserAccount) => Promise<void>;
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

const LANGUAGE_LABELS: Record<Language, string> = {
  en: "English",
  es: "Español",
  zh: "中文",
  fr: "Français",
  de: "Deutsch"
};

export default function SettingsModal({ 
  currentUser, 
  lang: initialLang, 
  onClose, 
  onSave 
}: SettingsModalProps) {
  const [activeLang, setActiveLang] = useState<Language>(initialLang);
  const [selectedGrade, setSelectedGrade] = useState(currentUser.grade);
  const [selectedSemester, setSelectedSemester] = useState(currentUser.semester);
  const [customSemester, setCustomSemester] = useState("");
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const t = translations[activeLang];
  const GRADES = GRADES_MAP[activeLang] || GRADES_MAP.en;
  const SEMESTERS = SEMESTERS_MAP[activeLang] || SEMESTERS_MAP.en;

  // Sync / initialize localized grade and semester selections
  useEffect(() => {
    // If grade is not in current language list, map it from English
    if (currentUser.grade && !GRADES.includes(currentUser.grade)) {
      // Look up index in any of the maps
      let index = -1;
      for (const l of Object.keys(GRADES_MAP) as Language[]) {
        const idx = GRADES_MAP[l].indexOf(currentUser.grade);
        if (idx !== -1) {
          index = idx;
          break;
        }
      }
      if (index !== -1 && GRADES[index]) {
        setSelectedGrade(GRADES[index]);
      }
    }

    // Map semester as well
    if (currentUser.semester && !SEMESTERS.includes(currentUser.semester)) {
      let index = -1;
      for (const l of Object.keys(SEMESTERS_MAP) as Language[]) {
        const idx = SEMESTERS_MAP[l].indexOf(currentUser.semester);
        if (idx !== -1) {
          index = idx;
          break;
        }
      }
      if (index !== -1 && SEMESTERS[index]) {
        setSelectedSemester(SEMESTERS[index]);
        setShowCustomInput(false);
      } else {
        setCustomSemester(currentUser.semester);
        setShowCustomInput(true);
      }
    }
  }, [activeLang, currentUser.grade, currentUser.semester]);

  const handleLanguageToggle = (targetLang: Language) => {
    // Before switching, map the current selections to the target language so the user doesn't lose selections
    const currentGradeIndex = GRADES.indexOf(selectedGrade);
    const currentSemIndex = SEMESTERS.indexOf(selectedSemester);

    setActiveLang(targetLang);

    const targetGrades = GRADES_MAP[targetLang] || GRADES_MAP.en;
    const targetSemesters = SEMESTERS_MAP[targetLang] || SEMESTERS_MAP.en;

    if (currentGradeIndex !== -1 && targetGrades[currentGradeIndex]) {
      setSelectedGrade(targetGrades[currentGradeIndex]);
    }
    if (!showCustomInput && currentSemIndex !== -1 && targetSemesters[currentSemIndex]) {
      setSelectedSemester(targetSemesters[currentSemIndex]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const finalSemester = showCustomInput ? customSemester.trim() : selectedSemester;
    if (!selectedGrade || !finalSemester) {
      setIsSaving(false);
      return;
    }

    const updatedUser: UserAccount = {
      ...currentUser,
      grade: selectedGrade,
      semester: finalSemester,
      language: activeLang,
      passwordHash: newPassword.trim() ? newPassword.trim() : currentUser.passwordHash
    };

    try {
      await onSave(updatedUser);
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        onClose();
      }, 1500);
    } catch (err) {
      console.error(err);
      alert("Error saving settings");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-50 p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden relative flex flex-col"
        id="settings-modal-card"
      >
        {/* Header section */}
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-start justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] font-extrabold uppercase tracking-wider mb-2">
              <Sparkles className="w-3 h-3" />
              {t.brand}
            </div>
            <h2 className="text-xl font-display font-extrabold text-slate-800 tracking-tight" id="settings-title">
              {t.settingsTitle}
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-1">
              {t.settingsDesc}
            </p>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:bg-white hover:text-slate-700 transition-all border border-transparent hover:border-slate-200 shadow-sm"
            id="close-settings-btn"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto max-h-[65vh]">
          {/* Section 1: Language */}
          <div className="space-y-3">
            <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5 text-indigo-500" />
              {t.selectLanguage}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {(Object.keys(LANGUAGE_LABELS) as Language[]).map((langKey) => {
                const isSelected = activeLang === langKey;
                return (
                  <button
                    key={langKey}
                    type="button"
                    onClick={() => handleLanguageToggle(langKey)}
                    className={`flex items-center justify-between p-3 rounded-2xl border text-xs font-bold transition-all ${
                      isSelected 
                        ? "bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm" 
                        : "bg-white border-slate-200/80 hover:border-slate-300 text-slate-700"
                    }`}
                  >
                    <span>{LANGUAGE_LABELS[langKey]}</span>
                    {isSelected && (
                      <div className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Profile Details (Academic Year & Semester) */}
          <div className="space-y-4 pt-2 border-t border-slate-100">
            <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-indigo-500" />
              {t.profileDetails}
            </label>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Academic Year select */}
              <div className="space-y-1.5">
                <span className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">{t.selectYear}</span>
                <div className="relative">
                  <select
                    value={selectedGrade}
                    onChange={(e) => setSelectedGrade(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-xs font-semibold text-slate-800"
                    id="settings-grade-select"
                  >
                    {GRADES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Semester select */}
              <div className="space-y-1.5">
                <span className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">{t.selectPeriod}</span>
                <select
                  value={showCustomInput ? "custom" : selectedSemester}
                  onChange={(e) => {
                    if (e.target.value === "custom") {
                      setShowCustomInput(true);
                    } else {
                      setShowCustomInput(false);
                      setSelectedSemester(e.target.value);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-xs font-semibold text-slate-800"
                  id="settings-semester-select"
                >
                  {SEMESTERS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                  <option value="custom">{t.custom}</option>
                </select>
              </div>
            </div>

            {/* Custom Semester text input */}
            <AnimatePresence>
              {showCustomInput && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-1.5 overflow-hidden"
                >
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t.custom}</span>
                  <input
                    type="text"
                    value={customSemester}
                    onChange={(e) => setCustomSemester(e.target.value)}
                    placeholder={activeLang === "es" ? "ej. Semestre 1" : activeLang === "zh" ? "例如：第一学期" : activeLang === "fr" ? "ex. Semestre 1" : activeLang === "de" ? "z.B. 1. Semester" : "e.g. Semester 1"}
                    className="w-full px-3.5 py-2.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-xl text-xs font-semibold placeholder:text-slate-400 text-slate-800"
                    maxLength={30}
                    required={showCustomInput}
                    id="settings-custom-semester-input"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Section 3: Credentials (Security) */}
          <div className="space-y-4 pt-2 border-t border-slate-100">
            <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-indigo-500" />
              {t.password}
            </label>

            {/* Read-only Username banner */}
            <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200/60 rounded-2xl">
              <div className="w-8 h-8 rounded-full bg-slate-200/85 flex items-center justify-center text-slate-600 shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div className="overflow-hidden">
                <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest leading-none">Logged In As</p>
                <p className="text-xs font-bold text-slate-700 leading-none mt-1 truncate">{currentUser.username}</p>
              </div>
              <div className="ml-auto px-2 py-0.5 rounded-md bg-slate-200/50 border border-slate-300/35 flex items-center gap-1 text-[8px] font-black text-slate-500 uppercase tracking-wider">
                <Lock className="w-2.5 h-2.5" />
                Locked
              </div>
            </div>

            {/* New Password optional input */}
            <div className="space-y-1.5">
              <span className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                {t.newPasswordOptional}
              </span>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-3.5 pr-10 py-2.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-xl text-xs font-semibold placeholder:text-slate-300 text-slate-800"
                  id="settings-password-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-md"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Action buttons footer inside modal */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 transition-all text-xs font-bold rounded-xl active:scale-95 disabled:opacity-50"
              id="cancel-settings-btn-bottom"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={isSaving || saveSuccess}
              className="px-5 py-2 bg-indigo-650 hover:bg-indigo-700 text-white transition-all text-xs font-bold rounded-xl active:scale-95 flex items-center gap-1.5 shadow-md shadow-indigo-200 disabled:opacity-50"
              id="save-settings-btn-bottom"
            >
              {isSaving ? (
                <div className="w-3.5 h-3.5 border-2 border-white/35 border-t-white rounded-full animate-spin"></div>
              ) : saveSuccess ? (
                <CheckCircle className="w-3.5 h-3.5 text-emerald-300" />
              ) : null}
              {saveSuccess ? t.settingsSuccess : t.saveChanges}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
