import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Calendar,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Shield,
} from 'lucide-react';
import { ADMIN_AVATAR } from '../data/seedData';
import type { ActivityLog, AdminRole, NavSection } from '../types';
import { Avatar } from './Avatar';

interface HeaderProps {
  activeSection: NavSection;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  dateRange: string;
  onDateRangeChange: (val: string) => void;
  adminName: string;
  actualRole: AdminRole;
  effectiveRole: AdminRole;
  onChangePreviewRole: (role: AdminRole) => void;
  notifications: ActivityLog[];
  onOpenMobileMenu: () => void;
  onOpenReports: () => void;
  onLogout: () => void;
}

const SECTION_TITLES: Record<NavSection, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Admin Dashboard',
    subtitle: 'Welcome back, Admin • Manage your app performance & growth',
  },
  users: {
    title: 'Users Management',
    subtitle: 'Directory, plans, step activity, and role-gated mobile privacy',
  },
  premium_benefits: {
    title: 'Premium Benefits',
    subtitle: 'Enable, disable, and configure exclusive perks for Premium users',
  },
  safety_sos: {
    title: 'Family Safety, Kids Guard & SOS',
    subtitle: 'Monitor active SOS alerts, family check-ins, and child safety controls',
  },
  leads: {
    title: 'Leads Pipeline',
    subtitle: 'Track incoming inquiries, follow-ups, and conversions',
  },
  challenges: {
    title: 'Fitness Challenges',
    subtitle: 'Manage daily goals, streaks, participants, and reward pools',
  },
  rewards: {
    title: 'Rewards & Rules',
    subtitle: 'Configure step coin rates, daily caps, quiz, and referral bonuses',
  },
  referrals: {
    title: 'Referrals & Refer & Earn',
    subtitle: 'Track referral invites, approve bonus coins, and manage program rules',
  },
  redeem_requests: {
    title: 'Redeem Requests',
    subtitle: 'Review coin withdrawal payouts with isolated UPI privacy',
  },
  insurance_leads: {
    title: 'Insurance Leads',
    subtitle: 'Family, health, education, and retirement protection inquiries',
  },
  notifications: {
    title: 'Notifications',
    subtitle: 'Draft and broadcast push messages to All, Free, or Premium users',
  },
  app_content: {
    title: 'App Content Control',
    subtitle: 'Toggle features and home banners live inside the WalkSuraksha user app',
  },
  banners: {
    title: 'App Banners',
    subtitle: 'Manage home screen promotional banners and toggle visibility live',
  },
  wallet: {
    title: 'Coins & Wallet',
    subtitle: 'Monitor coin circulation, redemptions, and manual adjustments',
  },
  support: {
    title: 'Support Tickets',
    subtitle: 'Triage user issues, update status, and close resolved tickets',
  },
  reports: {
    title: 'Reports & Activity Log',
    subtitle: 'Download CSV reports and inspect immutable audit logs',
  },
  settings: {
    title: 'Platform Settings',
    subtitle: 'Admin roles, 2FA OTP enforcement, and notification defaults',
  },
};

const DATE_PRESETS = [
  '12 Apr 2025 - 18 Apr 2025',
  '05 Apr 2025 - 11 Apr 2025',
  '19 Mar 2025 - 18 Apr 2025',
  '01 Jan 2025 - 18 Apr 2025',
];

const ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  viewer: 'Viewer',
};

