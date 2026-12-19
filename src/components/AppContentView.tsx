import {
  Bell,
  Coins,
  Footprints,
  HelpCircle,
  Image as ImageIcon,
  ShieldCheck,
  Smartphone,
  Trophy,
} from 'lucide-react';
import type { AdminRole, AppContentControl, Banner, RewardRuleConfig } from '../types';
import { BannersManager } from './GrowthOpsViews';

interface AppContentViewProps {
  appContent: AppContentControl[];
  banners: Banner[];
  rewardRules: RewardRuleConfig | null;
  actualRole: AdminRole;
  effectiveRole: AdminRole;
  togglingId: string | null;
  onToggle: (item: AppContentControl) => void;
  onToggleBanner: (b: Banner) => Promise<void>;
  onSaveBanner: (b: Omit<Banner, 'createdAt' | 'updatedAt'>, isNew: boolean) => Promise<void>;
  onDeleteBanner: (b: Banner) => Promise<void>;
}

function getIcon(key: string) {
  switch (key) {
    case 'quiz':
      return HelpCircle;
    case 'trophy':
      return Trophy;
    case 'banner':
      return ImageIcon;
    case 'coins':
      return Coins;
    case 'shield':
      return ShieldCheck;
    case 'bell':
      return Bell;
    default:
      return Smartphone;
  }
}

