import { useEffect, useState } from 'react';
import {
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  Save,
  Shield,
  X,
} from 'lucide-react';
import { maskMobile } from '../data/seedData';
import { getLeadPrivateMobile } from '../services/firestoreService';
import type { AdminRole, InsuranceLead, LeadStatus } from '../types';
import { getLeadStatusBadge } from './OverviewDashboard';

interface LeadDetailDrawerProps {
  lead: InsuranceLead | null;
  effectiveRole: AdminRole;
  actualRole: AdminRole;
  onClose: () => void;
  onSave: (lead: InsuranceLead, status: LeadStatus, notes: string) => Promise<void>;
}

const LEAD_STATUSES: LeadStatus[] = ['New', 'Contacted', 'Converted', 'Lost'];

export function LeadDetailDrawer({
  lead,
  effectiveRole,
  actualRole,
  onClose,
  onSave,
}: LeadDetailDrawerProps) {
  const [status, setStatus] = useState<LeadStatus>('New');
  const [notes, setNotes] = useState('');
  const [mobile, setMobile] = useState<string | null>(null);
  const [loadingMobile, setLoadingMobile] = useState(false);
  const [saving, setSaving] = useState(false);

  const isSuperView = effectiveRole === 'super_admin' && actualRole === 'super_admin';
  const canEdit = effectiveRole === 'super_admin' || effectiveRole === 'admin';

  useEffect(() => {
    if (!lead) return;
    setStatus(lead.status);
    setNotes(lead.notes || '');
    setMobile(null);

    if (isSuperView) {
      setLoadingMobile(true);
      getLeadPrivateMobile(lead.id)
        .then((m) => setMobile(m))
        .catch(() => setMobile(null))
        .finally(() => setLoadingMobile(false));
    }
  }, [lead, isSuperView]);

  if (!lead) return null;

  const digitsOnly = mobile ? mobile.replace(/\D/g, '') : '';
  const safeTelHref = digitsOnly ? `tel:+${digitsOnly}` : undefined;
  const safeWaHref = digitsOnly
    ? `https://wa.me/${digitsOnly}?text=${encodeURIComponent(
        `Hi ${lead.fullName}, following up from WalkSuraksha regarding your ${lead.plan} inquiry (${lead.company}).`
      )}`
    : undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    try {
      await onSave(lead, status, notes);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#0A3D2A]/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Lead detail for ${lead.fullName}`}
        className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-6 py-5 border-b border-[#E4EBE6] flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-bold text-[#111E17]">{lead.fullName}</h2>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getLeadStatusBadge(status)}`}
              >
                {status}
              </span>
            </div>
            <p className="text-xs text-[#5A6B62] mt-1">
              {lead.plan} • {lead.company}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lead details"
            className="p-1.5 rounded-lg text-[#5A6B62] hover:bg-[#F6F8F6] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Contact & Info Grid */}
          <div className="grid grid-cols-2 gap-4 pb-5 border-b border-[#ECF1ED]">
            <div>
              <div className="text-[11px] font-medium text-[#6D7E75] flex items-center gap-1">
                <MapPin className="w-3 h-3" /> City
              </div>
              <div className="text-sm font-semibold text-[#111E17] mt-1">{lead.city}</div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-[#6D7E75] flex items-center gap-1">
                <Shield className="w-3 h-3" /> Plan
              </div>
              <div className="text-sm font-semibold text-[#111E17] mt-1">{lead.plan}</div>
            </div>
            <div className="col-span-2">
              <div className="text-[11px] font-medium text-[#6D7E75] flex items-center gap-1">
                {isSuperView ? <Phone className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                Mobile Number
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                {isSuperView ? (
                  <span className="font-mono text-sm font-semibold text-[#0A3D2A] tabular-nums">
                    {loadingMobile ? 'Loading...' : mobile || 'Not provided'}
                  </span>
                ) : (
                  <span className="font-mono text-sm text-[#6D7E75] tabular-nums">
                    {maskMobile()} · Super Admin only
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Call & WhatsApp Actions */}
          <div className="grid grid-cols-2 gap-3">
            {isSuperView && safeTelHref ? (
              <a
                href={safeTelHref}
                className="py-2.5 px-4 rounded-xl bg-[#0A3D2A] hover:bg-[#115239] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Call Lead</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="py-2.5 px-4 rounded-xl bg-neutral-100 text-neutral-400 text-xs font-semibold flex items-center justify-center gap-2 cursor-not-allowed"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Call Locked</span>
              </button>
            )}
            {isSuperView && safeWaHref ? (
              <a
                href={safeWaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="py-2.5 px-4 rounded-xl bg-neutral-100 text-neutral-400 text-xs font-semibold flex items-center justify-center gap-2 cursor-not-allowed"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>WhatsApp Locked</span>
              </button>
            )}
          </div>

          {/* Status Change */}
          <div>
            <label className="block text-xs font-semibold text-[#111E17] mb-2">
              Lead Status
            </label>
            <div className="grid grid-cols-2 gap-2">
              {LEAD_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  disabled={!canEdit}
                  onClick={() => setStatus(st)}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                    status === st
                      ? 'border-[#0A3D2A] bg-[#EBF5E0] text-[#0A3D2A]'
                      : 'border-[#E4EBE6] bg-white text-[#5A6B62] hover:bg-[#F6F8F6]'
                  } ${!canEdit ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="lead-notes" className="block text-xs font-semibold text-[#111E17] mb-2">
              Follow-Up Notes
            </label>
            <textarea
              id="lead-notes"
              rows={4}
              maxLength={1200}
              disabled={!canEdit}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add call summary, policy preferences, or next follow-up date..."
              className="w-full p-3 text-sm rounded-xl border border-[#DCE5DE] bg-[#FAFBF9] text-[#111E17] focus:bg-white focus:border-[#0A3D2A] focus:outline-none disabled:opacity-60"
            />
          </div>

          <div className="text-[11px] text-[#6D7E75]">
            Source: {lead.source || 'App Inquiry'} · Assigned: {lead.assignedTo || 'Unassigned'}
          </div>

          <div className="pt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-xl border border-[#DCE5DE] text-xs font-semibold text-[#5A6B62] hover:bg-[#F6F8F6] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canEdit || saving}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