export function Header({
  activeSection,
  searchQuery,
  onSearchChange,
  dateRange,
  onDateRangeChange,
  adminName,
  actualRole,
  effectiveRole,
  onChangePreviewRole,
  notifications,
  onOpenMobileMenu,
  onOpenReports,
  onLogout,
}: HeaderProps) {
  const [dateOpen, setDateOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const dateRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (dateRef.current && !dateRef.current.contains(e.target as Node)) setDateOpen(false);
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) setBellOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const meta = SECTION_TITLES[activeSection];

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#E4EBE6]">
      <div className="px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Hamburger + Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 rounded-xl border border-[#E4EBE6] text-[#0A3D2A] hover:bg-[#F6F8F6] shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-lg sm:text-xl font-bold text-[#111E17] leading-tight truncate">
              {meta.title}
            </h1>
            <p className="text-xs text-[#5A6B62] truncate hidden sm:block">
              {meta.subtitle}
            </p>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3 ml-auto">
          {/* Search Bar */}
          <div className="relative hidden md:block w-[220px] xl:w-[270px]">
            <Search className="w-4 h-4 text-[#7A8A81] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search users, leads, challenges..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#F6F8F6] border border-[#E4EBE6] text-[#111E17] placeholder:text-[#7A8A81] focus:bg-white focus:border-[#0A3D2A] focus:outline-none transition-colors"
            />
          </div>

          {/* Date Filter */}
          <div className="relative hidden sm:block" ref={dateRef}>
            <button
              type="button"
              onClick={() => setDateOpen((v) => !v)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F6F8F6] border border-[#E4EBE6] text-xs font-medium text-[#111E17] hover:bg-[#EEF3EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              <Calendar className="w-3.5 h-3.5 text-[#0A3D2A]" />
              <span>{dateRange}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#5A6B62]" />
            </button>
            {dateOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E4EBE6] rounded-xl shadow-lg py-1.5 z-40">
                {DATE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      onDateRangeChange(preset);
                      setDateOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs tabular-nums transition-colors cursor-pointer ${
                      dateRange === preset
                        ? 'bg-[#EBF5E0] text-[#0A3D2A] font-semibold'
                        : 'text-[#111E17] hover:bg-[#F6F8F6]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notification Bell with red dot */}
          <div className="relative" ref={bellRef}>
            <button
              type="button"
              onClick={() => setBellOpen((v) => !v)}
              aria-label="Notifications"
              className="relative w-9 h-9 rounded-xl bg-[#F6F8F6] border border-[#E4EBE6] flex items-center justify-center text-[#111E17] hover:bg-[#EEF3EF] transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white"
                aria-hidden="true"
              />
            </button>
            {bellOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white border border-[#E4EBE6] rounded-xl shadow-lg z-40 overflow-hidden">
                <div className="px-4 py-3 border-b border-[#E4EBE6] flex items-center justify-between">
                  <span className="text-xs font-bold text-[#111E17]">Recent Activity</span>
                  <button
                    type="button"
                    onClick={() => {
                      setBellOpen(false);
                      onOpenReports();
                    }}
                    className="text-[11px] font-semibold text-[#0A3D2A] hover:underline cursor-pointer"
                  >
                    View Log
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-[#EEF3EF]">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-xs text-[#5A6B62] text-center">
                      No recent admin updates logged yet.
                    </div>
                  ) : (
                    notifications.slice(0, 5).map((log) => (
                      <div key={log.id} className="px-4 py-2.5 hover:bg-[#F9FBF9]">
                        <div className="text-xs font-semibold text-[#111E17]">{log.action}</div>
                        <div className="text-[11px] text-[#5A6B62] mt-0.5 line-clamp-2">
                          {log.details}
                        </div>
                        <div className="text-[10px] text-[#8A9991] mt-1">
                          {log.actorName} · {ROLE_LABELS[log.actorRole]}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Admin Profile */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl hover:bg-[#F6F8F6] transition-colors cursor-pointer"
            >
              <Avatar src={ADMIN_AVATAR} name={adminName} size="md" />
              <div className="text-left hidden sm:block leading-tight">
                <div className="text-xs font-semibold text-[#111E17] whitespace-nowrap">
                  {adminName}
                </div>
                <div className="text-[11px] text-[#5A6B62] whitespace-nowrap">
                  {ROLE_LABELS[effectiveRole]}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#5A6B62] hidden sm:block" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white border border-[#E4EBE6] rounded-xl shadow-lg p-2 z-40">
                <div className="px-2.5 py-2 border-b border-[#EEF3EF] mb-1">
                  <div className="text-xs font-semibold text-[#111E17]">{adminName}</div>
                  <div className="text-[11px] text-[#5A6B62]">
                    Signed-in role: {ROLE_LABELS[actualRole]}
                  </div>
                </div>

                {actualRole === 'super_admin' && (
                  <div className="px-2.5 py-2 border-b border-[#EEF3EF] mb-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5A6B62] mb-1.5">
                      <Shield className="w-3 h-3 text-[#0A3D2A]" />
                      <span>Preview Role Access</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {(['super_admin', 'admin', 'viewer'] as AdminRole[]).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => onChangePreviewRole(r)}
                          className={`py-1 px-1.5 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
                            effectiveRole === r
                              ? 'bg-[#0A3D2A] text-[#A8E063]'
                              : 'bg-[#F6F8F6] text-[#5A6B62] hover:bg-[#E4EBE6]'
                          }`}
                        >
                          {r === 'super_admin' ? 'Super' : r === 'admin' ? 'Admin' : 'Viewer'}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
