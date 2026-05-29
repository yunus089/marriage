"use client";

import { useState, useEffect } from "react";
import { CheckCircle, Plus, Calendar, Circle, Sparkles, Check, Trash2, Layers, Pencil, X } from "lucide-react";

interface TodoItem {
  id: string;
  task: string;
  category: string;
  timeline: '12_months' | '6_months' | '3_months' | '1_month';
  completed: boolean;
}

const DEFAULT_TODOS: TodoItem[] = [
  // 12 Months
  { id: "td-1", task: "Budgetrahmen festlegen und Sparziele definieren", category: "budget", timeline: "12_months", completed: true },
  { id: "td-2", task: "Grobe Gästezahl abschätzen (kulturelle Großfamilien-Faktoren bedenken)", category: "gaeste", timeline: "12_months", completed: true },
  { id: "td-3", task: "Matching-Quiz auf MosaicMatch machen und Locations filtern", category: "matching", timeline: "12_months", completed: true },
  { id: "td-4", task: "Wunschtermin reservieren und Location buchen", category: "venue", timeline: "12_months", completed: false },
  
  // 6 Months
  { id: "td-5", task: "Halal-zertifizierten Premium-Caterer anfragen & Menü abstimmen", category: "catering", timeline: "6_months", completed: false },
  { id: "td-6", task: "Kultur-erfahrenen DJ oder Live-Band (z.B. Halay/Balkan) sichern", category: "dj", timeline: "6_months", completed: false },
  { id: "td-7", task: "Deko-Konzept für Thronbühne & Blumenschmuck festlegen", category: "decor", timeline: "6_months", completed: false },
  
  // 3 Months
  { id: "td-8", task: "Unterlagen für die religiöse Trauung (Nikah) vorbereiten", category: "rituals", timeline: "3_months", completed: false },
  { id: "td-9", task: "Mehrsprachige Einladungskarten drucken und versenden", category: "communication", timeline: "3_months", completed: false },
  { id: "td-10", task: "Kına-Abend (Henna) Saal buchen und Kleid auswählen", category: "rituals", timeline: "3_months", completed: false },
  
  // 1 Month
  { id: "td-11", task: "Ablaufplan mit Zaffe-Trommlern und DJ final absprechen", category: "dj", timeline: "1_month", completed: false },
  { id: "td-12", task: "Gästeliste finalisieren und Sitzordnung festlegen", category: "gaeste", timeline: "1_month", completed: false }
];

