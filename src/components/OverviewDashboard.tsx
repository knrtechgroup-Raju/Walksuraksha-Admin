import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  ChevronRight,
  Coins,
  Download,
  GraduationCap,
  HeartPulse,
  HelpCircle,
  Image as ImageIcon,
  Shield,
  ShieldCheck,
  Target,
  TrendingUp,
  Trophy,
  Umbrella,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  COINS_BAR_DATA,
  downloadCsv,
  formatIndianNumber,
  GOLD_COINS_IMAGE,
  INSURANCE_DONUT_DATA,
  SPARKLINES,
  USER_GROWTH_SERIES,
} from '../data/seedData';
import type {
  AdminRole,
  AppContentControl,
  AppUser,
  Challenge,
  GrowthRange,
  InsuranceLead,
  LeadPlan,
  LeadStatus,
  NavSection,
} from '../types';
import { Avatar } from './Avatar';

interface OverviewDashboardProps {
  users: AppUser[];
  leads: InsuranceLead[];
  challenges: Challenge[];
  appContent: AppContentControl[];
  searchQuery: string;
  effectiveRole: AdminRole;
  togglingContentId: string | null;
  onToggleContent: (item: AppContentControl) => void;
  onSelectLead: (lead: InsuranceLead) => void;
  onSelectUser: (user: AppUser) => void;
  onNavigate: (section: NavSection) => void;
}

