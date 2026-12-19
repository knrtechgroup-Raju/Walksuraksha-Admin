import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Baby,
  BatteryCharging,
  CheckCircle2,
  Eye,
  HeartHandshake,
  Lock,
  MapPin,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Users,
  X,
} from 'lucide-react';
import {
  getFamilyEmergencyPhone,
  getKidsGuardianPhone,
  getSosPrivateContact,
} from '../services/firestoreService';
import type {
  AdminRole,
  FamilyCheckInStatus,
  FamilySafetyGroup,
  KidsGuardProfile,
  KidsGuardStatus,
  KidsGuardToggleKey,
  SosAlert,
  SosAlertType,
  SosStatus,
} from '../types';

interface SafetySosViewProps {
  familyGroups: FamilySafetyGroup[];
  kidsProfiles: KidsGuardProfile[];
  sosAlerts: SosAlert[];
  actualRole: AdminRole;
  effectiveRole: AdminRole;
  dbNeedsInit: boolean;
  onToggleFamilyLocation: (group: FamilySafetyGroup) => Promise<void>;
  onUpdateFamilyStatus: (
    group: FamilySafetyGroup,
    status: FamilyCheckInStatus
  ) => Promise<void>;
  onToggleKidsControl: (
    profile: KidsGuardProfile,
    key: KidsGuardToggleKey
  ) => Promise<void>;
  onUpdateKidsStatus: (
    profile: KidsGuardProfile,
    status: KidsGuardStatus
  ) => Promise<void>;
  onUpdateSosAlert: (
    alert: SosAlert,
    status: SosStatus,
    adminNote: string
  ) => Promise<void>;
}

const ALERT_TYPE_LABELS: Record<SosAlertType, string> = {
  sos_panic: 'SOS Panic Button',
  fall_detected: 'Fall Detected',
  geofence_exit: 'Geofence Exit',
  no_checkin: 'Missed Check-In',
};

const SOS_STATUS_STYLE: Record<SosStatus, string> = {
  active: 'bg-red-50 text-red-700 border-red-200',
  acknowledged: 'bg-amber-50 text-amber-800 border-amber-200',
  resolved: 'bg-[#E8F5E9] text-[#15803D] border-green-200',
  false_alarm: 'bg-neutral-100 text-neutral-600 border-neutral-200',
};

const SEVERITY_STYLE: Record<SosAlert['severity'], string> = {
  critical: 'bg-red-600 text-white',
  high: 'bg-orange-100 text-orange-800',
  medium: 'bg-blue-50 text-blue-700',
};

const CHECKIN_STYLE: Record<FamilyCheckInStatus, string> = {
  safe: 'bg-[#E8F5E9] text-[#15803D]',
  pending: 'bg-amber-50 text-amber-800',
  alert: 'bg-red-50 text-red-700',
};

const KIDS_STATUS_STYLE: Record<KidsGuardStatus, string> = {
  safe: 'bg-[#E8F5E9] text-[#15803D]',
  outside_zone: 'bg-amber-50 text-amber-800',
  alert: 'bg-red-50 text-red-700',
  offline: 'bg-neutral-100 text-neutral-600',
};

function sanitizeCoordsUrl(coords: string): string | null {
  const m = coords.trim().match(/^(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)$/);
  if (!m) return null;
  return `https://maps.google.com/?q=${m[1]},${m[2]}`;
}

