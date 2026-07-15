import React, { useState } from "react";
import { GraduationCap, Lock, User, Sparkles, AlertCircle, Languages } from "lucide-react";
import { motion } from "motion/react";
import { dbService } from "../lib/db";
import { UserAccount } from "../types";
import { translations, Language } from "../lib/translations";

interface LoginModalProps {
  onLoginSuccess: (user: UserAccount) => void;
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

export default function LoginModal({ onLoginSuccess }: LoginModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [lang, setLang] = useState<Language>("en");
  const [grade, setGrade] = useState("Grade 9");
  const [semester, setSemester] = useState("Semester 1");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const t = translations[lang];

  const GRADES_LIST = GRADES_MAP[lang] || GRADES_MAP.en;
  const SEMESTERS_LIST = SEMESTERS_MAP[lang] || SEMESTERS_MAP.en;

  // Sync state if language is changed
  useState(() => {
    setGrade(GRADES_LIST[0]);
    setSemester(SEMESTERS_LIST[0]);
  });

  const handleLanguageChange = (newLang: Language) => {
    setLang(newLang);
    const newGrades = GRADES_MAP[newLang] || GRADES_MAP.en;
    const newSems = SEMESTERS_MAP[newLang] || SEMESTERS_MAP.en;
    setGrade(newGrades[0]);
    setSemester(newSems[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password.trim()) {
      setError(t.fillAllFields);
      return;
    }

    setIsLoading(true);

    try {
      if (isSignUp) {
        // Sign Up Flow
        const existing = await dbService.getUser(username.trim());
        if (existing) {
          setError(t.usernameTaken);
          setIsLoading(false);
          return;
        }

        const newUser: UserAccount = {
          username: username.trim(),
          passwordHash: password, // Simple plain password storage for this workspace context
          grade,
          semester,
          language: lang
        };

        await dbService.saveUser(newUser);
        onLoginSuccess(newUser);
      } else {
        // Log In Flow
        const user = await dbService.getUser(username.trim());
        if (!user || user.passwordHash !== password) {
          setError(t.invalidCredentials);
          setIsLoading(false);
          return;
        }

        onLoginSuccess(user);
      }
    } catch (err) {
      console.error(err);
      setError(t.dbError);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-50 p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden relative"
      >
        {/* Aesthetic design background */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-50/50 rounded-bl-[150px] pointer-events-none -z-10"></div>

        <div className="p-8 space-y-6">
          <div className="text-center space-y-2 relative">
            {/* Language Selector in Corner */}
            <div className="absolute top-0 right-0 flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 text-slate-500 hover:text-slate-800 hover:border-slate-300 transition-all cursor-pointer">
              <Languages className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={lang}
                onChange={(e) => handleLanguageChange(e.target.value as Language)}
                className="text-[10px] font-black uppercase tracking-wider bg-transparent border-none focus:outline-none cursor-pointer"
              >
                <option value="en">English</option>
                <option value="es">Español</option>
                <option value="zh">中文</option>
                <option value="fr">Français</option>
                <option value="de">Deutsch</option>
              </select>
            </div>

            <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-2xl w-fit mx-auto shadow-inner border border-indigo-150/45">
              <GraduationCap className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-display font-black text-slate-900 tracking-tight">
              {t.brand}
            </h2>
            <p className="text-xs text-slate-500 font-bold max-w-xs mx-auto leading-relaxed">
              {t.brandTag}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-800 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Username */}
            <div className="space-y-1">
              <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <User className="w-3 h-3 text-slate-400" />
                {t.username}
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. katarina"
                className="w-full px-3.5 py-2.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-xl text-xs font-bold text-slate-800 placeholder:text-slate-400 shadow-sm"
                required
              />
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <Lock className="w-3 h-3 text-slate-400" />
                {t.password}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-xl text-xs font-bold text-slate-800 placeholder:text-slate-400 shadow-sm"
                required
              />
            </div>

            {/* Additional fields for signup */}
            {isSignUp && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="space-y-4 pt-2 border-t border-slate-100"
              >
                {/* Year Selection */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                    {t.grade}
                  </label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-xl text-xs font-bold text-slate-700 shadow-sm"
                  >
                    {GRADES_LIST.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                {/* Semester Selection */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                    {t.semester}
                  </label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-xl text-xs font-bold text-slate-700 shadow-sm"
                  >
                    {SEMESTERS_LIST.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </motion.div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md relative z-10"
            >
              <Sparkles className="w-4 h-4 animate-pulse" />
              {isSignUp ? t.signup : t.login}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center">
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError("");
              }}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-extrabold"
            >
              {isSignUp ? t.alreadyHaveAccount : t.needAccount}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
