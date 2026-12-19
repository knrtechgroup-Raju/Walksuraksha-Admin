import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { CheckCircle2, Database, Loader2, LogOut, ShieldAlert } from 'lucide-react';
import {
  INITIAL_APP_CONTENT,
  INITIAL_BANNERS,
  INITIAL_CHALLENGES,
  INITIAL_FAMILY_SAFETY,
  INITIAL_KIDS_GUARD,
  INITIAL_LEADS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PREMIUM_BENEFITS,
  INITIAL_REDEEM_REQUESTS,
  INITIAL_REFERRAL_SETTINGS,
  INITIAL_REFERRALS,
  INITIAL_REWARD_RULES,
  INITIAL_SETTINGS,
  INITIAL_SOS_ALERTS,
  INITIAL_SUPPORT_TICKETS,
  INITIAL_TRANSACTIONS,
  INITIAL_USERS,
} from './data/seedData';
import { auth, testConnection } from './lib/firebase';
import {
  adjustUserCoins,
  approveReferralReward,
  createLeadRecord,
  createNotification,
  createUserRecord,
  deleteBanner,
  deleteNotification,
  deletePremiumBenefit,
  deleteSupportTicket,
  deleteUserRecord,
  fetchAdminProfile,
  fetchAllAdmins,
  loadDashboardData,
  markNotificationSent,
  resetUserBenefitOverrides,
  savePlatformSettings,
  saveReferralSettings,
  saveRewardRules,
  saveUserBenefitOverrides,
  seedInitialWorkspace,
  subscribePremiumSync,
  toggleAppContent,
  toggleBannerEnabled,
  toggleFamilyLocationSharing,
  toggleKidsGuardControl,
  togglePremiumBenefit,
  updateFamilyCheckInStatus,
  updateKidsGuardStatus,
  updateLeadDetails,
  updateRedeemRequestStatus,
  updateReferralStatus,
  updateSosAlert,
  updateSupportTicketStatus,
  updateUserStatus,
  upsertAdminMember,
  upsertBanner,
  upsertChallenge,
  upsertPremiumBenefit,
  upgradeUserPlanAndSyncBenefits,
  type ActorInfo,
  type MissingCollectionsFlags,
} from './services/firestoreService';
import type {
  ActivityLog,
  AdminMember,
  AdminRole,
  AppContentControl,
  AppUser,
  Banner,
  Challenge,
  FamilyCheckInStatus,
  FamilySafetyGroup,
  InsuranceLead,
  KidsGuardProfile,
  KidsGuardStatus,
  KidsGuardToggleKey,
  LeadPlan,
  LeadStatus,
  NavSection,
  NotificationItem,
  NotificationStatus,
  NotificationTarget,
  PlatformSettings,
  PremiumBenefit,
  RedeemRequest,
  RedeemStatus,
  Referral,
  ReferralSettings,
  RewardRuleConfig,
  SosAlert,
  SosStatus,
  SupportTicket,
  SupportTicketStatus,
  UserBenefitOverride,
  UserPlan,
  WalletTransaction,
} from './types';
import {
  ReportsView,
  RewardsView,
  SettingsView,
  WalletView,
} from './components/AnalyticsSettingsViews';
import { AppContentView } from './components/AppContentView';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  BannersManager,
  NotificationsView,
  RedeemRequestsView,
  ReferralsView,
  SupportTicketsView,
} from './components/GrowthOpsViews';
import { Header } from './components/Header';
import { LeadDetailDrawer } from './components/LeadDetailDrawer';
import { LoginScreen } from './components/LoginScreen';
import { ChallengesView, LeadsView, UsersView } from './components/ManagementViews';
import { OverviewDashboard } from './components/OverviewDashboard';
import { PremiumBenefitsView } from './components/PremiumBenefitsView';
import { SafetySosView } from './components/SafetySosView';
import { Sidebar } from './components/Sidebar';
import { UpgradeModal } from './components/UpgradeModal';
import { UserDetailDrawer } from './components/UserDetailDrawer';

const BOOTSTRAP_SUPER_ADMIN_EMAIL = 'knrtechgroup@gmail.com';

function generateSixDigitOtp(): string {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}

function buildFallbackUsers(): AppUser[] {
  return INITIAL_USERS.map(({ mobile: _m, ...rest }) => rest);
}

function buildFallbackLeads(): InsuranceLead[] {
  return INITIAL_LEADS.map(({ mobile: _m, ...rest }) => rest);
}

function buildFallbackRedeem(): RedeemRequest[] {
  return INITIAL_REDEEM_REQUESTS.map(({ mobile: _m, upiId: _u, ...rest }) => rest);
}

function buildFallbackFamilySafety(): FamilySafetyGroup[] {
  return INITIAL_FAMILY_SAFETY.map(({ emergencyPhone: _e, ...rest }) => rest);
}

function buildFallbackKidsGuard(): KidsGuardProfile[] {
  return INITIAL_KIDS_GUARD.map(({ guardianPhone: _g, ...rest }) => rest);
}

