"use client";

import { useState, use } from "react";
import { Shield, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";

export default function VendorClaimPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);

  const [form, setForm] = useState({
    claimant_name: "",
    claimant_email: "",
    claimant_phone: "",
    claimant_role: "owner",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/vendors/${slug}/claim`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unbekannter Fehler");
      setSuccess(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-accent-emerald/10 border border-accent-emerald/20 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-accent-emerald" />
          </div>
          <h1 className="text-2xl font-display font-semibold text-foreground mb-3">
            Claim erfolgreich eingereicht!
          </h1>
          <p className="text-text-muted text-[14px] leading-relaxed mb-8">
            Dein Antrag wurde gespeichert. Wir prüfen deine Angaben und melden uns innerhalb von{" "}
            <strong>24 Stunden</strong> per E-Mail.
          </p>
          <Link
            href={`/vendor/${slug}`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-foreground text-background font-semibold text-[14px] hover:opacity-88 transition-all"
          >
            Zurück zum Profil
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground py-12 px-4">
      <div className="max-w-lg mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-5 h-5 text-accent-gold" />
            <span className="text-[11px] font-bold text-accent-gold uppercase tracking-widest">
              Profil beanspruchen
            </span>
          </div>
          <h1 className="text-2xl font-display font-semibold text-foreground mb-2">
            Gehört dieses Profil dir?
          </h1>
          <p className="text-text-muted text-[14px]">
            Bestätige deine Inhaberschaft und erhalte Zugriff auf dein Dashboard, Leads und
            Profilbearbeitung.
          </p>
        </div>

        <div className="bg-accent-gold/5 border border-accent-gold/15 rounded-2xl p-5 mb-6">
          <h3 className="font-semibold text-[13px] text-foreground mb-3">Nach dem Claim:</h3>
          <ul className="space-y-2">
            {[
              "Vollständiger Profilzugriff und -bearbeitung",
              "Eigenes Lead-Dashboard mit Anfragen",
              "AI-generierte Antwortentwürfe (Gemini)",
              "Statistiken: Views, Leads, Conversion",
              "Verifizierter Partner-Badge",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2 text-[13px] text-foreground/80">
                <CheckCircle className="w-4 h-4 text-accent-emerald shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { label: "Vollständiger Name *", key: "claimant_name", type: "text", placeholder: "Max Mustermann", required: true },
            { label: "Geschäftliche E-Mail *", key: "claimant_email", type: "email", placeholder: "info@euer-eventhaus.de", required: true },
            { label: "Telefon (für schnellere Prüfung)", key: "claimant_phone", type: "tel", placeholder: "+49 221 123456", required: false },
          ].map(({ label, key, type, placeholder, required }) => (
            <div key={key}>
              <label htmlFor={key} className="block text-[13px] font-semibold text-foreground mb-1.5">{label}</label>
              <input
                id={key}
                name={key}
                type={type}
                required={required}
                value={(form as any)[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-line bg-surface text-foreground text-[14px] focus:outline-none focus:border-accent-gold/40 transition-colors"
                placeholder={placeholder}
              />
            </div>
          ))}

          <div>
            <label htmlFor="claimant_role" className="block text-[13px] font-semibold text-foreground mb-1.5">Deine Rolle</label>
            <select
              id="claimant_role"
              name="claimant_role"
              value={form.claimant_role}
              onChange={(e) => setForm((f) => ({ ...f, claimant_role: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-line bg-surface text-foreground text-[14px] focus:outline-none focus:border-accent-gold/40 transition-colors"
            >
              <option value="owner">Inhaber / Geschäftsführer</option>
              <option value="manager">Manager / Ansprechpartner</option>
              <option value="marketing">Marketing / PR</option>
              <option value="other">Sonstiges</option>
            </select>
          </div>

          <div>
            <label htmlFor="message" className="block text-[13px] font-semibold text-foreground mb-1.5">Kurze Nachricht (optional)</label>
            <textarea
              id="message"
              name="message"
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-line bg-surface text-foreground text-[14px] focus:outline-none focus:border-accent-gold/40 transition-colors resize-none"
              placeholder="z.B. Website, Instagram oder weitere Hinweise zur Verifikation..."
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/8 border border-red-500/20 text-red-400 text-[13px]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-foreground text-background font-semibold text-[14px] hover:opacity-88 transition-all disabled:opacity-50"
          >
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Wird geprüft...</> : <><Shield className="w-4 h-4" />Profil beanspruchen</>}
          </button>

          <p className="text-[11px] text-text-subtle text-center">
            Wir verifizieren deine Angaben innerhalb von 24h. Keine automatische Freischaltung.
          </p>
        </form>
      </div>
    </div>
  );
}
