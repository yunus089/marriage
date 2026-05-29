"use client";

import { useState, useEffect } from "react";
import { Coins, Plus, Trash2, CheckCircle, Circle, AlertTriangle, Sparkles, LayoutGrid } from "lucide-react";

interface BudgetExpense {
  id: string;
  title: string;
  category: 'venue' | 'catering' | 'decor' | 'music' | 'photo' | 'clothing' | 'other';
  cost: number;
  paid: boolean;
}

const DEFAULT_EXPENSES: BudgetExpense[] = [
  { id: "ex-1", title: "Krone Eventpalast - Saalreservierungsgebühr", category: "venue", cost: 12000, paid: true },
  { id: "ex-2", title: "Kardelen Catering - Anzahlung (550 Gäste)", category: "catering", cost: 8000, paid: true },
  { id: "ex-3", title: "Grup Efsane Live-Band - Vertrag", category: "music", cost: 3500, paid: false },
  { id: "ex-4", title: "Royal Wedding Photo & Cinema", category: "photo", cost: 4500, paid: false },
  { id: "ex-5", title: "Kaya Deko-Design - Thronbühne", category: "decor", cost: 3000, paid: false },
  { id: "ex-6", title: "Brautkleid & Anzug", category: "clothing", cost: 2500, paid: true }
];

