import { useEffect, useState } from 'react';
import {
  Ban,
  Coins,
  Crown,
  Footprints,
  Lock,
  MapPin,
  Phone,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { formatIndianNumber, maskMobile } from '../data/seedData';
import { getUserPrivateMobile } from '../services/firestoreService';
import type { AdminRole, AppUser, UserPlan } from '../types';
import { Avatar } from './Avatar';

interface UserDetailDrawerProps {
  user: AppUser | null;
  effectiveRole: AdminRole;
  actualRole: AdminRole;
  onClose: () => void;
  onToggleBlock: (user: AppUser, block: boolean, reason?: string) => Promise<void>;
  onDelete: (user: AppUser) => Promise<void>;
  onAdjustCoins: (user: AppUser, delta: number, reason: string) => Promise<void>;
  onChangePlan: (user: AppUser, nextPlan: UserPlan) => Promise<void>;
}

export function UserDetailDrawer({
  user,
  effectiveRole,
  actualRole,
  onClose,
  onToggleBlock,
  onDelete,
  onAdjustCoins,
  onChangePlan,
}: UserDetailDrawerProps) {
  const [mobile, setMobile] = useState<string | null>(null);
  const [loadingMobile, setLoadingMobile] = useState(false);
  const [blockReason, setBlockReason] = useState('');
  const [coinAmount, setCoinAmount] = useState('');
  const [coinReason, setCoinReason] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const isSuperView = effectiveRole === 'super_admin' && actualRole === 'super_admin';
  const canAdmin = effectiveRole === 'super_admin' || effectiveRole === 'admin';

  useEffect(() => {
    if (!user) return;
    setConfirmDelete(false);
    setBlockReason(user.blockedReason || '');
    setCoinAmount('');
    setCoinReason('');
    setMobile(null);

    if (isSuperView) {
      setLoadingMobile(true);
      getUserPrivateMobile(user.id)
        .then((m) => setMobile(m))
        .catch(() => setMobile(null))
        .finally(() => setLoadingMobile(false));
    }
  }, [user, isSuperView]);

  if (!user) return null;

  const isBlocked = user.status === 'Blocked';

  const handleBlockAction = async () => {
    setBusy(true);
    try {
      await onToggleBlock(user, !isBlocked, blockReason.trim() || undefined);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await onDelete(user);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const handleCoinsSubmit = async (deltaSign: 1 | -1) => {
    const num = Math.abs(Math.floor(Number(coinAmount)));
    if (!num || !coinReason.trim()) return;
    setBusy(true);
    try {
      await onAdjustCoins(user, num * deltaSign, coinReason.trim());
      setCoinAmount('');
      setCoinReason('');
    } finally {
      setBusy(false);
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
        aria-label={`User detail for ${user.name}`}
        className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-6 py-5 border-b border-[#E4EBE6] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar src={user.avatarUrl} name={user.name} size="lg" />
            <div className="min-w-0">
              <h2 className="font-display text-base font-bold text-[#111E17] truncate">
                {user.name}
              </h2>
              <p className="text-xs text-[#5A6B62] truncate">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close user details"
            className="p-1.5 rounded-lg text-[#5A6B62] hover:bg-[#F6F8F6] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-[#F6F8F6] border border-[#E4EBE6]">
              <div className="text-[11px] text-[#5A6B62] flex items-center gap-1">
                <Footprints className="w-3.5 h-3.5 text-[#0A3D2A]" /> Steps Today
              </div>
              <div className="font-display text-xl font-bold text-[#111E17] mt-1 tabular-nums">
                {formatIndianNumber(user.stepsToday)}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FEFCE8] border border-[#FEF08A]">
              <div className="text-[11px] text-[#854D0E] flex items-center gap-1">
                <Coins className="w-3.5 h-3.5" /> Coins Balance
              </div>
              <div className="font-display text-xl font-bold text-[#854D0E] mt-1 tabular-nums">
                {formatIndianNumber(user.coins)}
              </div>
            </div>
          </div>

          {/* Profile Info */}
          <div className="space-y-3 text-xs border-b border-[#ECF1ED] pb-5">
            <div className="flex items-center justify-between">
              <span className="text-[#6D7E75]">Plan</span>
              <span className="font-semibold text-[#111E17]">{user.plan}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#6D7E75]">Status</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                  user.status === 'Active'
                    ? 'bg-[#E8F5E9] text-[#15803D]'
                    : user.status === 'Blocked'
                      ? 'bg-red-50 text-red-700'
                      : 'bg-[#FFF7ED] text-[#C2410C]'
                }`}
              >
                {user.status}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#6D7E75] flex items-center gap-1">
                <MapPin className="w-3 h-3" /> City
              </span>
              <span className="font-semibold text-[#111E17]">{user.city}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#6D7E75] flex items-center gap-1">
                {isSuperView ? <Phone className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                Mobile Number
              </span>
              {isSuperView ? (
                <span className="font-mono font-semibold text-[#0A3D2A] tabular-nums">
                  {loadingMobile ? 'Loading...' : mobile || 'Not stored'}
                </span>
              ) : (
                <span className="font-mono text-[#6D7E75] tabular-nums">
                  {maskMobile()} (Super Admin only)
                </span>
              )}
            </div>
          </div>

          {/* Plan Upgrade / Auto-Activate Benefits (Admin+) */}
          {canAdmin && (
            <div className="space-y-2.5 border-b border-[#ECF1ED] pb-5">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-[#111E17]">Membership & Benefits</div>
                <span
                  className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full ${
                    user.plan === 'Premium'
                      ? 'bg-[#EBF5E0] text-[#0A3D2A]'
                      : 'bg-neutral-100 text-neutral-600'
                  }`}
                >
                  {user.plan}
                </span>
              </div>
              {user.plan === 'Free' ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await onChangePlan(user, 'Premium');
                      onClose();
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Crown className="w-4 h-4" />
                  <span>Upgrade to Premium (Auto-Activate Benefits)</span>
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="text-[11px] text-[#15803D] bg-[#E8F5E9] border border-green-200 rounded-xl px-3 py-2">
                    Premium active — all enabled benefits activate automatically.
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        await onChangePlan(user, 'Free');
                        onClose();
                      } finally {
                        setBusy(false);
                      }
                    }}
                    className="w-full py-2 px-4 rounded-xl border border-[#DCE5DE] hover:bg-[#F6F8F6] text-[#5A6B62] text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    Downgrade to Free Plan
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Adjust Coins (Admin+) */}
          {canAdmin && (
            <div className="space-y-2.5 border-b border-[#ECF1ED] pb-5">
              <div className="text-xs font-bold text-[#111E17]">Adjust Wallet Coins</div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  min={1}
                  value={coinAmount}
                  onChange={(e) => setCoinAmount(e.target.value)}
                  placeholder="Coins"
                  className="col-span-1 px-3 py-2 text-xs rounded-xl border border-[#DCE5DE] tabular-nums focus:border-[#0A3D2A] focus:outline-none"
                />
                <input
                  type="text"
                  maxLength={140}
                  value={coinReason}
                  onChange={(e) => setCoinReason(e.target.value)}
                  placeholder="Reason (required)"
                  className="col-span-2 px-3 py-2 text-xs rounded-xl border border-[#DCE5DE] focus:border-[#0A3D2A] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={busy || !coinAmount || !coinReason.trim()}
                  onClick={() => handleCoinsSubmit(1)}
                  className="py-2 rounded-xl bg-[#EBF5E0] hover:bg-[#DCF0C8] text-[#0A3D2A] text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  + Credit Coins
                </button>
                <button
                  type="button"
                  disabled={busy || !coinAmount || !coinReason.trim()}
                  onClick={() => handleCoinsSubmit(-1)}
                  className="py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  − Debit Coins
                </button>
              </div>
            </div>
          )}

          {/* Block / Delete (Admin+ ONLY) */}
          {canAdmin ? (
            <div className="space-y-3">
              <div className="text-xs font-bold text-[#111E17]">Account Moderation</div>
              <input
                type="text"
                maxLength={240}
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder={isBlocked ? 'Reason recorded' : 'Reason for blocking (optional)'}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE5DE] focus:border-[#0A3D2A] focus:outline-none"
              />
              <button
                type="button"
                disabled={busy}
                onClick={handleBlockAction}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isBlocked
                    ? 'bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A]'
                    : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
                }`}
              >
                {isBlocked ? (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Unblock User Account</span>
                  </>
                ) : (
                  <>
                    <Ban className="w-4 h-4" />
                    <span>Block User Account</span>
                  </>
                )}
              </button>

              {!confirmDelete ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmDelete(true)}
                  className="w-full py-2.5 px-4 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete User</span>
                </button>
              ) : (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 space-y-2.5">
                  <p className="text-xs text-red-800 font-medium">
                    Permanently delete {user.name} from Firestore? This action is logged.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="flex-1 py-2 rounded-lg bg-white border border-red-200 text-xs font-semibold text-neutral-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleDelete}
                      className="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      {busy ? 'Deleting...' : 'Confirm Delete'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-[#F6F8F6] border border-[#E4EBE6] text-xs text-[#5A6B62] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#0A3D2A] shrink-0" />
              <span>Only Admin or Super Admin can block users, delete accounts, or adjust coins.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
