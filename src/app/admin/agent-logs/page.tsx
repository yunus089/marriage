"use client";

import { useState, useEffect, useCallback } from "react";
import { Activity, Zap, CheckCircle, AlertCircle, Clock, Bot, RefreshCw } from "lucide-react";

interface AgentLog {
  id: string;
  agent_name: string;
  trigger_event?: string;
  input_summary?: string;
  output_summary?: string;
  gemini_used: boolean;
  gemini_model?: string;
  duration_ms?: number;
  success: boolean;
  error_message?: string;
  created_at: string;
}

interface Stats {
  total_runs: number;
  gemini_calls: number;
  success_rate: number;
  avg_duration_ms: number;
  by_agent: { name: string; count: number }[];
}

const AGENT_LABELS: Record<string, string> = {
  "cultural-matching-agent": "🎯 Cultural Matching Agent",
  "vendor-onboarding-agent": "🏢 Vendor Onboarding Agent",
  "lead-qualification-agent": "📋 Lead Qualification Agent",
  "vendor-claim-processor": "🔏 Vendor Claim Processor",
  "vendor-response-agent": "✉️ Vendor Response Agent",
};

const AGENT_COLORS: Record<string, string> = {
  "cultural-matching-agent": "#e8a020",
  "vendor-onboarding-agent": "#3b82f6",
  "lead-qualification-agent": "#10b981",
  "vendor-claim-processor": "#8b5cf6",
  "vendor-response-agent": "#f43f5e",
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "gerade eben";
  if (mins < 60) return `vor ${mins} Min.`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `vor ${hours} Std.`;
  return `vor ${Math.floor(hours / 24)} Tagen`;
}