export function SafetySosView({
  familyGroups,
  kidsProfiles,
  sosAlerts,
  actualRole,
  effectiveRole,
  dbNeedsInit,
  onToggleFamilyLocation,
  onUpdateFamilyStatus,
  onToggleKidsControl,
  onUpdateKidsStatus,
  onUpdateSosAlert,
}: SafetySosViewProps) {
  const canModify = effectiveRole === 'super_admin' || effectiveRole === 'admin';
  const canViewPii = actualRole === 'super_admin' && effectiveRole === 'super_admin';

  const [tab, setTab] = useState<'sos' | 'family' | 'kids'>('sos');
  const [sosFilter, setSosFilter] = useState<'all' | SosStatus>('all');
  const [selectedAlert, setSelectedAlert] = useState<SosAlert | null>(null);
  const [draftStatus, setDraftStatus] = useState<SosStatus>('active');
  const [draftNote, setDraftNote] = useState('');
  const [savingSos, setSavingSos] = useState(false);

  const [revealedFamilyPhones, setRevealedFamilyPhones] = useState<Record<string, string>>({});
  const [revealedKidsPhones, setRevealedKidsPhones] = useState<Record<string, string>>({});
  const [sosPrivate, setSosPrivate] = useState<{
    callerPhone: string;
    emergencyContactName: string;
    emergencyContactPhone: string;
  } | null>(null);
  const [loadingSosPrivate, setLoadingSosPrivate] = useState(false);

  const activeAlertsCount = sosAlerts.filter((a) => a.status === 'active').length;
  const kidsAttentionCount = kidsProfiles.filter(
    (k) => k.status === 'alert' || k.status === 'outside_zone'
  ).length;
  const totalFamilyMembers = familyGroups.reduce((sum, g) => sum + g.membersCount, 0);

  const filteredAlerts = sosAlerts.filter((a) =>
    sosFilter === 'all' ? true : a.status === sosFilter
  );

  useEffect(() => {
    if (!selectedAlert) return;
    setDraftStatus(selectedAlert.status);
    setDraftNote(selectedAlert.adminNote);
    setSosPrivate(null);

    if (canViewPii && !dbNeedsInit) {
      let cancelled = false;
      setLoadingSosPrivate(true);
      getSosPrivateContact(selectedAlert.id)
        .then((res) => {
          if (!cancelled) setSosPrivate(res);
        })
        .catch(() => {
          if (!cancelled) setSosPrivate(null);
        })
        .finally(() => {
          if (!cancelled) setLoadingSosPrivate(false);
        });
      return () => {
        cancelled = true;
      };
    }
  }, [selectedAlert, canViewPii, dbNeedsInit]);

  const handleRevealFamilyPhone = async (groupId: string) => {
    if (!canViewPii || dbNeedsInit) return;
    try {
      const phone = await getFamilyEmergencyPhone(groupId);
      if (phone) {
        setRevealedFamilyPhones((prev) => ({ ...prev, [groupId]: phone }));
      }
    } catch {
      // handled silently by privacy guard
    }
  };

  const handleRevealKidsPhone = async (profileId: string) => {
    if (!canViewPii || dbNeedsInit) return;
    try {
      const phone = await getKidsGuardianPhone(profileId);
      if (phone) {
        setRevealedKidsPhones((prev) => ({ ...prev, [profileId]: phone }));
      }
    } catch {
      // handled silently by privacy guard
    }
  };

  const handleSaveSos = async (nextStatus: SosStatus) => {
    if (!selectedAlert) return;
    setSavingSos(true);
    try {
      await onUpdateSosAlert(selectedAlert, nextStatus, draftNote);
      setSelectedAlert(null);
    } finally {
      setSavingSos(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E4EBE6] rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-[#5A6B62]">Active SOS Alerts</div>
            <div
              className={`font-display text-2xl font-bold mt-1 tabular-nums ${
                activeAlertsCount > 0 ? 'text-red-600' : 'text-[#15803D]'
              }`}
            >
              {activeAlertsCount}
            </div>
            <div className="text-[11px] text-[#5A6B62] mt-0.5 tabular-nums">
              {sosAlerts.length} total recorded
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <Siren className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-[#E4EBE6] rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-[#5A6B62]">Family Safety Circles</div>
            <div className="font-display text-2xl font-bold text-[#111E17] mt-1 tabular-nums">
              {familyGroups.length}
            </div>
            <div className="text-[11px] text-[#5A6B62] mt-0.5 tabular-nums">
              {totalFamilyMembers} members protected
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#E8F3EC] text-[#0A3D2A] flex items-center justify-center shrink-0">
            <HeartHandshake className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-[#E4EBE6] rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-[#5A6B62]">Kids Guard Profiles</div>
            <div className="font-display text-2xl font-bold text-[#111E17] mt-1 tabular-nums">
              {kidsProfiles.length}
            </div>
            <div className="text-[11px] text-[#5A6B62] mt-0.5 tabular-nums">
              {kidsAttentionCount} need attention
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <Baby className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#0A3D2A] text-white rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-white/75">Emergency Privacy</div>
            <div className="font-display text-lg font-bold text-[#A8E063] mt-1">
              {canViewPii ? 'Super Admin' : 'Masked PII'}
            </div>
            <div className="text-[11px] text-white/70 mt-0.5">
              {canViewPii ? 'Full phone access enabled' : 'Numbers hidden by role'}
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#A8E063]/15 text-[#A8E063] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="bg-white border border-[#E4EBE6] rounded-2xl p-2 flex flex-wrap gap-2">
        {(
          [
            {
              id: 'sos',
              label: 'SOS Alert Details',
              icon: ShieldAlert,
              count: activeAlertsCount,
              alertDot: activeAlertsCount > 0,
            },
            {
              id: 'family',
              label: 'Family Safety',
              icon: Users,
              count: familyGroups.length,
              alertDot: false,
            },
            {
              id: 'kids',
              label: 'Kids Guard',
              icon: Baby,
              count: kidsProfiles.length,
              alertDot: kidsAttentionCount > 0,
            },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0A3D2A] text-[#A8E063]'
                  : 'text-[#5A6B62] hover:bg-[#F6F8F6] hover:text-[#111E17]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] tabular-nums ${
                  active
                    ? 'bg-[#A8E063]/20 text-[#A8E063]'
                    : t.alertDot
                      ? 'bg-red-100 text-red-700'
                      : 'bg-[#EEF3EF] text-[#5A6B62]'
                }`}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: SOS Alerts */}
      {tab === 'sos' && (
        <div className="bg-white border border-[#E4EBE6] rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-[#ECF1ED] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-[#111E17]">
                SOS Emergency Incident Log
              </h2>
              <p className="text-xs text-[#5A6B62] mt-0.5">
                Click any alert row to inspect location coordinates, emergency contacts, and update
                response status.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'active', 'acknowledged', 'resolved', 'false_alarm'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSosFilter(s)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold capitalize cursor-pointer ${
                    sosFilter === s
                      ? 'bg-[#0A3D2A] text-[#A8E063]'
                      : 'bg-[#F6F8F6] text-[#5A6B62] hover:bg-[#E8F0EA]'
                  }`}
                >
                  {s.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F9FBF9] border-b border-[#ECF1ED] text-[11px] font-semibold uppercase tracking-wider text-[#5A6B62]">
                  <th className="py-3 px-5">Person</th>
                  <th className="py-3 px-4">Alert Type</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Battery</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F4F1] text-xs">
                {filteredAlerts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-[#5A6B62]">
                      No SOS alerts match this status filter.
                    </td>
                  </tr>
                ) : (
                  filteredAlerts.map((a) => (
                    <tr
                      key={a.id}
                      onClick={() => setSelectedAlert(a)}
                      className="hover:bg-[#F6F8F6] transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-[#111E17]">{a.userName}</div>
                        <div className="text-[11px] text-[#5A6B62] capitalize">
                          {a.memberType} · {a.triggeredLabel}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[#111E17]">
                        {ALERT_TYPE_LABELS[a.alertType]}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10.5px] font-semibold uppercase ${SEVERITY_STYLE[a.severity]}`}
                        >
                          {a.severity}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 max-w-[260px]">
                        <div className="truncate text-[#111E17]">{a.locationSummary}</div>
                        <div className="text-[11px] text-[#8A9991] font-mono tabular-nums">
                          {a.coordsLabel}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 tabular-nums">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            a.batteryPercent < 25 ? 'text-red-600' : 'text-[#111E17]'
                          }`}
                        >
                          <BatteryCharging className="w-3.5 h-3.5" />
                          {a.batteryPercent}%
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold capitalize border ${SOS_STATUS_STYLE[a.status]}`}
                        >
                          {a.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <span className="text-xs font-semibold text-[#0A3D2A] hover:underline">
                          View Details
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Family Safety */}
      {tab === 'family' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {familyGroups.map((g) => (
            <div
              key={g.id}
              className="bg-white border border-[#E4EBE6] rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#111E17]">
                      {g.groupName}
                    </h3>
                    <div className="text-xs text-[#5A6B62]">
                      Owner: {g.ownerName} · {g.membersCount} members
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold capitalize ${CHECKIN_STYLE[g.checkInStatus]}`}
                  >
                    {g.checkInStatus}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#F6F8F6] border border-[#ECF1ED] space-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-[#111E17]">
                    <MapPin className="w-3.5 h-3.5 text-[#0A3D2A] shrink-0" />
                    <span className="truncate">{g.safeZoneName}</span>
                  </div>
                  <div className="text-[#5A6B62] leading-relaxed">{g.memberNames}</div>
                  <div className="text-[11px] text-[#8A9991]">
                    Last check-in: {g.lastCheckInLabel}
                  </div>
                </div>

                {/* Isolated Emergency Phone */}
                <div className="flex items-center justify-between text-xs bg-[#F9FBF9] border border-[#ECF1ED] rounded-xl px-3 py-2">
                  <div className="flex items-center gap-1.5 text-[#5A6B62]">
                    {canViewPii ? (
                      <Phone className="w-3.5 h-3.5 text-[#0A3D2A]" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[#8A9991]" />
                    )}
                    <span className="font-mono tabular-nums text-[#111E17]">
                      {canViewPii
                        ? revealedFamilyPhones[g.id] || '+91 ••••• ••••'
                        : '+91 ••••• ••••'}
                    </span>
                  </div>
                  {canViewPii && !revealedFamilyPhones[g.id] && (
                    <button
                      type="button"
                      onClick={() => handleRevealFamilyPhone(g.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0A3D2A] hover:underline cursor-pointer"
                    >
                      <Eye className="w-3 h-3" /> Reveal
                    </button>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#ECF1ED] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-[#111E17]">
                      Live Location Sharing
                    </div>
                    <div className="text-[11px] text-[#5A6B62]">
                      {g.locationSharingEnabled ? 'Active for members' : 'Paused'}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={g.locationSharingEnabled}
                    aria-label={`Toggle location sharing for ${g.groupName}`}
                    disabled={!canModify}
                    onClick={() => onToggleFamilyLocation(g)}
                    className={`relative inline-flex h-6 w-12 shrink-0 items-center rounded-full transition-colors ${
                      g.locationSharingEnabled ? 'bg-[#16A34A]' : 'bg-neutral-300'
                    } ${!canModify ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                        g.locationSharingEnabled ? 'translate-x-7' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {canModify && (
                  <div className="flex items-center gap-1.5">
                    {(['safe', 'pending', 'alert'] as FamilyCheckInStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => onUpdateFamilyStatus(g, st)}
                        className={`flex-1 py-1.5 rounded-lg text-[11px] font-semibold capitalize border transition-colors cursor-pointer ${
                          g.checkInStatus === st
                            ? 'bg-[#0A3D2A] text-[#A8E063] border-[#0A3D2A]'
                            : 'bg-[#F6F8F6] text-[#5A6B62] border-[#E4EBE6] hover:bg-[#E8F0EA]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Kids Guard */}
      {tab === 'kids' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {kidsProfiles.map((k) => {
            const controls: { key: KidsGuardToggleKey; label: string }[] = [
              { key: 'safeZoneEnabled', label: 'Safe Zone Geofence' },
              { key: 'sosButtonEnabled', label: 'One-Tap SOS Button' },
              { key: 'lowBatteryAlertEnabled', label: 'Low Battery Alert' },
              { key: 'routeAlertEnabled', label: 'School Route Alert' },
            ];
            return (
              <div
                key={k.id}
                className="bg-white border border-[#E4EBE6] rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#111E17]">
                        {k.childName}{' '}
                        <span className="text-xs font-normal text-[#5A6B62]">
                          ({k.age} yrs)
                        </span>
                      </h3>
                      <div className="text-xs text-[#5A6B62]">Guardian: {k.parentName}</div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold capitalize ${KIDS_STATUS_STYLE[k.status]}`}
                    >
                      {k.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F6F8F6] border border-[#ECF1ED] space-y-2 text-xs">
                    <div className="flex items-center gap-1.5 font-semibold text-[#111E17]">
                      <MapPin className="w-3.5 h-3.5 text-[#0A3D2A] shrink-0" />
                      <span className="truncate">{k.schoolZone}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#5A6B62]">
                      <span>Last seen: {k.lastSeenLabel}</span>
                      <span
                        className={`font-semibold tabular-nums ${
                          k.batteryPercent < 25 ? 'text-red-600' : 'text-[#15803D]'
                        }`}
                      >
                        Battery {k.batteryPercent}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[#E4EBE6] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          k.batteryPercent < 25
                            ? 'bg-red-500'
                            : k.batteryPercent < 50
                              ? 'bg-amber-500'
                              : 'bg-[#16A34A]'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(0, k.batteryPercent))}%` }}
                      />
                    </div>
                  </div>

                  {/* Guardian Phone (Isolated) */}
                  <div className="flex items-center justify-between text-xs bg-[#F9FBF9] border border-[#ECF1ED] rounded-xl px-3 py-2">
                    <div className="flex items-center gap-1.5 text-[#5A6B62]">
                      {canViewPii ? (
                        <Phone className="w-3.5 h-3.5 text-[#0A3D2A]" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-[#8A9991]" />
                      )}
                      <span className="font-mono tabular-nums text-[#111E17]">
                        {canViewPii
                          ? revealedKidsPhones[k.id] || '+91 ••••• ••••'
                          : '+91 ••••• ••••'}
                      </span>
                    </div>
                    {canViewPii && !revealedKidsPhones[k.id] && (
                      <button
                        type="button"
                        onClick={() => handleRevealKidsPhone(k.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0A3D2A] hover:underline cursor-pointer"
                      >
                        <Eye className="w-3 h-3" /> Reveal
                      </button>
                    )}
                  </div>

                  {/* 4 Kids Guard Controls */}
                  <div className="divide-y divide-[#F0F4F1] pt-1">
                    {controls.map((c) => {
                      const on = k[c.key];
                      return (
                        <div
                          key={c.key}
                          className="py-2 flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="font-medium text-[#111E17]">{c.label}</span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={on}
                            aria-label={`Toggle ${c.label} for ${k.childName}`}
                            disabled={!canModify}
                            onClick={() => onToggleKidsControl(k, c.key)}
                            className={`relative inline-flex h-5 w-10 shrink-0 items-center rounded-full transition-colors ${
                              on ? 'bg-[#16A34A]' : 'bg-neutral-300'
                            } ${!canModify ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                                on ? 'translate-x-5.5' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {canModify && (
                  <div className="pt-3 border-t border-[#ECF1ED] grid grid-cols-2 gap-1.5">
                    {(['safe', 'outside_zone', 'alert', 'offline'] as KidsGuardStatus[]).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => onUpdateKidsStatus(k, st)}
                          className={`py-1.5 rounded-lg text-[10.5px] font-semibold capitalize border transition-colors cursor-pointer ${
                            k.status === st
                              ? 'bg-[#0A3D2A] text-[#A8E063] border-[#0A3D2A]'
                              : 'bg-[#F6F8F6] text-[#5A6B62] border-[#E4EBE6] hover:bg-[#E8F0EA]'
                          }`}
                        >
                          {st.replace('_', ' ')}
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {!canModify && (
        <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
          Viewer role is read-only. Only Admin or Super Admin can update SOS alert statuses or
          toggle Family Safety / Kids Guard controls.
        </p>
      )}

      {/* SOS Alert Detail Drawer */}
      {selectedAlert && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-[#0A3D2A]/45 backdrop-blur-[2px]"
            onClick={() => setSelectedAlert(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl border-l border-[#E4EBE6] flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-[#0A3D2A] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <AlertTriangle className="w-5 h-5 text-[#A8E063] shrink-0" />
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold truncate">
                    {selectedAlert.userName}
                  </h3>
                  <p className="text-[11px] text-white/75">
                    {ALERT_TYPE_LABELS[selectedAlert.alertType]} · {selectedAlert.triggeredLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAlert(null)}
                aria-label="Close SOS detail drawer"
                className="p-1.5 rounded-lg text-white/75 hover:bg-[#115239] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase ${SEVERITY_STYLE[selectedAlert.severity]}`}
                >
                  {selectedAlert.severity} priority
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize border ${SOS_STATUS_STYLE[selectedAlert.status]}`}
                >
                  {selectedAlert.status.replace('_', ' ')}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F6F8F6] text-[#5A6B62] capitalize">
                  {selectedAlert.memberType}
                </span>
              </div>

              {/* Location & Device */}
              <div className="rounded-2xl bg-[#F6F8F6] border border-[#E4EBE6] p-4 space-y-2.5 text-xs">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#0A3D2A] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#111E17]">
                      {selectedAlert.locationSummary}
                    </div>
                    <div className="text-[11px] font-mono text-[#5A6B62] mt-0.5 tabular-nums">
                      Coords: {selectedAlert.coordsLabel}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#E4EBE6]">
                  <span className="text-[#5A6B62]">Device Battery</span>
                  <span
                    className={`font-bold tabular-nums ${
                      selectedAlert.batteryPercent < 25 ? 'text-red-600' : 'text-[#15803D]'
                    }`}
                  >
                    {selectedAlert.batteryPercent}%
                  </span>
                </div>
                {sanitizeCoordsUrl(selectedAlert.coordsLabel) && (
                  <a
                    href={sanitizeCoordsUrl(selectedAlert.coordsLabel)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A3D2A] hover:underline"
                  >
                    <MapPin className="w-3.5 h-3.5" /> Open Coordinates on Map
                  </a>
                )}
              </div>

              {/* Isolated Emergency Contacts */}
              <div className="rounded-2xl border border-[#E4EBE6] p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#111E17]">
                  {canViewPii ? (
                    <Phone className="w-4 h-4 text-[#0A3D2A]" />
                  ) : (
                    <Lock className="w-4 h-4 text-[#8A9991]" />
                  )}
                  <span>Emergency Contact Details</span>
                </div>

                {!canViewPii ? (
                  <p className="text-xs text-[#5A6B62]">
                    Caller and guardian phone numbers are hidden for your role. Only Super Admin
                    can view raw emergency contact numbers.
                  </p>
                ) : dbNeedsInit ? (
                  <p className="text-xs text-amber-700">
                    Initialize Database to view isolated emergency contact numbers from Firestore.
                  </p>
                ) : loadingSosPrivate ? (
                  <p className="text-xs text-[#5A6B62]">Loading secure contact details...</p>
                ) : sosPrivate ? (
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[#5A6B62]">Caller Phone</span>
                      <a
                        href={`tel:${sosPrivate.callerPhone.replace(/\s+/g, '')}`}
                        className="font-mono font-semibold text-[#0A3D2A] hover:underline tabular-nums"
                      >
                        {sosPrivate.callerPhone}
                      </a>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#5A6B62]">Emergency Contact</span>
                      <span className="font-semibold text-[#111E17]">
                        {sosPrivate.emergencyContactName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#5A6B62]">Contact Phone</span>
                      <a
                        href={`tel:${sosPrivate.emergencyContactPhone.replace(/\s+/g, '')}`}
                        className="font-mono font-semibold text-[#0A3D2A] hover:underline tabular-nums"
                      >
                        {sosPrivate.emergencyContactPhone}
                      </a>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#5A6B62]">No private contact document found.</p>
                )}
              </div>

              {/* Response Status & Notes */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#111E17] mb-1.5">
                    Update Incident Status
                  </label>
                  <select
                    disabled={!canModify}
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value as SosStatus)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E4EBE6] bg-[#F6F8F6] focus:bg-white focus:border-[#0A3D2A] focus:outline-none disabled:opacity-60"
                  >
                    <option value="active">Active</option>
                    <option value="acknowledged">Acknowledged</option>
                    <option value="resolved">Resolved</option>
                    <option value="false_alarm">False Alarm</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111E17] mb-1.5">
                    Admin Response Note
                  </label>
                  <textarea
                    rows={3}
                    maxLength={400}
                    disabled={!canModify}
                    value={draftNote}
                    onChange={(e) => setDraftNote(e.target.value)}
                    placeholder="Record callback updates or resolution summary..."
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E4EBE6] bg-[#F6F8F6] focus:bg-white focus:border-[#0A3D2A] focus:outline-none resize-none disabled:opacity-60"
                  />
                </div>

                {selectedAlert.handledBy && (
                  <div className="text-[11px] text-[#5A6B62]">
                    Last handled by: <span className="font-semibold">{selectedAlert.handledBy}</span>
                  </div>
                )}
              </div>
            </div>

            {canModify && (
              <div className="p-4 border-t border-[#ECF1ED] bg-[#F9FBF9] flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={savingSos}
                  onClick={() => handleSaveSos('resolved')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Mark Resolved
                </button>
                <button
                  type="button"
                  disabled={savingSos}
                  onClick={() => handleSaveSos(draftStatus)}
                  className="px-4 py-2.5 rounded-xl bg-[#0A3D2A] hover:bg-[#115239] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {savingSos ? 'Saving...' : 'Save Update'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