export function AppContentView({
  appContent,
  banners,
  rewardRules,
  actualRole,
  effectiveRole,
  togglingId,
  onToggle,
  onToggleBanner,
  onSaveBanner,
  onDeleteBanner,
}: AppContentViewProps) {
  const canModify = effectiveRole === 'super_admin' || effectiveRole === 'admin';
  const enabledMap = new Map(appContent.map((c) => [c.iconKey, c.enabled]));

  const showQuiz = enabledMap.get('quiz') ?? true;
  const showChallenges = enabledMap.get('trophy') ?? true;
  const showBanner = enabledMap.get('banner') ?? true;
  const showRewardRules = enabledMap.get('coins') ?? true;
  const showInsurance = enabledMap.get('shield') ?? true;
  const showPush = enabledMap.get('bell') ?? false;
  const activeBanner = banners.find((b) => b.enabled);

  return (
    <div className="space-y-6">
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left: Control Toggles */}
      <div className="xl:col-span-7 bg-white border border-[#E4EBE6] rounded-2xl p-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#ECF1ED]">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111E17]">
              Feature Flags & User App Control
            </h2>
            <p className="text-xs text-[#5A6B62] mt-1">
              Toggling any feature OFF hides it from the WalkSuraksha User App immediately and
              records an entry in the Activity Log.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#0A3D2A] tabular-nums shrink-0">
            {appContent.filter((c) => c.enabled).length}/{appContent.length} ON
          </span>
        </div>

        <div className="divide-y divide-[#F0F4F1] mt-2">
          {appContent.map((item) => {
            const Icon = getIcon(item.iconKey);
            const busy = togglingId === item.id;
            return (
              <div
                key={item.id}
                className="py-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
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
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#111E17] truncate">
                        {item.title}
                      </span>
                      <span
                        className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full ${
                          item.enabled
                            ? 'bg-[#E8F5E9] text-[#15803D]'
                            : 'bg-neutral-100 text-neutral-500'
                        }`}
                      >
                        {item.enabled ? 'Visible' : 'Hidden'}
                      </span>
                    </div>
                    <div className="text-xs text-[#5A6B62] mt-0.5 truncate">
                      {item.subtitle}
                      {item.updatedBy ? ` · Updated by ${item.updatedBy}` : ''}
                    </div>
                  </div>
                </div>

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
            );
          })}
        </div>

        {!canModify && (
          <p className="mt-4 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
            Only Admin or Super Admin roles can toggle live user app features.
          </p>
        )}
      </div>

      {/* Right: Live Simulated User App Preview */}
      <div className="xl:col-span-5 flex justify-center">
        <div className="w-full max-w-[340px] rounded-[34px] border-[8px] border-[#0A3D2A] bg-[#F6F8F6] overflow-hidden shadow-xl">
          {/* Phone Header */}
          <div className="bg-[#0A3D2A] text-white px-5 pt-4 pb-5">
            <div className="flex items-center justify-between text-[11px] text-white/70 mb-3">
              <span className="font-semibold text-white">WalkSuraksha App</span>
              <span>Live Preview</span>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] text-white/70">Steps Today</div>
                <div className="font-display text-2xl font-bold tabular-nums flex items-center gap-1.5">
                  <Footprints className="w-5 h-5 text-[#A8E063]" />
                  <span>8,420</span>
                </div>
              </div>
              {showRewardRules && (
                <div className="text-right">
                  <div className="text-[11px] text-white/70">Earn Rate</div>
                  <div className="text-xs font-bold text-[#A8E063] tabular-nums">
                    {rewardRules?.coinsPer1000Steps ?? 10} Coins / 1K
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="p-4 space-y-3 min-h-[380px]">
            {showBanner && activeBanner && (
              <div className="rounded-xl bg-[#A8E063] text-[#0A3D2A] p-3.5">
                <div className="text-[10px] font-bold uppercase tracking-wide">Featured Banner</div>
                <div className="font-display text-sm font-bold mt-0.5">
                  {activeBanner.title}
                </div>
                <div className="text-[11px] mt-0.5 opacity-80">
                  {activeBanner.subtitle}
                </div>
              </div>
            )}

            {showQuiz && (
              <div className="rounded-xl bg-white border border-[#E4EBE6] p-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#E8F3EC] text-[#0A3D2A] flex items-center justify-center">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#111E17]">Daily Quiz</div>
                    <div className="text-[10.5px] text-[#5A6B62]">5 Questions • 50 Coins</div>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-[#15803D]">Play</span>
              </div>
            )}

            {showChallenges && (
              <div className="rounded-xl bg-white border border-[#E4EBE6] p-3">
                <div className="flex items-center justify-between text-xs font-bold text-[#111E17]">
                  <span className="flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5 text-amber-600" /> Fitness Challenges
                  </span>
                  <span className="text-[11px] text-[#0A3D2A] tabular-nums">78%</span>
                </div>
                <div className="w-full h-1.5 bg-[#EEF3EF] rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-[#16A34A] rounded-full w-[78%]" />
                </div>
                <div className="text-[10.5px] text-[#5A6B62] mt-1.5">
                  10K Steps Daily Challenge active
                </div>
              </div>
            )}

            {showInsurance && (
              <div className="rounded-xl bg-white border border-[#E4EBE6] p-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#111E17]">Insurance Offers</div>
                    <div className="text-[10.5px] text-[#5A6B62]">TATA AIA • Featured Plans</div>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-[#0A3D2A]">View</span>
              </div>
            )}

            {showPush && (
              <div className="rounded-xl bg-[#0A3D2A] text-white p-3 flex items-center gap-2.5">
                <Bell className="w-4 h-4 text-[#A8E063] shrink-0" />
                <div>
                  <div className="text-[11px] font-semibold">Daily Reminder Scheduled</div>
                  <div className="text-[10px] text-white/70">Sent every morning at 8:00 AM</div>
                </div>
              </div>
            )}

            {!showBanner && !showQuiz && !showChallenges && !showInsurance && !showPush && (
              <div className="py-12 text-center text-xs text-[#5A6B62]">
                All optional home modules are currently turned OFF.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>

    <BannersManager
      banners={banners}
      actualRole={actualRole}
      effectiveRole={effectiveRole}
      onToggleBanner={onToggleBanner}
      onSaveBanner={onSaveBanner}
      onDeleteBanner={onDeleteBanner}
    />
    </div>
  );
}
