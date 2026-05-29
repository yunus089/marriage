"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useToast } from "@/hooks/useToast";
import {
  Shield, CheckCircle, AlertTriangle, Users, Bot, RefreshCw, Mail, Phone, Calendar,
  DollarSign, Check, X, ShieldAlert, Layers, Sparkles, MapPin, Building, ArrowRight,
  Send, Zap, Target, ChevronRight, TriangleAlert
} from "lucide-react";

interface Claim {
  id: string;
  vendor_id: string;
  claimant_name: string;
  claimant_email: string;
  claimant_phone?: string;
  claimant_role: string;
  message?: string;
  status: "pending" | "approved" | "rejected";
  reviewed_at?: string;
  created_at: string;
  vendors?: {
    name: string;
    slug: string;
  };
}

interface Lead {
  id: string;
  vendor_id?: string;
  couple_name: string;
  email: string;
  phone?: string;
  event_date?: string;
  guest_count?: number;
  budget_eur?: number;
  category?: string;
  city?: string;
  cultures: string[];
  rituals: string[];
  languages: string[];
  message?: string;
  quality_score: number;
  spam_score: number;
  status: string;
  created_at: string;
  vendors?: {
    name: string;
    slug: string;
  };
}

interface Vendor {
  id: string;
  slug: string;
  name: string;
  category: string;
  city: string;
  status: string;
  is_verified: boolean;
}