function MiniSparkline({ data, color }: { data: number[]; color: string }) {
  const chartData = data.map((v, i) => ({ i, v }));
  return (
    <div className="h-9 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <Line
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function getLeadIcon(plan: LeadPlan) {
  switch (plan) {
    case 'Family Protection':
      return { Icon: Shield, bg: 'bg-[#E8F3EC] text-[#0A3D2A]' };
    case 'Health Cover':
      return { Icon: HeartPulse, bg: 'bg-emerald-50 text-emerald-700' };
    case 'Child Education':
      return { Icon: GraduationCap, bg: 'bg-amber-50 text-amber-700' };
    case 'Retirement Plan':
      return { Icon: Umbrella, bg: 'bg-teal-50 text-teal-700' };
  }
}

export function getLeadStatusBadge(status: LeadStatus): string {
  switch (status) {
    case 'New':
      return 'bg-[#E8F5E9] text-[#15803D]';
    case 'Contacted':
      return 'bg-[#EFF6FF] text-[#1D4ED8]';
    case 'Converted':
      return 'bg-[#ECFCCB] text-[#3F6212]';
    case 'Lost':
      return 'bg-neutral-100 text-neutral-600';
  }
}

function getContentIcon(key: string) {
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
      return Target;
  }
}

const CHALLENGE_BAR_COLORS: Record<Challenge['accentColor'], string> = {
  green: 'bg-[#16A34A]',
  orange: 'bg-[#EA580C]',
  purple: 'bg-[#7C3AED]',
  teal: 'bg-[#0F766E]',
};

export function OverviewDashboard({
  users,
  leads,
  challenges,
  appContent,
  searchQuery,
  effectiveRole,
  togglingContentId,
  onToggleContent,
  onSelectLead,
  onSelectUser,
  onNavigate,
}: OverviewDashboardProps) {
  const [range, setRange] = useState<GrowthRange>('7D');
  const [coinsImgFailed, setCoinsImgFailed] = useState(false);

  const canModify = effectiveRole === 'super_admin' || effectiveRole === 'admin';

  const growthData = USER_GROWTH_SERIES[range];

  const q = searchQuery.trim().toLowerCase();

  const filteredUsers = useMemo(() => {
    const list = q
      ? users.filter(
          (u) =>
            u.name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.city.toLowerCase().includes(q)
        )
      : users;
    return list.slice(0, 5);
  }, [users, q]);

  const filteredLeads = useMemo(() => {
    const list = q
      ? leads.filter(
          (l) =>
            l.fullName.toLowerCase().includes(q) ||
            l.company.toLowerCase().includes(q) ||
            l.plan.toLowerCase().includes(q)
        )
      : leads;
    return list.slice(0, 4);
  }, [leads, q]);

  const filteredChallenges = useMemo(() => {
    const list = q
      ? challenges.filter((c) => c.title.toLowerCase().includes(q))
      : challenges;
    return list.slice(0, 4);
  }, [challenges, q]);

  const handleExportGrowth = () => {
    downloadCsv(
      `walksuraksha-user-growth-${range}.csv`,
      ['Period', 'Total Users', 'Active Users'],
      growthData.map((d) => [d.label, d.total, d.active])
    );
  };

  const kpiCards = [
    {
      label: 'Total Users',
      value: '52,480',
      delta: '+12.4% vs last week',
      deltaColor: 'text-[#15803D]',
      spark: SPARKLINES.users,
      stroke: '#0A3D2A',
      Icon: Users,
    },
    {
      label: 'Active Users',
      value: '18,726',
      delta: '+8.1% vs last week',
      deltaColor: 'text-[#15803D]',
      spark: SPARKLINES.active,
      stroke: '#4CAF50',
      Icon: TrendingUp,
    },
    {
      label: 'Total Leads',
      value: '3,214',
      delta: '+18.6% vs last week',
      deltaColor: 'text-[#15803D]',
      spark: SPARKLINES.leads,
      stroke: '#0F766E',
      Icon: Shield,
    },
    {
      label: 'Active Challenges',
      value: String(Math.max(24, challenges.filter((c) => c.status === 'Active').length + 20)),
      delta: '+4 New',
      deltaColor: 'text-[#7C3AED]',
      spark: SPARKLINES.challenges,
      stroke: '#7C3AED',
      Icon: Target,
    },
    {
      label: 'Rewards Given',
      value: '1,45,320',
      unit: 'Coins',
      delta: '+22.3% vs last week',
      deltaColor: 'text-[#B45309]',
      spark: SPARKLINES.rewards,
      stroke: '#D99B16',
      Icon: Coins,
    },
    {
      label: 'Insurance Leads',
      value: '892',
      delta: '+15.7% vs last week',
      deltaColor: 'text-[#15803D]',
      spark: SPARKLINES.insurance,
      stroke: '#0A3D2A',
      Icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Row 1: 6 KPI Cards with Sparkline Graphs */}
      <section aria-label="Key Performance Metrics">
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.Icon;
            return (
              <div
                key={card.label}
                className="bg-white border border-[#E4EBE6] rounded-2xl p-4 flex flex-col justify-between hover:border-[#C7D6CB] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-[11.5px] font-medium text-[#5A6B62] truncate">
                      {card.label}
                    </span>
                    <Icon className="w-4 h-4 text-[#0A3D2A]/70 shrink-0" />
                  </div>
                  <div className="font-display font-bold text-xl text-[#111E17] tabular-nums leading-tight">
                    {card.value}
                    {card.unit && (
                      <span className="text-[11px] font-semibold text-[#5A6B62] ml-1">
                        {card.unit}
                      </span>
                    )}
                  </div>
                  <div className={`text-[11px] font-semibold mt-1 ${card.deltaColor} tabular-nums`}>
                    {card.delta}
                  </div>
                </div>
                <div className="mt-2.5">
                  <MiniSparkline data={card.spark} color={card.stroke} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Row 2: User Growth Chart (8 cols) + Insurance Leads Donut (4 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* User Growth Line Graph */}
        <div className="xl:col-span-8 bg-white border border-[#E4EBE6] rounded-2xl p-5 sm:p-6 flex flex-col">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h2 className="font-display text-base font-bold text-[#111E17]">User Growth</h2>
              <p className="text-xs text-[#5A6B62] mt-0.5 flex items-center gap-3">
                <span>Total vs Active Users</span>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[#111E17]">
                  <span className="w-2.5 h-0.5 bg-[#0A3D2A] inline-block" /> Total
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[#111E17]">
                  <span className="w-2.5 h-0.5 bg-[#65C466] inline-block" /> Active
                </span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5 p-1 bg-[#F2F5F3] rounded-xl">
                {(['7D', '30D', '3M', '1Y'] as GrowthRange[]).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setRange(tab)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      range === tab
                        ? 'bg-white text-[#0A3D2A] shadow-sm'
                        : 'text-[#5A6B62] hover:text-[#111E17]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleExportGrowth}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#DCE5DE] bg-white hover:bg-[#F6F8F6] text-xs font-semibold text-[#0A3D2A] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export</span>
              </button>
            </div>
          </div>

          <div className="h-[260px] w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={growthData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECF1ED" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#5A6B62', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#5A6B62', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload as (typeof growthData)[number];
                    return (
                      <div className="bg-[#0A3D2A] text-white px-3.5 py-2.5 rounded-xl shadow-lg text-xs">
                        <div className="font-semibold text-[#A8E063] mb-1">{row.label}</div>
                        <div className="flex items-center justify-between gap-4 tabular-nums">
                          <span className="text-white/80">Total</span>
                          <span className="font-bold">{row.totalLabel}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4 tabular-nums mt-0.5">
                          <span className="text-white/80">Active</span>
                          <span className="font-bold">{row.activeLabel}</span>
                        </div>
                      </div>
                    );
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="total"
                  name="Total"
                  stroke="#0A3D2A"
                  strokeWidth={2.75}
                  dot={{ r: 3.5, fill: '#0A3D2A', strokeWidth: 0 }}
                  activeDot={{ r: 5.5, fill: '#0A3D2A', stroke: '#A8E063', strokeWidth: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="active"
                  name="Active"
                  stroke="#65C466"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#65C466', strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: '#65C466', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Insurance Leads Donut */}
        <div className="xl:col-span-4 bg-white border border-[#E4EBE6] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-[#111E17]">Insurance Leads</h2>
              <p className="text-xs text-[#5A6B62] mt-0.5">This Month</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('insurance_leads')}
              className="text-xs font-semibold text-[#0A3D2A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All Leads &gt;
            </button>
          </div>

          <div className="relative h-[190px] w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={INSURANCE_DONUT_DATA}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={82}
                  paddingAngle={2}
                  strokeWidth={0}
                >
                  {INSURANCE_DONUT_DATA.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value}%`, name]}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E4EBE6',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-2xl font-bold text-[#111E17] tabular-nums leading-none">
                892
              </span>
              <span className="text-[11px] font-medium text-[#5A6B62] mt-1">Total Leads</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-2 border-t border-[#F0F4F1]">
            {INSURANCE_DONUT_DATA.map((item) => (
              <div key={item.name} className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-[#415249] truncate">{item.name}</span>
                </div>
                <span className="font-semibold text-[#111E17] tabular-nums shrink-0">
                  {item.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Row 3: Recent Users Table (7 cols) + Latest Leads List (5 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Recent Users Table */}
        <div className="xl:col-span-7 bg-white border border-[#E4EBE6] rounded-2xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#111E17]">Recent Users</h2>
              <p className="text-xs text-[#5A6B62] mt-0.5">
                {effectiveRole === 'super_admin'
                  ? 'Click a user to view isolated mobile contact & manage account'
                  : 'Mobile numbers hidden for your role · Super Admin only'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('users')}
              className="text-xs font-semibold text-[#0A3D2A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-left border-collapse min-w-[540px]">
              <thead>
                <tr className="border-b border-[#ECF1ED] text-[11px] font-semibold text-[#6D7E75]">
                  <th className="py-2.5 pr-3 font-semibold">User</th>
                  <th className="py-2.5 px-3 font-semibold">Plan</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Steps Today</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Coins</th>
                  <th className="py-2.5 pl-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F6F3] text-xs">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#5A6B62]">
                      No users match this filter.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      onClick={() => onSelectUser(user)}
                      className="hover:bg-[#F7FAF8] transition-colors cursor-pointer"
                    >
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-3">
                          <Avatar src={user.avatarUrl} name={user.name} size="md" />
                          <div className="min-w-0">
                            <div className="font-semibold text-[#111E17] truncate">{user.name}</div>
                            <div className="text-[11px] text-[#6D7E75] truncate">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            user.plan === 'Premium'
                              ? 'bg-[#FEF3C7] text-[#92400E]'
                              : 'bg-[#E8F5E9] text-[#15803D]'
                          }`}
                        >
                          {user.plan}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-medium text-[#111E17] tabular-nums whitespace-nowrap">
                        {formatIndianNumber(user.stepsToday)}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-[#B47D08] tabular-nums whitespace-nowrap">
                        {formatIndianNumber(user.coins)}
                      </td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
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
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Latest Leads List */}
        <div className="xl:col-span-5 bg-white border border-[#E4EBE6] rounded-2xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#111E17]">Latest Leads</h2>
              <p className="text-xs text-[#5A6B62] mt-0.5">Click any lead to call, message, or update status</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('leads')}
              className="text-xs font-semibold text-[#0A3D2A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="divide-y divide-[#F2F6F3] flex-1">
            {filteredLeads.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#5A6B62]">
                No leads match this filter.
              </div>
            ) : (
              filteredLeads.map((lead) => {
                const { Icon, bg } = getLeadIcon(lead.plan);
                return (
                  <button
                    key={lead.id}
                    type="button"
                    onClick={() => onSelectLead(lead)}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F7FAF8] -mx-2 px-2 rounded-xl transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${bg}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#111E17] truncate">
                          {lead.fullName}
                        </div>
                        <div className="text-[11px] text-[#5A6B62] truncate mt-0.5">
                          {lead.plan} • {lead.company}
                        </div>
                        <div className="text-[10.5px] text-[#8A9991] mt-0.5">
                          {lead.createdLabel || 'Recently'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getLeadStatusBadge(lead.status)}`}
                      >
                        {lead.status}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#8A9991]" />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Row 4: Top Challenges (4) + App Content Control (4) + Total Coins Dark Green Card (4) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-12 gap-5 items-stretch">
        {/* Top Challenges */}
        <div className="xl:col-span-4 bg-white border border-[#E4EBE6] rounded-2xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-base font-bold text-[#111E17]">Top Challenges</h2>
            <button
              type="button"
              onClick={() => onNavigate('challenges')}
              className="text-xs font-semibold text-[#0A3D2A] hover:underline whitespace-nowrap cursor-pointer"
            >
              Manage
            </button>
          </div>

          <div className="space-y-4 flex-1">
            {filteredChallenges.map((chl) => (
              <div key={chl.id} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-[#111E17] truncate">{chl.title}</span>
                  <span className="text-xs font-bold text-[#111E17] tabular-nums shrink-0">
                    {chl.progress}%
                  </span>
                </div>
                <div className="w-full h-2 bg-[#EEF3EF] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${CHALLENGE_BAR_COLORS[chl.accentColor]}`}
                    style={{ width: `${Math.min(100, Math.max(0, chl.progress))}%` }}
                  />
                </div>
                <div className="text-[11px] text-[#6D7E75] tabular-nums">
                  {formatIndianNumber(chl.participants)} participants · {chl.rewardCoins} coins
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* App Content Control */}
        <div className="xl:col-span-4 bg-white border border-[#E4EBE6] rounded-2xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-base font-bold text-[#111E17]">App Content Control</h2>
            <button
              type="button"
              onClick={() => onNavigate('app_content')}
              className="text-xs font-semibold text-[#0A3D2A] hover:underline whitespace-nowrap cursor-pointer"
            >
              Manage All &gt;
            </button>
          </div>

          <div className="divide-y divide-[#F2F6F3] flex-1">
            {appContent.slice(0, 6).map((item) => {
              const Icon = getContentIcon(item.iconKey);
              const busy = togglingContentId === item.id;
              return (
                <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        item.enabled
                          ? 'bg-[#E8F3EC] text-[#0A3D2A]'
                          : 'bg-neutral-100 text-neutral-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#111E17] truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-[#6D7E75] truncate">{item.subtitle}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.enabled}
                    aria-label={`Toggle ${item.title}`}
                    disabled={!canModify || busy}
                    onClick={() => onToggleContent(item)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
                      item.enabled ? 'bg-[#16A34A]' : 'bg-neutral-300'
                    } ${!canModify ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                        item.enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
          {!canModify && (
            <p className="text-[11px] text-amber-700 mt-2">
              Viewer role is read-only. Admin access required to toggle live features.
            </p>
          )}
        </div>

        {/* Total Coins Card Dark Green */}
        <div className="lg:col-span-2 xl:col-span-4 bg-[#0A3D2A] text-white rounded-2xl p-5 sm:p-6 flex flex-col justify-between overflow-hidden relative">
          <div className="flex items-start justify-between gap-3 relative z-10">
            <div>
              <div className="text-xs font-medium text-white/75">Total Coins in Circulation</div>
              <div className="font-display text-3xl font-bold text-white mt-1.5 tabular-nums leading-tight">
                4,82,560
                <span className="text-sm font-semibold text-[#A8E063] ml-1.5">Coins</span>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#A8E063] mt-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+22.3% this week</span>
              </div>
            </div>
            {!coinsImgFailed ? (
              <img
                src={GOLD_COINS_IMAGE}
                alt="Gold reward coins stack"
                referrerPolicy="no-referrer"
                onError={() => setCoinsImgFailed(true)}
                className="w-24 h-20 object-cover rounded-xl shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-[#115239] text-[#FACC15] flex items-center justify-center shrink-0">
                <Coins className="w-8 h-8" />
              </div>
            )}
          </div>

          <div className="h-[108px] w-full my-4 relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={COINS_BAR_DATA} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                <XAxis
                  dataKey="day"
                  tick={{ fill: 'rgba(255,255,255,0.65)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.08)' }}
                  formatter={(v) => [`${v}K Coins`, 'Issued']}
                  contentStyle={{
                    backgroundColor: '#072B1E',
                    border: '1px solid #1E6347',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="coins" radius={[6, 6, 2, 2]}>
                  {COINS_BAR_DATA.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={idx === COINS_BAR_DATA.length - 1 ? '#A8E063' : '#2C7A58'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('rewards')}
            className="w-full py-2.5 px-4 rounded-xl bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-sm font-semibold flex items-center justify-center gap-2 transition-colors relative z-10 cursor-pointer"
          >
            <span>Manage Rewards</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