export default function ChecklistPlanner() {
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [newTask, setNewTask] = useState<string>("");
  const [newTimeline, setNewTimeline] = useState<'12_months' | '6_months' | '3_months' | '1_month'>("12_months");
  const [filter, setFilter] = useState<'all' | '12_months' | '6_months' | '3_months' | '1_month'>("all");

  // Onboarding states
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  
  const [coupleNames, setCoupleNames] = useState("");
  const [weddingDate, setWeddingDate] = useState("");
  const [weddingCulture, setWeddingCulture] = useState("turkish");

  useEffect(() => {
    if (typeof window !== "undefined") {
      // Check onboarding
      try {
        const savedOnboarding = localStorage.getItem("mosaic_onboarding_data");
        if (savedOnboarding) {
          const parsed = JSON.parse(savedOnboarding);
          setCoupleNames(parsed.names || "");
          setWeddingDate(parsed.date || "");
          setWeddingCulture(parsed.culture || "turkish");
          setIsOnboarded(true);
        } else {
          setOnboardingOpen(true);
        }
      } catch {}

      // Check todos
      const saved = localStorage.getItem("mosaic_todos");
      if (saved) {
        try {
          setTodos(JSON.parse(saved));
        } catch (e) {
          setTodos(DEFAULT_TODOS);
        }
      } else {
        localStorage.setItem("mosaic_todos", JSON.stringify(DEFAULT_TODOS));
        setTodos(DEFAULT_TODOS);
      }
    }
  }, []);

  const toggleTodo = (id: string) => {
    const updated = todos.map(t => {
      if (t.id === id) return { ...t, completed: !t.completed };
      return t;
    });
    setTodos(updated);
    localStorage.setItem("mosaic_todos", JSON.stringify(updated));
  };

  const deleteTodo = (id: string) => {
    const updated = todos.filter(t => t.id !== id);
    setTodos(updated);
    localStorage.setItem("mosaic_todos", JSON.stringify(updated));
  };

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    const newItem: TodoItem = {
      id: "td-" + Date.now(),
      task: newTask,
      category: "custom",
      timeline: newTimeline,
      completed: false
    };

    const updated = [...todos, newItem];
    setTodos(updated);
    localStorage.setItem("mosaic_todos", JSON.stringify(updated));
    setNewTask("");
  };

  const handleOnboardingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coupleNames.trim() || !weddingDate) return;

    const data = {
      names: coupleNames,
      date: weddingDate,
      culture: weddingCulture
    };

    localStorage.setItem("mosaic_onboarding_data", JSON.stringify(data));
    setIsOnboarded(true);
    setOnboardingOpen(false);
  };

  // Calculation stats
  const completedCount = todos.filter(t => t.completed).length;
  const totalCount = todos.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const getDaysRemaining = () => {
    if (!weddingDate) return null;
    const diff = new Date(weddingDate).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  // Group timeline headings
  const timelineDetails = {
    "12_months": "Phase 1: 12+ Monate vor der Hochzeit (Planungsstart)",
    "6_months": "Phase 2: 6 Monate vor der Hochzeit (Dienstleister-Buchungen)",
    "3_months": "Phase 3: 3 Monate vor der Hochzeit (Einladungen & Rituale)",
    "1_month": "Phase 4: 1 Monat vor der Hochzeit (Ablauf & Details)"
  };

  const cultureLabels: Record<string, string> = {
    turkish: "Türkische",
    arabic: "Arabische",
    albanian: "Albanische",
    indian: "Indische",
    persian: "Persische",
    mixed: "Multikulturelle"
  };

  const filteredTodos = filter === 'all' ? todos : todos.filter(t => t.timeline === filter);
  const daysRemaining = getDaysRemaining();

  return (
    <div className="relative min-h-screen bg-background text-foreground py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      
      {/* Decorative Orbs */}
      <div className="absolute top-[10%] left-[5%] w-[350px] h-[350px] rounded-full bg-accent-gold/5 blur-[100px] pointer-events-none z-0"></div>

      <div className="mx-auto max-w-4xl relative z-10">
        
        {/* Page Title & Stats */}
        <div className="border-b border-card-border pb-6 mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-6 text-left">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-accent-gold uppercase tracking-widest font-mono">Gemeinsam Schritt für Schritt</span>
            </div>
            <h1 className="text-3xl font-extrabold font-display mt-1 text-foreground">Eure Hochzeits-Checkliste</h1>
            <p className="text-text-muted text-sm mt-0.5">
              Behalte alle Meilensteine und traditionellen Vorbereitungen eurer multikulturellen Feier im Auge.
            </p>
          </div>

          {/* Premium Circular SVG Progress Ring Widget */}
          <div className="p-4 rounded-xl glass border border-card-border flex items-center gap-4 shrink-0 min-w-[220px]">
            <div className="relative w-12 h-12 shrink-0">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  className="stroke-card-border/30"
                  strokeWidth="3.5"
                  fill="transparent"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  className="stroke-accent-emerald transition-all duration-500"
                  strokeWidth="3.5"
                  strokeDasharray={125.6}
                  strokeDashoffset={125.6 - (progressPercent / 100) * 125.6}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-accent-emerald">
                {progressPercent}%
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Fortschritt</div>
              <div className="text-xs font-bold text-foreground">{completedCount} von {totalCount} erledigt</div>
            </div>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="w-full h-2 bg-card-border rounded-full overflow-hidden mb-8">
          <div 
            className="h-full gold-gradient-bg transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>

        {/* ── Premium Live Countdown Banner ── */}
        {isOnboarded && daysRemaining !== null && (
          <div className="p-6 rounded-2xl glass border border-accent-gold/20 bg-accent-gold/5 flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 text-left animate-fade-in">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent-gold animate-float" />
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#e2b755] font-bold">
                  {cultureLabels[weddingCulture] || "Traditionelle"} Hochzeit
                </span>
              </div>
              <h3 className="font-display font-semibold text-sm sm:text-base text-white">
                Noch <span className="gold-gradient-text italic font-display font-bold text-base sm:text-lg">{daysRemaining} Tage</span> bis zu eurer Traumhochzeit, {coupleNames}! 💍
              </h3>
              <p className="text-gray-400 text-xs font-light leading-relaxed">
                Möge eure Feier voller Segen, Liebe und wunderschöner traditioneller Augenblicke sein.
              </p>
            </div>
            <button
              onClick={() => setOnboardingOpen(true)}
              className="p-2 sm:p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border border-white/10 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
              aria-label="Datum oder Namen ändern"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Ändern</span>
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left panel: Add Custom Task & Filter */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Filter buttons */}
            <div className="glass p-5 rounded-2xl border border-card-border space-y-3">
              <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-2 text-left">Phasen filtern</h3>
              <button
                onClick={() => setFilter('all')}
                className={`w-full py-2 px-3 text-left rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  filter === 'all' ? "bg-accent-gold/10 border-accent-gold/30 text-accent-gold" : "bg-transparent border-transparent text-text-muted hover:text-foreground"
                }`}
              >
                Alle Aufgaben anzeigen
              </button>
              {Object.entries(timelineDetails).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setFilter(key as any)}
                  className={`w-full py-2 px-3 text-left rounded-lg text-[11px] font-semibold border transition-all line-clamp-1 cursor-pointer ${
                    filter === key ? "bg-accent-gold/10 border-accent-gold/30 text-accent-gold" : "bg-transparent border-transparent text-text-muted hover:text-foreground"
                  }`}
                >
                  {label.split(":")[1]}
                </button>
              ))}
            </div>

            {/* Add Custom Task Form */}
            <div className="glass p-5 rounded-2xl border border-card-border">
              <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-4 flex items-center gap-1.5 text-left">
                <Plus className="w-4 h-4 text-accent-gold" />
                Aufgabe hinzufügen
              </h3>
              <form onSubmit={handleAddTodo} className="space-y-4">
                <div className="text-left">
                  <label htmlFor="task_name" className="block text-[10px] font-semibold text-text-muted mb-1">Aufgabenname:</label>
                  <input 
                    id="task_name"
                    name="task_name"
                    type="text" 
                    required
                    placeholder="z.B. Brautkleid abholen..."
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                    className="w-full py-2 px-3 bg-card-bg-solid border border-card-border rounded-lg text-xs text-foreground focus:border-accent-gold outline-none animate-fade-in"
                  />
                </div>

                <div className="text-left">
                  <label htmlFor="task_timeline" className="block text-[10px] font-semibold text-text-muted mb-1">Zeitpunkt/Phase:</label>
                  <select
                    id="task_timeline"
                    name="task_timeline"
                    value={newTimeline}
                    onChange={(e) => setNewTimeline(e.target.value as any)}
                    className="w-full py-2 px-3 bg-card-bg-solid border border-card-border rounded-lg text-xs text-foreground outline-none cursor-pointer"
                  >
                    <option value="12_months">12+ Monate vor Hochzeit</option>
                    <option value="6_months">6 Monate vor Hochzeit</option>
                    <option value="3_months">3 Monate vor Hochzeit</option>
                    <option value="1_month">1 Monat vor Hochzeit</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg text-xs font-bold text-black gold-gradient-bg transition-all cursor-pointer text-center flex items-center justify-center gap-1.5"
                >
                  Aufgabe eintragen
                </button>
              </form>
            </div>

          </div>

          {/* Right panel: Active checklist timeline */}
          <div className="lg:col-span-8 space-y-8">
            {['12_months', '6_months', '3_months', '1_month'].map((phaseKey) => {
              // Get todos belonging to this phase in current filtered list
              const phaseTodos = filteredTodos.filter(t => t.timeline === phaseKey);
              if (phaseTodos.length === 0) return null;

              return (
                <div key={phaseKey} className="space-y-4 text-left">
                  <h3 className="text-sm font-bold text-foreground border-b border-card-border pb-2 font-display flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-accent-gold" />
                    {timelineDetails[phaseKey as keyof typeof timelineDetails]}
                  </h3>

                  <div className="space-y-2.5">
                    {phaseTodos.map((todo) => (
                      <div
                        key={todo.id}
                        className={`p-4 rounded-xl border flex items-center justify-between gap-4 transition-all hover:bg-card-bg-solid-hover/50 ${
                          todo.completed 
                            ? "bg-accent-emerald/5 border-accent-emerald/20 text-text-muted" 
                            : "bg-card-bg-solid border-card-border text-foreground"
                        }`}
                      >
                        <div 
                          onClick={() => toggleTodo(todo.id)}
                          className="flex items-center gap-3 cursor-pointer select-none flex-grow"
                        >
                          {todo.completed ? (
                            <CheckCircle className="w-5 h-5 text-accent-emerald shrink-0 animate-pulse" />
                          ) : (
                            <Circle className="w-5 h-5 text-text-muted shrink-0" />
                          )}
                          <span className={`text-xs leading-relaxed ${todo.completed ? "line-through" : ""}`}>
                            {todo.task}
                          </span>
                        </div>

                        {/* Category badge & Delete action */}
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-[8px] uppercase tracking-wider font-semibold bg-background border border-card-border text-text-muted">
                            {todo.category}
                          </span>
                          <button
                            onClick={() => deleteTodo(todo.id)}
                            className="p-1 rounded hover:bg-accent-rose/10 text-text-muted hover:text-accent-rose transition-all cursor-pointer"
                            aria-label="Aufgabe löschen"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                      </div>
                    ))}
                  </div>

                </div>
              );
            })}
          </div>

        </div>

      </div>

      {/* ── stateful first-use onboarding modal overlay ── */}
      {onboardingOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030303]/80 backdrop-blur-md animate-fade-in">
          {/* Backdrop closer only if already onboarded */}
          {isOnboarded && (
            <div className="absolute inset-0 cursor-default" onClick={() => setOnboardingOpen(false)} />
          )}

          <div className="relative w-full max-w-md bg-surface rounded-3xl border border-accent-gold/25 shadow-2xl p-6 sm:p-8 text-left animate-fade-up z-10">
            {isOnboarded && (
              <button
                onClick={() => setOnboardingOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-white/5 border border-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"
                aria-label="Schließen"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <div className="text-center mb-6">
              <span className="text-4xl block mb-3 animate-float">💍</span>
              <h2 className="font-display font-semibold text-lg sm:text-xl text-white">Willkommen im Planungsstudio!</h2>
              <p className="text-gray-400 text-xs mt-1 max-w-xs mx-auto leading-relaxed">
                Lasst uns euer Planungs-Cockpit einrichten, um eure Meilensteine und Traditionen perfekt abzustimmen.
              </p>
            </div>

            <form onSubmit={handleOnboardingSubmit} className="space-y-4 text-xs">
              <div>
                <label htmlFor="onboard_names" className="block text-gray-400 font-semibold mb-1.5">Vornamen des Brautpaares *</label>
                <input
                  id="onboard_names"
                  name="onboard_names"
                  type="text" required
                  placeholder="z.B. Leyla & Ahmed"
                  value={coupleNames}
                  onChange={(e) => setCoupleNames(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-[#0b0b0d] text-white focus:border-amber-500 outline-none"
                />
              </div>

              <div>
                <label htmlFor="onboard_date" className="block text-gray-400 font-semibold mb-1.5">Euer Hochzeitsdatum *</label>
                <input
                  id="onboard_date"
                  name="onboard_date"
                  type="date" required
                  value={weddingDate}
                  onChange={(e) => setWeddingDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-[#0b0b0d] text-white focus:border-amber-500 outline-none cursor-pointer"
                />
              </div>

              <div>
                <label htmlFor="onboard_culture" className="block text-gray-400 font-semibold mb-1.5">Kulturelle Ausrichtung *</label>
                <select
                  id="onboard_culture"
                  name="onboard_culture"
                  value={weddingCulture}
                  onChange={(e) => setWeddingCulture(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-[#0b0b0d] text-white focus:border-amber-500 outline-none cursor-pointer"
                >
                  <option value="turkish">Türkische Feier 🇹🇷</option>
                  <option value="arabic">Arabische Feier 🌙</option>
                  <option value="albanian">Albanische Feier 🇦🇱</option>
                  <option value="indian">Indische Feier 🇮🇳</option>
                  <option value="persian">Persische Feier 🦁</option>
                  <option value="mixed">Multikulturelle Feier ✨</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl font-bold text-black gold-gradient-bg transition-all flex items-center justify-center gap-1.5 text-xs shadow-md mt-6 hover:opacity-95"
              >
                <Sparkles className="w-3.5 h-3.5 text-black" />
                Planung starten & Freischalten
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
