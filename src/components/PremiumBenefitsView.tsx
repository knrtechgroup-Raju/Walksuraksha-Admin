import { useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Crown,
  Gift,
  Headphones,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import type {
  AdminRole,
  AppUser,
  PremiumBenefit,
  PremiumBenefitIconKey,
  UserBenefitOverride,
} from '../types';
import { Avatar } from './Avatar';

interface PremiumBenefitsViewProps {
  benefits: PremiumBenefit[];
  users: AppUser[];
  userOverrides: UserBenefitOverride[];
  actualRole: AdminRole;
  effectiveRole: AdminRole;
  togglingId: string | null;
  togglingUserBenefitKey: string | null;
  onToggle: (benefit: PremiumBenefit) => Promise<void>;
  onSave: (
    benefit: Omit<PremiumBenefit, 'createdAt' | 'updatedAt'>,
    isNew: boolean
  ) => Promise<void>;
  onDelete: (benefit: PremiumBenefit) => Promise<void>;
  onToggleUserBenefit: (
    user: AppUser,
    benefit: PremiumBenefit,
    nextEnabled: boolean
  ) => Promise<void>;
  onSetAllUserBenefits: (user: AppUser, enableAll: boolean) => Promise<void>;
  onResetUserBenefits: (user: AppUser) => Promise<void>;
}

const ICON_OPTIONS: { key: PremiumBenefitIconKey; label: string; icon: typeof Crown }[] = [
  { key: 'multiplier', label: 'Multiplier', icon: Sparkles },
  { key: 'cap', label: 'Coin Cap', icon: Coins },
  { key: 'zap', label: 'Instant', icon: Zap },
  { key: 'trophy', label: 'Challenge', icon: Trophy },
  { key: 'shield', label: 'Insurance', icon: ShieldCheck },
  { key: 'gift', label: 'Reward', icon: Gift },
  { key: 'headset', label: 'Support', icon: Headphones },
  { key: 'crown', label: 'Premium', icon: Crown },
];

function getBenefitIcon(key: PremiumBenefitIconKey) {
  return ICON_OPTIONS.find((opt) => opt.key === key)?.icon ?? Crown;
}

export function isBenefitEnabledForUser(
  benefit: PremiumBenefit,
  override?: UserBenefitOverride
): boolean {
  if (!override) return benefit.enabled;
  if (override.disabledBenefitIds.includes(benefit.id)) return false;
  if (override.enabledBenefitIds.includes(benefit.id)) return true;
  return benefit.enabled;
}

export function isBenefitOverridden(
  benefit: PremiumBenefit,
  override?: UserBenefitOverride
): boolean {
  if (!override) return false;
  return (
    override.disabledBenefitIds.includes(benefit.id) ||
    override.enabledBenefitIds.includes(benefit.id)
  );
}

interface DraftState {
  id: string;
  title: string;
  description: string;
  badgeValue: string;
  iconKey: PremiumBenefitIconKey;
  enabled: boolean;
  order: number;
}

export function PremiumBenefitsView({
  benefits,
  users,
  userOverrides,
  actualRole,
  effectiveRole,
  togglingId,
  togglingUserBenefitKey,
  onToggle,
  onSave,
  onDelete,
  onToggleUserBenefit,
  onSetAllUserBenefits,
  onResetUserBenefits,
}: PremiumBenefitsViewProps) {
  const canModify = effectiveRole === 'super_admin' || effectiveRole === 'admin';
  const canDelete = actualRole === 'super_admin' && effectiveRole === 'super_admin';

  const [tab, setTab] = useState<'per_user' | 'global'>('per_user');
  const [filter, setFilter] = useState<'all' | 'enabled' | 'disabled'>('all');
  const [userSearch, setUserSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftState>({
    id: '',
    title: '',
    description: '',
    badgeValue: '',
    iconKey: 'crown',
    enabled: true,
    order: benefits.length + 1,
  });

  const sorted = [...benefits].sort((a, b) => a.order - b.order);
  const enabledList = sorted.filter((b) => b.enabled);
  const disabledCount = sorted.length - enabledList.length;

  const premiumUsers = users.filter((u) => u.plan === 'Premium');
  const filteredPremiumUsers = premiumUsers.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.city.toLowerCase().includes(q)
    );
  });

  const [selectedUserId, setSelectedUserId] = useState<string>(
    premiumUsers[0]?.id ?? ''
  );

  const activeUser =
    filteredPremiumUsers.find((u) => u.id === selectedUserId) ??
    premiumUsers.find((u) => u.id === selectedUserId) ??
    filteredPremiumUsers[0] ??
    premiumUsers[0] ??
    null;

  const overrideMap = new Map(userOverrides.map((o) => [o.userId, o]));
  const activeOverride = activeUser ? overrideMap.get(activeUser.id) : undefined;
  const hasCustomOverrides = Boolean(
    activeOverride &&
      (activeOverride.disabledBenefitIds.length > 0 ||
        activeOverride.enabledBenefitIds.length > 0)
  );

  const activeUserEnabledCount = activeUser
    ? sorted.filter((b) => isBenefitEnabledForUser(b, activeOverride)).length
    : 0;

  const filtered = sorted.filter((b) => {
    if (filter === 'enabled') return b.enabled;
    if (filter === 'disabled') return !b.enabled;
    return true;
  });

  const openCreate = () => {
    setIsNew(true);
    setDraft({
      id: '',
      title: '',
      description: '',
      badgeValue: '',
      iconKey: 'crown',
      enabled: true,
      order: sorted.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (b: PremiumBenefit) => {
    setIsNew(false);
    setDraft({
      id: b.id,
      title: b.title,
      description: b.description,
      badgeValue: b.badgeValue,
      iconKey: b.iconKey,
      enabled: b.enabled,
      order: b.order,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    setSaving(true);
    try {
      await onSave(
        {
          id: draft.id,
          title: draft.title.trim(),
          description: draft.description.trim(),
          badgeValue: draft.badgeValue.trim(),
          iconKey: draft.iconKey,
          enabled: draft.enabled,
          order: Number(draft.order) || 1,
        },
        isNew
      );
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (b: PremiumBenefit) => {
    setDeletingId(b.id);
    try {
      await onDelete(b);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Compact Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E4EBE6] rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-[#5A6B62]">Total Benefits</div>
            <div className="font-display text-2xl font-bold text-[#111E17] mt-1 tabular-nums">
              {sorted.length}
            </div>
            <div className="text-[11px] text-[#5A6B62] mt-0.5 tabular-nums">
              {enabledList.length} globally enabled
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#E8F3EC] text-[#0A3D2A] flex items-center justify-center shrink-0">
            <Crown className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-[#E4EBE6] rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-[#5A6B62]">Custom User Controls</div>
            <div className="font-display text-2xl font-bold text-[#15803D] mt-1 tabular-nums">
              {userOverrides.length}
            </div>
            <div className="text-[11px] text-[#5A6B62] mt-0.5">
              Users with custom ON/OFF overrides
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#E8F5E9] text-[#15803D] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#0A3D2A] text-white rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-white/75">Premium Members</div>
            <div className="font-display text-2xl font-bold text-[#A8E063] mt-1 tabular-nums">
              {premiumUsers.length}
            </div>
            <div className="text-[11px] text-white/70 mt-0.5">
              Individual ON/OFF access panel
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#A8E063]/15 text-[#A8E063] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Mode Switch Tabs */}
      <div className="bg-white border border-[#E4EBE6] rounded-2xl p-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('per_user')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
            tab === 'per_user'
              ? 'bg-[#0A3D2A] text-[#A8E063]'
              : 'text-[#5A6B62] hover:bg-[#F6F8F6] hover:text-[#111E17]'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Per-User Control Panel</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10.5px] tabular-nums ${
              tab === 'per_user'
                ? 'bg-[#A8E063]/20 text-[#A8E063]'
                : 'bg-[#EEF3EF] text-[#5A6B62]'
            }`}
          >
            {premiumUsers.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setTab('global')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
            tab === 'global'
              ? 'bg-[#0A3D2A] text-[#A8E063]'
              : 'text-[#5A6B62] hover:bg-[#F6F8F6] hover:text-[#111E17]'
          }`}
        >
          <Crown className="w-4 h-4" />
          <span>Global Benefits</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10.5px] tabular-nums ${
              tab === 'global'
                ? 'bg-[#A8E063]/20 text-[#A8E063]'
                : 'bg-[#EEF3EF] text-[#5A6B62]'
            }`}
          >
            {sorted.length}
          </span>
        </button>
      </div>

      {/* TAB 1: Per-User ON/OFF Control Panel */}
      {tab === 'per_user' && (
        <div className="space-y-4">
          <div className="bg-[#EBF5E0]/70 border border-[#CFE4B5] rounded-2xl px-4 py-3 flex items-center gap-3 text-xs text-[#0A3D2A]">
            <Sparkles className="w-4 h-4 text-[#0A3D2A] shrink-0" />
            <span>
              <strong className="font-semibold">Automatic Activation Enabled:</strong> When a user
              upgrades from the User App (<code className="font-mono text-[11px]">plan = &quot;Premium&quot;</code>)
              or via Users Drawer, all globally enabled benefits activate automatically in real time.
            </span>
          </div>
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Premium Users List */}
          <div className="xl:col-span-4 bg-white border border-[#E4EBE6] rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-[#ECF1ED] space-y-3">
              <div>
                <h2 className="font-display text-sm font-bold text-[#111E17]">
                  Select Premium User
                </h2>
                <p className="text-[11px] text-[#5A6B62] mt-0.5">
                  Pick any member to turn individual benefits ON or OFF.
                </p>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-[#7A8A81] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name, email, city..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#F6F8F6] border border-[#E4EBE6] text-[#111E17] focus:bg-white focus:border-[#0A3D2A] focus:outline-none"
                />
              </div>
            </div>

            <div className="divide-y divide-[#F0F4F1] max-h-[540px] overflow-y-auto">
              {filteredPremiumUsers.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#5A6B62]">
                  No Premium users found.
                </div>
              ) : (
                filteredPremiumUsers.map((u) => {
                  const ov = overrideMap.get(u.id);
                  const isCustom = Boolean(
                    ov &&
                      (ov.disabledBenefitIds.length > 0 || ov.enabledBenefitIds.length > 0)
                  );
                  const onCount = sorted.filter((b) => isBenefitEnabledForUser(b, ov)).length;
                  const isSelected = activeUser?.id === u.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setSelectedUserId(u.id)}
                      className={`w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#EBF5E0]/70' : 'hover:bg-[#F6F8F6]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar src={u.avatarUrl} name={u.name} size="md" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-[#111E17] truncate">
                              {u.name}
                            </span>
                            {isCustom && (
                              <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 shrink-0">
                                Custom
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#5A6B62] truncate">
                            {u.city} · {u.email}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-[11px] font-bold tabular-nums shrink-0 px-2 py-0.5 rounded-full ${
                          isSelected
                            ? 'bg-[#0A3D2A] text-[#A8E063]'
                            : 'bg-[#F0F4F1] text-[#0A3D2A]'
                        }`}
                      >
                        {onCount}/{sorted.length} ON
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right: Selected User's Benefit ON/OFF Switches */}
          <div className="xl:col-span-8 bg-white border border-[#E4EBE6] rounded-2xl p-6">
            {!activeUser ? (
              <div className="py-16 text-center text-xs text-[#5A6B62]">
                Select a Premium user on the left to manage their benefits.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#ECF1ED]">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Avatar src={activeUser.avatarUrl} name={activeUser.name} size="lg" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-lg font-bold text-[#111E17]">
                          {activeUser.name}
                        </h2>
                        <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                          Premium
                        </span>
                        {hasCustomOverrides && (
                          <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#EBF5E0] text-[#0A3D2A]">
                            Custom Overrides Active
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#5A6B62] mt-0.5 tabular-nums">
                        {activeUser.email} · {activeUser.city} ·{' '}
                        <span className="font-semibold text-[#15803D]">
                          {activeUserEnabledCount} of {sorted.length} benefits ON
                        </span>
                      </div>
                    </div>
                  </div>

                  {canModify && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSetAllUserBenefits(activeUser, true)}
                        className="px-3 py-1.5 rounded-lg bg-[#E8F5E9] hover:bg-[#D4EED6] text-[#15803D] text-xs font-semibold cursor-pointer"
                      >
                        Enable All
                      </button>
                      <button
                        type="button"
                        onClick={() => onSetAllUserBenefits(activeUser, false)}
                        className="px-3 py-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-semibold cursor-pointer"
                      >
                        Disable All
                      </button>
                      {hasCustomOverrides && (
                        <button
                          type="button"
                          onClick={() => onResetUserBenefits(activeUser)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E4EBE6] bg-white hover:bg-[#F6F8F6] text-[#0A3D2A] text-xs font-semibold cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Reset
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="divide-y divide-[#F0F4F1]">
                  {sorted.map((benefit) => {
                    const Icon = getBenefitIcon(benefit.iconKey);
                    const effectiveOn = isBenefitEnabledForUser(benefit, activeOverride);
                    const overridden = isBenefitOverridden(benefit, activeOverride);
                    const key = `${activeUser.id}:${benefit.id}`;
                    const busy = togglingUserBenefitKey === key;

                    return (
                      <div
                        key={benefit.id}
                        className="py-4 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                              effectiveOn
                                ? 'bg-[#E8F3EC] text-[#0A3D2A]'
                                : 'bg-neutral-100 text-neutral-400'
                            }`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-[#111E17]">
                                {benefit.title}
                              </span>
                              {benefit.badgeValue && (
                                <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                                  {benefit.badgeValue}
                                </span>
                              )}
                              {overridden && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#0A3D2A] text-[#A8E063]">
                                  Custom
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#5A6B62] mt-0.5">
                              {benefit.description}
                            </p>
                            <div className="text-[11px] text-[#8A9991] mt-1">
                              Global default:{' '}
                              <span className="font-semibold">
                                {benefit.enabled ? 'ON' : 'OFF'}
                              </span>
                              {overridden
                                ? ` · Overridden to ${effectiveOn ? 'ON' : 'OFF'} for ${activeUser.name}`
                                : ''}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span
                            className={`text-[11px] font-bold w-8 text-right ${
                              effectiveOn ? 'text-[#15803D]' : 'text-neutral-400'
                            }`}
                          >
                            {effectiveOn ? 'ON' : 'OFF'}
                          </span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={effectiveOn}
                            aria-label={`Toggle ${benefit.title} for ${activeUser.name}`}
                            disabled={!canModify || busy}
                            onClick={() =>
                              onToggleUserBenefit(activeUser, benefit, !effectiveOn)
                            }
                            className={`relative inline-flex h-6 w-12 shrink-0 items-center rounded-full transition-colors ${
                              effectiveOn ? 'bg-[#16A34A]' : 'bg-neutral-300'
                            } ${!canModify ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                                effectiveOn ? 'translate-x-7' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {activeOverride?.updatedBy && (
                  <div className="pt-3 border-t border-[#ECF1ED] text-[11px] text-[#8A9991]">
                    Last updated by <span className="font-semibold">{activeOverride.updatedBy}</span>
                    {' · '}Every change is logged in Activity Logs.
                  </div>
                )}

                {!canModify && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
                    Viewer role is read-only. Only Admin or Super Admin can turn benefits ON or OFF
                    for individual users.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
        </div>
      )}

      {/* TAB 2: Global Master Benefits + Mobile Preview */}
      {tab === 'global' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Manage Benefits */}
          <div className="xl:col-span-7 bg-white border border-[#E4EBE6] rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#ECF1ED]">
              <div>
                <h2 className="font-display text-lg font-bold text-[#111E17]">
                  Global Premium Benefits Control
                </h2>
                <p className="text-xs text-[#5A6B62] mt-1">
                  Default ON/OFF state for all Premium members unless customized per user.
                </p>
              </div>
              {canModify && (
                <button
                  type="button"
                  onClick={openCreate}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Benefit</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 mt-4">
              {(
                [
                  { id: 'all', label: `All (${sorted.length})` },
                  { id: 'enabled', label: `Enabled (${enabledList.length})` },
                  { id: 'disabled', label: `Disabled (${disabledCount})` },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFilter(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                    filter === t.id
                      ? 'bg-[#0A3D2A] text-[#A8E063]'
                      : 'bg-[#F6F8F6] text-[#5A6B62] hover:bg-[#E8F0EA]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="divide-y divide-[#F0F4F1] mt-3">
              {filtered.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#5A6B62]">
                  No premium benefits match this filter.
                </div>
              ) : (
                filtered.map((item) => {
                  const Icon = getBenefitIcon(item.iconKey);
                  const busy = togglingId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            item.enabled
                              ? 'bg-[#E8F3EC] text-[#0A3D2A]'
                              : 'bg-neutral-100 text-neutral-400'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[#111E17]">
                              {item.title}
                            </span>
                            {item.badgeValue && (
                              <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                                {item.badgeValue}
                              </span>
                            )}
                            <span
                              className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full ${
                                item.enabled
                                  ? 'bg-[#E8F5E9] text-[#15803D]'
                                  : 'bg-neutral-100 text-neutral-500'
                              }`}
                            >
                              {item.enabled ? 'Enabled' : 'Disabled'}
                            </span>
                          </div>
                          <p className="text-xs text-[#5A6B62] mt-1 leading-relaxed">
                            {item.description}
                          </p>
                          <div className="text-[11px] text-[#8A9991] mt-1 tabular-nums">
                            Order #{item.order}
                            {item.updatedBy ? ` · Updated by ${item.updatedBy}` : ''}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                        {canModify && (
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            aria-label={`Edit ${item.title}`}
                            className="p-2 rounded-lg text-[#5A6B62] hover:text-[#0A3D2A] hover:bg-[#F6F8F6] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            disabled={deletingId === item.id}
                            onClick={() => handleRemove(item)}
                            aria-label={`Delete ${item.title}`}
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}

                        <button
                          type="button"
                          role="switch"
                          aria-checked={item.enabled}
                          aria-label={`Toggle ${item.title}`}
                          disabled={!canModify || busy}
                          onClick={() => onToggle(item)}
                          className={`relative inline-flex h-6 w-12 shrink-0 items-center rounded-full transition-colors ${
                            item.enabled ? 'bg-[#16A34A]' : 'bg-neutral-300'
                          } ${!canModify ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                              item.enabled ? 'translate-x-7' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {!canModify && (
              <p className="mt-4 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
                Viewer role is read-only. Only Admin or Super Admin can enable, disable, or edit
                Premium benefits.
              </p>
            )}
          </div>

          {/* Right: Live Mobile Premium Card Preview */}
          <div className="xl:col-span-5 flex justify-center">
            <div className="w-full max-w-[350px] rounded-[34px] border-[8px] border-[#0A3D2A] bg-[#F6F8F6] overflow-hidden shadow-xl">
              <div className="bg-[#0A3D2A] text-white px-5 pt-5 pb-6">
                <div className="flex items-center justify-between text-[11px] text-white/70 mb-3">
                  <span className="font-semibold text-white">WalkSuraksha Premium</span>
                  <span>Live Preview</span>
                </div>
                <div className="rounded-2xl bg-[#0F4B34] border border-[#1E6347] p-4 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#A8E063] text-[#0A3D2A] flex items-center justify-center shrink-0">
                    <Crown className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-white">
                      Active Premium Plan
                    </div>
                    <div className="text-[11px] text-[#A8E063] mt-0.5 tabular-nums">
                      {enabledList.length} Benefits Unlocked
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 space-y-2.5 min-h-[360px]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#5A6B62] px-1">
                  Included Benefits
                </div>
                {enabledList.length === 0 ? (
                  <div className="py-12 text-center text-xs text-[#5A6B62]">
                    All Premium benefits are currently disabled.
                  </div>
                ) : (
                  enabledList.map((b) => {
                    const Icon = getBenefitIcon(b.iconKey);
                    return (
                      <div
                        key={b.id}
                        className="rounded-xl bg-white border border-[#E4EBE6] p-3 flex items-start gap-3"
                      >
                        <div className="w-8 h-8 rounded-lg bg-[#E8F3EC] text-[#0A3D2A] flex items-center justify-center shrink-0 mt-0.5">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#111E17] truncate">
                              {b.title}
                            </span>
                            {b.badgeValue && (
                              <span className="text-[10px] font-bold text-[#15803D] shrink-0">
                                {b.badgeValue}
                              </span>
                            )}
                          </div>
                          <p className="text-[10.5px] text-[#5A6B62] mt-0.5 line-clamp-2">
                            {b.description}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#0A3D2A]/50 backdrop-blur-[2px]"
            onClick={() => setModalOpen(false)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleSubmit}
            className="relative z-10 w-full max-w-lg bg-white rounded-2xl border border-[#E4EBE6] shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#ECF1ED] pb-3">
              <h3 className="font-display text-base font-bold text-[#111E17]">
                {isNew ? 'Add Premium Benefit' : 'Edit Premium Benefit'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#5A6B62] hover:bg-[#F6F8F6] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#111E17] mb-1">
                  Benefit Title *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="e.g. 2x Step Coins Multiplier"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E4EBE6] bg-[#F6F8F6] focus:bg-white focus:border-[#0A3D2A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111E17] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  maxLength={220}
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  placeholder="Explain what Premium members unlock..."
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E4EBE6] bg-[#F6F8F6] focus:bg-white focus:border-[#0A3D2A] focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#111E17] mb-1">
                    Highlight Label
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={draft.badgeValue}
                    onChange={(e) => setDraft({ ...draft, badgeValue: e.target.value })}
                    placeholder="e.g. 2x Coins, No Ads"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E4EBE6] bg-[#F6F8F6] focus:bg-white focus:border-[#0A3D2A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111E17] mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={draft.order}
                    onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E4EBE6] bg-[#F6F8F6] focus:bg-white focus:border-[#0A3D2A] focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111E17] mb-1.5">
                  Icon
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {ICON_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const selected = draft.iconKey === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setDraft({ ...draft, iconKey: opt.key })}
                        className={`flex flex-col items-center gap-1 py-2 px-1 rounded-xl border text-[11px] font-medium transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#0A3D2A] border-[#0A3D2A] text-[#A8E063]'
                            : 'bg-[#F6F8F6] border-[#E4EBE6] text-[#5A6B62] hover:bg-[#EBF2EC]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div>
                  <div className="text-xs font-semibold text-[#111E17]">Enable Immediately</div>
                  <div className="text-[11px] text-[#5A6B62]">
                    Make this benefit visible for Premium users right away
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draft.enabled}
                  onClick={() => setDraft({ ...draft, enabled: !draft.enabled })}
                  className={`relative inline-flex h-6 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    draft.enabled ? 'bg-[#16A34A]' : 'bg-neutral-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      draft.enabled ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#ECF1ED]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#5A6B62] hover:bg-[#F6F8F6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-xs font-semibold disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving...' : isNew ? 'Create Benefit' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
