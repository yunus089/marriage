"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { SEED_VENDORS, getLocalVendors, Vendor } from "../../data/vendors";
import { CheckCircle, AlertTriangle, Sparkles, Send, Mail, User, Users, Phone, MessageSquare, Info, TrendingUp, Eye, FileText, Check, Cpu, CreditCard, Lock, Settings, ShieldAlert, Sparkle, RefreshCw, X } from "lucide-react";
import { useToast } from "@/hooks/useToast";
import ActionDropdown from "@/components/ActionDropdown";

const formatDate = (dateString: string) => {
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}.${month}.${year}`;
  } catch {
    return dateString;
  }
};

const mapDBLeadToDashboard = (dbLead: any, vendorName: string): Lead => {
  return {
    id: dbLead.id,
    vendorId: dbLead.vendor_id || "",
    vendorName: vendorName,
    coupleName: dbLead.couple_name,
    coupleEmail: dbLead.email,
    couplePhone: dbLead.phone || "",
    message: dbLead.message || "",
    guestCount: dbLead.guest_count || 300,
    budget: dbLead.budget_eur || 0,
    cultures: dbLead.cultures || [],
    languages: dbLead.languages || ["de"],
    rituals: dbLead.rituals || [],
    matchScore: dbLead.quality_score || 90,
    status: dbLead.status === "vendor_rejected" ? "rejected"
            : dbLead.status === "vendor_interested" ? "responded"
            : dbLead.status === "spam" ? "rejected"
            : "new",
    rejectionReason: dbLead.rejection_reason || undefined,
    createdAt: dbLead.created_at || new Date().toISOString(),
  };
};

interface Lead {
  id: string;
  vendorId: string;
  vendorName: string;
  coupleName: string;
  coupleEmail: string;
  couplePhone: string;
  message: string;
  guestCount: number;
  budget: number;
  cultures: string[];
  languages: string[];
  rituals: string[];
  matchScore: number;
  status: 'new' | 'responded' | 'booked' | 'lost' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
}

const INITIAL_DUMMY_LEADS: Lead[] = [
  {
    id: "lead-mock-1",
    vendorId: "v-1",
    vendorName: "Krone Hochzeits- & Eventpalast",
    coupleName: "Meryem & Ahmet",
    coupleEmail: "meryem.ahmet@gmail.com",
    couplePhone: "+49 176 98765432",
    message: "Hallo, wir planen unsere traditionelle türkische Hochzeit mit der ganzen Großfamilie. Wir benötigen unbedingt einen Saal, in dem wir unser eigenes Kebab-Catering mitbringen dürfen. Ist euer Saal für den Kına-Abend am Vortag auch verfügbar? Wie läuft die Dekoration der Thronbühne ab?",
    guestCount: 550,
    budget: 35000,
    cultures: ["turkish"],
    languages: ["de", "tr"],
    rituals: ["kina", "nikah", "halay"],
    matchScore: 98,
    status: "new",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString() // 2 hours ago
  },
  {
    id: "lead-mock-2",
    vendorId: "v-1",
    vendorName: "Krone Hochzeits- & Eventpalast",
    coupleName: "Yasmin & Khaled",
    coupleEmail: "yasmin.khaled@outlook.com",
    couplePhone: "+49 152 44332211",
    message: "Salam Alaikum, wir suchen eine Location für ca. 400 Personen. Wir wünschen uns eine traditionelle Zaffe (Einmarsch) und laute Dabke-Trommler. Gibt es bei euch eine strikte Lärmgrenze oder Sperrstunde? Ein Gebetsraum für die Gäste wäre uns ebenfalls sehr wichtig.",
    guestCount: 400,
    budget: 25000,
    cultures: ["arabic"],
    languages: ["de", "ar"],
    rituals: ["zaffe", "dabke", "nikah"],
    matchScore: 94,
    status: "new",
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString() // 1 day ago
  }
];

// Structured rejection reasons (Concierge model core)
const REJECTION_REASONS = [
  { id: "kapazitaet", label: "Kapazität passt nicht", desc: "Gästezahl zu groß oder zu klein" },
  { id: "datum", label: "Datum nicht verfügbar", desc: "Gewünschter Termin ist bereits belegt" },
  { id: "catering", label: "Catering-Konflikt", desc: "Inhouse-Pflicht oder Halal nicht umsetzbar" },
  { id: "preis", label: "Budget zu niedrig", desc: "Budgetrahmen liegt deutlich unter unserem Minimum" },
  { id: "ritual", label: "Ritual-Konflikt", desc: "Wir können Kına/Halay/Zaffe etc. nicht beherbergen" },
  { id: "sprache", label: "Sprachliche Hürde", desc: "Kein muttersprachlicher Ansprechpartner verfügbar" },
  { id: "trust", label: "Family Trust Failure", desc: "Unsicher ob Familie/Community sich bei uns wohl fühlt" },
  { id: "sonstiges", label: "Sonstiges", desc: "Anderer Ablehnungsgrund" },
];

function DashboardContent() {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  
  // Tabs and Tiers State
  const [activeTab, setActiveTab] = useState<'leads' | 'profile' | 'billing'>('leads');
  const [vendorTiers, setVendorTiers] = useState<Record<string, 'free' | 'starter' | 'pro' | 'premium_location'>>({});
  
  // Profile Form states
  const [address, setAddress] = useState<string>("");
  const [website, setWebsite] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [longDesc, setLongDesc] = useState<string>("");
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Mock Stripe Payment States
  const [showStripeModal, setShowStripeModal] = useState<boolean>(false);
  const [checkoutPlan, setCheckoutPlan] = useState<string>("");
  const [stripeLoading, setStripeLoading] = useState<boolean>(false);
  const [stripeSuccess, setStripeSuccess] = useState<boolean>(false);
  const [cardNumber, setCardNumber] = useState<string>("4242 4242 4242 4242");

  // AI Response Agent State
  const [aiDraft, setAiDraft] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [tone, setTone] = useState<string>("herzlich & professionell");
  const [isSimulated, setIsSimulated] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Rejection flow state
  const [showRejectModal, setShowRejectModal] = useState<boolean>(false);
  const [selectedRejectionReason, setSelectedRejectionReason] = useState<string>("");
  const [isLeadsLoading, setIsLeadsLoading] = useState<boolean>(true);

  useEffect(() => {
    // 1. Fetch vendors
    const all = getLocalVendors();
    console.log("DASHBOARD_MOUNTED", all.length);
    setVendors(all);
    setSelectedVendor(all[0] || null);

    // 2. Load Tiers from LocalStorage
    if (typeof window !== "undefined") {
      const savedTiers = localStorage.getItem("mosaic_vendor_tiers");
      if (savedTiers) {
        try {
          setVendorTiers(JSON.parse(savedTiers));
        } catch (e) {
          initializeDefaultTiers(all);
        }
      } else {
        initializeDefaultTiers(all);
      }

      // Check for incoming upgrade query from pricing page
      const upgradeToQuery = searchParams.get("upgradeTo");
      const tabQuery = searchParams.get("tab");
      if (tabQuery === 'billing') {
        setActiveTab('billing');
      }
      if (upgradeToQuery) {
        setCheckoutPlan(upgradeToQuery);
        setShowStripeModal(true);
      }
    }

    // 3. Load leads
    const loadLeads = async (allVendors: Vendor[]) => {
      setIsLeadsLoading(true);
      try {
        const res = await fetch("/api/leads");
        if (!res.ok) throw new Error("API failed");
        const json = await res.json();
        const dbLeads = json.leads || [];
        
        if (dbLeads.length > 0) {
          const mapped = dbLeads.map((dbLead: any) => {
            const v = allVendors.find(vend => vend.id === dbLead.vendor_id);
            return mapDBLeadToDashboard(dbLead, v?.name || "Partner Location");
          });
          setLeads(mapped);
          setIsLeadsLoading(false);
          return;
        }
      } catch (err) {
        console.warn("Could not load real leads from Supabase, using localStorage fallback:", err);
      }

      // LocalStorage fallback if API is empty or offline
      if (typeof window !== "undefined") {
        const savedLeads = localStorage.getItem("mosaic_leads");
        if (savedLeads) {
          try {
            const parsed = JSON.parse(savedLeads);
            if (parsed.length === 0) {
              localStorage.setItem("mosaic_leads", JSON.stringify(INITIAL_DUMMY_LEADS));
              setLeads(INITIAL_DUMMY_LEADS);
            } else {
              setLeads(parsed);
            }
          } catch (e) {
            setLeads(INITIAL_DUMMY_LEADS);
          }
        } else {
          localStorage.setItem("mosaic_leads", JSON.stringify(INITIAL_DUMMY_LEADS));
          setLeads(INITIAL_DUMMY_LEADS);
        }
        setIsLeadsLoading(false);
      }
    };

    loadLeads(all);
  }, [searchParams]);

  // Sync profile values when selected vendor changes
  useEffect(() => {
    if (selectedVendor) {
      setAddress(selectedVendor.city + ", NRW");
      setWebsite(selectedVendor.websiteUrl || "https://krone-eventpalast.de");
      setPhone(selectedVendor.phone || "+49 221 11223344");
      setLongDesc(selectedVendor.longDescription);
    }
  }, [selectedVendor]);

  const initializeDefaultTiers = (all: Vendor[]) => {
    // Defaults: first vendor is pro, others are free/starter to show SaaS contrast
    const initial: Record<string, 'free' | 'starter' | 'pro' | 'premium_location'> = {};
    all.forEach((v, index) => {
      initial[v.id] = index === 0 ? 'pro' : 'free';
    });
    localStorage.setItem("mosaic_vendor_tiers", JSON.stringify(initial));
    setVendorTiers(initial);
  };

  const getActiveTier = () => {
    if (!selectedVendor) return 'free';
    return vendorTiers[selectedVendor.id] || 'free';
  };

  const updateVendorTier = (tier: 'free' | 'starter' | 'pro' | 'premium_location') => {
    if (!selectedVendor) return;
    const updated = { ...vendorTiers, [selectedVendor.id]: tier };
    setVendorTiers(updated);
    localStorage.setItem("mosaic_vendor_tiers", JSON.stringify(updated));
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  // Mock Stripe Payment trigger
  const handleStripeCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStripeLoading(true);

    setTimeout(() => {
      setStripeLoading(false);
      setStripeSuccess(true);
      
      // Determine mapped tier
      let mappedTier: 'free' | 'starter' | 'pro' | 'premium_location' = 'free';
      if (checkoutPlan.toLowerCase().includes("pro")) mappedTier = 'pro';
      if (checkoutPlan.toLowerCase().includes("starter")) mappedTier = 'starter';
      if (checkoutPlan.toLowerCase().includes("venue")) mappedTier = 'premium_location';

      updateVendorTier(mappedTier);

      setTimeout(() => {
        setStripeSuccess(false);
        setShowStripeModal(false);
        setActiveTab('leads');
        setAiDraft("");
      }, 1500);

    }, 1800);
  };

  // Filter leads based on selected vendor
  const vendorLeads = leads.filter(l => l.vendorId === selectedVendor?.id);
  const activeTier = getActiveTier();

  // Generate AI Draft Response
  const generateAiDraft = async () => {
    if (!selectedLead || !selectedVendor) return;
    setIsGenerating(true);
    setAiDraft("");

    try {
      const res = await fetch("/api/response-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorName: selectedVendor.name,
          category: selectedVendor.category,
          coupleName: selectedLead.coupleName,
          guestCount: selectedLead.guestCount,
          rituals: selectedLead.rituals,
          languages: selectedLead.languages,
          coupleMessage: selectedLead.message,
          tone
        })
      });

      const data = await res.json();
      if (data.success) {
        setAiDraft(data.draft);
        setIsSimulated(!!data.isSimulated);
      } else {
        setAiDraft("Fehler bei der KI-Generierung. Bitte prüfe deine Serverkonfiguration.");
      }
    } catch (error) {
      console.error(error);
      setAiDraft("Netzwerkfehler beim Kontaktieren des AI Response Agents.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!aiDraft) return;
    navigator.clipboard.writeText(aiDraft);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const markResponded = () => {
    if (!selectedLead) return;
    const updated = leads.map(l => {
      if (l.id === selectedLead.id) {
        return { ...l, status: "responded" as const };
      }
      return l;
    });
    setLeads(updated);
    localStorage.setItem("mosaic_leads", JSON.stringify(updated));
    setSelectedLead({ ...selectedLead, status: "responded" });
  };

  const handleLeadAccept = async () => {
    if (!selectedLead) return;

    // Update local state immediately (optimistic)
    const updated = leads.map(l =>
      l.id === selectedLead.id ? { ...l, status: "responded" as const } : l
    );
    setLeads(updated);
    localStorage.setItem("mosaic_leads", JSON.stringify(updated));
    setSelectedLead({ ...selectedLead, status: "responded" });

    // Persist to Supabase if this is a real lead (has UUID format)
    if (selectedLead.id && !selectedLead.id.startsWith("lead-mock-")) {
      try {
        const res = await fetch("/api/leads", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lead_id: selectedLead.id, action: "accept" }),
        });
        if (res.ok) {
          toast.success("Interesse bestätigt! Das Paar wird benachrichtigt.");
        } else {
          const err = await res.json();
          toast.warning(`Lokal gespeichert, aber Server-Fehler: ${err.error}`);
        }
      } catch {
        toast.warning("Offline gespeichert. Sync beim nächsten Laden.");
      }
    } else {
      toast.success("Interesse bestätigt!");
    }
  };

  const handleLeadReject = async () => {
    if (!selectedLead || !selectedRejectionReason) return;
    const reason = REJECTION_REASONS.find(r => r.id === selectedRejectionReason);

    // Update local state immediately (optimistic)
    const updated = leads.map(l =>
      l.id === selectedLead.id
        ? { ...l, status: "rejected" as const, rejectionReason: reason?.label }
        : l
    );
    setLeads(updated);
    localStorage.setItem("mosaic_leads", JSON.stringify(updated));
    setSelectedLead({ ...selectedLead, status: "rejected", rejectionReason: reason?.label });
    setShowRejectModal(false);
    setSelectedRejectionReason("");

    // Persist to Supabase if real lead
    if (selectedLead.id && !selectedLead.id.startsWith("lead-mock-")) {
      try {
        const res = await fetch("/api/leads", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lead_id: selectedLead.id,
            action: "reject",
            rejection_reason: reason?.label,
          }),
        });
        if (res.ok) {
          toast.info(`Ablehnung gespeichert: ${reason?.label}`);
        } else {
          const err = await res.json();
          toast.warning(`Lokal gespeichert, aber Server-Fehler: ${err.error}`);
        }
      } catch {
        toast.warning("Offline gespeichert. Sync beim nächsten Laden.");
      }
    } else {
      toast.info(`Abgelehnt: ${reason?.label}`);
    }
  };

  return (
    <>
      <div className="relative min-h-screen bg-[#030303] text-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="absolute top-[10%] right-[10%] w-[300px] h-[300px] rounded-full bg-amber-500/5 blur-[100px] pointer-events-none z-0"></div>

      <div className="mx-auto max-w-7xl relative z-10">
        
        {/* Header with Switcher & Tier badge */}
        <div className="border-b border-white/5 pb-6 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 text-left">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-extrabold font-display text-white">Partner Portal</h1>
              {selectedVendor && (
                <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/10 text-[#e2b755] border border-amber-500/20">
                  {activeTier.replace("_", " ")} Plan
                </span>
              )}
            </div>
            <p className="text-gray-400 text-sm mt-1">
              Verwalte deinen Event-Betrieb, editiere dein Suchprofil und nutze KI-gestützte SaaS-Module.
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-3">
            <span className="text-xs text-gray-500 font-medium">Profil wechseln:</span>
            <select
              value={selectedVendor?.id || ""}
              onChange={(e) => {
                const found = vendors.find(v => v.id === e.target.value);
                if (found) {
                  setSelectedVendor(found);
                  setSelectedLead(null);
                  setAiDraft("");
                }
              }}
              className="py-1.5 px-3 rounded-lg bg-[#0b0b0d] border border-white/10 text-xs text-white outline-none cursor-pointer"
            >
              {vendors.map(v => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Dynamic Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 text-left">
          <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-[9px] font-semibold text-gray-500 uppercase tracking-widest block mb-0.5">Leads Aktiv</span>
              <div className="text-xl font-bold text-white font-mono">{vendorLeads.length}</div>
            </div>
            <div className="p-2 rounded-lg bg-amber-500/10 text-[#e2b755]">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-[9px] font-semibold text-gray-500 uppercase tracking-widest block mb-0.5">Klickrate (CTR)</span>
              <div className="text-xl font-bold text-white font-mono">1.420</div>
            </div>
            <div className="p-2 rounded-lg bg-amber-500/10 text-[#e2b755]">
              <Eye className="w-4 h-4" />
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-[9px] font-semibold text-gray-500 uppercase tracking-widest block mb-0.5">Conversion</span>
              <div className="text-xl font-bold text-white font-mono">24.2%</div>
            </div>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-[9px] font-semibold text-gray-500 uppercase tracking-widest block mb-0.5">KI-Optimiert</span>
              <div className="text-xl font-bold text-white font-mono">{activeTier === 'free' ? 'Gesperrt' : 'Aktiv'}</div>
            </div>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Tab Sub-Navigation Menu */}
        <div className="flex border-b border-white/5 mb-8 text-xs font-semibold text-gray-400">
          <button
            onClick={() => setActiveTab('leads')}
            className={`py-3 px-6 border-b-2 transition-all ${
              activeTab === 'leads' ? "border-[#e2b755] text-white bg-white/5" : "border-transparent hover:text-white"
            }`}
          >
            Anfragen / Leads ({vendorLeads.length})
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`py-3 px-6 border-b-2 transition-all ${
              activeTab === 'profile' ? "border-[#e2b755] text-white bg-white/5" : "border-transparent hover:text-white"
            }`}
          >
            Profil bearbeiten
          </button>
          <button
            onClick={() => setActiveTab('billing')}
            className={`py-3 px-6 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'billing' ? "border-[#e2b755] text-white bg-white/5" : "border-transparent hover:text-white"
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            Abo & Rechnungen
          </button>
        </div>

        {/* TAB WORKSPACE */}

        {/* TAB 1: LEADS INBOX */}
        {activeTab === 'leads' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Leads list */}
            <div className="lg:col-span-5 space-y-4 text-left">
              <h2 className="text-base font-bold font-display text-white mb-2">Eingehende Anfragen</h2>
              {isLeadsLoading ? (
                /* Skeleton Loading State */
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div key={i} className="p-5 rounded-xl border border-white/5 bg-[#0b0b0d] animate-pulse">
                      <div className="flex justify-between items-start mb-3">
                        <div className="h-4 w-36 bg-white/10 rounded" />
                        <div className="h-5 w-20 bg-white/5 rounded" />
                      </div>
                      <div className="h-3 w-full bg-white/5 rounded mb-2" />
                      <div className="h-3 w-3/4 bg-white/5 rounded mb-4" />
                      <div className="flex justify-between pt-2 border-t border-white/5">
                        <div className="h-3 w-20 bg-white/5 rounded" />
                        <div className="h-3 w-12 bg-white/5 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : vendorLeads.length === 0 ? (
                <div className="p-12 text-center rounded-2xl border border-white/5 bg-[#0b0b0d]">
                  <div className="text-3xl mb-3">📭</div>
                  <p className="text-sm font-semibold text-white mb-1">Keine neuen Anfragen</p>
                  <p className="text-xs text-gray-500 leading-relaxed">Deine Timeline sieht gut aus. Neue Intros von MosaicMatch erscheinen hier automatisch.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                  {vendorLeads.map((lead) => (
                    <div
                      key={lead.id}
                      onClick={() => {
                        setSelectedLead(lead);
                        setAiDraft("");
                      }}
                      className={`p-5 rounded-xl border cursor-pointer transition-all ${
                        selectedLead?.id === lead.id
                          ? "bg-amber-500/5 border-[#e2b755]"
                          : lead.status === 'rejected'
                          ? "bg-red-500/[0.03] border-red-500/15 hover:border-red-500/25"
                          : "bg-[#0b0b0d] hover:bg-[#141419] border-white/5"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-bold text-white flex items-center gap-2">
                          {lead.coupleName}
                          {lead.status === 'new' && (
                            <span className="w-2 h-2 rounded-full bg-[#e2b755] animate-pulse"></span>
                          )}
                        </div>
                        <div className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                          lead.status === 'rejected'
                            ? "bg-red-500/10 border border-red-500/20 text-red-400"
                            : "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                        }`}>
                          {lead.status === 'rejected' ? 'Abgelehnt' : `${lead.matchScore}% Match`}
                        </div>
                      </div>
                      <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed mb-3">
                        {lead.message}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-gray-500 border-t border-white/5 pt-2">
                        <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {lead.guestCount} Gäste • {formatDate(lead.createdAt)}</span>
                        <span className="capitalize">
                          {lead.status === 'responded' ? 'beantwortet'
                            : lead.status === 'rejected' ? `Abgelehnt: ${lead.rejectionReason ?? '–'}`
                            : 'neu'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: Lead details & AI Gating */}
            <div className="lg:col-span-7 text-left">
              <div className="glass p-6 sm:p-8 rounded-2xl border border-white/5 min-h-[500px]">
                {selectedLead ? (
                  <div className="space-y-6">
                    
                    {/* Customer Info + Accept/Reject Actions */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-white/5 pb-4">
                      <div>
                        <h3 className="text-lg font-bold text-white">{selectedLead.coupleName}</h3>
                        <p className="text-xs text-gray-500 mt-1">{selectedLead.coupleEmail} • {selectedLead.couplePhone} • Erhalten: {formatDate(selectedLead.createdAt)}</p>
                      </div>
                      {/* Action Buttons: Accept / Reject */}
                      {selectedLead.status === 'new' ? (
                        <div className="flex gap-2 shrink-0">
                          <button
                            onClick={() => setShowRejectModal(true)}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-[11px] font-bold hover:bg-red-500/20 transition-all cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" /> Ablehnen
                          </button>
                          <button
                            onClick={handleLeadAccept}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-bold hover:bg-emerald-500/20 transition-all cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" /> Interesse bestätigen
                          </button>
                        </div>
                      ) : selectedLead.status === 'rejected' ? (
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold shrink-0">
                          <X className="w-3 h-3" />
                          Abgelehnt: {selectedLead.rejectionReason ?? '–'}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold shrink-0">
                          <Check className="w-3 h-3" /> Interesse bestätigt
                        </div>
                      )}
                    </div>

                    {/* Specs Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-white/5 border border-white/5 text-[11px]">
                      <div>
                        <span className="text-gray-500 block">Gästezahl:</span>
                        <span className="font-bold text-white">{selectedLead.guestCount}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 block">Kultur:</span>
                        <span className="font-bold text-white capitalize">{selectedLead.cultures.join(", ")}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 block">Sprachen:</span>
                        <span className="font-bold text-white capitalize">{selectedLead.languages.join(", ")}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 block">Rituale:</span>
                        <span className="font-bold text-white capitalize">{selectedLead.rituals.join(", ")}</span>
                      </div>
                    </div>

                    {/* message */}
                    <div>
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-2">Nachricht:</span>
                      <p className="p-4 rounded-xl bg-[#0b0b0e] border border-white/5 text-xs text-gray-300 leading-relaxed italic">
                        "{selectedLead.message}"
                      </p>
                    </div>

                    {/* AI Agent Gated Panel */}
                    <div className="border-t border-white/5 pt-6 space-y-4">
                      <div className="flex items-center gap-2">
                        <Cpu className="w-5 h-5 text-amber-400" />
                        <h4 className="text-sm font-bold text-white">AI Vendor Response Agent</h4>
                      </div>

                      {activeTier === 'free' ? (
                        /* GATED / BLOCKED OVERLAY FOR FREE TIER */
                        <div className="relative rounded-2xl border border-amber-500/25 bg-amber-500/[0.02] p-6 text-center shadow-lg overflow-hidden">
                          
                          <div className="absolute inset-0 bg-[#060609]/60 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center p-6 text-center">
                            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-4 animate-float">
                              <Lock className="w-6 h-6" />
                            </div>
                            <h4 className="text-sm font-bold text-white mb-2">PRO-FUNKTION: E-Mail Antwort-Agent</h4>
                            <p className="text-xs text-gray-400 max-w-sm mb-4 leading-relaxed">
                              Schalte das Google Gemini-gestützte SaaS-Modul frei, um kultur-optimierte E-Mail-Entwürfe in unter 2 Sekunden zu generieren!
                            </p>
                            <button
                              onClick={() => setActiveTab('billing')}
                              className="px-6 py-2.5 rounded-lg text-xs font-bold text-black gold-gradient-bg transition-all flex items-center gap-1.5 cursor-pointer hover:opacity-95"
                            >
                              Jetzt Upgrade freischalten
                              <Sparkle className="w-3.5 h-3.5 fill-black" />
                            </button>
                          </div>

                          {/* Blurred placeholder content behind */}
                          <div className="blur-[4px] pointer-events-none select-none text-left space-y-3 opacity-30">
                            <div className="h-4 w-1/3 bg-gray-700 rounded"></div>
                            <div className="h-20 bg-gray-800 rounded-xl"></div>
                            <div className="flex justify-between">
                              <div className="h-8 w-24 bg-gray-800 rounded"></div>
                              <div className="h-8 w-32 bg-amber-600 rounded"></div>
                            </div>
                          </div>

                        </div>
                      ) : (
                        /* UNLOCKED FULL SYSTEM */
                        <div className="space-y-4">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <p className="text-xs text-gray-400 leading-relaxed">
                              Erstellt einen zweisprachigen, warmherzigen Antwort-Entwurf direkt passend für die gewählten Bräuche.
                            </p>
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-gray-500 font-medium">Tonfall:</span>
                              <select
                                value={tone}
                                onChange={(e) => setTone(e.target.value)}
                                className="py-1 px-2 bg-[#0b0b0d] border border-white/10 text-xs text-gray-300 outline-none cursor-pointer"
                              >
                                <option value="herzlich & professionell">Herzlich</option>
                                <option value="formell & klassisch">Klassisch/Formell</option>
                                <option value="direkt & modern">Modern/Direkt</option>
                              </select>
                            </div>
                          </div>

                          <button
                            onClick={generateAiDraft}
                            disabled={isGenerating}
                            className="w-full py-3 rounded-xl text-xs font-bold text-black gold-gradient-bg transition-all cursor-pointer flex items-center justify-center gap-2"
                          >
                            <Sparkles className="w-4 h-4" />
                            {isGenerating ? "KI generiert Entwurf..." : "Kultur-optimierten KI-Antwortentwurf erstellen"}
                          </button>

                          {aiDraft && (
                            <div className="space-y-3.5 animate-float mt-4">
                              <textarea
                                rows={10}
                                value={aiDraft}
                                onChange={(e) => setAiDraft(e.target.value)}
                                className="w-full p-4 bg-[#050507] border border-white/10 rounded-xl text-[11px] text-gray-300 font-mono leading-relaxed focus:border-amber-500 outline-none resize-none"
                              />

                              <div className="flex justify-between items-center text-xs">
                                <button
                                  onClick={markResponded}
                                  className="px-4 py-2 bg-white/5 border border-white/10 hover:border-amber-500/30 rounded-lg text-[10px] font-semibold text-gray-400 hover:text-white transition-all cursor-pointer"
                                >
                                  Als Beantwortet markieren
                                </button>
                                <button
                                  onClick={handleCopy}
                                  className="px-5 py-2 rounded-lg font-bold text-black bg-[#e2b755] hover:bg-[#f0c975] transition-all flex items-center gap-1.5 cursor-pointer"
                                >
                                  {copied ? <Check className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                                  {copied ? "Kopiert!" : "Kopieren"}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                    </div>

                  </div>
                ) : (
                  <div className="text-center py-24 text-gray-500">
                    <Cpu className="w-12 h-12 text-amber-500/20 mx-auto mb-4 animate-float" />
                    <h4 className="text-base font-bold text-white mb-2">Keine Anfrage gewählt</h4>
                    <p className="text-xs max-w-xs mx-auto">Wähle links eine Zusage oder Lead aus, um das detaillierte Planungsprofil zu sichten.</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: EDIT PROFILE FORM */}
        {activeTab === 'profile' && selectedVendor && (
          <div className="glass p-6 sm:p-8 rounded-2xl border border-white/5 text-left max-w-3xl mx-auto">
            <h2 className="text-xl font-bold font-display text-white mb-2 flex items-center gap-2">
              <Settings className="w-5 h-5 text-amber-400" />
              Profil-Einstellungen verwalten
            </h2>
            <p className="text-xs text-gray-400 mb-8">
              Aktualisiere die öffentlich sichtbaren Suchparameter deines Profils für die MosaicMatch AI.
            </p>

            {saveSuccess && (
              <div className="p-4 rounded-xl mb-6 text-xs font-semibold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                <span>Änderungen erfolgreich in deiner Google Cloud Datenbank aktualisiert!</span>
              </div>
            )}

            <form onSubmit={handleProfileSave} className="space-y-6 text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block font-semibold text-gray-400 mb-1.5">Unternehmensname:</label>
                  <input 
                    type="text" 
                    disabled
                    value={selectedVendor.name}
                    className="w-full py-2.5 px-3 bg-white/5 border border-white/5 rounded-lg text-xs text-gray-500 outline-none select-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-400 mb-1.5">Kategorie:</label>
                  <input 
                    type="text" 
                    disabled
                    value={selectedVendor.category.toUpperCase()}
                    className="w-full py-2.5 px-3 bg-white/5 border border-white/5 rounded-lg text-xs text-gray-500 outline-none select-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <label className="block font-semibold text-gray-400 mb-1.5">Adresse / Stadt:</label>
                  <input 
                    type="text" 
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full py-2.5 px-3 bg-[#0b0b0d] border border-white/5 rounded-lg text-xs text-white focus:border-amber-500 outline-none"
                  />
                </div>
                
                <div>
                  <label className="block font-semibold text-gray-400 mb-1.5">Website-URL:</label>
                  <input 
                    type="url" 
                    required
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="w-full py-2.5 px-3 bg-[#0b0b0d] border border-white/5 rounded-lg text-xs text-white focus:border-amber-500 outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-400 mb-1.5">Telefonnummer:</label>
                  <input 
                    type="tel" 
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full py-2.5 px-3 bg-[#0b0b0d] border border-white/5 rounded-lg text-xs text-white focus:border-amber-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-400 mb-1.5">Ausführliche Beschreibung:</label>
                <textarea 
                  rows={6}
                  required
                  value={longDesc}
                  onChange={(e) => setLongDesc(e.target.value)}
                  className="w-full p-4 bg-[#0b0b0d] border border-white/5 rounded-lg text-xs text-white focus:border-amber-500 outline-none leading-relaxed resize-none"
                />
              </div>

              {/* Cultural specs badges showcase */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                <span className="font-bold text-gray-300 block mb-3">Erfasste AI-System-Tags:</span>
                <div className="flex flex-col gap-2">
                  <div>
                    <span className="text-[10px] text-gray-500 mr-2 font-semibold">Kulturen:</span>
                    {selectedVendor.cultures.map(c => (
                      <span key={c} className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/25 text-[#e2b755] mr-1.5 capitalize font-bold text-[9px]">{c}</span>
                    ))}
                  </div>
                  <div className="mt-2">
                    <span className="text-[10px] text-gray-500 mr-2 font-semibold">Sprachen:</span>
                    {selectedVendor.languages.map(l => (
                      <span key={l} className="px-2 py-0.5 rounded bg-white/5 border border-white/5 text-gray-300 mr-1.5 uppercase font-bold text-[9px]">{l}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-white/5">
                <button
                  type="submit"
                  className="px-8 py-3 rounded-xl font-bold text-black gold-gradient-bg transition-all cursor-pointer shadow shadow-amber-500/10 hover:shadow-amber-500/20"
                >
                  Profil-Daten speichern
                </button>
              </div>

            </form>
          </div>
        )}

        {/* TAB 3: BILLING & SUBSCRIPTIONS */}
        {activeTab === 'billing' && selectedVendor && (
          <div className="glass p-6 sm:p-8 rounded-2xl border border-white/5 text-left max-w-4xl mx-auto space-y-8">
            <div>
              <h2 className="text-xl font-bold font-display text-white mb-2 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#e2b755]" />
                Mein Abonnement & Abrechnungen
              </h2>
              <p className="text-xs text-gray-400">
                Verwalte deine Mitgliedsstufe. Durch ein Upgrade schaltest du qualifizierte Leads und exklusive AI-Funktionen frei.
              </p>
            </div>

            {/* Plan metrics cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              
              {/* Free card */}
              <div className={`p-6 rounded-2xl border flex flex-col justify-between transition-all ${
                activeTier === 'free' ? "border-amber-500/40 bg-amber-500/5 ring-1 ring-amber-500/25" : "border-white/5 bg-[#0b0b0e]"
              }`}>
                <div>
                  <h3 className="text-base font-bold text-white mb-1">Free Tarif</h3>
                  <p className="text-[10px] text-gray-500 mb-4">Grundlegende Sichtbarkeit im Verzeichnis.</p>
                  <div className="text-2xl font-black text-white font-mono mb-4">0 € <span className="text-xs text-gray-500 font-normal">/ monatlich</span></div>
                </div>
                {activeTier === 'free' ? (
                  <span className="w-full py-2 bg-white/5 border border-white/10 rounded-lg text-xs font-bold text-gray-400 text-center select-none block">
                    Aktiver Plan
                  </span>
                ) : (
                  <button
                    onClick={() => { setCheckoutPlan("Free"); setShowStripeModal(true); }}
                    className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-bold text-white transition-all cursor-pointer text-center block"
                  >
                    Auf Free wechseln
                  </button>
                )}
              </div>

              {/* Verified Pro */}
              <div className={`p-6 rounded-2xl border flex flex-col justify-between transition-all relative overflow-hidden ${
                activeTier === 'pro' ? "border-[#e2b755] bg-amber-500/5 ring-1 ring-[#e2b755]/25 shadow-lg shadow-amber-500/5" : "border-white/5 bg-[#0b0b0e]"
              }`}>
                {/* Glow ribbon */}
                <div className="absolute top-2 right-2 px-2 py-0.5 rounded text-[8px] bg-amber-500/10 border border-amber-500/20 text-[#e2b755] uppercase font-bold tracking-wider">
                  AI Unlocked
                </div>

                <div>
                  <h3 className="text-base font-bold text-white mb-1 flex items-center gap-1">
                    Verified Pro
                  </h3>
                  <p className="text-[10px] text-gray-500 mb-4">Voller AI E-Mail-Agent & verifiziertes Profil.</p>
                  <div className="text-2xl font-black text-white font-mono mb-4">149 € <span className="text-xs text-gray-500 font-normal">/ monatlich</span></div>
                </div>
                {activeTier === 'pro' ? (
                  <span className="w-full py-2 bg-amber-500/10 border border-[#e2b755]/30 rounded-lg text-xs font-bold text-[#e2b755] text-center select-none block">
                    Aktiver Plan
                  </span>
                ) : (
                  <button
                    onClick={() => { setCheckoutPlan("Verified Pro"); setShowStripeModal(true); }}
                    className="w-full py-2 rounded-lg text-xs font-bold text-black gold-gradient-bg transition-all cursor-pointer text-center block hover:opacity-95"
                  >
                    Buchen / Upgrade
                  </button>
                )}
              </div>

              {/* Premium Location */}
              <div className={`p-6 rounded-2xl border flex flex-col justify-between transition-all ${
                activeTier === 'premium_location' ? "border-amber-500/40 bg-amber-500/5 ring-1 ring-amber-500/25" : "border-white/5 bg-[#0b0b0e]"
              }`}>
                <div>
                  <h3 className="text-base font-bold text-white mb-1">Premium Venue</h3>
                  <p className="text-[10px] text-gray-500 mb-4">Top-Ranking & exklusive Vektor-Suche.</p>
                  <div className="text-2xl font-black text-white font-mono mb-4">299 € <span className="text-xs text-gray-500 font-normal">/ monatlich</span></div>
                </div>
                {activeTier === 'premium_location' ? (
                  <span className="w-full py-2 bg-amber-500/10 border border-[#e2b755]/30 rounded-lg text-xs font-bold text-[#e2b755] text-center select-none block">
                    Aktiver Plan
                  </span>
                ) : (
                  <button
                    onClick={() => { setCheckoutPlan("Premium Venue"); setShowStripeModal(true); }}
                    className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-bold text-white transition-all cursor-pointer text-center block"
                  >
                    Buchen / Upgrade
                  </button>
                )}
              </div>

            </div>

            {/* Features description matrix */}
            <div className="p-5 rounded-2xl bg-white/5 border border-white/5 text-xs text-left leading-relaxed">
              <span className="font-bold text-gray-300 block mb-2">Warum lohnt sich das Upgrade?</span>
              <ul className="space-y-2 text-gray-400">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  <span>**Kultur-Match-Garantie**: Erhalte exklusiven Zugang zu Leads, die einen Match-Score von &gt;90% erzielen.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  <span>**Google Gemini Integration**: Der AI E-Mail-Agent schreibt dir maßgeschneiderte E-Mails an das Brautpaar.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  <span>**Stripe Billing**: Einfache, verschlüsselte Abrechnung mit monatlicher Flexibilität und PDF-Rechnungserhalt.</span>
                </li>
              </ul>
            </div>

          </div>
        )}

      </div>

      {/* MOCK STRIPE CHECKOUT GATEWAY OVERLAY MODAL */}
      {showStripeModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md glass p-8 rounded-2xl border border-white/10 relative text-left">
            
            {/* Logo Stripe header */}
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <CreditCard className="w-6 h-6 text-indigo-400 animate-pulse" />
                <span className="text-base font-extrabold font-mono text-indigo-400 tracking-wider">Stripe Checkout</span>
              </div>
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Sichere Verbindung</span>
            </div>

            {stripeSuccess ? (
              <div className="py-12 text-center">
                <CheckCircle className="w-16 h-16 text-emerald-400 mx-auto mb-4 animate-bounce" />
                <h4 className="text-lg font-bold text-white mb-2">Zahlung erfolgreich!</h4>
                <p className="text-xs text-gray-400">Deine Mitgliedschaft wurde auf **{checkoutPlan}** aktualisiert.</p>
              </div>
            ) : (
              <form onSubmit={handleStripeCheckoutSubmit} className="space-y-5 text-xs">
                
                {/* Plan detail recap */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-white text-sm">{checkoutPlan} Plan</span>
                    <span className="font-bold text-[#e2b755] font-mono text-sm">
                      {checkoutPlan.includes("Free") ? "0 €" : checkoutPlan.includes("Pro") ? "149 €" : "299 €"} / Monat
                    </span>
                  </div>
                  <span className="text-[10px] text-gray-500 block mt-1">Automatische monatliche Abrechnung. Jederzeit kündbar.</span>
                </div>

                {checkoutPlan.includes("Free") ? (
                  <div className="space-y-4">
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Du wechselst zurück auf den kostenfreien Free-Tarif. Bitte beachte, dass damit deine AI-Gating-Sperren wieder aktiviert werden und deine Reichweite im Kultur-Matching sinkt.
                    </p>
                    
                    <div className="flex gap-3 justify-end pt-4 border-t border-white/5">
                      <button
                        type="button"
                        onClick={() => setShowStripeModal(false)}
                        className="px-4 py-2 border border-white/10 rounded-lg font-bold text-gray-400 hover:text-white transition-all cursor-pointer"
                      >
                        Abbrechen
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2 rounded-lg font-bold text-white bg-rose-600 hover:bg-rose-500 transition-all cursor-pointer"
                      >
                        Plan anpassen
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Standard credit card mock captures */
                  <div className="space-y-4">
                    <div>
                      <label className="block font-semibold text-gray-400 mb-1">Kartennummer:</label>
                      <input 
                        type="text" 
                        required
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full py-2.5 px-3 bg-[#0b0b0d] border border-white/5 rounded-lg font-mono text-sm text-white focus:border-indigo-500 outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold text-gray-400 mb-1">Gültig bis (MM/JJ):</label>
                        <input 
                          type="text" 
                          required
                          placeholder="12/28"
                          className="w-full py-2.5 px-3 bg-[#0b0b0d] border border-white/5 rounded-lg text-xs text-white focus:border-indigo-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-gray-400 mb-1">CVC Code:</label>
                        <input 
                          type="text" 
                          required
                          placeholder="123"
                          className="w-full py-2.5 px-3 bg-[#0b0b0d] border border-white/5 rounded-lg text-xs text-white focus:border-indigo-500 outline-none"
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex items-start gap-2 text-[10px] text-gray-500 leading-relaxed">
                      <Info className="w-4 h-4 text-indigo-400 shrink-0" />
                      <span>Mit dem Klick auf „Sicher abonnieren“ stimmst du den wiederkehrenden Belastungen von Stripe zu. Die Zahlung kann jederzeit im Dashboard gekündigt werden.</span>
                    </div>

                    {/* Form actions */}
                    <div className="flex gap-3 justify-end pt-4 border-t border-white/5">
                      <button
                        type="button"
                        onClick={() => setShowStripeModal(false)}
                        className="px-4 py-2 border border-white/10 rounded-lg font-bold text-gray-400 hover:text-white transition-all cursor-pointer"
                      >
                        Abbrechen
                      </button>
                      <button
                        type="submit"
                        disabled={stripeLoading}
                        className="px-6 py-2 rounded-lg font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        {stripeLoading ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            Verarbeite Zahlung...
                          </>
                        ) : (
                          <>
                            Sicher abonnieren ({checkoutPlan.includes("Pro") ? "149 €" : "299 €"})
                          </>
                        )}
                      </button>
                    </div>

                  </div>
                )}

              </form>
            )}

          </div>
        </div>
      )}

      </div>

      {/* REJECTION MODAL */}
      <ActionDropdown
        isOpen={showRejectModal}
        selectedReasonId={selectedRejectionReason}
        rejectionReasons={REJECTION_REASONS}
        onSelect={setSelectedRejectionReason}
        onClose={() => {
          setShowRejectModal(false);
          setSelectedRejectionReason("");
        }}
        onConfirm={handleLeadReject}
      />
    </>
  );
}

export default function VendorDashboard() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen bg-[#030303]">
        <div className="text-center">
          <Sparkles className="w-12 h-12 text-amber-500 animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white font-display">Lade Partner Portal...</h2>
        </div>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
