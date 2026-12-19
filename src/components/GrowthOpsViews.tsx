import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Image as ImageIcon,
  Lock,
  Plus,
  Save,
  Search,
  Send,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { formatIndianNumber } from '../data/seedData';
import { getRedeemPrivateContact } from '../services/firestoreService';
import type {
  AdminRole,
  Banner,
  BannerLinkType,
  NotificationItem,
  NotificationStatus,
  NotificationTarget,
  RedeemRequest,
  RedeemStatus,
  Referral,
  ReferralSettings,
  ReferralStatus,
  SupportTicket,
  SupportTicketPriority,
  SupportTicketStatus,
} from '../types';

function formatTimestamp(val: unknown): string {
  const ts = val as { toDate?: () => Date } | undefined;
  if (ts?.toDate) {
    return ts.toDate().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return 'Just now';
}

/* ---------------- 1. REFERRALS & REFERRAL SETTINGS ---------------- */
const REFERRAL_STATUS_STYLES: Record<ReferralStatus, string> = {
  pending: 'bg-[#FFF7ED] text-[#C2410C]',
  joined: 'bg-[#EFF6FF] text-[#1D4ED8]',
  rewarded: 'bg-[#E8F5E9] text-[#15803D]',
  rejected: 'bg-neutral-100 text-neutral-600',
};

export function ReferralsView({
  referrals,
  referralSettings,
  actualRole,
  effectiveRole,
  onApproveReward,
  onRejectReferral,
  onSaveSettings,
}: {
  referrals: Referral[];
  referralSettings: ReferralSettings;
  actualRole: AdminRole;
  effectiveRole: AdminRole;
  onApproveReward: (ref: Referral) => Promise<void>;
  onRejectReferral: (ref: Referral) => Promise<void>;
  onSaveSettings: (s: ReferralSettings) => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ReferralStatus>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [settingsForm, setSettingsForm] = useState<ReferralSettings>(referralSettings);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setSettingsForm(referralSettings);
  }, [referralSettings]);

  const canUpdateStatus = effectiveRole === 'super_admin' || effectiveRole === 'admin';
  const canSaveSettings = actualRole === 'super_admin' && effectiveRole === 'super_admin';

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return referrals.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (
        q &&
        !r.referrerCode.toLowerCase().includes(q) &&
        !r.referrerName.toLowerCase().includes(q) &&
        !r.referredUserName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [referrals, search, statusFilter]);

  const handleApprove = async (ref: Referral) => {
    setBusyId(ref.id);
    try {
      await onApproveReward(ref);
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (ref: Referral) => {
    setBusyId(ref.id);
    try {
      await onRejectReferral(ref);
    } finally {
      setBusyId(null);
    }
  };

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSaveSettings) return;
    setSavingSettings(true);
    try {
      await onSaveSettings(settingsForm);
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Referrals Table */}
      <div className="bg-white border border-[#E4EBE6] rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-[#ECF1ED] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
            <div className="relative flex-1 max-w-xs">
              <Search className="w-4 h-4 text-[#7A8A81] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search referrer code or name..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#F6F8F6] border border-[#E4EBE6] focus:bg-white focus:border-[#0A3D2A] focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-0.5 p-1 bg-[#F2F5F3] rounded-xl">
              {(['all', 'pending', 'joined', 'rewarded', 'rejected'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold capitalize transition-colors whitespace-nowrap cursor-pointer ${
                    statusFilter === st
                      ? 'bg-white text-[#0A3D2A] shadow-sm'
                      : 'text-[#5A6B62] hover:text-[#111E17]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
          <span className="text-xs font-medium text-[#6D7E75] tabular-nums">
            {filtered.length} referrals
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-[#FAFBF9] border-b border-[#E4EBE6] text-[11px] font-semibold text-[#5A6B62]">
                <th className="py-3 px-5">Referrer</th>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Referred User</th>
                <th className="py-3 px-4 text-right">Reward Coins</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F4F1] text-xs">
              {filtered.map((ref) => {
                const isActionable = ref.status === 'pending' || ref.status === 'joined';
                return (
                  <tr key={ref.id} className="hover:bg-[#F7FAF8] transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-semibold text-[#111E17]">{ref.referrerName}</div>
                      <div className="text-[11px] text-[#6D7E75]">{formatTimestamp(ref.createdAt)}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#0A3D2A]">
                      {ref.referrerCode}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#111E17]">{ref.referredUserName}</div>
                      <div className="font-mono text-[11px] text-[#6D7E75] tabular-nums">
                        Mobile •••• {ref.referredMobileLast4}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-[#B47D08] tabular-nums">
                      {formatIndianNumber(ref.rewardCoins)} Coins
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${REFERRAL_STATUS_STYLES[ref.status]}`}
                      >
                        {ref.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      {canUpdateStatus && isActionable ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busyId === ref.id}
                            onClick={() => handleApprove(ref)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-[11px] font-semibold whitespace-nowrap disabled:opacity-50 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Approve Reward
                          </button>
                          <button
                            type="button"
                            disabled={busyId === ref.id}
                            onClick={() => handleReject(ref)}
                            className="px-2.5 py-1.5 rounded-lg border border-[#DCE5DE] text-[#5A6B62] hover:bg-neutral-50 text-[11px] font-semibold cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#8A9991]">
                          {ref.status === 'rewarded' ? 'Coins credited' : ref.status === 'rejected' ? 'Rejected' : 'View only'}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#5A6B62]">
                    No referrals match your search or status filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Refer & Earn Settings Form (Super Admin ONLY) */}
      <form
        onSubmit={handleSettingsSubmit}
        className="bg-white border border-[#E4EBE6] rounded-2xl p-6 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#ECF1ED]">
          <div>
            <h2 className="font-display text-base font-bold text-[#111E17]">
              Refer &amp; Earn Program Settings
            </h2>
            <p className="text-xs text-[#5A6B62] mt-0.5">
              Stored in <span className="font-mono text-[#0A3D2A]">referralSettings/default</span>.
              Only Super Admin can save changes.
            </p>
          </div>
          {!canSaveSettings && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 text-xs font-semibold">
              <Lock className="w-3.5 h-3.5" /> Super Admin Only
            </span>
          )}
        </div>

        <label className="flex items-center justify-between py-2 border-b border-[#F2F6F3]">
          <div>
            <div className="text-xs font-semibold text-[#111E17]">Enable Refer &amp; Earn Program</div>
            <div className="text-[11px] text-[#6D7E75]">Toggle visibility and invite code rewards in the app</div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settingsForm.enabled}
            disabled={!canSaveSettings}
            onClick={() => setSettingsForm({ ...settingsForm, enabled: !settingsForm.enabled })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              settingsForm.enabled ? 'bg-[#16A34A]' : 'bg-neutral-300'
            } ${!canSaveSettings ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                settingsForm.enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#111E17]">Referrer Bonus (Coins)</span>
            <input
              type="number"
              min={0}
              disabled={!canSaveSettings}
              value={settingsForm.referrerBonusCoins}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, referrerBonusCoins: Number(e.target.value) })
              }
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-xl border border-[#DCE5DE] bg-[#FAFBF9] disabled:opacity-60"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#111E17]">Referred Bonus (Coins)</span>
            <input
              type="number"
              min={0}
              disabled={!canSaveSettings}
              value={settingsForm.referredBonusCoins}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, referredBonusCoins: Number(e.target.value) })
              }
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-xl border border-[#DCE5DE] bg-[#FAFBF9] disabled:opacity-60"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#111E17]">Min Steps to Unlock</span>
            <input
              type="number"
              min={0}
              disabled={!canSaveSettings}
              value={settingsForm.minStepsToUnlock}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, minStepsToUnlock: Number(e.target.value) })
              }
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-xl border border-[#DCE5DE] bg-[#FAFBF9] disabled:opacity-60"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#111E17]">Max Referrals / Day</span>
            <input
              type="number"
              min={1}
              disabled={!canSaveSettings}
              value={settingsForm.maxReferralsPerDay}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, maxReferralsPerDay: Number(e.target.value) })
              }
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-xl border border-[#DCE5DE] bg-[#FAFBF9] disabled:opacity-60"
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[#111E17]">Share Message Template</span>
          <textarea
            rows={2}
            maxLength={400}
            disabled={!canSaveSettings}
            value={settingsForm.shareMessage}
            onChange={(e) => setSettingsForm({ ...settingsForm, shareMessage: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5DE] bg-[#FAFBF9] disabled:opacity-60"
          />
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!canSaveSettings || savingSettings}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-xs font-semibold disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{savingSettings ? 'Saving...' : 'Save Referral Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------------- 2. REDEEM REQUESTS VIEW ---------------- */
const REDEEM_STYLES: Record<RedeemStatus, string> = {
  pending: 'bg-[#FFF7ED] text-[#C2410C]',
  approved: 'bg-[#EFF6FF] text-[#1D4ED8]',
  paid: 'bg-[#E8F5E9] text-[#15803D]',
  rejected: 'bg-red-50 text-red-700',
};

export function RedeemRequestsView({
  requests,
  actualRole,
  effectiveRole,
  onUpdateStatus,
}: {
  requests: RedeemRequest[];
  actualRole: AdminRole;
  effectiveRole: AdminRole;
  onUpdateStatus: (req: RedeemRequest, status: RedeemStatus, note: string) => Promise<void>;
}) {
  const [statusFilter, setStatusFilter] = useState<'all' | RedeemStatus>('all');
  const [selected, setSelected] = useState<RedeemRequest | null>(null);
  const [adminNote, setAdminNote] = useState('');
  const [privateInfo, setPrivateInfo] = useState<{ mobile: string; upiId: string } | null>(null);
  const [loadingPrivate, setLoadingPrivate] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const canUpdate = effectiveRole === 'super_admin' || effectiveRole === 'admin';
  const isSuperView = actualRole === 'super_admin' && effectiveRole === 'super_admin';

  useEffect(() => {
    if (!selected) return;
    setAdminNote(selected.adminNote || '');
    setPrivateInfo(null);
    if (isSuperView) {
      setLoadingPrivate(true);
      getRedeemPrivateContact(selected.id)
        .then((res) => setPrivateInfo(res))
        .catch(() => setPrivateInfo(null))
        .finally(() => setLoadingPrivate(false));
    }
  }, [selected, isSuperView]);

  const filtered = useMemo(
    () => requests.filter((r) => statusFilter === 'all' || r.status === statusFilter),
    [requests, statusFilter]
  );

  const handleAction = async (req: RedeemRequest, status: RedeemStatus, note?: string) => {
    setBusyId(req.id);
    try {
      await onUpdateStatus(req, status, note !== undefined ? note : req.adminNote);
      if (selected?.id === req.id) setSelected(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E4EBE6] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-0.5 p-1 bg-[#F2F5F3] rounded-xl">
          {(['all', 'pending', 'approved', 'paid', 'rejected'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === st
                  ? 'bg-white text-[#0A3D2A] shadow-sm'
                  : 'text-[#5A6B62] hover:text-[#111E17]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="text-xs text-[#6D7E75]">
          {isSuperView
            ? 'Click a row to reveal Super Admin UPI & mobile contact'
            : 'Full UPI ID & mobile masked · Super Admin only'}
        </div>
      </div>

      <div className="bg-white border border-[#E4EBE6] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-[#FAFBF9] border-b border-[#E4EBE6] text-[11px] font-semibold text-[#5A6B62]">
                <th className="py-3 px-5">User</th>
                <th className="py-3 px-4 text-right">Coins</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4">UPI</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F4F1] text-xs">
              {filtered.map((req) => (
                <tr
                  key={req.id}
                  onClick={() => setSelected(req)}
                  className="hover:bg-[#F7FAF8] transition-colors cursor-pointer"
                >
                  <td className="py-3.5 px-5">
                    <div className="font-semibold text-[#111E17]">{req.userName}</div>
                    <div className="text-[11px] text-[#6D7E75] truncate max-w-[200px]">
                      {req.adminNote || formatTimestamp(req.createdAt)}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold text-[#B47D08] tabular-nums">
                    {formatIndianNumber(req.coins)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-[#0A3D2A] tabular-nums">
                    ₹{formatIndianNumber(req.amountInRupees)}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[11px] text-[#5A6B62]">
                    ••••{req.upiIdLast4}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${REDEEM_STYLES[req.status]}`}
                    >
                      {req.status}
                    </span>
                  </td>
                  <td
                    className="py-3.5 px-5 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {canUpdate ? (
                      <div className="inline-flex items-center gap-1.5">
                        {req.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === req.id}
                              onClick={() => handleAction(req, 'approved')}
                              className="px-2.5 py-1 rounded-lg bg-[#EFF6FF] hover:bg-blue-100 text-[#1D4ED8] text-[11px] font-semibold cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={busyId === req.id}
                              onClick={() => handleAction(req, 'rejected')}
                              className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-[11px] font-semibold cursor-pointer"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {(req.status === 'pending' || req.status === 'approved') && (
                          <button
                            type="button"
                            disabled={busyId === req.id}
                            onClick={() => handleAction(req, 'paid')}
                            className="px-2.5 py-1 rounded-lg bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-[11px] font-semibold cursor-pointer"
                          >
                            Mark Paid
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelected(req)}
                          aria-label="Inspect redeem request"
                          className="p-1.5 rounded-lg text-[#5A6B62] hover:bg-[#EEF3EF] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-[#8A9991]">View only</span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#5A6B62]">
                    No redemption requests match this status filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Redeem Detail Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-[#0A3D2A]/40" onClick={() => setSelected(null)} />
          <div
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
          >
            <div className="px-6 py-5 border-b border-[#E4EBE6] flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#111E17]">{selected.userName}</h3>
                <p className="text-xs text-[#5A6B62] tabular-nums">
                  {formatIndianNumber(selected.coins)} Coins · ₹{formatIndianNumber(selected.amountInRupees)}
                </p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="p-1.5 text-[#5A6B62]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 flex-1 overflow-y-auto space-y-5">
              <div className="p-4 rounded-xl bg-[#F6F8F6] border border-[#E4EBE6] space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#5A6B62]">UPI Handle</span>
                  {isSuperView ? (
                    <span className="font-mono font-semibold text-[#0A3D2A]">
                      {loadingPrivate ? 'Loading...' : privateInfo?.upiId || `••••${selected.upiIdLast4}`}
                    </span>
                  ) : (
                    <span className="font-mono text-[#6D7E75] inline-flex items-center gap-1">
                      <Lock className="w-3 h-3" /> ••••{selected.upiIdLast4} (Super Admin)
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5A6B62]">Mobile Number</span>
                  {isSuperView ? (
                    <span className="font-mono font-semibold text-[#0A3D2A] tabular-nums">
                      {loadingPrivate ? 'Loading...' : privateInfo?.mobile || 'Not provided'}
                    </span>
                  ) : (
                    <span className="font-mono text-[#6D7E75]">+91 ••••• ••••</span>
                  )}
                </div>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#111E17]">Admin Note</span>
                <textarea
                  rows={3}
                  maxLength={400}
                  disabled={!canUpdate}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Enter payout reference or rejection reason..."
                  className="w-full p-3 text-xs rounded-xl border border-[#DCE5DE] bg-[#FAFBF9]"
                />
              </label>

              {canUpdate && (
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={busyId === selected.id}
                    onClick={() => handleAction(selected, 'approved', adminNote)}
                    className="py-2.5 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] text-xs font-semibold cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === selected.id}
                    onClick={() => handleAction(selected, 'paid', adminNote)}
                    className="py-2.5 rounded-xl bg-[#A8E063] text-[#0A3D2A] text-xs font-semibold cursor-pointer"
                  >
                    Mark Paid
                  </button>
                  <button
                    type="button"
                    disabled={busyId === selected.id}
                    onClick={() => handleAction(selected, 'rejected', adminNote)}
                    className="py-2.5 rounded-xl bg-red-50 text-red-700 text-xs font-semibold cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- 3. NOTIFICATIONS VIEW ---------------- */
export function NotificationsView({
  notifications,
  actualRole,
  effectiveRole,
  onCreate,
  onSendDraft,
  onDelete,
}: {
  notifications: NotificationItem[];
  actualRole: AdminRole;
  effectiveRole: AdminRole;
  onCreate: (data: {
    title: string;
    message: string;
    target: NotificationTarget;
    status: NotificationStatus;
  }) => Promise<void>;
  onSendDraft: (item: NotificationItem) => Promise<void>;
  onDelete: (item: NotificationItem) => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [target, setTarget] = useState<NotificationTarget>('all');
  const [saving, setSaving] = useState(false);

  const canAdmin = effectiveRole === 'super_admin' || effectiveRole === 'admin';
  const isSuper = actualRole === 'super_admin' && effectiveRole === 'super_admin';

  const submit = async (status: NotificationStatus) => {
    if (!title.trim() || !message.trim()) return;
    setSaving(true);
    try {
      await onCreate({ title: title.trim(), message: message.trim(), target, status });
      setTitle('');
      setMessage('');
      setTarget('all');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <div className="xl:col-span-5 bg-white border border-[#E4EBE6] rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-bold text-[#111E17]">Create Notification</h2>
          <p className="text-xs text-[#5A6B62] mt-0.5">
            Draft or send push updates targeted to All, Free, or Premium users.
          </p>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[#111E17]">Title</span>
          <input
            maxLength={120}
            disabled={!canAdmin}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Weekend Step Challenge Live"
            className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5DE] bg-[#FAFBF9] disabled:opacity-60"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[#111E17]">Message</span>
          <textarea
            rows={3}
            maxLength={500}
            disabled={!canAdmin}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write a concise alert message..."
            className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5DE] bg-[#FAFBF9] disabled:opacity-60"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[#111E17]">Target Audience</span>
          <select
            disabled={!canAdmin}
            value={target}
            onChange={(e) => setTarget(e.target.value as NotificationTarget)}
            className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5DE] bg-[#FAFBF9] disabled:opacity-60"
          >
            <option value="all">All Users</option>
            <option value="free">Free Plan Users</option>
            <option value="premium">Premium Plan Users</option>
          </select>
        </label>

        <div className="flex gap-2.5 pt-2">
          <button
            type="button"
            disabled={!canAdmin || saving || !title.trim() || !message.trim()}
            onClick={() => submit('draft')}
            className="flex-1 py-2.5 rounded-xl border border-[#DCE5DE] text-xs font-semibold text-[#111E17] hover:bg-[#F6F8F6] disabled:opacity-50 cursor-pointer"
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={!canAdmin || saving || !title.trim() || !message.trim()}
            onClick={() => submit('sent')}
            className="flex-1 py-2.5 rounded-xl bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Send Now
          </button>
        </div>
      </div>

      <div className="xl:col-span-7 bg-white border border-[#E4EBE6] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#ECF1ED] flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-[#111E17]">Notification History</h3>
          <span className="text-xs text-[#6D7E75] tabular-nums">{notifications.length} items</span>
        </div>
        <div className="divide-y divide-[#F0F4F1]">
          {notifications.map((item) => (
            <div key={item.id} className="p-5 flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-[200px] flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[#111E17]">{item.title}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold capitalize ${
                      item.status === 'sent'
                        ? 'bg-[#E8F5E9] text-[#15803D]'
                        : 'bg-[#FEF3C7] text-[#92400E]'
                    }`}
                  >
                    {item.status}
                  </span>
                  <span className="text-[11px] text-[#6D7E75] capitalize">
                    · {item.target} users
                  </span>
                </div>
                <p className="text-xs text-[#415249] mt-1 leading-relaxed">{item.message}</p>
                <div className="text-[10.5px] text-[#8A9991] mt-1.5">
                  {item.status === 'sent'
                    ? `Sent ${formatTimestamp(item.sentAt || item.updatedAt)}`
                    : `Drafted ${formatTimestamp(item.createdAt)}`}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {canAdmin && item.status === 'draft' && (
                  <button
                    type="button"
                    onClick={() => onSendDraft(item)}
                    className="px-3 py-1.5 rounded-lg bg-[#A8E063] text-[#0A3D2A] text-[11px] font-semibold cursor-pointer"
                  >
                    Send Now
                  </button>
                )}
                {isSuper && (
                  <button
                    type="button"
                    onClick={() => onDelete(item)}
                    aria-label={`Delete ${item.title}`}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
          {notifications.length === 0 && (
            <div className="py-10 text-center text-xs text-[#5A6B62]">No notifications created yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- 4. SUPPORT TICKETS VIEW ---------------- */
const TICKET_STATUS_STYLES: Record<SupportTicketStatus, string> = {
  open: 'bg-[#FFF7ED] text-[#C2410C]',
  in_progress: 'bg-[#EFF6FF] text-[#1D4ED8]',
  closed: 'bg-[#E8F5E9] text-[#15803D]',
};

const PRIORITY_STYLES: Record<SupportTicketPriority, string> = {
  high: 'text-red-700',
  medium: 'text-amber-700',
  low: 'text-[#5A6B62]',
};

export function SupportTicketsView({
  tickets,
  actualRole,
  effectiveRole,
  onUpdateStatus,
  onDelete,
}: {
  tickets: SupportTicket[];
  actualRole: AdminRole;
  effectiveRole: AdminRole;
  onUpdateStatus: (t: SupportTicket, status: SupportTicketStatus) => Promise<void>;
  onDelete: (t: SupportTicket) => Promise<void>;
}) {
  const [statusFilter, setStatusFilter] = useState<'all' | SupportTicketStatus>('all');
  const canUpdate = effectiveRole === 'super_admin' || effectiveRole === 'admin';
  const isSuper = actualRole === 'super_admin' && effectiveRole === 'super_admin';

  const filtered = useMemo(
    () => tickets.filter((t) => statusFilter === 'all' || t.status === statusFilter),
    [tickets, statusFilter]
  );

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E4EBE6] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-0.5 p-1 bg-[#F2F5F3] rounded-xl">
          {(['all', 'open', 'in_progress', 'closed'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === st
                  ? 'bg-white text-[#0A3D2A] shadow-sm'
                  : 'text-[#5A6B62] hover:text-[#111E17]'
              }`}
            >
              {st === 'in_progress' ? 'In Progress' : st.charAt(0).toUpperCase() + st.slice(1)}
            </button>
          ))}
        </div>
        <span className="text-xs text-[#6D7E75] tabular-nums">{filtered.length} tickets</span>
      </div>

      <div className="space-y-3">
        {filtered.map((t) => (
          <div
            key={t.id}
            className="bg-white border border-[#E4EBE6] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
          >
            <div className="space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-sm font-bold text-[#111E17]">{t.subject}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${TICKET_STATUS_STYLES[t.status]}`}
                >
                  {t.status === 'in_progress' ? 'In Progress' : t.status}
                </span>
              </div>
              <div className="text-[11px] text-[#6D7E75]">
                {t.userName} · {t.category} ·{' '}
                <span className={`font-semibold capitalize ${PRIORITY_STYLES[t.priority]}`}>
                  {t.priority} priority
                </span>{' '}
                · {formatTimestamp(t.createdAt)}
              </div>
              <p className="text-xs text-[#415249] leading-relaxed pt-1">{t.message}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {canUpdate && t.status === 'open' && (
                <button
                  type="button"
                  onClick={() => onUpdateStatus(t, 'in_progress')}
                  className="px-3 py-1.5 rounded-lg bg-[#EFF6FF] hover:bg-blue-100 text-[#1D4ED8] text-xs font-semibold cursor-pointer"
                >
                  Mark In Progress
                </button>
              )}
              {canUpdate && t.status !== 'closed' && (
                <button
                  type="button"
                  onClick={() => onUpdateStatus(t, 'closed')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-xs font-semibold cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" /> Close Ticket
                </button>
              )}
              {canUpdate && t.status === 'closed' && (
                <button
                  type="button"
                  onClick={() => onUpdateStatus(t, 'open')}
                  className="px-3 py-1.5 rounded-lg border border-[#DCE5DE] text-[#5A6B62] text-xs font-semibold cursor-pointer"
                >
                  Reopen
                </button>
              )}
              {isSuper && (
                <button
                  type="button"
                  onClick={() => onDelete(t)}
                  aria-label={`Delete ticket ${t.subject}`}
                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="bg-white border border-[#E4EBE6] rounded-2xl py-12 text-center text-sm text-[#5A6B62]">
            No support tickets found for this status filter.
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- 5. BANNERS MANAGER ---------------- */
export function BannersManager({
  banners,
  actualRole,
  effectiveRole,
  onToggleBanner,
  onSaveBanner,
  onDeleteBanner,
}: {
  banners: Banner[];
  actualRole: AdminRole;
  effectiveRole: AdminRole;
  onToggleBanner: (b: Banner) => Promise<void>;
  onSaveBanner: (b: Omit<Banner, 'createdAt' | 'updatedAt'>, isNew: boolean) => Promise<void>;
  onDeleteBanner: (b: Banner) => Promise<void>;
}) {
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Omit<Banner, 'createdAt' | 'updatedAt'>>({
    id: 'new',
    title: '',
    subtitle: '',
    imageUrl: '',
    linkType: 'challenge',
    enabled: true,
    order: banners.length + 1,
  });

  const canModify = effectiveRole === 'super_admin' || effectiveRole === 'admin';
  const isSuper = actualRole === 'super_admin' && effectiveRole === 'super_admin';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      await onSaveBanner(form, true);
      setForm({
        id: 'new',
        title: '',
        subtitle: '',
        imageUrl: '',
        linkType: 'challenge',
        enabled: true,
        order: banners.length + 2,
      });
      setShowModal(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border border-[#E4EBE6] rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#ECF1ED]">
        <div>
          <h2 className="font-display text-base font-bold text-[#111E17]">Home Promotional Banners</h2>
          <p className="text-xs text-[#5A6B62] mt-0.5">
            Toggle banners ON/OFF instantly for the WalkSuraksha home carousel.
          </p>
        </div>
        {canModify && (
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Banner
          </button>
        )}
      </div>

      <div className="divide-y divide-[#F0F4F1]">
        {banners.map((b) => (
          <div key={b.id} className="py-3.5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-[200px] flex-1">
              {b.imageUrl ? (
                <img
                  src={b.imageUrl}
                  alt={b.title}
                  referrerPolicy="no-referrer"
                  className="w-16 h-11 rounded-lg object-cover bg-[#0A3D2A] shrink-0"
                />
              ) : (
                <div className="w-16 h-11 rounded-lg bg-[#E8F3EC] text-[#0A3D2A] flex items-center justify-center shrink-0">
                  <ImageIcon className="w-5 h-5" />
                </div>
              )}
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#111E17] truncate">{b.title}</div>
                <div className="text-xs text-[#5A6B62] truncate">
                  {b.subtitle} · Link: <span className="capitalize font-medium">{b.linkType}</span> · Order #{b.order}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                role="switch"
                aria-checked={b.enabled}
                aria-label={`Toggle banner ${b.title}`}
                disabled={!canModify}
                onClick={() => onToggleBanner(b)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  b.enabled ? 'bg-[#16A34A]' : 'bg-neutral-300'
                } ${!canModify ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    b.enabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
              {isSuper && (
                <button
                  type="button"
                  onClick={() => onDeleteBanner(b)}
                  aria-label={`Delete banner ${b.title}`}
                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
        {banners.length === 0 && (
          <div className="py-8 text-center text-xs text-[#5A6B62]">No banners added yet.</div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#0A3D2A]/45" onClick={() => setShowModal(false)} />
          <form
            onSubmit={handleSubmit}
            className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#111E17]">Add Promotional Banner</h3>
              <button type="button" onClick={() => setShowModal(false)} className="p-1 text-[#5A6B62]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              required
              maxLength={100}
              placeholder="Banner Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
            />
            <input
              maxLength={180}
              placeholder="Subtitle"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
            />
            <input
              maxLength={500}
              placeholder="Image URL (optional, https://...)"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={form.linkType}
                onChange={(e) => setForm({ ...form, linkType: e.target.value as BannerLinkType })}
                className="px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
              >
                <option value="none">No Link</option>
                <option value="challenge">Challenge</option>
                <option value="referral">Referral</option>
                <option value="redeem">Redeem</option>
              </select>
              <input
                type="number"
                min={1}
                placeholder="Order"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-xl border border-[#DCE5DE] text-xs font-semibold text-[#5A6B62]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-[#A8E063] text-[#0A3D2A] text-xs font-semibold"
              >
                {saving ? 'Saving...' : 'Create Banner'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
