import React, { useState } from "react";
import { Course } from "../types";
import { BookOpen, Plus, Trash2, GraduationCap, Sparkles, BookMarked, BrainCircuit, Calendar, Settings, Filter, LogOut, Languages, Palette, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { translations, Language } from "../lib/translations";

export interface LogoStyle {
  id: string;
  name: string;
  symbol: string;
  bgClass: string;
  textAccentClass: string;
  tagline: string;
  iconName: "sigma" | "brain" | "book" | "grad" | "spark";
}

export const logoStyles: LogoStyle[] = [
  {
    id: "sigma",
    name: "Academic Sigma",
    symbol: "Σ",
    bgClass: "bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-indigo-150/40",
    textAccentClass: "text-indigo-600 decoration-indigo-600",
    tagline: "Your Personal Tutor",
    iconName: "sigma"
  },
  {
    id: "helix",
    name: "AI Study Helix",
    symbol: "helix",
    bgClass: "bg-gradient-to-tr from-emerald-600 to-teal-400 shadow-emerald-150/40",
    textAccentClass: "text-emerald-600 decoration-emerald-600",
    tagline: "AI-Powered Study Core",
    iconName: "brain"
  },
  {
    id: "infinite",
    name: "Infinite Potential",
    symbol: "infinite",
    bgClass: "bg-gradient-to-tr from-rose-500 to-amber-500 shadow-rose-150/40",
    textAccentClass: "text-rose-500 decoration-rose-500",
    tagline: "Endless Learning Journey",
    iconName: "book"
  },
  {
    id: "vanguard",
    name: "Vanguard Crest",
    symbol: "vanguard",
    bgClass: "bg-gradient-to-tr from-blue-700 to-sky-500 shadow-blue-150/40",
    textAccentClass: "text-blue-700 decoration-blue-700",
    tagline: "Elite Academic Suite",
    iconName: "grad"
  },
  {
    id: "cyber",
    name: "Cyber-Spark",
    symbol: "cyber",
    bgClass: "bg-gradient-to-tr from-slate-900 via-slate-800 to-amber-500 shadow-slate-200 border border-slate-700/20",
    textAccentClass: "text-amber-500 decoration-amber-500",
    tagline: "Next-Gen Intelligence",
    iconName: "spark"
  }
];

export function renderLogoIcon(iconName: string, symbol: string) {
  switch (iconName) {
    case "brain":
      return <BrainCircuit className="w-5 h-5 text-white" />;
    case "book":
      return <BookOpen className="w-5 h-5 text-white" />;
    case "grad":
      return <GraduationCap className="w-5 h-5 text-white" />;
    case "spark":
      return <Sparkles className="w-5 h-5 text-amber-300" />;
    default:
      return <span className="font-display font-bold text-lg select-none leading-none">{symbol}</span>;
  }
}

interface SidebarProps {
  courses: Course[];
  selectedCourse: Course | null;
  onSelectCourse: (course: Course) => void;
  onCreateCourse: (name: string, description: string, semester: string) => void;
  onDeleteCourse: (id: string) => void;
  materialsCount?: number;
  quizzesCount?: number;
  hasSummary?: boolean;
  userProfile: { grade: string; semester: string } | null;
  onUpdateProfile: () => void;
  lang?: Language;
  onLanguageChange?: (lang: Language) => void;
  onLogout?: () => void;
  onSelectTab?: (tab: "materials" | "explain" | "summary" | "quizzes" | "ai-lab") => void;
}

export default function Sidebar({
  courses,
  selectedCourse,
  onSelectCourse,
  onCreateCourse,
  onDeleteCourse,
  materialsCount = 0,
  quizzesCount = 0,
  hasSummary = false,
  userProfile,
  onUpdateProfile,
  lang = "en",
  onLanguageChange,
  onLogout,
  onSelectTab,
}: SidebarProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newCourseName, setNewCourseName] = useState("");
  const [newCourseDesc, setNewCourseDesc] = useState("");
  const [newCourseSemester, setNewCourseSemester] = useState("");
  const [selectedSemesterFilter, setSelectedSemesterFilter] = useState("All");
  const [deletingCourseId, setDeletingCourseId] = useState<string | null>(null);

  const [activeLogoIndex, setActiveLogoIndex] = useState<number>(() => {
    const saved = localStorage.getItem("study_sync_logo_idx");
    if (saved !== null) {
      const idx = parseInt(saved, 10);
      if (idx >= 0 && idx < 5) return idx;
    }
    return 0; // Default is Academic Sigma
  });
  const [isLogoSelectorOpen, setIsLogoSelectorOpen] = useState(false);

  const currentLogo = logoStyles[activeLogoIndex];

  const selectLogo = (index: number) => {
    setActiveLogoIndex(index);
    localStorage.setItem("study_sync_logo_idx", index.toString());
  };

  const t = translations[lang];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName.trim()) return;
    
    // Default semester value is the user's current grade + semester, e.g., "Grade 9 Semester 1"
    const defaultSem = userProfile ? `${userProfile.grade} ${userProfile.semester}` : "Grade 9 Semester 1";
    const sem = newCourseSemester.trim() || defaultSem;
    
    onCreateCourse(newCourseName.trim(), newCourseDesc.trim(), sem);
    setNewCourseName("");
    setNewCourseDesc("");
    setNewCourseSemester("");
    setIsCreating(false);
  };

  // Compute a dynamic study progress metrics for the bento indicator
  const progressPercent = Math.min(
    100,
    (materialsCount > 0 ? 30 : 0) +
    (materialsCount > 1 ? 20 : 0) +
    (hasSummary ? 25 : 0) +
    (quizzesCount > 0 ? 25 : 0)
  );

  const completedMilestones = 
    (materialsCount > 0 ? 1 : 0) + 
    (hasSummary ? 1 : 0) + 
    (quizzesCount > 0 ? 1 : 0);

  const filteredCourses = selectedSemesterFilter === "All"
    ? courses
    : courses.filter((c) => c.semester === selectedSemesterFilter);

  return (
    <div className="w-80 border-r border-slate-200 bg-white flex flex-col h-full shrink-0 relative z-10" id="sidebar-container">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-200 flex items-center justify-between" id="sidebar-header">
        <div className="flex items-center gap-3 overflow-hidden">
          <motion.div 
            key={currentLogo.id}
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.25 }}
            className={`w-10 h-10 ${currentLogo.bgClass} rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md shrink-0`}
          >
            {renderLogoIcon(currentLogo.iconName, currentLogo.symbol)}
          </motion.div>
          <div className="overflow-hidden">
            <h1 className="font-display font-extrabold text-lg text-slate-900 tracking-tight leading-none truncate">
              StudySync <span className={`${currentLogo.textAccentClass} underline decoration-2 underline-offset-4`}>AI</span>
            </h1>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mt-0.5 truncate">
              {currentLogo.tagline}
            </span>
          </div>
        </div>

        <button
          onClick={() => setIsLogoSelectorOpen(!isLogoSelectorOpen)}
          className={`p-1.5 rounded-lg border text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all shrink-0 ${
            isLogoSelectorOpen ? "border-indigo-200 bg-indigo-50/50 text-indigo-600" : "border-slate-100"
          }`}
          title="Choose logo design"
          id="btn-choose-logo"
        >
          <Palette className="w-4 h-4" />
        </button>
      </div>

      {/* Collapsible Logo Selector Menu */}
      <AnimatePresence>
        {isLogoSelectorOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden border-b border-slate-150 bg-slate-50/80 backdrop-blur-sm px-5 py-4 space-y-3 shrink-0"
            id="logo-selector-panel"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{t.chooseBrandIdentity}</span>
              <button
                onClick={() => setIsLogoSelectorOpen(false)}
                className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800"
              >
                {t.closeBtn}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {logoStyles.map((style, idx) => (
                <button
                  key={style.id}
                  onClick={() => selectLogo(idx)}
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                    activeLogoIndex === idx
                      ? "bg-white border-indigo-200 shadow-sm ring-2 ring-indigo-600/5"
                      : "bg-white/60 hover:bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 ${style.bgClass} rounded-lg flex items-center justify-center text-white text-sm shadow-sm shrink-0`}>
                      {renderLogoIcon(style.iconName, style.symbol)}
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-800 leading-tight">{style.name}</h4>
                      <p className="text-[9px] text-slate-400 font-medium leading-none mt-0.5">{style.tagline}</p>
                    </div>
                  </div>

                  {activeLogoIndex === idx && (
                    <div className="w-5 h-5 bg-indigo-50 border border-indigo-200 rounded-full flex items-center justify-center text-indigo-600 shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* User Profile Card */}
      {userProfile && (
        <div className="mx-5 mt-4 p-3.5 border border-slate-150 rounded-2xl bg-slate-50 shadow-sm shrink-0 space-y-3" id="user-profile-card">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 shrink-0">
                <GraduationCap className="w-3.5 h-3.5" />
              </div>
              <div className="overflow-hidden">
                <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider leading-none">{t.profileDetails}</p>
                <p className="text-xs font-bold text-slate-800 leading-none mt-1 truncate">{userProfile.grade}</p>
                <p className="text-[10px] text-slate-500 font-bold leading-none mt-1 flex items-center gap-1">
                  <Calendar className="w-2.5 h-2.5 text-slate-400" />
                  {userProfile.semester}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-1">
              <button
                onClick={onUpdateProfile}
                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all shrink-0 shadow-sm"
                title={t.settingsTitle}
                id="edit-profile-btn"
              >
                <Settings className="w-3.5 h-3.5 transition-transform duration-300 hover:rotate-45" />
              </button>
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="p-1 text-slate-400 hover:text-rose-650 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all shrink-0 shadow-sm"
                  title={t.logout}
                  id="logout-btn"
                >
                  <LogOut className="w-3 h-3 text-slate-500 hover:text-rose-600" />
                </button>
              )}
            </div>
          </div>

          {/* Inline Language Selector */}
          {onLanguageChange && (
            <div className="flex items-center justify-between border-t border-slate-200/50 pt-2 text-[10px] text-slate-500">
              <span className="flex items-center gap-1 font-bold uppercase tracking-wider text-slate-400">
                <Languages className="w-3 h-3 text-slate-400" />
                {t.selectLanguage}
              </span>
              <select
                value={lang}
                onChange={(e) => onLanguageChange(e.target.value as Language)}
                className="font-bold text-slate-700 border-none bg-transparent focus:outline-none cursor-pointer uppercase text-[10px]"
                id="language-selector"
              >
                <option value="en">English (EN)</option>
                <option value="es">Español (ES)</option>
                <option value="zh">中文 (ZH)</option>
                <option value="fr">Français (FR)</option>
                <option value="de">Deutsch (DE)</option>
              </select>
            </div>
          )}
        </div>
      )}

      {/* Course List / Add Course */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4" id="course-list-section">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.myCourses}</span>
          <button
            onClick={() => {
              const defaultSem = userProfile ? `${userProfile.grade} ${userProfile.semester}` : "Grade 9 Semester 1";
              setNewCourseSemester(defaultSem);
              setIsCreating(true);
            }}
            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg border border-slate-100 hover:border-indigo-100 transition-all shadow-sm"
            title={t.createCourse}
            id="add-course-btn"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Semester Filter Dropdown */}
        {courses.length > 0 && (
          <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 rounded-xl border border-slate-200/60 shrink-0">
            <Filter className="w-3 h-3 text-slate-400" />
            <select
              value={selectedSemesterFilter}
              onChange={(e) => setSelectedSemesterFilter(e.target.value)}
              className="text-xs font-bold text-slate-600 bg-transparent border-none focus:outline-none cursor-pointer flex-1 py-1"
              id="semester-filter-dropdown"
            >
              <option value="All">{t.allSemesters}</option>
              {Array.from(new Set(courses.map((c) => c.semester).filter(Boolean))).map((sem) => (
                <option key={sem} value={sem}>{sem}</option>
              ))}
            </select>
          </div>
        )}

        {/* Create Course Form */}
        <AnimatePresence>
          {isCreating && (
            <motion.form
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleSubmit}
              className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 shadow-inner"
              id="create-course-form"
            >
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{t.courseName}</label>
                <input
                  type="text"
                  placeholder={t.subjectNamePlaceholder}
                  value={newCourseName}
                  onChange={(e) => setNewCourseName(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-800 font-medium"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{t.courseDesc}</label>
                <textarea
                  placeholder={t.subjectDescPlaceholder}
                  value={newCourseDesc}
                  onChange={(e) => setNewCourseDesc(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-800 h-14 resize-none font-medium"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{t.semester}</label>
                <input
                  type="text"
                  placeholder={t.semesterPlaceholder}
                  value={newCourseSemester}
                  onChange={(e) => setNewCourseSemester(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-800 font-medium"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-3 py-1.5 text-slate-500 hover:bg-slate-200 rounded-lg font-bold transition-colors"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  {t.save}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {filteredCourses.length === 0 ? (
          <div className="text-center py-8 px-4 border border-dashed border-slate-200 rounded-3xl bg-slate-50/50" id="empty-courses-state">
            <BookMarked className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.noCoursesFound}</p>
            <p className="text-[11px] text-slate-500 mt-1">{t.createCourseToBegin}</p>
          </div>
        ) : (
          <div className="space-y-2" id="courses-grid">
            {filteredCourses.map((course) => {
              const isSelected = selectedCourse?.id === course.id;
              return (
                <div
                  key={course.id}
                  id={`course-item-${course.id}`}
                  className={`group relative flex flex-col p-3 rounded-2xl transition-all cursor-pointer border ${
                    isSelected
                      ? "bg-slate-900 text-white border-slate-800 shadow-lg"
                      : "bg-white hover:bg-slate-50 text-slate-700 border-slate-100 hover:border-slate-200 shadow-sm"
                  }`}
                  onClick={() => onSelectCourse(course)}
                >
                  <div className="flex items-start gap-3 overflow-hidden pr-6">
                    <BookOpen className={`w-4 h-4 shrink-0 mt-1.5 ${isSelected ? "text-indigo-400" : "text-slate-400"}`} />
                    <div className="overflow-hidden">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">{t.activeSubject}</span>
                        {course.semester && (
                          <span className={`inline-block text-[8px] font-black px-1.5 py-0.5 rounded-full border leading-none ${
                            isSelected 
                              ? "bg-slate-800 text-indigo-300 border-indigo-900/30" 
                              : "bg-indigo-50 text-indigo-700 border-indigo-100"
                          }`}>
                            {course.semester}
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-bold truncate leading-snug mt-1">{course.name}</p>
                      {course.description && (
                        <p className={`text-xs truncate mt-0.5 text-slate-400`}>
                          {course.description}
                        </p>
                      )}
                    </div>
                  </div>
                  
                   {/* Delete Button / Confirm Dialog */}
                  {deletingCourseId === course.id ? (
                    <div 
                      className={`absolute right-2 top-2 flex items-center gap-1 z-20 p-1.5 rounded-xl border shadow-md transition-all ${
                        isSelected 
                          ? "bg-slate-800 border-slate-700 text-white" 
                          : "bg-white border-slate-200 text-slate-800"
                      }`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteCourse(course.id);
                          setDeletingCourseId(null);
                        }}
                        className="px-2 py-1 text-[10px] font-extrabold uppercase text-white bg-red-500 hover:bg-red-600 rounded-lg transition-all shrink-0"
                      >
                        Delete
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeletingCourseId(null);
                        }}
                        className={`px-2 py-1 text-[10px] font-extrabold uppercase rounded-lg transition-all shrink-0 ${
                          isSelected
                            ? "text-slate-300 bg-slate-700 hover:bg-slate-600"
                            : "text-slate-500 bg-slate-100 hover:bg-slate-200"
                        }`}
                      >
                        {t.cancel}
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeletingCourseId(course.id);
                      }}
                      className={`absolute right-2.5 top-2.5 p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity ${
                        isSelected ? "text-slate-400 hover:text-white hover:bg-slate-800" : "text-slate-400 hover:text-red-500 hover:bg-slate-100"
                      }`}
                      title="Delete Course"
                      id={`delete-course-btn-${course.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Dynamic Study Progress Card - Bento Style */}
      {selectedCourse && (
        <div className="p-5 border-t border-slate-200 bg-slate-50/50" id="progress-card">
          <div className="p-4 bg-indigo-600 rounded-2xl text-white shadow-md relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-white/5 rounded-bl-[50px] -mr-2 -mt-2"></div>
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 mb-1">{t.studyProgress}</p>
            <div className="flex items-end justify-between">
              <span className="text-2xl font-black tracking-tight">{progressPercent}%</span>
              <span className="text-xs font-bold opacity-90">{completedMilestones}/3 {t.milestones}</span>
            </div>
            <div className="w-full h-1.5 bg-indigo-400 rounded-full mt-2.5 overflow-hidden">
              <div 
                className="h-full bg-white rounded-full transition-all duration-500" 
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>
        </div>
      )}

      {/* Feature Badges Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/20" id="sidebar-footer">
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onSelectTab && onSelectTab("explain")}
            disabled={!selectedCourse}
            className="flex flex-col gap-1 items-start text-xs font-bold text-indigo-600 bg-indigo-50/60 hover:bg-indigo-100/80 active:scale-95 disabled:opacity-55 disabled:pointer-events-none p-2.5 rounded-xl border border-indigo-100/50 transition-all text-left w-full"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="text-[9px] uppercase tracking-wider">{t.aiExplainer}</span>
          </button>
          <button
            onClick={() => onSelectTab && onSelectTab("quizzes")}
            disabled={!selectedCourse}
            className="flex flex-col gap-1 items-start text-xs font-bold text-emerald-600 bg-emerald-50/60 hover:bg-emerald-100/80 active:scale-95 disabled:opacity-55 disabled:pointer-events-none p-2.5 rounded-xl border border-emerald-100/50 transition-all text-left w-full"
          >
            <BrainCircuit className="w-3.5 h-3.5" />
            <span className="text-[9px] uppercase tracking-wider">{t.smartQuiz}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