export default function BudgetManager() {
  const [targetBudget, setTargetBudget] = useState<number>(35000);
  const [expenses, setExpenses] = useState<BudgetExpense[]>([]);
  const [newTitle, setNewTitle] = useState<string>("");
  const [newCategory, setNewCategory] = useState<'venue' | 'catering' | 'decor' | 'music' | 'photo' | 'clothing' | 'other'>("venue");
  const [newCost, setNewCost] = useState<number>(1000);
  const [newPaid, setNewPaid] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("mosaic_expenses");
      const savedTarget = localStorage.getItem("mosaic_target_budget");
      
      if (saved) {
        try { setExpenses(JSON.parse(saved)); } catch (e) { setExpenses(DEFAULT_EXPENSES); }
      } else {
        localStorage.setItem("mosaic_expenses", JSON.stringify(DEFAULT_EXPENSES));
        setExpenses(DEFAULT_EXPENSES);
      }

      if (savedTarget) {
        setTargetBudget(parseInt(savedTarget));
      }
    }
  }, []);

  const saveExpenses = (newExp: BudgetExpense[]) => {
    setExpenses(newExp);
    localStorage.setItem("mosaic_expenses", JSON.stringify(newExp));
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || newCost <= 0) return;

    const newItem: BudgetExpense = {
      id: "ex-" + Date.now(),
      title: newTitle,
      category: newCategory,
      cost: newCost,
      paid: newPaid
    };

    const updated = [...expenses, newItem];
    saveExpenses(updated);
    
    // Reset Form
    setNewTitle("");
    setNewCost(1000);
    setNewPaid(false);
  };

  const deleteExpense = (id: string) => {
    const updated = expenses.filter(ex => ex.id !== id);
    saveExpenses(updated);
  };

  const togglePaid = (id: string) => {
    const updated = expenses.map(ex => {
      if (ex.id === id) return { ...ex, paid: !ex.paid };
      return ex;
    });
    saveExpenses(updated);
  };

  const handleTargetChange = (val: number) => {
    setTargetBudget(val);
    localStorage.setItem("mosaic_target_budget", val.toString());
  };

  // Calculations
  const totalSpent = expenses.reduce((sum, ex) => sum + ex.cost, 0);
  const totalPaid = expenses.reduce((sum, ex) => sum + (ex.paid ? ex.cost : 0), 0);
  const totalPending = totalSpent - totalPaid;
  const remainingBudget = targetBudget - totalSpent;
  const spentPercent = Math.min(100, Math.round((totalSpent / targetBudget) * 100));

  // Category Summaries
  const categoryDetails = {
    venue: { label: "Locations / Säle", color: "bg-amber-500", text: "text-amber-500" },
    catering: { label: "Catering / Buffet", color: "bg-emerald-500", text: "text-emerald-500" },
    decor: { label: "Deko & Floristik", color: "bg-rose-500", text: "text-rose-500" },
    music: { label: "DJ & Live-Musik", color: "bg-indigo-500", text: "text-indigo-500" },
    photo: { label: "Foto & Kinografie", color: "bg-sky-500", text: "text-sky-500" },
    clothing: { label: "Kleidung & Styling", color: "bg-pink-500", text: "text-pink-500" },
    other: { label: "Sonstiges", color: "bg-gray-500", text: "text-gray-500" }
  };

  const getCategoryCost = (cat: string) => {
    return expenses.filter(ex => ex.category === cat).reduce((sum, ex) => sum + ex.cost, 0);
  };

  return (
    <div className="relative min-h-screen bg-background text-foreground py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      
      {/* Visual background */}
      <div className="absolute top-[10%] right-[10%] w-[350px] h-[350px] rounded-full bg-accent-gold/5 blur-[100px] pointer-events-none z-0"></div>

      <div className="mx-auto max-w-5xl relative z-10">
        
        {/* Title */}
        <div className="border-b border-card-border pb-6 mb-10 flex flex-col md:flex-row md:items-end md:justify-between gap-6 text-left">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-accent-gold uppercase tracking-widest font-mono">Die Finanzen im Blick</span>
            </div>
            <h1 className="text-3xl font-extrabold font-display mt-1 text-foreground">Euer Budgetplaner</h1>
            <p className="text-text-muted text-sm mt-0.5">
              Verwalte eure Kosten, behalte geplante Ausgaben im Blick und vergleiche Angebote.
            </p>
          </div>

          {/* Budget Limit Setter */}
          <div className="p-4 rounded-xl glass border border-card-border flex flex-col gap-1 shrink-0 min-w-[220px] text-left">
            <span className="text-[10px] font-semibold text-text-muted uppercase tracking-widest">Gesamtbudget festlegen:</span>
            <div className="flex items-center gap-2">
              <Coins className="w-5 h-5 text-accent-gold" />
              <input 
                type="number" 
                value={targetBudget}
                onChange={(e) => handleTargetChange(parseInt(e.target.value) || 0)}
                className="w-full bg-transparent border-b border-card-border hover:border-accent-gold/50 focus:border-accent-gold outline-none text-xl font-bold font-mono text-foreground"
              />
              <span className="font-bold text-foreground text-lg">€</span>
            </div>
          </div>
        </div>

        {/* Global Financial Metrics Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10 text-left">
          
          <div className="p-5 rounded-2xl glass border border-card-border bg-card-bg-solid">
            <span className="text-[10px] font-semibold text-text-muted uppercase tracking-widest block mb-1">Kosten Gesamt</span>
            <div className="text-2xl font-bold text-foreground font-mono">{totalSpent.toLocaleString("de-DE")} €</div>
            <div className="w-full h-1 bg-card-border rounded-full overflow-hidden mt-3">
              <div className="h-full bg-accent-gold" style={{ width: `${spentPercent}%` }}></div>
            </div>
            <span className="text-[10px] text-text-muted mt-2 block">{spentPercent}% des Zielbudgets verbraucht</span>
          </div>

          <div className="p-5 rounded-2xl glass border border-card-border bg-card-bg-solid">
            <span className="text-[10px] font-semibold text-text-muted uppercase tracking-widest block mb-1">Bereits Bezahlt</span>
            <div className="text-2xl font-bold text-accent-emerald font-mono">{totalPaid.toLocaleString("de-DE")} €</div>
            <div className="w-full h-1 bg-card-border rounded-full overflow-hidden mt-3">
              <div className="h-full bg-accent-emerald" style={{ width: `${totalSpent > 0 ? Math.round((totalPaid / totalSpent) * 100) : 0}%` }}></div>
            </div>
            <span className="text-[10px] text-text-muted mt-2 block">{totalSpent > 0 ? Math.round((totalPaid / totalSpent) * 100) : 0}% der Kosten beglichen</span>
          </div>

          <div className="p-5 rounded-2xl glass border border-card-border bg-card-bg-solid">
            <span className="text-[10px] font-semibold text-text-muted uppercase tracking-widest block mb-1">Noch Offen</span>
            <div className="text-2xl font-bold text-accent-rose font-mono">{totalPending.toLocaleString("de-DE")} €</div>
            <div className="w-full h-1 bg-card-border rounded-full overflow-hidden mt-3">
              <div className="h-full bg-accent-rose" style={{ width: `${totalSpent > 0 ? Math.round((totalPending / totalSpent) * 100) : 0}%` }}></div>
            </div>
            <span className="text-[10px] text-text-muted mt-2 block">{totalPending.toLocaleString("de-DE")} € vertraglich ausstehend</span>
          </div>

          <div className="p-5 rounded-2xl glass border border-card-border bg-card-bg-solid">
            <span className="text-[10px] font-semibold text-text-muted uppercase tracking-widest block mb-1">Verbleibender Puffer</span>
            <div className={`text-2xl font-bold font-mono ${remainingBudget >= 0 ? "text-accent-emerald" : "text-accent-rose"}`}>
              {remainingBudget.toLocaleString("de-DE")} €
            </div>
            <div className="w-full h-1 bg-card-border rounded-full overflow-hidden mt-3">
              <div className={`h-full ${remainingBudget >= 0 ? 'bg-accent-emerald' : 'bg-accent-rose'}`} style={{ width: '100%' }}></div>
            </div>
            <span className="text-[10px] text-text-muted mt-2 block">
              {remainingBudget >= 0 ? "Unterhalb des Budgetlimits" : "Budgetlimit überschritten!"}
            </span>
          </div>

        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
          
          {/* Left Panel: Expense Category breakdown & Add Form */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Category visual progress breakdown */}
            <div className="glass p-6 rounded-2xl border border-card-border">
              <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-4 flex items-center gap-1.5">
                <LayoutGrid className="w-4 h-4 text-accent-gold" />
                Ausgaben nach Kategorie
              </h3>
              
              <div className="space-y-4">
                {Object.entries(categoryDetails).map(([key, details]) => {
                  const cost = getCategoryCost(key);
                  const percent = totalSpent > 0 ? Math.round((cost / totalSpent) * 100) : 0;
                  return (
                    <div key={key}>
                      <div className="flex justify-between items-center text-xs mb-1">
                        <span className="font-semibold text-foreground/80">{details.label}</span>
                        <span className="font-mono text-text-muted">{cost.toLocaleString("de-DE")} € ({percent}%)</span>
                      </div>
                      <div className="w-full h-1.5 bg-card-border rounded-full overflow-hidden">
                        <div className={`h-full ${details.color}`} style={{ width: `${percent}%` }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Add Expense Form */}
            <div className="glass p-6 rounded-2xl border border-card-border">
              <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-4 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-accent-gold" />
                Posten hinzufügen
              </h3>
              
              <form onSubmit={handleAddExpense} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold text-text-muted mb-1">Ausgabenname:</label>
                  <input 
                    type="text" 
                    required
                    placeholder="z.B. Band-Anzahlung, Brautkleid..."
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full py-2 px-3 bg-card-bg-solid border border-card-border rounded-lg text-xs text-foreground focus:border-accent-gold outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-semibold text-text-muted mb-1">Kategorie:</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as any)}
                      className="w-full py-2 px-3 bg-card-bg-solid border border-card-border rounded-lg text-xs text-foreground outline-none cursor-pointer"
                    >
                      {Object.entries(categoryDetails).map(([key, details]) => (
                        <option key={key} value={key}>{details.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-text-muted mb-1">Kosten (€):</label>
                    <input 
                      type="number" 
                      required
                      min="1"
                      value={newCost}
                      onChange={(e) => setNewCost(parseInt(e.target.value) || 0)}
                      className="w-full py-2 px-3 bg-card-bg-solid border border-card-border rounded-lg text-xs text-foreground focus:border-accent-gold outline-none font-mono"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 p-2.5 rounded bg-background border border-card-border cursor-pointer select-none">
                  <input 
                    type="checkbox"
                    checked={newPaid}
                    onChange={(e) => setNewPaid(e.target.checked)}
                    className="w-4 h-4 rounded accent-accent-emerald cursor-pointer"
                  />
                  <span className="text-[10px] font-semibold text-foreground/80">Ausgabe direkt als bezahlt markieren</span>
                </label>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg text-xs font-bold text-black gold-gradient-bg transition-all cursor-pointer text-center"
                >
                  Ausgabe eintragen
                </button>
              </form>
            </div>

          </div>

          {/* Right Panel: Cost Ledger Table */}
          <div className="lg:col-span-7 glass p-6 rounded-2xl border border-card-border text-left">
            <h3 className="text-sm font-bold text-foreground mb-6 font-display">Kosten-Aufstellung</h3>

            {expenses.length === 0 ? (
              <div className="text-center py-20 text-text-muted text-xs">
                Keine Ausgaben verbucht. Nutze das linke Formular um Ausgaben hinzuzufügen.
              </div>
            ) : (
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                {expenses.map((ex) => {
                  const details = categoryDetails[ex.category];
                  return (
                    <div 
                      key={ex.id}
                      className="p-4 rounded-xl border flex items-center justify-between gap-4 transition-all bg-card-bg-solid border-card-border hover:bg-card-bg-solid-hover/50"
                    >
                      <div className="flex items-center gap-3 flex-grow">
                        {/* Interactive Paid Toggle Checkbox */}
                        <div 
                          onClick={() => togglePaid(ex.id)}
                          className="cursor-pointer text-text-muted hover:text-foreground transition-all shrink-0"
                        >
                          {ex.paid ? (
                            <CheckCircle className="w-5 h-5 text-accent-emerald" />
                          ) : (
                            <Circle className="w-5 h-5 text-text-muted" />
                          )}
                        </div>

                        <div>
                          <div className={`text-xs font-bold ${ex.paid ? "line-through text-text-muted" : "text-foreground"}`}>
                            {ex.title}
                          </div>
                          <span className={`text-[9px] uppercase tracking-wider font-bold ${details.text}`}>
                            {details.label}
                          </span>
                        </div>
                      </div>

                      {/* Right side Price & Delete */}
                      <div className="flex items-center gap-4 shrink-0 text-right">
                        <div>
                          <span className={`text-sm font-bold font-mono ${ex.paid ? "text-text-muted" : "text-foreground"}`}>
                            {ex.cost.toLocaleString("de-DE")} €
                          </span>
                          <span className="block text-[8px] uppercase tracking-widest text-text-muted font-semibold font-mono">
                            {ex.paid ? "bezahlt" : "offen"}
                          </span>
                        </div>

                        <button
                          onClick={() => deleteExpense(ex.id)}
                          className="p-1 rounded hover:bg-accent-rose/10 text-text-muted hover:text-accent-rose transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
