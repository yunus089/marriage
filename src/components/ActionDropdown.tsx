"use client";

import { ShieldAlert } from "lucide-react";
import React from "react";

interface RejectionReason {
  id: string;
  label: string;
  desc: string;
}

interface ActionDropdownProps {
  isOpen: boolean;
  selectedReasonId: string;
  rejectionReasons: RejectionReason[];
  onSelect: (id: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}

export default function ActionDropdown({
  isOpen,
  selectedReasonId,
  rejectionReasons,
  onSelect,
  onClose,
  onConfirm,
}: ActionDropdownProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#0d0d10] border border-red-500/20 rounded-2xl p-7 text-left shadow-2xl animate-fade-in">
        <div className="flex items-center gap-2 mb-1">
          <ShieldAlert className="w-5 h-5 text-red-400" />
          <h3 className="text-base font-bold text-white">Anfrage ablehnen</h3>
        </div>
        <p className="text-xs text-gray-400 mb-5 leading-relaxed">
          Bitte wähle den strukturierten Ablehnungsgrund. Das hilft uns, das Matching-System zu verbessern.
        </p>

        <div className="space-y-2 mb-6 max-h-[380px] overflow-y-auto pr-1">
          {rejectionReasons.map((reason) => (
            <button
              key={reason.id}
              onClick={() => onSelect(reason.id)}
              className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                selectedReasonId === reason.id
                  ? "border-red-500/40 bg-red-500/10"
                  : "border-white/5 bg-white/[0.02] hover:border-white/10"
              }`}
            >
              <div
                className={`mt-0.5 w-3.5 h-3.5 rounded-full border-2 shrink-0 transition-all ${
                  selectedReasonId === reason.id
                    ? "border-red-400 bg-red-400"
                    : "border-white/20"
                }`}
              />
              <div>
                <div className="text-[12px] font-semibold text-white">{reason.label}</div>
                <div className="text-[10px] text-gray-500 mt-0.5">{reason.desc}</div>
              </div>
            </button>
          ))}
        </div>

        <div className="flex gap-3 pt-4 border-t border-white/5">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-white/10 text-xs font-semibold text-gray-400 hover:text-white transition-all cursor-pointer text-center bg-transparent"
          >
            Abbrechen
          </button>
          <button
            onClick={onConfirm}
            disabled={!selectedReasonId}
            className="flex-1 py-2.5 rounded-xl bg-red-500/80 hover:bg-red-500 disabled:opacity-40 text-xs font-bold text-white transition-all cursor-pointer text-center"
          >
            Ablehnung bestätigen
          </button>
        </div>
      </div>
    </div>
  );
}