export default function AgentLogsPage() {
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/agent-logs");
      const json = await res.json();
      setLogs(json.logs ?? []);
      setStats(json.stats ?? null);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
    // Auto-refresh every 30s
    const interval = setInterval(fetchLogs, 30000);
    return () => clearInterval(interval);
  }, [fetchLogs]);

  const filtered = filter === "all" ? logs : logs.filter((l) => l.agent_name === filter);
  const uniqueAgents = [...new Set(logs.map((l) => l.agent_name))];

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Bot className="w-5 h-5 text-accent-gold" />
              <span className="text-[11px] font-bold text-accent-gold uppercase tracking-widest">
                MosaicMatch AI · XPRIZE Evidence
              </span>
            </div>
            <h1 className="text-2xl font-display font-semibold text-foreground">
              AI Agent Execution Logs
            </h1>
            <p className="text-text-muted text-[13px] mt-1">
              Live-Protokoll aller AI-Agenten-Ausführungen in Produktion
            </p>
          </div>
          <button
            onClick={fetchLogs}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-line text-[13px] font-semibold text-foreground hover:bg-surface transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Aktualisieren
          </button>
        </div>

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              {
                label: "Agent Runs", value: stats.total_runs, icon: Activity,
                color: "text-foreground", bg: "bg-surface",
              },
              {
                label: "Gemini Calls", value: stats.gemini_calls, icon: Zap,
                color: "text-accent-gold", bg: "bg-accent-gold/8",
              },
              {
                label: "Erfolgsrate", value: `${stats.success_rate}%`, icon: CheckCircle,
                color: "text-accent-emerald", bg: "bg-accent-emerald/8",
              },
              {
                label: "Ø Dauer", value: `${stats.avg_duration_ms}ms`, icon: Clock,
                color: "text-accent-warm", bg: "bg-accent-warm/8",
              },
            ].map(({ label, value, icon: Icon, color, bg }) => (
              <div key={label} className={`${bg} border border-line rounded-2xl p-5`}>
                <Icon className={`w-5 h-5 ${color} mb-3`} />
                <div className={`text-2xl font-bold ${color} font-mono`}>{value}</div>
                <div className="text-text-muted text-[12px] mt-1">{label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Agent breakdown */}
        {stats && stats.by_agent.length > 0 && (
          <div className="bg-surface border border-line rounded-2xl p-5 mb-6">
            <h3 className="text-[13px] font-semibold text-foreground mb-4">Runs pro Agent</h3>
            <div className="space-y-3">
              {stats.by_agent.map(({ name, count }) => {
                const pct = Math.round((count / stats.total_runs) * 100);
                const color = AGENT_COLORS[name] ?? "#888";
                return (
                  <div key={name}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[12px] text-foreground">{AGENT_LABELS[name] ?? name}</span>
                      <span className="text-[12px] font-mono text-text-muted">{count} runs</span>
                    </div>
                    <div className="h-2 bg-line rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, background: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-all ${
              filter === "all"
                ? "bg-foreground text-background border-foreground"
                : "border-line text-text-muted hover:border-foreground/30"
            }`}
          >
            Alle ({logs.length})
          </button>
          {uniqueAgents.map((agent) => (
            <button
              key={agent}
              onClick={() => setFilter(agent)}
              className={`px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-all ${
                filter === agent
                  ? "bg-foreground text-background border-foreground"
                  : "border-line text-text-muted hover:border-foreground/30"
              }`}
            >
              {AGENT_LABELS[agent] ?? agent} ({logs.filter((l) => l.agent_name === agent).length})
            </button>
          ))}
        </div>

        {/* Logs Table */}
        <div className="border border-line rounded-2xl overflow-hidden bg-card-bg-solid">
          {loading && logs.length === 0 ? (
            <div className="flex items-center justify-center py-20 text-text-muted">
              <RefreshCw className="w-5 h-5 animate-spin mr-2" />
              Lade Agent Logs...
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <Bot className="w-10 h-10 text-text-subtle mx-auto mb-3" />
              <p className="text-text-muted text-[14px]">Noch keine Agent-Logs vorhanden.</p>
              <p className="text-text-subtle text-[12px] mt-1">
                Starte das Matching oder sende einen Lead, um Logs zu erzeugen.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {filtered.map((log) => (
                <div
                  key={log.id}
                  className="hover:bg-surface/50 transition-colors cursor-pointer"
                  onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}
                >
                  <div className="flex items-start gap-4 p-4">
                    {/* Status icon */}
                    <div className="shrink-0 mt-0.5">
                      {log.success ? (
                        <CheckCircle className="w-4 h-4 text-accent-emerald" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-500" />
                      )}
                    </div>

                    {/* Main info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                          style={{
                            background: (AGENT_COLORS[log.agent_name] ?? "#888") + "20",
                            color: AGENT_COLORS[log.agent_name] ?? "#888",
                          }}
                        >
                          {AGENT_LABELS[log.agent_name] ?? log.agent_name}
                        </span>
                        {log.gemini_used && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent-gold/10 text-accent-gold border border-accent-gold/20">
                            ⚡ Gemini {log.gemini_model ?? ""}
                          </span>
                        )}
                        {log.trigger_event && (
                          <span className="text-[11px] text-text-subtle font-mono">
                            {log.trigger_event}
                          </span>
                        )}
                      </div>

                      <p className="text-[13px] text-foreground truncate">
                        {log.input_summary ?? "–"}
                      </p>
                      <p className="text-[12px] text-text-muted mt-0.5 truncate">
                        → {log.output_summary ?? "–"}
                      </p>
                    </div>

                    {/* Meta */}
                    <div className="shrink-0 text-right">
                      <div className="text-[11px] text-text-subtle font-mono">
                        {log.duration_ms != null ? `${log.duration_ms}ms` : "–"}
                      </div>
                      <div className="text-[11px] text-text-subtle mt-0.5">
                        {timeAgo(log.created_at)}
                      </div>
                    </div>
                  </div>

                  {/* Expanded row */}
                  {expandedId === log.id && (
                    <div className="px-4 pb-4 ml-8 space-y-2">
                      <div className="bg-background border border-line rounded-xl p-4 text-[12px] font-mono">
                        <div className="text-text-subtle mb-2 text-[10px] uppercase tracking-widest">Input</div>
                        <div className="text-foreground">{log.input_summary ?? "–"}</div>
                      </div>
                      <div className="bg-background border border-line rounded-xl p-4 text-[12px] font-mono">
                        <div className="text-text-subtle mb-2 text-[10px] uppercase tracking-widest">Output</div>
                        <div className="text-foreground">{log.output_summary ?? "–"}</div>
                      </div>
                      {log.error_message && (
                        <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 text-[12px] text-red-400 font-mono">
                          {log.error_message}
                        </div>
                      )}
                      <div className="text-[11px] text-text-subtle font-mono">
                        ID: {log.id} · {new Date(log.created_at).toLocaleString("de")}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {filtered.length > 0 && (
          <p className="text-center text-[11px] text-text-subtle mt-4">
            {filtered.length} Logs · Auto-Refresh alle 30 Sekunden
          </p>
        )}
      </div>
    </div>
  );
}
