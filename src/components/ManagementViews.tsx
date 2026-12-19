import { useMemo, useState } from 'react';
import {
  ChevronRight,
  Download,
  Lock,
  Plus,
  Search,
  Target,
  X,
} from 'lucide-react';
import { downloadCsv, formatIndianNumber, maskMobile } from '../data/seedData';
import type {
  AdminRole,
  AppUser,
  Challenge,
  ChallengeAccent,
  InsuranceLead,
  LeadPlan,
  LeadStatus,
  UserPlan,
  UserStatus,
} from '../types';
import { Avatar } from './Avatar';
import { getLeadStatusBadge } from './OverviewDashboard';

/* ---------------- USERS VIEW ---------------- */
export function UsersView({
  users,
  effectiveRole,
  searchQuery,
  onSelectUser,
  onCreateUser,
}: {
  users: AppUser[];
  effectiveRole: AdminRole;
  searchQuery: string;
  onSelectUser: (u: AppUser) => void;
  onCreateUser: (data: {
    name: string;
    email: string;
    plan: UserPlan;
    city: string;
    mobile?: string;
    stepsToday?: number;
    coins?: number;
  }) => Promise<void>;
}) {
  const [planFilter, setPlanFilter] = useState<'All' | UserPlan>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | UserStatus>('All');
  const [localSearch, setLocalSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    plan: 'Free' as UserPlan,
    city: 'Mumbai',
    mobile: '',
    stepsToday: '0',
    coins: '0',
  });
  const [saving, setSaving] = useState(false);

  const canAdmin = effectiveRole === 'super_admin' || effectiveRole === 'admin';
  const q = (localSearch || searchQuery).trim().toLowerCase();

  const filtered = useMemo(
    () =>
      users.filter((u) => {
        if (planFilter !== 'All' && u.plan !== planFilter) return false;
        if (statusFilter !== 'All' && u.status !== statusFilter) return false;
        if (
          q &&
          !u.name.toLowerCase().includes(q) &&
          !u.email.toLowerCase().includes(q) &&
          !u.city.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      }),
    [users, planFilter, statusFilter, q]
  );

  const handleExport = () => {
    downloadCsv(
      'walksuraksha-users.csv',
      ['Name', 'Email', 'Plan', 'City', 'Steps Today', 'Coins', 'Status'],
      filtered.map((u) => [u.name, u.email, u.plan, u.city, u.stepsToday, u.coins, u.status])
    );
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    setSaving(true);
    try {
      await onCreateUser({
        name: form.name.trim(),
        email: form.email.trim(),
        plan: form.plan,
        city: form.city.trim() || 'Mumbai',
        mobile: form.mobile.trim() || undefined,
        stepsToday: Number(form.stepsToday) || 0,
        coins: Number(form.coins) || 0,
      });
      setForm({ name: '', email: '', plan: 'Free', city: 'Mumbai', mobile: '', stepsToday: '0', coins: '0' });
      setShowAdd(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E4EBE6] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-[#7A8A81] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Filter name, email, or city..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#F6F8F6] border border-[#E4EBE6] focus:bg-white focus:border-[#0A3D2A] focus:outline-none"
            />
          </div>
          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value as 'All' | UserPlan)}
            className="px-3 py-2 text-xs rounded-xl bg-[#F6F8F6] border border-[#E4EBE6] font-medium text-[#111E17]"
          >
            <option value="All">All Plans</option>
            <option value="Free">Free</option>
            <option value="Premium">Premium</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | UserStatus)}
            className="px-3 py-2 text-xs rounded-xl bg-[#F6F8F6] border border-[#E4EBE6] font-medium text-[#111E17]"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Blocked">Blocked</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DCE5DE] text-xs font-semibold text-[#0A3D2A] hover:bg-[#F6F8F6] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          {canAdmin && (
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add User
            </button>
          )}
        </div>
      </div>

      <div className="bg-white border border-[#E4EBE6] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="bg-[#FAFBF9] border-b border-[#E4EBE6] text-[11px] font-semibold text-[#5A6B62]">
                <th className="py-3 px-5">User</th>
                <th className="py-3 px-4">Mobile</th>
                <th className="py-3 px-4">City</th>
                <th className="py-3 px-4">Plan</th>
                <th className="py-3 px-4 text-right">Steps Today</th>
                <th className="py-3 px-4 text-right">Coins</th>
                <th className="py-3 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F4F1] text-xs">
              {filtered.map((user) => (
                <tr
                  key={user.id}
                  onClick={() => onSelectUser(user)}
                  className="hover:bg-[#F7FAF8] cursor-pointer transition-colors"
                >
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <Avatar src={user.avatarUrl} name={user.name} size="md" />
                      <div>
                        <div className="font-semibold text-[#111E17]">{user.name}</div>
                        <div className="text-[11px] text-[#6D7E75]">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[11px] text-[#5A6B62] tabular-nums">
                    {effectiveRole === 'super_admin' ? (
                      <span className="text-[#0A3D2A] font-medium">Click to reveal</span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <Lock className="w-3 h-3" /> {maskMobile()}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-[#415249]">{user.city}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        user.plan === 'Premium'
                          ? 'bg-[#FEF3C7] text-[#92400E]'
                          : 'bg-[#E8F5E9] text-[#15803D]'
                      }`}
                    >
                      {user.plan}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-medium text-[#111E17] tabular-nums">
                    {formatIndianNumber(user.stepsToday)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold text-[#B47D08] tabular-nums">
                    {formatIndianNumber(user.coins)}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        user.status === 'Active'
                          ? 'bg-[#E8F5E9] text-[#15803D]'
                          : user.status === 'Blocked'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-[#FFF7ED] text-[#C2410C]'
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#5A6B62]">
                    No users found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#0A3D2A]/45" onClick={() => setShowAdd(false)} />
          <form
            onSubmit={handleAdd}
            className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#111E17]">Add App User</h3>
              <button type="button" onClick={() => setShowAdd(false)} className="p-1 text-[#5A6B62]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="col-span-2 px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
              />
              <input
                required
                type="email"
                placeholder="Email address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="col-span-2 px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
              />
              <input
                placeholder="City"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
              />
              <select
                value={form.plan}
                onChange={(e) => setForm({ ...form, plan: e.target.value as UserPlan })}
                className="px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
              >
                <option value="Free">Free Plan</option>
                <option value="Premium">Premium Plan</option>
              </select>
              {effectiveRole === 'super_admin' && (
                <input
                  placeholder="Mobile (+91 ...)"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  className="col-span-2 px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
                />
              )}
              <input
                type="number"
                min={0}
                placeholder="Steps Today"
                value={form.stepsToday}
                onChange={(e) => setForm({ ...form, stepsToday: e.target.value })}
                className="px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
              />
              <input
                type="number"
                min={0}
                placeholder="Starting Coins"
                value={form.coins}
                onChange={(e) => setForm({ ...form, coins: e.target.value })}
                className="px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 rounded-xl border border-[#DCE5DE] text-xs font-semibold text-[#5A6B62]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-[#A8E063] text-[#0A3D2A] text-xs font-semibold"
              >
                {saving ? 'Saving...' : 'Create User'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ---------------- LEADS & INSURANCE LEADS VIEW ---------------- */
export function LeadsView({
  leads,
  effectiveRole,
  searchQuery,
  insuranceOnly,
  onSelectLead,
  onCreateLead,
}: {
  leads: InsuranceLead[];
  effectiveRole: AdminRole;
  searchQuery: string;
  insuranceOnly?: boolean;
  onSelectLead: (lead: InsuranceLead) => void;
  onCreateLead: (data: {
    fullName: string;
    city: string;
    plan: LeadPlan;
    company: string;
    mobile?: string;
    notes?: string;
  }) => Promise<void>;
}) {
  const [statusFilter, setStatusFilter] = useState<'All' | LeadStatus>('All');
  const [planFilter, setPlanFilter] = useState<'All' | LeadPlan>('All');
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    city: 'Mumbai',
    plan: 'Family Protection' as LeadPlan,
    company: 'TATA AIA',
    mobile: '',
    notes: '',
  });

  const canAdmin = effectiveRole === 'super_admin' || effectiveRole === 'admin';
  const q = searchQuery.trim().toLowerCase();

  const filtered = useMemo(
    () =>
      leads.filter((l) => {
        if (statusFilter !== 'All' && l.status !== statusFilter) return false;
        if (planFilter !== 'All' && l.plan !== planFilter) return false;
        if (
          q &&
          !l.fullName.toLowerCase().includes(q) &&
          !l.company.toLowerCase().includes(q) &&
          !l.plan.toLowerCase().includes(q) &&
          !l.city.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      }),
    [leads, statusFilter, planFilter, q]
  );

  const handleExport = () => {
    downloadCsv(
      insuranceOnly ? 'walksuraksha-insurance-leads.csv' : 'walksuraksha-leads.csv',
      ['Full Name', 'Plan', 'Company', 'City', 'Status', 'Notes'],
      filtered.map((l) => [l.fullName, l.plan, l.company, l.city, l.status, l.notes])
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) return;
    setSaving(true);
    try {
      await onCreateLead(form);
      setForm({ fullName: '', city: 'Mumbai', plan: 'Family Protection', company: 'TATA AIA', mobile: '', notes: '' });
      setShowAdd(false);
    } finally {
      setSaving(false);
    }
  };

  const statusTabs: ('All' | LeadStatus)[] = ['All', 'New', 'Contacted', 'Converted', 'Lost'];

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E4EBE6] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-0.5 p-1 bg-[#F2F5F3] rounded-xl">
            {statusTabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === tab
                    ? 'bg-white text-[#0A3D2A] shadow-sm'
                    : 'text-[#5A6B62] hover:text-[#111E17]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value as 'All' | LeadPlan)}
            className="px-3 py-2 text-xs rounded-xl bg-[#F6F8F6] border border-[#E4EBE6] font-medium text-[#111E17]"
          >
            <option value="All">All Plans</option>
            <option value="Family Protection">Family Protection</option>
            <option value="Health Cover">Health Cover</option>
            <option value="Child Education">Child Education</option>
            <option value="Retirement Plan">Retirement Plan</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DCE5DE] text-xs font-semibold text-[#0A3D2A] hover:bg-[#F6F8F6] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          {canAdmin && (
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> New Lead
            </button>
          )}
        </div>
      </div>

      <div className="bg-white border border-[#E4EBE6] rounded-2xl overflow-hidden divide-y divide-[#F0F4F1]">
        {filtered.map((lead) => (
          <button
            key={lead.id}
            type="button"
            onClick={() => onSelectLead(lead)}
            className="w-full px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-left hover:bg-[#F7FAF8] transition-colors cursor-pointer"
          >
            <div className="min-w-[200px]">
              <div className="text-sm font-semibold text-[#111E17]">{lead.fullName}</div>
              <div className="text-xs text-[#5A6B62] mt-0.5">
                {lead.plan} • {lead.company} · {lead.city}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#8A9991] hidden sm:inline">
                {lead.createdLabel || 'Recently'}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getLeadStatusBadge(lead.status)}`}
              >
                {lead.status}
              </span>
              <ChevronRight className="w-4 h-4 text-[#8A9991]" />
            </div>
          </button>
        ))}
        {filtered.length === 0 && (
          <div className="py-12 text-center text-sm text-[#5A6B62]">
            No leads match your selected status or plan.
          </div>
        )}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#0A3D2A]/45" onClick={() => setShowAdd(false)} />
          <form
            onSubmit={handleSubmit}
            className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#111E17]">Create Insurance Lead</h3>
              <button type="button" onClick={() => setShowAdd(false)} className="p-1 text-[#5A6B62]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              required
              placeholder="Full Name"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={form.plan}
                onChange={(e) => setForm({ ...form, plan: e.target.value as LeadPlan })}
                className="px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
              >
                <option value="Family Protection">Family Protection</option>
                <option value="Health Cover">Health Cover</option>
                <option value="Child Education">Child Education</option>
                <option value="Retirement Plan">Retirement Plan</option>
              </select>
              <input
                required
                placeholder="Company (e.g. TATA AIA)"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
              />
              <input
                required
                placeholder="City"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
              />
              {effectiveRole === 'super_admin' && (
                <input
                  placeholder="Mobile (+91 ...)"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  className="px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
                />
              )}
            </div>
            <textarea
              rows={3}
              placeholder="Inquiry notes..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 rounded-xl border border-[#DCE5DE] text-xs font-semibold text-[#5A6B62]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-[#A8E063] text-[#0A3D2A] text-xs font-semibold"
              >
                {saving ? 'Saving...' : 'Add Lead'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ---------------- CHALLENGES VIEW ---------------- */
const ACCENT_BG: Record<ChallengeAccent, string> = {
  green: 'bg-[#16A34A]',
  orange: 'bg-[#EA580C]',
  purple: 'bg-[#7C3AED]',
  teal: 'bg-[#0F766E]',
};

export function ChallengesView({
  challenges,
  effectiveRole,
  onSaveChallenge,
}: {
  challenges: Challenge[];
  effectiveRole: AdminRole;
  onSaveChallenge: (c: Omit<Challenge, 'updatedAt'>, isNew: boolean) => Promise<void>;
}) {
  const [editing, setEditing] = useState<Omit<Challenge, 'updatedAt'> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  const canAdmin = effectiveRole === 'super_admin' || effectiveRole === 'admin';

  const openNew = () => {
    setIsNew(true);
    setEditing({
      id: 'new',
      title: '',
      description: '',
      participants: 0,
      progress: 0,
      targetSteps: 50000,
      rewardCoins: 200,
      accentColor: 'green',
      status: 'Active',
      endDate: '30 Apr 2025',
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    setSaving(true);
    try {
      await onSaveChallenge(editing, isNew);
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-[#5A6B62]">
          {challenges.length} configured challenges · Live participant engagement tracked
        </p>
        {canAdmin && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> New Challenge
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {challenges.map((chl) => (
          <div
            key={chl.id}
            className="bg-white border border-[#E4EBE6] rounded-2xl p-6 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#F2F7F3] text-[#0A3D2A] flex items-center justify-center shrink-0">
                    <Target className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#111E17]">{chl.title}</h3>
                    <div className="text-[11px] text-[#6D7E75]">
                      Ends {chl.endDate || '30 Apr 2025'} · Target {formatIndianNumber(chl.targetSteps)} steps
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E8F5E9] text-[#15803D]">
                  {chl.status}
                </span>
              </div>
              {chl.description && (
                <p className="text-xs text-[#5A6B62] mt-3 leading-relaxed">{chl.description}</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#5A6B62] tabular-nums">
                  {formatIndianNumber(chl.participants)} participants · {chl.rewardCoins} coins reward
                </span>
                <span className="font-bold text-[#111E17] tabular-nums">{chl.progress}%</span>
              </div>
              <div className="w-full h-2.5 bg-[#EEF3EF] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${ACCENT_BG[chl.accentColor]}`}
                  style={{ width: `${Math.min(100, Math.max(0, chl.progress))}%` }}
                />
              </div>
              {canAdmin && (
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNew(false);
                      setEditing({
                        id: chl.id,
                        title: chl.title,
                        description: chl.description || '',
                        participants: chl.participants,
                        progress: chl.progress,
                        targetSteps: chl.targetSteps,
                        rewardCoins: chl.rewardCoins,
                        accentColor: chl.accentColor,
                        status: chl.status,
                        endDate: chl.endDate || '30 Apr 2025',
                      });
                    }}
                    className="text-xs font-semibold text-[#0A3D2A] hover:underline cursor-pointer"
                  >
                    Edit Challenge
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#0A3D2A]/45" onClick={() => setEditing(null)} />
          <form
            onSubmit={handleSave}
            className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#111E17]">
                {isNew ? 'Create Challenge' : 'Edit Challenge'}
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="p-1 text-[#5A6B62]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              required
              placeholder="Challenge Title"
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
            />
            <textarea
              rows={2}
              placeholder="Description"
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5DE]"
            />
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-medium text-[#5A6B62]">Participants</span>
                <input
                  type="number"
                  min={0}
                  value={editing.participants}
                  onChange={(e) => setEditing({ ...editing, participants: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE5DE]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#5A6B62]">Progress (%)</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={editing.progress}
                  onChange={(e) => setEditing({ ...editing, progress: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE5DE]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#5A6B62]">Reward Coins</span>
                <input
                  type="number"
                  min={0}
                  value={editing.rewardCoins}
                  onChange={(e) => setEditing({ ...editing, rewardCoins: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE5DE]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#5A6B62]">Bar Color</span>
                <select
                  value={editing.accentColor}
                  onChange={(e) =>
                    setEditing({ ...editing, accentColor: e.target.value as ChallengeAccent })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE5DE]"
                >
                  <option value="green">Green</option>
                  <option value="orange">Orange</option>
                  <option value="purple">Purple</option>
                  <option value="teal">Teal</option>
                </select>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border border-[#DCE5DE] text-xs font-semibold text-[#5A6B62]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-[#A8E063] text-[#0A3D2A] text-xs font-semibold"
              >
                {saving ? 'Saving...' : 'Save Challenge'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
