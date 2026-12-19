import {
  ArrowRight,
  Banknote,
  BarChart3,
  Bell,
  Crown,
  Gift,
  Image as ImageIcon,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Settings,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Target,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { NavSection } from '../types';
import { BrandLogo } from './BrandLogo';

interface SidebarProps {
  activeSection: NavSection;
  onSelect: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onUpgradeClick: () => void;
  onLogout: () => void;
}

const MENU_ITEMS: { id: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'premium_benefits', label: 'Premium Benefits', icon: Crown },
  { id: 'safety_sos', label: 'Safety & SOS', icon: ShieldAlert },
  { id: 'leads', label: 'Leads', icon: UserPlus },
  { id: 'challenges', label: 'Challenges', icon: Target },
  { id: 'rewards', label: 'Rewards', icon: Gift },
  { id: 'referrals', label: 'Referrals', icon: Share2 },
  { id: 'redeem_requests', label: 'Redeem Requests', icon: Banknote },
  { id: 'insurance_leads', label: 'Insurance Leads', icon: ShieldCheck },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'app_content', label: 'App Content', icon: Smartphone },
  { id: 'banners', label: 'Banners', icon: ImageIcon },
  { id: 'wallet', label: 'Coins & Wallet', icon: Wallet },
  { id: 'support', label: 'Support', icon: LifeBuoy },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activeSection,
  onSelect,
  mobileOpen,
  onCloseMobile,
  onUpgradeClick,
  onLogout,
}: SidebarProps) {
  const content = (
    <div className="flex flex-col h-full bg-[#0A3D2A] text-white w-[260px] select-none">
      {/* Top Logo */}
      <div className="px-5 pt-5 pb-4 flex items-center justify-between border-b border-[#16533C]">
        <BrandLogo darkSurface />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-[#115239]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav
        aria-label="Admin Navigation"
        className="flex-1 overflow-y-auto sidebar-scroll px-3 py-4 space-y-1"
      >
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#A8E063] text-[#0A3D2A] font-semibold'
                  : 'text-white/80 hover:bg-[#115239] hover:text-white'
              }`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Premium Card & Logout */}
      <div className="p-4 border-t border-[#16533C] space-y-3">
        <div className="rounded-xl bg-[#0F4B34] border border-[#1E6347] p-3.5">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#A8E063]/15 text-[#A8E063] flex items-center justify-center shrink-0">
              <Crown className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white leading-snug">
                Premium Admin
              </div>
              <div className="text-[11px] text-white/65 leading-tight mt-0.5">
                RevInsure Suite
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onUpgradeClick();
              onCloseMobile();
            }}
            className="mt-3 w-full py-2 px-3 rounded-lg bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Upgrade Plan</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium text-white/75 hover:text-white hover:bg-[#115239] transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>

        <div className="text-center text-[11px] text-white/45 font-mono tabular-nums">
          v2.4.1 • Secure Admin
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-30 w-[260px]">
        {content}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0A3D2A]/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full shadow-2xl">{content}</div>
        </div>
      )}
    </>
  );
}