export default function AdminDashboard() {
  const { toast } = useToast();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"claims" | "leads" | "vendors" | "desk">("claims");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  // Operator Matching Desk state
  const [selectedBrief, setSelectedBrief] = useState<Lead | null>(null);
  const [introSentIds, setIntroSentIds] = useState<Set<string>>(new Set());
  const [introLoading, setIntroLoading] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const res = await fetch("/api/admin");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Fehler beim Laden");
      setClaims(json.claims ?? []);
      setLeads(json.leads ?? []);
      setVendors(json.vendors ?? []);
    } catch (e: any) {
      setErrorMessage(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleClaimAction = async (claimId: string, vendorId: string, action: "approve" | "reject") => {
    setActionLoadingId(claimId);
    setErrorMessage("");
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, claimId, vendorId }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Aktion fehlgeschlagen");
      
      // Instantly update local state
      setClaims((prev) =>
        prev.map((c) => (c.id === claimId ? { ...c, status: action === "approve" ? "approved" : "rejected" } : c))
      );
      setVendors((prev) =>
        prev.map((v) =>
          v.id === vendorId ? { ...v, status: action === "approve" ? "verified" : "unclaimed", is_verified: action === "approve" } : v
        )
      );
    } catch (e: any) {
      setErrorMessage(e.message);
      toast.error(`Fehler: ${e.message}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Stats calculation
  const pendingClaimsCount = claims.filter((c) => c.status === "pending").length;
  const totalLeadsCount = leads.length;
  const verifiedVendorsCount = vendors.filter((v) => v.is_verified).length;

  // Operator Desk: compute mock match score between a lead and a venue
  const computeMatchScore = (lead: Lead, vendor: Vendor): number => {
    let score = 70; // base
    if (vendor.city === lead.city) score += 10;
    if (vendor.is_verified) score += 10;
    if (vendor.category === "venue") score += 5;
    if (vendor.status === "verified") score += 5;
    return Math.min(score, 99);
  };

  const handleSendIntro = (vendorId: string, vendorName?: string) => {
    if (!selectedBrief) return;
    setIntroLoading(vendorId);
    setTimeout(() => {
      setIntroSentIds(prev => new Set([...prev, vendorId]));
      setIntroLoading(null);
      toast.success(`Intro an ${vendorName ?? "Venue"} gesendet!`);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#030303] text-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      {/* Dynamic Ambient Blur Orbs */}
      <div className="absolute top-[10%] left-[5%] w-[350px] h-[350px] rounded-full bg-accent-gold/5 blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[20%] right-[5%] w-[400px] h-[400px] rounded-full bg-rose-500/5 blur-[120px] pointer-events-none z-0"></div>

      <div className="mx-auto max-w-7xl relative z-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-white/5 pb-6 mb-8 gap-6 text-left">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-5 h-5 text-accent-gold" />
              <span className="text-[11px] font-bold text-accent-gold uppercase tracking-widest">
                MosaicMatch AI · System Administration
              </span>
            </div>
            <h1 className="text-3xl font-extrabold font-display text-white">
              System Admin Dashboard
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Verwalte Partner-Claims, überprüfe Kundenanfragen und überwache die AI-Gating-Systeme.
            </p>
          </div>
          <div className="flex gap-3 shrink-0">
            <Link
              href="/admin/agent-logs"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-gray-300 hover:text-white transition-all"
            >
              <Bot className="w-4 h-4 text-accent-gold" />
              AI Agent Logs
            </Link>
            <button
              onClick={fetchData}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-xs font-semibold text-white hover:bg-white/5 transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Aktualisieren
            </button>
          </div>
        </div>

        {/* Error notification */}
        {errorMessage && (
          <div className="p-4 rounded-xl mb-6 text-xs font-semibold bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-2 text-left">
            <AlertTriangle className="w-4 h-4" />
            <span>Fehler: {errorMessage}</span>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8 text-left">
          <div className="p-5 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest block mb-1">Offene Partner Claims</span>
              <div className="text-3xl font-black text-white font-mono">{pendingClaimsCount}</div>
            </div>
            <div className="p-3 rounded-xl bg-amber-500/10 text-[#e2b755] border border-amber-500/20">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest block mb-1">Empfangene Leads</span>
              <div className="text-3xl font-black text-white font-mono">{totalLeadsCount}</div>
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest block mb-1">Verifizierte Partner</span>
              <div className="text-3xl font-black text-white font-mono">{verifiedVendorsCount}</div>
            </div>
            <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto border-b border-white/5 mb-8 text-xs font-semibold text-gray-400">
          <button
            onClick={() => setActiveTab("claims")}
            className={`py-3 px-6 border-b-2 transition-all flex items-center gap-2 shrink-0 ${
              activeTab === "claims" ? "border-[#e2b755] text-white bg-white/5" : "border-transparent hover:text-white"
            }`}
          >
            <Shield className="w-4 h-4" />
            Claims Manager ({claims.length})
          </button>
          <button
            onClick={() => setActiveTab("leads")}
            className={`py-3 px-6 border-b-2 transition-all flex items-center gap-2 shrink-0 ${
              activeTab === "leads" ? "border-[#e2b755] text-white bg-white/5" : "border-transparent hover:text-white"
            }`}
          >
            <Layers className="w-4 h-4" />
            Leads Analytics ({leads.length})
          </button>
          <button
            onClick={() => setActiveTab("vendors")}
            className={`py-3 px-6 border-b-2 transition-all flex items-center gap-2 shrink-0 ${
              activeTab === "vendors" ? "border-[#e2b755] text-white bg-white/5" : "border-transparent hover:text-white"
            }`}
          >
            <Building className="w-4 h-4" />
            Vendor Registry ({vendors.length})
          </button>
          <button
            onClick={() => { setActiveTab("desk"); setSelectedBrief(null); setIntroSentIds(new Set()); }}
            className={`py-3 px-6 border-b-2 transition-all flex items-center gap-2 shrink-0 ${
              activeTab === "desk" ? "border-[#e2b755] text-white bg-white/5" : "border-transparent hover:text-white"
            }`}
          >
            <Target className="w-4 h-4" />
            Operator Matching Desk
            <span className="ml-1 px-1.5 py-0.5 rounded text-[8px] font-black bg-amber-500/20 text-[#e2b755] uppercase tracking-wider">Intern</span>
          </button>
        </div>

        {/* TAB WORKSPACE */}
        <div className="bg-[#0b0b0d] border border-white/5 rounded-2xl overflow-hidden p-6 text-left">
          
          {loading && (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500">
              <RefreshCw className="w-8 h-8 animate-spin text-accent-gold mb-4" />
              <p className="text-xs">Lade Administrationsdaten...</p>
            </div>
          )}

          {/* TAB 1: CLAIMS MANAGER */}
          {!loading && activeTab === "claims" && (
            <div className="space-y-6">
              <h2 className="text-base font-bold font-display text-white">Anfragen zur Profil-Beanspruchung</h2>
              {claims.length === 0 ? (
                <div className="py-16 text-center text-gray-500 text-xs">
                  Bisher wurden keine Claims eingereicht.
                </div>
              ) : (
                <div className="space-y-4">
                  {claims.map((claim) => (
                    <div
                      key={claim.id}
                      className={`p-5 rounded-xl border flex flex-col md:flex-row justify-between items-start md:items-center gap-6 transition-all ${
                        claim.status === "pending"
                          ? "bg-amber-500/[0.02] border-amber-500/20"
                          : claim.status === "approved"
                          ? "bg-emerald-500/[0.02] border-emerald-500/20"
                          : "bg-white/[0.01] border-white/5"
                      }`}
                    >
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-white text-sm">{claim.claimant_name}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-gray-400 font-mono">
                            {claim.claimant_role}
                          </span>
                          <span
                            className={`text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                              claim.status === "pending"
                                ? "bg-amber-500/10 text-[#e2b755] border border-amber-500/20"
                                : claim.status === "approved"
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : "bg-red-500/10 text-red-400 border border-red-500/20"
                            }`}
                          >
                            {claim.status}
                          </span>
                        </div>
                        <div className="text-xs text-gray-400 space-y-1">
                          <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-gray-500" /> {claim.claimant_email}</p>
                          {claim.claimant_phone && (
                            <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-gray-500" /> {claim.claimant_phone}</p>
                          )}
                          <p className="flex items-center gap-1.5">
                            <Building className="w-3.5 h-3.5 text-gray-500" /> 
                            <span>Anbieter: </span>
                            <Link href={`/vendor/${claim.vendors?.slug}`} className="text-[#e2b755] hover:underline font-bold">
                              {claim.vendors?.name ?? "Gelöschter Anbieter"}
                            </Link>
                          </p>
                        </div>
                        {claim.message && (
                          <div className="p-3 bg-[#030303] rounded-lg border border-white/5 text-xs text-gray-400 italic">
                            "{claim.message}"
                          </div>
                        )}
                        <div className="text-[9px] text-gray-600 font-mono">
                          Eingereicht am: {new Date(claim.created_at).toLocaleString("de")}
                        </div>
                      </div>

                      {claim.status === "pending" && (
                        <div className="flex gap-2 shrink-0 w-full md:w-auto">
                          <button
                            onClick={() => handleClaimAction(claim.id, claim.vendor_id, "reject")}
                            disabled={actionLoadingId === claim.id}
                            className="flex-1 md:flex-initial py-2 px-4 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/30 text-red-400 text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" /> Rejekt
                          </button>
                          <button
                            onClick={() => handleClaimAction(claim.id, claim.vendor_id, "approve")}
                            disabled={actionLoadingId === claim.id}
                            className="flex-1 md:flex-initial py-2 px-4 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" /> Genehmigen
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: LEADS ANALYTICS */}
          {!loading && activeTab === "leads" && (
            <div className="space-y-6">
              <h2 className="text-base font-bold font-display text-white">Eingegangene Hochzeits-Leads</h2>
              {leads.length === 0 ? (
                <div className="py-16 text-center text-gray-500 text-xs">
                  Bisher wurden keine Leads verzeichnet.
                </div>
              ) : (
                <div className="space-y-4">
                  {leads.map((lead) => (
                    <div
                      key={lead.id}
                      className="p-5 rounded-xl border bg-white/[0.01] border-white/5 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/5 pb-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-white text-sm">{lead.couple_name}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-[#e2b755] border border-amber-500/20 uppercase font-black">
                              {lead.category}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-gray-400">
                              {lead.city}
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-1">
                            Anbieter: {lead.vendors ? (
                              <Link href={`/vendor/${lead.vendors.slug}`} className="text-[#e2b755] hover:underline font-semibold">
                                {lead.vendors.name}
                              </Link>
                            ) : (
                              "Keiner (Allgemeine Suche)"
                            )}
                          </p>
                        </div>

                        {/* Scores */}
                        <div className="flex gap-2">
                          <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] rounded-lg text-center font-mono">
                            <span className="block text-[8px] text-gray-500 uppercase font-sans">Qualität</span>
                            <strong>{lead.quality_score}%</strong>
                          </div>
                          <div className="px-3 py-1 bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] rounded-lg text-center font-mono">
                            <span className="block text-[8px] text-gray-500 uppercase font-sans">Spam</span>
                            <strong>{lead.spam_score}%</strong>
                          </div>
                        </div>
                      </div>

                      {/* Specs */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-[11px] bg-white/5 p-3 rounded-lg border border-white/5">
                        <div className="flex items-center gap-1.5 text-gray-400">
                          <Calendar className="w-3.5 h-3.5 text-gray-500" />
                          <span>Datum: <strong className="text-white">{lead.event_date ?? "–"}</strong></span>
                        </div>
                        <div className="flex items-center gap-1.5 text-gray-400">
                          <Users className="w-3.5 h-3.5 text-gray-500" />
                          <span>Gäste: <strong className="text-white">{lead.guest_count ?? "–"}</strong></span>
                        </div>
                        <div className="flex items-center gap-1.5 text-gray-400">
                          <DollarSign className="w-3.5 h-3.5 text-gray-500" />
                          <span>Budget: <strong className="text-white">{lead.budget_eur ? `${lead.budget_eur.toLocaleString("de")} €` : "–"}</strong></span>
                        </div>
                        <div className="flex items-center gap-1.5 text-gray-400">
                          <Mail className="w-3.5 h-3.5 text-gray-500" />
                          <span className="truncate">E-Mail: <strong className="text-white">{lead.email}</strong></span>
                        </div>
                      </div>

                      {/* Message & tags */}
                      <div className="space-y-2">
                        {lead.message && (
                          <div className="p-3 bg-[#030303] rounded-lg border border-white/5 text-xs text-gray-300 italic">
                            "{lead.message}"
                          </div>
                        )}
                        <div className="flex flex-wrap gap-1.5 text-[9px]">
                          {lead.cultures.map((c) => (
                            <span key={c} className="px-2 py-0.5 rounded bg-amber-500/5 text-[#e2b755] border border-amber-500/15 capitalize">
                              {c}
                            </span>
                          ))}
                          {lead.rituals.map((r) => (
                            <span key={r} className="px-2 py-0.5 rounded bg-purple-500/5 text-purple-400 border border-purple-500/15 capitalize">
                              {r}
                            </span>
                          ))}
                          {lead.languages.map((l) => (
                            <span key={l} className="px-2 py-0.5 rounded bg-blue-500/5 text-blue-400 border border-blue-500/15 uppercase">
                              {l}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="text-[9px] text-gray-600 font-mono pt-2 flex justify-between">
                        <span>Lead-ID: {lead.id}</span>
                        <span>Erstellt am: {new Date(lead.created_at).toLocaleString("de")}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: VENDOR REGISTRY */}
          {!loading && activeTab === "vendors" && (
            <div className="space-y-6">
              <h2 className="text-base font-bold font-display text-white">Registrierte Anbieter und Dienstleister</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-gray-400 border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-gray-500 uppercase tracking-widest text-[9px]">
                      <th className="py-3 px-4">Unternehmen</th>
                      <th className="py-3 px-4">Kategorie</th>
                      <th className="py-3 px-4">Stadt</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Verifiziert</th>
                      <th className="py-3 px-4 text-right">Profil</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {vendors.map((vendor) => (
                      <tr key={vendor.id} className="hover:bg-white/[0.02]">
                        <td className="py-3 px-4 font-bold text-white">{vendor.name}</td>
                        <td className="py-3 px-4 capitalize font-mono text-[10px]">{vendor.category}</td>
                        <td className="py-3 px-4">{vendor.city}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                              vendor.status === "verified"
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : vendor.status === "claimed"
                                ? "bg-amber-500/10 text-[#e2b755] border border-amber-500/20"
                                : "bg-white/5 text-gray-400 border border-white/10"
                            }`}
                          >
                            {vendor.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {vendor.is_verified ? (
                            <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                              <CheckCircle className="w-3.5 h-3.5" /> Ja
                            </span>
                          ) : (
                            <span className="text-gray-500 flex items-center gap-1">
                              <X className="w-3.5 h-3.5" /> Nein
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Link
                            href={`/vendor/${vendor.slug}`}
                            className="inline-flex items-center gap-1 text-[#e2b755] hover:underline"
                          >
                            Ansehen <ArrowRight className="w-3 h-3" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: OPERATOR MATCHING DESK */}
          {!loading && activeTab === "desk" && (
            <div className="text-left">
              {/* Desktop-only notice on mobile */}
              <div className="block sm:hidden p-8 text-center">
                <TriangleAlert className="w-10 h-10 text-amber-400 mx-auto mb-3" />
                <h3 className="text-sm font-bold text-white mb-1">Desktop erforderlich</h3>
                <p className="text-xs text-gray-400">Der Matching Desk ist für Operator-Arbeit am Desktop optimiert.</p>
              </div>

              <div className="hidden sm:grid sm:grid-cols-[260px_1fr_280px] gap-0 min-h-[600px] -mx-6 -mt-0 rounded-xl overflow-hidden border border-white/5">

                {/* COL 1: Unprocessed Briefs list */}
                <div className="border-r border-white/5 bg-[#080809] flex flex-col">
                  <div className="p-4 border-b border-white/5">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#e2b755]" />
                      <span className="text-[11px] font-bold text-white uppercase tracking-wider">Wedding Briefs</span>
                      <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded bg-amber-500/15 text-[#e2b755] font-black">{leads.filter(l => l.status === 'new').length} offen</span>
                    </div>
                  </div>
                  <div className="overflow-y-auto flex-1">
                    {leads.length === 0 ? (
                      <div className="p-6 text-center text-gray-600 text-xs">
                        Keine Briefs verfügbar.
                      </div>
                    ) : (
                      leads.map(lead => (
                        <button
                          key={lead.id}
                          onClick={() => { setSelectedBrief(lead); setIntroSentIds(new Set()); }}
                          className={`w-full text-left px-4 py-3.5 border-b border-white/5 transition-all ${
                            selectedBrief?.id === lead.id
                              ? "bg-amber-500/10 border-l-2 border-l-[#e2b755]"
                              : "hover:bg-white/[0.03]"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[12px] font-bold text-white truncate max-w-[140px]">{lead.couple_name}</span>
                            <span className={`text-[9px] font-black px-1.5 rounded ${
                              lead.status === 'new' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-white/5 text-gray-500'
                            }`}>{lead.status === 'new' ? 'NEU' : lead.status.toUpperCase()}</span>
                          </div>
                          <div className="text-[10px] text-gray-500 space-y-0.5">
                            <div>{lead.guest_count ?? '?'} Gäste · {lead.city ?? '?'}</div>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {(lead.cultures ?? []).slice(0, 3).map(c => (
                                <span key={c} className="px-1.5 py-0.5 rounded bg-amber-500/10 text-[#e2b755] text-[8px] font-bold capitalize">{c}</span>
                              ))}
                            </div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>

                {/* COL 2: Selected Brief Detail */}
                <div className="bg-[#0a0a0c] border-r border-white/5 flex flex-col">
                  {selectedBrief ? (
                    <>
                      <div className="p-5 border-b border-white/5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-base font-bold text-white">{selectedBrief.couple_name}</h3>
                            <p className="text-[11px] text-gray-500 mt-0.5">{selectedBrief.email} · {selectedBrief.phone ?? '–'}</p>
                          </div>
                          <div className="px-2 py-1 rounded text-[9px] font-black bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
                            Q: {selectedBrief.quality_score}%
                          </div>
                        </div>
                      </div>

                      <div className="p-5 overflow-y-auto flex-1 space-y-5">
                        {/* Key Specs Grid */}
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { label: 'Gäste', value: selectedBrief.guest_count ?? '–' },
                            { label: 'Budget', value: selectedBrief.budget_eur ? `${selectedBrief.budget_eur.toLocaleString('de')} €` : '–' },
                            { label: 'Datum', value: selectedBrief.event_date ?? 'offen' },
                            { label: 'Stadt', value: selectedBrief.city ?? '–' },
                          ].map(({ label, value }) => (
                            <div key={label} className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                              <div className="text-[9px] text-gray-500 uppercase font-bold tracking-wider mb-1">{label}</div>
                              <div className="text-[13px] font-bold text-white">{String(value)}</div>
                            </div>
                          ))}
                        </div>

                        {/* Tags */}
                        <div className="space-y-2">
                          <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Kulturen</div>
                          <div className="flex flex-wrap gap-1.5">
                            {(selectedBrief.cultures ?? []).map(c => (
                              <span key={c} className="px-2 py-1 rounded bg-amber-500/10 border border-amber-500/20 text-[#e2b755] text-[10px] font-bold capitalize">{c}</span>
                            ))}
                          </div>
                          <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-3">Rituale</div>
                          <div className="flex flex-wrap gap-1.5">
                            {(selectedBrief.rituals ?? []).map(r => (
                              <span key={r} className="px-2 py-1 rounded bg-purple-500/10 border border-purple-500/20 text-purple-400 text-[10px] font-bold capitalize">{r}</span>
                            ))}
                          </div>
                        </div>

                        {/* Message */}
                        {selectedBrief.message && (
                          <div>
                            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Nachricht des Paares</div>
                            <p className="p-3 rounded-lg bg-[#050507] border border-white/5 text-[11px] text-gray-300 leading-relaxed italic">
                              &ldquo;{selectedBrief.message}&rdquo;
                            </p>
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                      <ChevronRight className="w-10 h-10 text-white/5 mb-3" />
                      <p className="text-sm font-semibold text-gray-600">Kein Brief gewählt</p>
                      <p className="text-xs text-gray-700 mt-1">Wähle links ein Wedding Brief aus.</p>
                    </div>
                  )}
                </div>

                {/* COL 3: Venue Match Panel */}
                <div className="bg-[#080809] flex flex-col">
                  <div className="p-4 border-b border-white/5">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-[#e2b755]" />
                      <span className="text-[11px] font-bold text-white uppercase tracking-wider">Venue Matches</span>
                    </div>
                  </div>

                  {selectedBrief ? (
                    <div className="overflow-y-auto flex-1 p-3 space-y-2">
                      {(() => {
                        const venueVendors = vendors.filter(v => v.category === "venue");
                        const scored = venueVendors
                          .map(v => ({ vendor: v, score: computeMatchScore(selectedBrief, v) }))
                          .sort((a, b) => b.score - a.score);
                        const topScore = scored[0]?.score ?? 0;
                        const hasGoodMatch = topScore >= 70;

                        return (
                          <>
                            {!hasGoodMatch && (
                              <div className="mb-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-2">
                                <TriangleAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                                <div>
                                  <div className="text-[11px] font-bold text-amber-400">Zero-Fit Rescue</div>
                                  <div className="text-[10px] text-gray-400 mt-0.5">Kein Venue über 70% Match. Manuelle Prüfung notwendig.</div>
                                </div>
                              </div>
                            )}

                            {scored.length === 0 ? (
                              <div className="p-6 text-center text-gray-600 text-xs">
                                Keine Venues in der Datenbank.
                              </div>
                            ) : (
                              scored.map(({ vendor, score }) => {
                                const sent = introSentIds.has(vendor.id);
                                const isLoading = introLoading === vendor.id;
                                return (
                                  <div
                                    key={vendor.id}
                                    className={`p-3 rounded-xl border transition-all ${
                                      sent
                                        ? "border-emerald-500/20 bg-emerald-500/[0.04]"
                                        : score >= 85
                                        ? "border-amber-500/20 bg-amber-500/[0.04]"
                                        : "border-white/5 bg-white/[0.02]"
                                    }`}
                                  >
                                    <div className="flex items-start justify-between gap-2 mb-2">
                                      <div className="min-w-0">
                                        <div className="text-[12px] font-bold text-white truncate">{vendor.name}</div>
                                        <div className="text-[10px] text-gray-500">{vendor.city}</div>
                                      </div>
                                      <div className={`text-[10px] font-black px-2 py-0.5 rounded shrink-0 ${
                                        score >= 85 ? "bg-emerald-500/15 text-emerald-400"
                                        : score >= 70 ? "bg-amber-500/15 text-[#e2b755]"
                                        : "bg-white/5 text-gray-500"
                                      }`}>
                                        {score}%
                                      </div>
                                    </div>

                                    {sent ? (
                                      <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-semibold">
                                        <Check className="w-3 h-3" /> Intro gesendet
                                      </div>
                                    ) : (
                                      <button
                                        onClick={() => handleSendIntro(vendor.id)}
                                        disabled={isLoading}
                                        className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-[#e2b755] hover:bg-[#f0c975] disabled:opacity-50 text-[10px] font-bold text-black transition-all cursor-pointer"
                                      >
                                        {isLoading ? (
                                          <RefreshCw className="w-3 h-3 animate-spin" />
                                        ) : (
                                          <Send className="w-3 h-3" />
                                        )}
                                        {isLoading ? 'Wird gesendet...' : 'Intro senden'}
                                      </button>
                                    )}
                                  </div>
                                );
                              })
                            )}
                          </>
                        );
                      })()}
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
                      <Zap className="w-8 h-8 text-white/5 mb-3" />
                      <p className="text-xs text-gray-600">Brief wählen um Venues zu sehen.</p>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
