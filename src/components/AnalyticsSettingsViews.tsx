import { useEffect, useState } from 'react';
import {
  Coins,
  Download,
  Lock,
  Plus,
  Save,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import {
  COINS_BAR_DATA,
  downloadCsv,
  formatIndianNumber,
  GOLD_COINS_IMAGE,
} from '../data/seedData';
import type {
  ActivityLog,
  AdminMember,
  AdminRole,
  AppUser,
  InsuranceLead,
  PlatformSettings,
  RewardRuleConfig,
  WalletTransaction,
} from '../types';

/* ---------------- REWARDS VIEW ---------------- */
export function RewardsView({
  rules,
  effectiveRole,
  onSave,
}: {
  rules: RewardRuleConfig | null;
  effectiveRole: AdminRole;
  onSave: (next: RewardRuleConfig) => Promise<void>;
}) {
  const [form, setForm] = useState<RewardRuleConfig>(
    rules || {
      coinsPer1000Steps: 10,
      dailyCapCoins: 200,
      quizBonusCoins: 50,
      streak7BonusCoins: 150,
      referralBonusCoins: 120,
      minRedeemCoins: 500,
    }
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (rules) setForm(rules);
  }, [rules]);

  const canAdmin = effectiveRole === 'super_admin' || effectiveRole === 'admin';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAdmin) return;
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  };

  const fields: { key: keyof RewardRuleConfig; label: string; hint: string; min: number }[] = [
    { key: 'coinsPer1000Steps', label: 'Coins per 1,000 Steps', hint: 'Base earning rate for verified steps', min: 1 },
    { key: 'dailyCapCoins', label: 'Daily Step Coin Cap', hint: 'Maximum step coins awarded per user per day', min: 10 },
    { key: 'quizBonusCoins', label: 'Daily Quiz Bonus', hint: 'Coins earned for completing all 5 quiz questions', min: 0 },
    { key: 'streak7BonusCoins', label: '7-Day Streak Bonus', hint: 'Bonus awarded for consecutive active week', min: 0 },
    { key: 'referralBonusCoins', label: 'Referral Bonus', hint: 'Coins credited after verified friend sign-up', min: 0 },
    { key: 'minRedeemCoins', label: 'Minimum Redemption', hint: 'Threshold to unlock vouchers or cashback', min: 10 },
  ];

  return (
    <div className="max-w-3xl bg-white border border-[#E4EBE6] rounded-2xl p-6">
      <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#ECF1ED]">
        <div>
          <h2 className="font-display text-lg font-bold text-[#111E17]">
            Reward Rules Configuration
          </h2>
          <p className="text-xs text-[#5A6B62] mt-1">
            Only Admin or Super Admin can modify reward rules. Every change is saved in Firebase
            and logged in the immutable Activity Log.
          </p>
        </div>
        {!canAdmin && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 px-3 py-1.5 rounded-xl shrink-0">
            <Lock className="w-3.5 h-3.5" /> Locked
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
        {fields.map((f) => (
          <label key={f.key} className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#111E17]">{f.label}</span>
            <input
              type="number"
              min={f.min}
              disabled={!canAdmin}
              value={Number(form[f.key] ?? 0)}
              onChange={(e) => setForm({ ...form, [f.key]: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-xl border border-[#DCE5DE] bg-[#FAFBF9] focus:bg-white focus:border-[#0A3D2A] focus:outline-none disabled:opacity-60"
            />
            <span className="block text-[11px] text-[#6D7E75]">{f.hint}</span>
          </label>
        ))}

        <div className="sm:col-span-2 pt-3 flex items-center justify-between gap-3 border-t border-[#ECF1ED]">
          <span className="text-xs text-[#6D7E75]">
            {rules?.updatedBy ? `Last updated by ${rules.updatedBy}` : 'Ready to configure'}
          </span>
          <button
            type="submit"
            disabled={!canAdmin || saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-xs font-semibold disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Rules...' : 'Save Reward Rules'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------------- WALLET VIEW ---------------- */
export function WalletView({
  users,
  transactions,
  effectiveRole,
  onAdjustCoins,
}: {
  users: AppUser[];
  transactions: WalletTransaction[];
  effectiveRole: AdminRole;
  onAdjustCoins: (user: AppUser, delta: number, reason: string) => Promise<void>;
}) {
  const [selectedUserId, setSelectedUserId] = useState(users[0]?.id || '');
  const [type, setType] = useState<'credit' | 'debit'>('credit');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const canAdmin = effectiveRole === 'super_admin' || effectiveRole === 'admin';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find((u) => u.id === selectedUserId);
    const num = Math.abs(Math.floor(Number(amount)));
    if (!user || !num || !reason.trim()) return;
    setBusy(true);
    try {
      await onAdjustCoins(user, type === 'credit' ? num : -num, reason.trim());
      setAmount('');
      setReason('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 bg-[#0A3D2A] text-white rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs text-white/75">Total Coins in Circulation</div>
              <div className="font-display text-3xl font-bold mt-1 tabular-nums">
                4,82,560 <span className="text-sm text-[#A8E063]">Coins</span>
              </div>
              <div className="inline-flex items-center gap-1 text-xs text-[#A8E063] font-semibold mt-1">
                <TrendingUp className="w-3.5 h-3.5" /> +22.3% this week
              </div>
            </div>
            <img
              src={GOLD_COINS_IMAGE}
              alt="Gold coins stack"
              referrerPolicy="no-referrer"
              className="w-20 h-16 object-cover rounded-xl shrink-0"
            />
          </div>
          <div className="h-[110px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={COINS_BAR_DATA}>
                <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.65)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#072B1E', border: '1px solid #1E6347', borderRadius: '10px', fontSize: '12px' }} />
                <Bar dataKey="coins" radius={[5, 5, 0, 0]}>
                  {COINS_BAR_DATA.map((_, i) => (
                    <Cell key={i} fill={i === 6 ? '#A8E063' : '#2C7A58'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-[#E4EBE6] rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#111E17]">
              Manual Coin Adjustment
            </h3>
            <Coins className="w-5 h-5 text-[#B47D08]" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              disabled={!canAdmin}
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="px-3 py-2.5 text-xs rounded-xl border border-[#DCE5DE] bg-[#FAFBF9]"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({formatIndianNumber(u.coins)} coins)
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType('credit')}
                className={`py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  type === 'credit' ? 'bg-[#EBF5E0] text-[#0A3D2A] border border-[#0A3D2A]' : 'bg-[#F6F8F6] text-[#5A6B62]'
                }`}
              >
                Credit (+)
              </button>
              <button
                type="button"
                onClick={() => setType('debit')}
                className={`py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  type === 'debit' ? 'bg-amber-50 text-amber-800 border border-amber-500' : 'bg-[#F6F8F6] text-[#5A6B62]'
                }`}
              >
                Debit (−)
              </button>
            </div>
            <input
              type="number"
              min={1}
              disabled={!canAdmin}
              placeholder="Amount (Coins)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="px-3 py-2.5 text-xs rounded-xl border border-[#DCE5DE] tabular-nums"
            />
            <input
              type="text"
              disabled={!canAdmin}
              placeholder="Audit reason (required)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="px-3 py-2.5 text-xs rounded-xl border border-[#DCE5DE]"
            />
          </div>
          <button
            type="submit"
            disabled={!canAdmin || busy || !amount || !reason.trim()}
            className="px-5 py-2.5 rounded-xl bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-xs font-semibold disabled:opacity-50 cursor-pointer"
          >
            {busy ? 'Posting...' : 'Record Wallet Transaction'}
          </button>
        </form>
      </div>

      <div className="bg-white border border-[#E4EBE6] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#ECF1ED] flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-[#111E17]">Coin Ledger</h3>
          <span className="text-xs text-[#6D7E75] tabular-nums">{transactions.length} entries</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-[#FAFBF9] border-b border-[#E4EBE6] text-[11px] font-semibold text-[#5A6B62]">
                <th className="py-3 px-5">User</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F4F1] text-xs">
              {transactions.map((tx) => {
                const isPlus = tx.type === 'credit' || tx.type === 'reward';
                return (
                  <tr key={tx.id}>
                    <td className="py-3 px-5 font-semibold text-[#111E17]">{tx.userName}</td>
                    <td className="py-3 px-4 capitalize text-[#5A6B62]">{tx.type}</td>
                    <td className="py-3 px-4 text-[#415249]">{tx.reason}</td>
                    <td
                      className={`py-3 px-4 text-right font-mono font-semibold tabular-nums ${
                        isPlus ? 'text-[#15803D]' : 'text-[#C2410C]'
                      }`}
                    >
                      {isPlus ? '+' : '−'}
                      {formatIndianNumber(tx.amount)}
                    </td>
                    <td className="py-3 px-5 text-right">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E8F5E9] text-[#15803D]">
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------------- REPORTS & ACTIVITY LOG VIEW ---------------- */
export function ReportsView({
  users,
  leads,
  logs,
}: {
  users: AppUser[];
  leads: InsuranceLead[];
  logs: ActivityLog[];
}) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() =>
            downloadCsv(
              'walksuraksha-users-report.csv',
              ['Name', 'Email', 'Plan', 'City', 'Steps', 'Coins', 'Status'],
              users.map((u) => [u.name, u.email, u.plan, u.city, u.stepsToday, u.coins, u.status])
            )
          }
          className="bg-white border border-[#E4EBE6] hover:border-[#0A3D2A] rounded-2xl p-5 text-left transition-colors cursor-pointer"
        >
          <Download className="w-5 h-5 text-[#0A3D2A] mb-2" />
          <div className="font-display text-sm font-bold text-[#111E17]">Export Users CSV</div>
          <div className="text-xs text-[#5A6B62] mt-0.5">{users.length} active profiles</div>
        </button>

        <button
          type="button"
          onClick={() =>
            downloadCsv(
              'walksuraksha-leads-report.csv',
              ['Full Name', 'Plan', 'Company', 'City', 'Status', 'Notes'],
              leads.map((l) => [l.fullName, l.plan, l.company, l.city, l.status, l.notes])
            )
          }
          className="bg-white border border-[#E4EBE6] hover:border-[#0A3D2A] rounded-2xl p-5 text-left transition-colors cursor-pointer"
        >
          <Download className="w-5 h-5 text-[#0A3D2A] mb-2" />
          <div className="font-display text-sm font-bold text-[#111E17]">Export Leads CSV</div>
          <div className="text-xs text-[#5A6B62] mt-0.5">{leads.length} insurance inquiries</div>
        </button>

        <button
          type="button"
          onClick={() =>
            downloadCsv(
              'walksuraksha-activity-log.csv',
              ['Actor', 'Email', 'Role', 'Action', 'Entity', 'Details'],
              logs.map((g) => [g.actorName, g.actorEmail, g.actorRole, g.action, g.entityType, g.details])
            )
          }
          className="bg-white border border-[#E4EBE6] hover:border-[#0A3D2A] rounded-2xl p-5 text-left transition-colors cursor-pointer"
        >
          <Download className="w-5 h-5 text-[#0A3D2A] mb-2" />
          <div className="font-display text-sm font-bold text-[#111E17]">Export Audit Log CSV</div>
          <div className="text-xs text-[#5A6B62] mt-0.5">{logs.length} immutable events</div>
        </button>
      </div>

      {/* Immutable Activity Log */}
      <div className="bg-white border border-[#E4EBE6] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#ECF1ED] flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-[#111E17]">
              Activity Log (Who Changed What, When)
            </h3>
            <p className="text-xs text-[#5A6B62] mt-0.5">
              Append-only audit trail protected in Firestore — entries cannot be altered or deleted.
            </p>
          </div>
          <ShieldCheck className="w-5 h-5 text-[#16A34A] shrink-0" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-[#FAFBF9] border-b border-[#E4EBE6] text-[11px] font-semibold text-[#5A6B62]">
                <th className="py-3 px-5">Admin</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-5 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F4F1] text-xs">
              {logs.map((g) => {
                const ts = g.createdAt as { toDate?: () => Date } | undefined;
                const formatted = ts?.toDate
                  ? ts.toDate().toLocaleString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'Just now';
                return (
                  <tr key={g.id}>
                    <td className="py-3 px-5">
                      <div className="font-semibold text-[#111E17]">{g.actorName}</div>
                      <div className="text-[11px] text-[#6D7E75]">{g.actorEmail}</div>
                    </td>
                    <td className="py-3 px-4 capitalize text-[#415249]">
                      {g.actorRole.replace('_', ' ')}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#0A3D2A]">{g.action}</td>
                    <td className="py-3 px-4 text-[#415249] max-w-xs">{g.details}</td>
                    <td className="py-3 px-5 text-right font-mono text-[11px] text-[#6D7E75] tabular-nums whitespace-nowrap">
                      {formatted}
                    </td>
                  </tr>
                );
              })}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#5A6B62]">
                    No audit log entries recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------------- SETTINGS & RBAC VIEW ---------------- */
export function SettingsView({
  settings,
  admins,
  actualRole,
  effectiveRole,
  onSaveSettings,
  onSaveAdminMember,
}: {
  settings: PlatformSettings | null;
  admins: AdminMember[];
  actualRole: AdminRole;
  effectiveRole: AdminRole;
  onSaveSettings: (s: PlatformSettings) => Promise<void>;
  onSaveAdminMember: (m: {
    uid: string;
    name: string;
    email: string;
    role: AdminRole;
    active: boolean;
  }) => Promise<void>;
}) {
  const [form, setForm] = useState<PlatformSettings>(
    settings || {
      appName: 'WalkSuraksha',
      tagline: 'Every Step. More Rewards.',
      supportEmail: 'support@walksuraksha.in',
      dailyReminderTime: '08:00 AM',
      otpRequired: true,
      maintenanceMode: false,
      planTier: 'Premium Admin - RevInsure Suite',
    }
  );
  const [saving, setSaving] = useState(false);
  const [newAdmin, setNewAdmin] = useState({
    uid: '',
    name: '',
    email: '',
    role: 'admin' as AdminRole,
  });

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  const canAdmin = effectiveRole === 'super_admin' || effectiveRole === 'admin';
  const isSuper = actualRole === 'super_admin' && effectiveRole === 'super_admin';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings(form);
    } finally {
      setSaving(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdmin.uid.trim() || !newAdmin.name.trim() || !newAdmin.email.trim()) return;
    await onSaveAdminMember({
      ...newAdmin,
      active: true,
    });
    setNewAdmin({ uid: '', name: '', email: '', role: 'admin' });
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSave}
        className="xl:col-span-6 bg-white border border-[#E4EBE6] rounded-2xl p-6 space-y-4"
      >
        <h3 className="font-display text-base font-bold text-[#111E17]">General & Security Settings</h3>
        <div className="space-y-3">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#111E17]">App Name</span>
            <input
              disabled={!canAdmin}
              value={form.appName}
              onChange={(e) => setForm({ ...form, appName: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5DE] disabled:opacity-60"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#111E17]">Tagline</span>
            <input
              disabled={!canAdmin}
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5DE] disabled:opacity-60"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#111E17]">Support Email</span>
              <input
                type="email"
                disabled={!canAdmin}
                value={form.supportEmail}
                onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DE] disabled:opacity-60"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#111E17]">Daily Reminder</span>
              <input
                disabled={!canAdmin}
                value={form.dailyReminderTime}
                onChange={(e) => setForm({ ...form, dailyReminderTime: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DE] disabled:opacity-60"
              />
            </label>
          </div>
          <label className="flex items-center justify-between py-2">
            <div>
              <div className="text-xs font-semibold text-[#111E17]">Require 2FA OTP on Admin Login</div>
              <div className="text-[11px] text-[#6D7E75]">Enforces step-2 verification after sign-in</div>
            </div>
            <input
              type="checkbox"
              disabled={!canAdmin}
              checked={form.otpRequired}
              onChange={(e) => setForm({ ...form, otpRequired: e.target.checked })}
              className="w-4 h-4 accent-[#0A3D2A]"
            />
          </label>
          <label className="flex items-center justify-between py-2">
            <div>
              <div className="text-xs font-semibold text-[#111E17]">Maintenance Mode</div>
              <div className="text-[11px] text-[#6D7E75]">Temporarily show maintenance banner to users</div>
            </div>
            <input
              type="checkbox"
              disabled={!canAdmin}
              checked={form.maintenanceMode}
              onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })}
              className="w-4 h-4 accent-[#0A3D2A]"
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={!canAdmin || saving}
          className="px-5 py-2.5 rounded-xl bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-xs font-semibold disabled:opacity-50 cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save Platform Settings'}
        </button>
      </form>

      {/* RBAC Matrix & Admin Roster */}
      <div className="xl:col-span-6 space-y-5">
        <div className="bg-white border border-[#E4EBE6] rounded-2xl p-6">
          <h3 className="font-display text-base font-bold text-[#111E17] mb-3">
            Role Permissions Matrix
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-[#ECF1ED] text-[#6D7E75]">
                  <th className="py-2 pr-2">Permission</th>
                  <th className="py-2 px-2 text-center">Super Admin</th>
                  <th className="py-2 px-2 text-center">Admin</th>
                  <th className="py-2 pl-2 text-center">Viewer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F6F3]">
                {[
                  ['View Users Mobile Numbers', 'Yes', 'No', 'No'],
                  ['Change Reward Rules', 'Yes', 'Yes', 'No'],
                  ['Block / Delete Users', 'Yes', 'Yes', 'No'],
                  ['Toggle App Content ON/OFF', 'Yes', 'Yes', 'No'],
                  ['Manage Admin Team Roles', 'Yes', 'No', 'No'],
                  ['View Reports & Activity Log', 'Yes', 'Yes', 'Yes'],
                ].map(([perm, s, a, v]) => (
                  <tr key={perm}>
                    <td className="py-2.5 pr-2 font-medium text-[#111E17]">{perm}</td>
                    <td className="py-2.5 px-2 text-center font-semibold text-[#15803D]">{s}</td>
                    <td className="py-2.5 px-2 text-center font-medium text-[#415249]">{a}</td>
                    <td className="py-2.5 pl-2 text-center text-[#6D7E75]">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-[#E4EBE6] rounded-2xl p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#111E17]">Authorized Admin Roster</h3>
          <div className="divide-y divide-[#F2F6F3] text-xs">
            {admins.map((m) => (
              <div key={m.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-[#111E17]">{m.name}</div>
                  <div className="text-[11px] text-[#6D7E75]">{m.email}</div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#E8F3EC] text-[#0A3D2A] text-[11px] font-semibold capitalize">
                  {m.role.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>

          {isSuper && (
            <form onSubmit={handleAddAdmin} className="pt-3 border-t border-[#ECF1ED] space-y-2.5">
              <div className="text-xs font-semibold text-[#111E17]">Authorize Operator (by Firebase UID)</div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="Firebase UID"
                  value={newAdmin.uid}
                  onChange={(e) => setNewAdmin({ ...newAdmin, uid: e.target.value })}
                  className="px-3 py-2 text-xs rounded-xl border border-[#DCE5DE]"
                />
                <input
                  required
                  placeholder="Name"
                  value={newAdmin.name}
                  onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                  className="px-3 py-2 text-xs rounded-xl border border-[#DCE5DE]"
                />
                <input
                  required
                  type="email"
                  placeholder="Email"
                  value={newAdmin.email}
                  onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                  className="px-3 py-2 text-xs rounded-xl border border-[#DCE5DE]"
                />
                <select
                  value={newAdmin.role}
                  onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value as AdminRole })}
                  className="px-3 py-2 text-xs rounded-xl border border-[#DCE5DE]"
                >
                  <option value="admin">Admin</option>
                  <option value="viewer">Viewer</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A3D2A] text-[#A8E063] text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Admin Role
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