function buildFallbackSosAlerts(): SosAlert[] {
  return INITIAL_SOS_ALERTS.map(
    ({ callerPhone: _c, emergencyContactName: _n, emergencyContactPhone: _p, ...rest }) => rest
  );
}

function AdminApp() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpCode, setOtpCode] = useState(() => generateSixDigitOtp());

  const [adminChecked, setAdminChecked] = useState(false);
  const [actualRole, setActualRole] = useState<AdminRole | null>(null);
  const [effectiveRole, setEffectiveRole] = useState<AdminRole>('super_admin');
  const [adminName, setAdminName] = useState('Arjun Mehta');

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState('12 Apr 2025 - 18 Apr 2025');

  const [loadingData, setLoadingData] = useState(false);
  const [dbNeedsInit, setDbNeedsInit] = useState(false);
  const [missingFlags, setMissingFlags] = useState<MissingCollectionsFlags>({
    core: false,
    referrals: false,
    referralSettings: false,
    redeemRequests: false,
    notifications: false,
    supportTickets: false,
    banners: false,
    premiumBenefits: false,
    familySafety: false,
    kidsGuard: false,
    sosAlerts: false,
  });
  const [initializingDb, setInitializingDb] = useState(false);

  const [users, setUsers] = useState<AppUser[]>(buildFallbackUsers);
  const [leads, setLeads] = useState<InsuranceLead[]>(buildFallbackLeads);
  const [challenges, setChallenges] = useState<Challenge[]>(INITIAL_CHALLENGES);
  const [appContent, setAppContent] = useState<AppContentControl[]>(INITIAL_APP_CONTENT);
  const [rewardRules, setRewardRules] = useState<RewardRuleConfig>(INITIAL_REWARD_RULES);
  const [transactions, setTransactions] = useState<WalletTransaction[]>(INITIAL_TRANSACTIONS);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [settings, setSettings] = useState<PlatformSettings>(INITIAL_SETTINGS);
  const [referrals, setReferrals] = useState<Referral[]>(INITIAL_REFERRALS);
  const [referralSettings, setReferralSettings] = useState<ReferralSettings>(
    INITIAL_REFERRAL_SETTINGS
  );
  const [redeemRequests, setRedeemRequests] = useState<RedeemRequest[]>(buildFallbackRedeem);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(INITIAL_SUPPORT_TICKETS);
  const [banners, setBanners] = useState<Banner[]>(INITIAL_BANNERS);
  const [premiumBenefits, setPremiumBenefits] = useState<PremiumBenefit[]>(
    INITIAL_PREMIUM_BENEFITS
  );
  const [familyGroups, setFamilyGroups] = useState<FamilySafetyGroup[]>(buildFallbackFamilySafety);
  const [kidsProfiles, setKidsProfiles] = useState<KidsGuardProfile[]>(buildFallbackKidsGuard);
  const [sosAlerts, setSosAlerts] = useState<SosAlert[]>(buildFallbackSosAlerts);
  const [userBenefitOverrides, setUserBenefitOverrides] = useState<UserBenefitOverride[]>([]);
  const [admins, setAdmins] = useState<AdminMember[]>([]);

  const [selectedLead, setSelectedLead] = useState<InsuranceLead | null>(null);
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);
  const [togglingContentId, setTogglingContentId] = useState<string | null>(null);
  const [togglingBenefitId, setTogglingBenefitId] = useState<string | null>(null);
  const [togglingUserBenefitKey, setTogglingUserBenefitKey] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'ok' | 'error' } | null>(null);

  const showToast = useCallback((message: string, type: 'ok' | 'error' = 'ok') => {
    setToast({ message, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
      setAuthReady(true);
      if (!u) {
        setOtpVerified(false);
        setAdminChecked(false);
        setActualRole(null);
      } else {
        setOtpCode(generateSixDigitOtp());
      }
    });
    return unsub;
  }, []);

  const refreshWorkspace = useCallback(async () => {
    setLoadingData(true);
    try {
      const [data, roster] = await Promise.all([loadDashboardData(), fetchAllAdmins()]);
      const coreMissing =
        data.users.length === 0 &&
        data.leads.length === 0 &&
        data.appContent.length === 0;
      const flags: MissingCollectionsFlags = {
        core: coreMissing,
        referrals: data.referrals.length === 0,
        referralSettings: !data.referralSettings,
        redeemRequests: data.redeemRequests.length === 0,
        notifications: data.notifications.length === 0,
        supportTickets: data.supportTickets.length === 0,
        banners: data.banners.length === 0,
        premiumBenefits: data.premiumBenefits.length === 0,
        familySafety: data.familySafety.length === 0,
        kidsGuard: data.kidsGuard.length === 0,
        sosAlerts: data.sosAlerts.length === 0,
      };
      const anyMissing = Object.values(flags).some(Boolean);
      setMissingFlags(flags);
      setDbNeedsInit(anyMissing);

      if (!coreMissing) {
        setUsers(data.users);
        setLeads(data.leads);
        setChallenges(data.challenges);
        setAppContent(data.appContent);
        if (data.rewardRules) setRewardRules(data.rewardRules);
        setTransactions(data.transactions);
        if (data.settings) setSettings(data.settings);
      }
      setActivityLogs(data.activityLogs);
      if (data.referrals.length > 0) setReferrals(data.referrals);
      if (data.referralSettings) setReferralSettings(data.referralSettings);
      if (data.redeemRequests.length > 0) setRedeemRequests(data.redeemRequests);
      if (data.notifications.length > 0) setNotifications(data.notifications);
      if (data.supportTickets.length > 0) setSupportTickets(data.supportTickets);
      if (data.banners.length > 0) setBanners(data.banners);
      if (data.premiumBenefits.length > 0) setPremiumBenefits(data.premiumBenefits);
      if (data.familySafety.length > 0) setFamilyGroups(data.familySafety);
      if (data.kidsGuard.length > 0) setKidsProfiles(data.kidsGuard);
      if (data.sosAlerts.length > 0) setSosAlerts(data.sosAlerts);
      setUserBenefitOverrides(data.userBenefitOverrides);
      setAdmins(roster);
    } catch (err) {
      console.error('Failed to load workspace:', err);
      showToast('Unable to load Firestore data. Please check permissions.', 'error');
    } finally {
      setLoadingData(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!firebaseUser || !otpVerified) return;

    let cancelled = false;
    (async () => {
      setAdminChecked(false);
      const email = (firebaseUser.email || '').toLowerCase();
      if (firebaseUser.emailVerified && email === BOOTSTRAP_SUPER_ADMIN_EMAIL) {
        if (!cancelled) {
          setActualRole('super_admin');
          setEffectiveRole('super_admin');
          setAdminName(firebaseUser.displayName || 'Arjun Mehta');
          setAdminChecked(true);
        }
        await refreshWorkspace();
        return;
      }

      try {
        const profile = await fetchAdminProfile(firebaseUser.uid);
        if (cancelled) return;
        if (profile && profile.active && firebaseUser.emailVerified) {
          setActualRole(profile.role);
          setEffectiveRole(profile.role);
          setAdminName(profile.name || firebaseUser.displayName || 'Admin');
          setAdminChecked(true);
          await refreshWorkspace();
        } else {
          setActualRole(null);
          setAdminChecked(true);
        }
      } catch {
        if (!cancelled) {
          setActualRole(null);
          setAdminChecked(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [firebaseUser, otpVerified, refreshWorkspace]);

  const currentActor = useCallback((): ActorInfo | null => {
    if (!firebaseUser || !actualRole) return null;
    return {
      uid: firebaseUser.uid,
      name: adminName,
      email: firebaseUser.email || '',
      role: actualRole,
    };
  }, [firebaseUser, actualRole, adminName]);

  // Real-time sync for User App upgrades -> auto-activate Premium benefits
  const prevPlansRef = useRef<Map<string, UserPlan>>(new Map());
  const plansInitializedRef = useRef(false);
  const benefitsRef = useRef<PremiumBenefit[]>(premiumBenefits);
  const autoActivatingRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    benefitsRef.current = premiumBenefits;
  }, [premiumBenefits]);

  useEffect(() => {
    if (!adminChecked || !actualRole || dbNeedsInit) return;
    plansInitializedRef.current = false;
    prevPlansRef.current = new Map();

    const unsub = subscribePremiumSync(
      (liveUsers) => {
        setUsers(liveUsers);
        if (!plansInitializedRef.current) {
          for (const u of liveUsers) {
            prevPlansRef.current.set(u.id, u.plan);
          }
          plansInitializedRef.current = true;
          return;
        }

        const actor = currentActor();
        const canActivate =
          actor && (actor.role === 'super_admin' || actor.role === 'admin');

        for (const u of liveUsers) {
          const prevPlan = prevPlansRef.current.get(u.id);
          prevPlansRef.current.set(u.id, u.plan);

          if (
            canActivate &&
            prevPlan === 'Free' &&
            u.plan === 'Premium' &&
            !autoActivatingRef.current.has(u.id)
          ) {
            autoActivatingRef.current.add(u.id);
            const enabledIds = benefitsRef.current
              .filter((b) => b.enabled)
              .map((b) => b.id);
            saveUserBenefitOverrides(
              actor,
              u,
              [],
              enabledIds,
              `Auto-activated ${enabledIds.length} Premium benefits after ${u.name} upgraded to Premium`
            )
              .then(() => {
                showToast(
                  `${u.name} upgraded to Premium — ${enabledIds.length} benefits activated automatically!`
                );
              })
              .catch(() => {})
              .finally(() => {
                autoActivatingRef.current.delete(u.id);
              });
          }
        }
      },
      (liveBenefits) => {
        if (liveBenefits.length > 0) {
          setPremiumBenefits(liveBenefits);
        }
      },
      (liveOverrides) => {
        setUserBenefitOverrides(liveOverrides);
      }
    );

    return unsub;
  }, [adminChecked, actualRole, dbNeedsInit, currentActor, showToast]);

  const handleInitDatabase = async () => {
    const actor = currentActor();
    if (!actor) return;
    setInitializingDb(true);
    try {
      await seedInitialWorkspace(actor, missingFlags);
      showToast('Success! All existing and new WalkSuraksha collections initialized in Firebase.');
      await refreshWorkspace();
    } catch {
      showToast('Could not initialize database. Please try again.', 'error');
    } finally {
      setInitializingDb(false);
    }
  };

  const ensureInitializedThen = async (fn: (actor: ActorInfo) => Promise<void>) => {
    const actor = currentActor();
    if (!actor) return;
    if (dbNeedsInit) {
      showToast('Click "Initialize Database" first to save changes live in Firebase.', 'error');
      return;
    }
    try {
      await fn(actor);
      await refreshWorkspace();
    } catch {
      showToast('Action denied by security rules or network error.', 'error');
    }
  };

  const handleToggleContent = async (item: AppContentControl) => {
    const actor = currentActor();
    if (!actor) return;
    if (dbNeedsInit) {
      showToast('Click "Initialize Database" first to save live toggles in Firebase.', 'error');
      return;
    }
    const nextEnabled = !item.enabled;
    setTogglingContentId(item.id);
    setAppContent((prev) =>
      prev.map((c) => (c.id === item.id ? { ...c, enabled: nextEnabled, updatedBy: actor.name } : c))
    );
    try {
      await toggleAppContent(actor, item, nextEnabled);
      showToast(`${item.title} turned ${nextEnabled ? 'ON' : 'OFF'} · Logged in Activity Log`);
      await refreshWorkspace();
    } catch {
      setAppContent((prev) =>
        prev.map((c) => (c.id === item.id ? { ...c, enabled: item.enabled } : c))
      );
      showToast('Permission denied or network issue while toggling feature.', 'error');
    } finally {
      setTogglingContentId(null);
    }
  };

  const handleSaveLead = async (lead: InsuranceLead, status: LeadStatus, notes: string) => {
    await ensureInitializedThen(async (actor) => {
      await updateLeadDetails(actor, lead, { status, notes });
      showToast(`Lead ${lead.fullName} updated to ${status}`);
    });
  };

  const handleCreateLead = async (data: {
    fullName: string;
    city: string;
    plan: LeadPlan;
    company: string;
    mobile?: string;
    notes?: string;
  }) => {
    await ensureInitializedThen(async (actor) => {
      await createLeadRecord(actor, data);
      showToast(`Created lead ${data.fullName}`);
    });
  };

  const handleCreateUser = async (data: {
    name: string;
    email: string;
    plan: UserPlan;
    city: string;
    mobile?: string;
    stepsToday?: number;
    coins?: number;
  }) => {
    await ensureInitializedThen(async (actor) => {
      await createUserRecord(actor, data);
      showToast(`Added user ${data.name}`);
    });
  };

  const handleToggleBlockUser = async (user: AppUser, block: boolean, reason?: string) => {
    await ensureInitializedThen(async (actor) => {
      await updateUserStatus(actor, user, block ? 'Blocked' : 'Active', reason);
      showToast(block ? `${user.name} blocked` : `${user.name} unblocked`);
    });
  };

  const handleDeleteUser = async (user: AppUser) => {
    await ensureInitializedThen(async (actor) => {
      await deleteUserRecord(actor, user);
      showToast(`Deleted user ${user.name}`);
    });
  };

  const handleAdjustCoins = async (user: AppUser, delta: number, reason: string) => {
    await ensureInitializedThen(async (actor) => {
      await adjustUserCoins(actor, user, delta, reason);
      showToast(`${delta >= 0 ? '+' : ''}${delta} coins updated for ${user.name}`);
    });
  };

  const handleChangeUserPlan = async (user: AppUser, nextPlan: UserPlan) => {
    await ensureInitializedThen(async (actor) => {
      // Mark plan locally first so the real-time upgrade listener doesn't double-trigger.
      prevPlansRef.current.set(user.id, nextPlan);
      const count = await upgradeUserPlanAndSyncBenefits(
        actor,
        user,
        nextPlan,
        premiumBenefits
      );
      showToast(
        nextPlan === 'Premium'
          ? `${user.name} upgraded to Premium — ${count} benefits activated automatically!`
          : `${user.name} moved to Free plan`
      );
    });
  };

  const handleSaveRewardRules = async (next: RewardRuleConfig) => {
    await ensureInitializedThen(async (actor) => {
      await saveRewardRules(actor, next);
      showToast('Reward rules updated & logged.');
    });
  };

  const handleSaveChallenge = async (c: Omit<Challenge, 'updatedAt'>, isNew: boolean) => {
    await ensureInitializedThen(async (actor) => {
      await upsertChallenge(actor, c, isNew);
      showToast(isNew ? `Created challenge "${c.title}"` : `Updated "${c.title}"`);
    });
  };

  const handleSaveSettings = async (next: PlatformSettings) => {
    await ensureInitializedThen(async (actor) => {
      await savePlatformSettings(actor, next);
      showToast('Platform settings saved.');
    });
  };

  const handleSaveAdminMember = async (m: {
    uid: string;
    name: string;
    email: string;
    role: AdminRole;
    active: boolean;
  }) => {
    await ensureInitializedThen(async (actor) => {
      await upsertAdminMember(actor, m, true);
      showToast(`Authorized ${m.name} as ${m.role.replace('_', ' ')}`);
    });
  };

  /* --- New Collection Handlers --- */
  const handleApproveReferralReward = async (ref: Referral) => {
    await ensureInitializedThen(async (actor) => {
      const referrerUser = users.find((u) => u.id === ref.referrerId);
      await approveReferralReward(actor, ref, referrerUser);
      showToast(`Rewarded ${ref.rewardCoins} coins to ${ref.referrerName} · Wallet & Audit Log updated`);
    });
  };

  const handleRejectReferral = async (ref: Referral) => {
    await ensureInitializedThen(async (actor) => {
      await updateReferralStatus(actor, ref, 'rejected');
      showToast(`Referral ${ref.referrerCode} marked rejected`);
    });
  };

  const handleSaveReferralSettings = async (next: ReferralSettings) => {
    await ensureInitializedThen(async (actor) => {
      await saveReferralSettings(actor, next);
      showToast('Referral settings saved to referralSettings/default.');
    });
  };

  const handleUpdateRedeemStatus = async (
    req: RedeemRequest,
    status: RedeemStatus,
    note: string
  ) => {
    await ensureInitializedThen(async (actor) => {
      await updateRedeemRequestStatus(actor, req, status, note);
      showToast(`Redeem request for ${req.userName} marked ${status}`);
    });
  };

  const handleCreateNotification = async (data: {
    title: string;
    message: string;
    target: NotificationTarget;
    status: NotificationStatus;
  }) => {
    await ensureInitializedThen(async (actor) => {
      await createNotification(actor, data);
      showToast(
        data.status === 'sent'
          ? `Notification "${data.title}" sent`
          : `Saved draft "${data.title}"`
      );
    });
  };

  const handleSendNotificationDraft = async (item: NotificationItem) => {
    await ensureInitializedThen(async (actor) => {
      await markNotificationSent(actor, item);
      showToast(`Notification "${item.title}" sent`);
    });
  };

  const handleDeleteNotification = async (item: NotificationItem) => {
    await ensureInitializedThen(async (actor) => {
      await deleteNotification(actor, item);
      showToast(`Deleted notification "${item.title}"`);
    });
  };

  const handleUpdateTicketStatus = async (t: SupportTicket, status: SupportTicketStatus) => {
    await ensureInitializedThen(async (actor) => {
      await updateSupportTicketStatus(actor, t, status);
      showToast(`Ticket "${t.subject}" marked ${status.replace('_', ' ')}`);
    });
  };

  const handleDeleteTicket = async (t: SupportTicket) => {
    await ensureInitializedThen(async (actor) => {
      await deleteSupportTicket(actor, t);
      showToast(`Deleted support ticket`);
    });
  };

  const handleToggleBanner = async (b: Banner) => {
    await ensureInitializedThen(async (actor) => {
      await toggleBannerEnabled(actor, b, !b.enabled);
      showToast(`Banner "${b.title}" turned ${!b.enabled ? 'ON' : 'OFF'}`);
    });
  };

  const handleSaveBanner = async (
    b: Omit<Banner, 'createdAt' | 'updatedAt'>,
    isNew: boolean
  ) => {
    await ensureInitializedThen(async (actor) => {
      await upsertBanner(actor, b, isNew);
      showToast(isNew ? `Created banner "${b.title}"` : `Updated banner "${b.title}"`);
    });
  };

  const handleDeleteBanner = async (b: Banner) => {
    await ensureInitializedThen(async (actor) => {
      await deleteBanner(actor, b);
      showToast(`Deleted banner "${b.title}"`);
    });
  };

  /* --- Premium Benefits Handlers --- */
  const handleToggleBenefit = async (benefit: PremiumBenefit) => {
    const actor = currentActor();
    if (!actor) return;
    if (dbNeedsInit) {
      showToast('Click "Initialize Database" first to save live toggles in Firebase.', 'error');
      return;
    }
    const nextEnabled = !benefit.enabled;
    setTogglingBenefitId(benefit.id);
    setPremiumBenefits((prev) =>
      prev.map((b) =>
        b.id === benefit.id ? { ...b, enabled: nextEnabled, updatedBy: actor.name } : b
      )
    );
    try {
      await togglePremiumBenefit(actor, benefit, nextEnabled);
      showToast(
        `${benefit.title} ${nextEnabled ? 'enabled' : 'disabled'} for Premium users · Logged`
      );
      await refreshWorkspace();
    } catch {
      setPremiumBenefits((prev) =>
        prev.map((b) => (b.id === benefit.id ? { ...b, enabled: benefit.enabled } : b))
      );
      showToast('Permission denied or network issue while updating benefit.', 'error');
    } finally {
      setTogglingBenefitId(null);
    }
  };

  const handleSaveBenefit = async (
    benefit: Omit<PremiumBenefit, 'createdAt' | 'updatedAt'>,
    isNew: boolean
  ) => {
    await ensureInitializedThen(async (actor) => {
      await upsertPremiumBenefit(actor, benefit, isNew);
      showToast(
        isNew
          ? `Created Premium benefit "${benefit.title}"`
          : `Updated Premium benefit "${benefit.title}"`
      );
    });
  };

  const handleDeleteBenefit = async (benefit: PremiumBenefit) => {
    await ensureInitializedThen(async (actor) => {
      await deletePremiumBenefit(actor, benefit);
      showToast(`Deleted Premium benefit "${benefit.title}"`);
    });
  };

  /* --- Per-User Premium Benefit ON/OFF Handlers --- */
  const handleToggleUserBenefit = async (
    user: AppUser,
    benefit: PremiumBenefit,
    nextEnabled: boolean
  ) => {
    const actor = currentActor();
    if (!actor) return;
    if (dbNeedsInit) {
      showToast('Click "Initialize Database" first to save per-user overrides in Firebase.', 'error');
      return;
    }

    const existing = userBenefitOverrides.find((o) => o.userId === user.id);
    const prevDisabled = existing ? [...existing.disabledBenefitIds] : [];
    const prevEnabled = existing ? [...existing.enabledBenefitIds] : [];

    const nextDisabledSet = new Set(prevDisabled.filter((id) => id !== benefit.id));
    const nextEnabledSet = new Set(prevEnabled.filter((id) => id !== benefit.id));

    if (nextEnabled !== benefit.enabled) {
      if (nextEnabled) nextEnabledSet.add(benefit.id);
      else nextDisabledSet.add(benefit.id);
    }

    const disabledArr = Array.from(nextDisabledSet);
    const enabledArr = Array.from(nextEnabledSet);
    const opKey = `${user.id}:${benefit.id}`;
    setTogglingUserBenefitKey(opKey);

    try {
      await saveUserBenefitOverrides(
        actor,
        user,
        disabledArr,
        enabledArr,
        `${user.name}: ${benefit.title} turned ${nextEnabled ? 'ON' : 'OFF'}`
      );
      showToast(`${benefit.title} turned ${nextEnabled ? 'ON' : 'OFF'} for ${user.name}`);
      await refreshWorkspace();
    } catch {
      showToast('Permission denied or network issue while saving user benefit override.', 'error');
    } finally {
      setTogglingUserBenefitKey(null);
    }
  };

  const handleSetAllUserBenefits = async (user: AppUser, enableAll: boolean) => {
    await ensureInitializedThen(async (actor) => {
      const disabledIds = enableAll ? [] : premiumBenefits.map((b) => b.id);
      const enabledIds = enableAll ? premiumBenefits.map((b) => b.id) : [];
      await saveUserBenefitOverrides(
        actor,
        user,
        disabledIds,
        enabledIds,
        `${user.name}: turned ${enableAll ? 'ALL ON' : 'ALL OFF'} (${premiumBenefits.length} benefits)`
      );
      showToast(
        enableAll
          ? `Enabled all benefits for ${user.name}`
          : `Disabled all benefits for ${user.name}`
      );
    });
  };

  const handleResetUserBenefits = async (user: AppUser) => {
    await ensureInitializedThen(async (actor) => {
      await resetUserBenefitOverrides(actor, user);
      showToast(`${user.name} reset to global Premium benefit defaults`);
    });
  };

  /* --- Family Safety, Kids Guard & SOS Handlers --- */
  const handleToggleFamilyLocation = async (group: FamilySafetyGroup) => {
    await ensureInitializedThen(async (actor) => {
      await toggleFamilyLocationSharing(actor, group, !group.locationSharingEnabled);
      showToast(
        `${group.groupName} location sharing turned ${!group.locationSharingEnabled ? 'ON' : 'OFF'}`
      );
    });
  };

  const handleUpdateFamilyStatus = async (
    group: FamilySafetyGroup,
    status: FamilyCheckInStatus
  ) => {
    await ensureInitializedThen(async (actor) => {
      await updateFamilyCheckInStatus(actor, group, status);
      showToast(`${group.groupName} marked ${status}`);
    });
  };

  const handleToggleKidsControl = async (
    profile: KidsGuardProfile,
    key: KidsGuardToggleKey
  ) => {
    await ensureInitializedThen(async (actor) => {
      await toggleKidsGuardControl(actor, profile, key, !profile[key]);
      showToast(`Updated ${profile.childName}'s safety control`);
    });
  };

  const handleUpdateKidsStatus = async (
    profile: KidsGuardProfile,
    status: KidsGuardStatus
  ) => {
    await ensureInitializedThen(async (actor) => {
      await updateKidsGuardStatus(actor, profile, status);
      showToast(`${profile.childName} marked ${status.replace('_', ' ')}`);
    });
  };

  const handleUpdateSosAlert = async (
    alert: SosAlert,
    status: SosStatus,
    adminNote: string
  ) => {
    await ensureInitializedThen(async (actor) => {
      await updateSosAlert(actor, alert, status, adminNote);
      showToast(`SOS Alert for ${alert.userName} marked ${status.replace('_', ' ')}`);
    });
  };

  const handleLogout = async () => {
    await signOut(auth);
    setOtpVerified(false);
    setActiveSection('dashboard');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F6F8F6] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#0A3D2A]" />
      </div>
    );
  }

  // Separate Admin Login + 6-Digit OTP Gate
  if (!firebaseUser || !otpVerified) {
    return (
      <LoginScreen
        pendingUser={firebaseUser}
        otpCode={otpCode}
        onRegenerateOtp={() => setOtpCode(generateSixDigitOtp())}
        onOtpVerified={() => setOtpVerified(true)}
        onCancelPending={() => {
          setOtpVerified(false);
          setOtpCode(generateSixDigitOtp());
        }}
      />
    );
  }

  // Role Authorization Gate
  if (!adminChecked) {
    return (
      <div className="min-h-screen bg-[#F6F8F6] flex items-center justify-center gap-3 text-sm text-[#0A3D2A]">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Verifying admin permissions...</span>
      </div>
    );
  }

  if (!actualRole) {
    return (
      <div className="min-h-screen bg-[#F6F8F6] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E4EBE6] rounded-2xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-display text-xl font-bold text-[#111E17]">
            Admin Authorization Required
          </h1>
          <p className="text-sm text-[#5A6B62] leading-relaxed">
            Your account (<span className="font-medium text-[#111E17]">{firebaseUser.email}</span>)
            is signed in, but has not been assigned an operator role yet. Share your UID with a
            Super Admin to grant access in Settings.
          </p>
          <div className="p-3 rounded-xl bg-[#F6F8F6] border border-[#E4EBE6] font-mono text-xs text-[#0A3D2A] break-all select-all">
            {firebaseUser.uid}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A3D2A] text-white text-xs font-semibold hover:bg-[#115239] cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8F6] text-[#111E17]">
      <Sidebar
        activeSection={activeSection}
        onSelect={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onUpgradeClick={() => setUpgradeOpen(true)}
        onLogout={handleLogout}
      />

      <div className="lg:pl-[260px] flex flex-col min-h-screen">
        <Header
          activeSection={activeSection}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          adminName={adminName}
          actualRole={actualRole}
          effectiveRole={effectiveRole}
          onChangePreviewRole={setEffectiveRole}
          notifications={activityLogs}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenReports={() => setActiveSection('reports')}
          onLogout={handleLogout}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto space-y-5">
          {/* First-run Firebase Initialization Banner */}
          {dbNeedsInit && (
            <div className="bg-[#0A3D2A] text-white rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#A8E063]/15 text-[#A8E063] flex items-center justify-center shrink-0">
                  <Database className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white">
                    Ready to Connect Live Firestore Collections
                  </div>
                  <div className="text-xs text-white/75">
                    {actualRole === 'super_admin'
                      ? 'Initialize missing existing and new collections (users, leads, challenges, referrals, referral settings, redeem requests, notifications, support tickets, banners, premium benefits, family safety, kids guard, SOS alerts) without overwriting existing data.'
                      : 'Some collections have not been initialized yet. Ask a Super Admin to click Initialize Database.'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={initializingDb || actualRole !== 'super_admin'}
                onClick={handleInitDatabase}
                className="px-4 py-2.5 rounded-xl bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] text-xs font-semibold whitespace-nowrap disabled:opacity-60 cursor-pointer"
              >
                {initializingDb ? 'Initializing...' : 'Initialize Database'}
              </button>
            </div>
          )}

          {loadingData && !dbNeedsInit && users.length === 0 ? (
            <div className="py-16 flex items-center justify-center gap-2 text-sm text-[#5A6B62]">
              <Loader2 className="w-5 h-5 animate-spin text-[#0A3D2A]" />
              <span>Loading WalkSuraksha workspace...</span>
            </div>
          ) : activeSection === 'dashboard' ? (
            <OverviewDashboard
              users={users}
              leads={leads}
              challenges={challenges}
              appContent={appContent}
              searchQuery={searchQuery}
              effectiveRole={effectiveRole}
              togglingContentId={togglingContentId}
              onToggleContent={handleToggleContent}
              onSelectLead={setSelectedLead}
              onSelectUser={setSelectedUser}
              onNavigate={setActiveSection}
            />
          ) : activeSection === 'users' ? (
            <UsersView
              users={users}
              effectiveRole={effectiveRole}
              searchQuery={searchQuery}
              onSelectUser={setSelectedUser}
              onCreateUser={handleCreateUser}
            />
          ) : activeSection === 'premium_benefits' ? (
            <PremiumBenefitsView
              benefits={premiumBenefits}
              users={users}
              userOverrides={userBenefitOverrides}
              actualRole={actualRole}
              effectiveRole={effectiveRole}
              togglingId={togglingBenefitId}
              togglingUserBenefitKey={togglingUserBenefitKey}
              onToggle={handleToggleBenefit}
              onSave={handleSaveBenefit}
              onDelete={handleDeleteBenefit}
              onToggleUserBenefit={handleToggleUserBenefit}
              onSetAllUserBenefits={handleSetAllUserBenefits}
              onResetUserBenefits={handleResetUserBenefits}
            />
          ) : activeSection === 'safety_sos' ? (
            <SafetySosView
              familyGroups={familyGroups}
              kidsProfiles={kidsProfiles}
              sosAlerts={sosAlerts}
              actualRole={actualRole}
              effectiveRole={effectiveRole}
              dbNeedsInit={dbNeedsInit}
              onToggleFamilyLocation={handleToggleFamilyLocation}
              onUpdateFamilyStatus={handleUpdateFamilyStatus}
              onToggleKidsControl={handleToggleKidsControl}
              onUpdateKidsStatus={handleUpdateKidsStatus}
              onUpdateSosAlert={handleUpdateSosAlert}
            />
          ) : activeSection === 'leads' ? (
            <LeadsView
              leads={leads}
              effectiveRole={effectiveRole}
              searchQuery={searchQuery}
              onSelectLead={setSelectedLead}
              onCreateLead={handleCreateLead}
            />
          ) : activeSection === 'insurance_leads' ? (
            <LeadsView
              leads={leads}
              effectiveRole={effectiveRole}
              searchQuery={searchQuery}
              insuranceOnly
              onSelectLead={setSelectedLead}
              onCreateLead={handleCreateLead}
            />
          ) : activeSection === 'challenges' ? (
            <ChallengesView
              challenges={challenges}
              effectiveRole={effectiveRole}
              onSaveChallenge={handleSaveChallenge}
            />
          ) : activeSection === 'rewards' ? (
            <RewardsView
              rules={rewardRules}
              effectiveRole={effectiveRole}
              onSave={handleSaveRewardRules}
            />
          ) : activeSection === 'referrals' ? (
            <ReferralsView
              referrals={referrals}
              referralSettings={referralSettings}
              actualRole={actualRole}
              effectiveRole={effectiveRole}
              onApproveReward={handleApproveReferralReward}
              onRejectReferral={handleRejectReferral}
              onSaveSettings={handleSaveReferralSettings}
            />
          ) : activeSection === 'redeem_requests' ? (
            <RedeemRequestsView
              requests={redeemRequests}
              actualRole={actualRole}
              effectiveRole={effectiveRole}
              onUpdateStatus={handleUpdateRedeemStatus}
            />
          ) : activeSection === 'notifications' ? (
            <NotificationsView
              notifications={notifications}
              actualRole={actualRole}
              effectiveRole={effectiveRole}
              onCreate={handleCreateNotification}
              onSendDraft={handleSendNotificationDraft}
              onDelete={handleDeleteNotification}
            />
          ) : activeSection === 'app_content' ? (
            <AppContentView
              appContent={appContent}
              banners={banners}
              rewardRules={rewardRules}
              actualRole={actualRole}
              effectiveRole={effectiveRole}
              togglingId={togglingContentId}
              onToggle={handleToggleContent}
              onToggleBanner={handleToggleBanner}
              onSaveBanner={handleSaveBanner}
              onDeleteBanner={handleDeleteBanner}
            />
          ) : activeSection === 'banners' ? (
            <BannersManager
              banners={banners}
              actualRole={actualRole}
              effectiveRole={effectiveRole}
              onToggleBanner={handleToggleBanner}
              onSaveBanner={handleSaveBanner}
              onDeleteBanner={handleDeleteBanner}
            />
          ) : activeSection === 'wallet' ? (
            <WalletView
              users={users}
              transactions={transactions}
              effectiveRole={effectiveRole}
              onAdjustCoins={handleAdjustCoins}
            />
          ) : activeSection === 'support' ? (
            <SupportTicketsView
              tickets={supportTickets}
              actualRole={actualRole}
              effectiveRole={effectiveRole}
              onUpdateStatus={handleUpdateTicketStatus}
              onDelete={handleDeleteTicket}
            />
          ) : activeSection === 'reports' ? (
            <ReportsView users={users} leads={leads} logs={activityLogs} />
          ) : (
            <SettingsView
              settings={settings}
              admins={admins}
              actualRole={actualRole}
              effectiveRole={effectiveRole}
              onSaveSettings={handleSaveSettings}
              onSaveAdminMember={handleSaveAdminMember}
            />
          )}
        </main>
      </div>

      {/* Drawers & Modals */}
      <LeadDetailDrawer
        lead={selectedLead}
        effectiveRole={effectiveRole}
        actualRole={actualRole}
        onClose={() => setSelectedLead(null)}
        onSave={handleSaveLead}
      />

      <UserDetailDrawer
        user={selectedUser}
        effectiveRole={effectiveRole}
        actualRole={actualRole}
        onClose={() => setSelectedUser(null)}
        onToggleBlock={handleToggleBlockUser}
        onDelete={handleDeleteUser}
        onAdjustCoins={handleAdjustCoins}
        onChangePlan={handleChangeUserPlan}
      />

      <UpgradeModal open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-[60] px-4 py-3 rounded-xl shadow-xl text-xs font-semibold flex items-center gap-2 border ${
            toast.type === 'ok'
              ? 'bg-[#0A3D2A] text-white border-[#1E6347]'
              : 'bg-red-700 text-white border-red-800'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-[#A8E063] shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AdminApp />
    </ErrorBoundary>
  );
}
