import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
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
} from '../data/seedData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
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
  LeadStatus,
  NotificationItem,
  PlatformSettings,
  PremiumBenefit,
  RedeemRequest,
  RedeemStatus,
  Referral,
  ReferralSettings,
  ReferralStatus,
  RewardRuleConfig,
  SosAlert,
  SosStatus,
  SupportTicket,
  SupportTicketStatus,
  UserBenefitOverride,
  UserPlan,
  UserStatus,
  WalletTransaction,
} from '../types';

export interface ActorInfo {
  uid: string;
  name: string;
  email: string;
  role: AdminRole;
}

function safeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function clip(val: string, max: number): string {
  return String(val ?? '').trim().slice(0, max);
}

export async function logActivity(
  actor: ActorInfo,
  action: string,
  entityType: string,
  entityId: string,
  details: string
): Promise<void> {
  const logId = safeId('log');
  const path = `activityLogs/${logId}`;
  try {
    await setDoc(doc(db, 'activityLogs', logId), {
      actorUid: actor.uid,
      actorName: clip(actor.name || 'Admin', 100),
      actorEmail: clip(actor.email, 160),
      actorRole: actor.role,
      action: clip(action, 120),
      entityType: clip(entityType, 60),
      entityId: clip(entityId.replace(/[^a-zA-Z0-9_-]/g, '-') || 'record', 128),
      details: clip(details, 500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAdminProfile(uid: string): Promise<AdminMember | null> {
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<AdminMember, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchAllAdmins(): Promise<AdminMember[]> {
  try {
    const q = query(collection(db, 'admins'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminMember, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function upsertAdminMember(
  actor: ActorInfo,
  member: { uid: string; name: string; email: string; role: AdminRole; active: boolean; avatarUrl?: string },
  isNew: boolean
): Promise<void> {
  const cleanUid = clip(member.uid.replace(/[^a-zA-Z0-9_-]/g, ''), 128);
  const path = `admins/${cleanUid}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'admins', cleanUid), {
        uid: cleanUid,
        name: clip(member.name, 100),
        email: clip(member.email, 160),
        role: member.role,
        active: member.active,
        ...(member.avatarUrl ? { avatarUrl: clip(member.avatarUrl, 500) } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'admins', cleanUid), {
        name: clip(member.name, 100),
        email: clip(member.email, 160),
        role: member.role,
        active: member.active,
        ...(member.avatarUrl ? { avatarUrl: clip(member.avatarUrl, 500) } : {}),
        updatedAt: serverTimestamp(),
      });
    }
    await logActivity(
      actor,
      isNew ? 'Added Admin Member' : 'Updated Admin Role',
      'admins',
      cleanUid,
      `${member.name} (${member.email}) set to ${member.role}`
    );
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export interface MissingCollectionsFlags {
  core: boolean;
  referrals: boolean;
  referralSettings: boolean;
  redeemRequests: boolean;
  notifications: boolean;
  supportTickets: boolean;
  banners: boolean;
  premiumBenefits: boolean;
  familySafety: boolean;
  kidsGuard: boolean;
  sosAlerts: boolean;
}

export async function seedInitialWorkspace(
  actor: ActorInfo,
  missing?: MissingCollectionsFlags
): Promise<void> {
  const seedAll = !missing;
  const batch = writeBatch(db);
  const seededNames: string[] = [];

  if (seedAll || missing.core) {
    if (actor.role === 'super_admin') {
      batch.set(doc(db, 'admins', actor.uid), {
        uid: actor.uid,
        name: clip(actor.name, 100),
        email: clip(actor.email, 160),
        role: 'super_admin',
        active: true,
        avatarUrl: '/src/assets/images/avatar_admin_arjun_1797672453487.jpg',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const u of INITIAL_USERS) {
      const { id, mobile, ...rest } = u;
      batch.set(doc(db, 'users', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (actor.role === 'super_admin') {
        batch.set(doc(db, 'users', id, 'private', 'contact'), {
          mobile,
          updatedAt: serverTimestamp(),
        });
      }
    }

    for (const l of INITIAL_LEADS) {
      const { id, mobile, ...rest } = l;
      batch.set(doc(db, 'leads', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (actor.role === 'super_admin') {
        batch.set(doc(db, 'leads', id, 'private', 'contact'), {
          mobile,
          updatedAt: serverTimestamp(),
        });
      }
    }

    for (const c of INITIAL_CHALLENGES) {
      const { id, ...rest } = c;
      batch.set(doc(db, 'challenges', id), {
        ...rest,
        updatedAt: serverTimestamp(),
      });
    }

    for (const cnt of INITIAL_APP_CONTENT) {
      const { id, ...rest } = cnt;
      batch.set(doc(db, 'appContent', id), {
        ...rest,
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'rewardRules', 'default'), {
      ...INITIAL_REWARD_RULES,
      updatedAt: serverTimestamp(),
    });

    for (const tx of INITIAL_TRANSACTIONS) {
      const { id, ...rest } = tx;
      batch.set(doc(db, 'walletTransactions', id), {
        ...rest,
        createdAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'settings', 'platform'), {
      ...INITIAL_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    seededNames.push('core collections');
  }

  // New collections (Super Admin only for referrals/referralSettings/redeemRequests creates)
  if ((seedAll || missing.referrals) && actor.role === 'super_admin') {
    for (const r of INITIAL_REFERRALS) {
      const { id, ...rest } = r;
      batch.set(doc(db, 'referrals', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    seededNames.push('referrals');
  }

  if ((seedAll || missing.referralSettings) && actor.role === 'super_admin') {
    batch.set(doc(db, 'referralSettings', 'default'), {
      ...INITIAL_REFERRAL_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    seededNames.push('referralSettings');
  }

  if ((seedAll || missing.redeemRequests) && actor.role === 'super_admin') {
    for (const req of INITIAL_REDEEM_REQUESTS) {
      const { id, mobile, upiId, ...rest } = req;
      batch.set(doc(db, 'redeemRequests', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'redeemRequests', id, 'private', 'contact'), {
        mobile,
        upiId,
        updatedAt: serverTimestamp(),
      });
    }
    seededNames.push('redeemRequests');
  }

  if (seedAll || missing.notifications) {
    for (const n of INITIAL_NOTIFICATIONS) {
      const { id, ...rest } = n;
      batch.set(doc(db, 'notifications', id), {
        ...rest,
        ...(rest.status === 'sent' ? { sentAt: serverTimestamp() } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    seededNames.push('notifications');
  }

  if (seedAll || missing.supportTickets) {
    for (const t of INITIAL_SUPPORT_TICKETS) {
      const { id, ...rest } = t;
      batch.set(doc(db, 'supportTickets', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    seededNames.push('supportTickets');
  }

  if (seedAll || missing.banners) {
    for (const b of INITIAL_BANNERS) {
      const { id, ...rest } = b;
      batch.set(doc(db, 'banners', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    seededNames.push('banners');
  }

  if (seedAll || missing.premiumBenefits) {
    for (const p of INITIAL_PREMIUM_BENEFITS) {
      const { id, ...rest } = p;
      batch.set(doc(db, 'premiumBenefits', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    seededNames.push('premiumBenefits');
  }

  if ((seedAll || missing.familySafety) && actor.role === 'super_admin') {
    for (const g of INITIAL_FAMILY_SAFETY) {
      const { id, emergencyPhone, ...rest } = g;
      batch.set(doc(db, 'familySafety', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'familySafety', id, 'private', 'contact'), {
        mobile: emergencyPhone,
        updatedAt: serverTimestamp(),
      });
    }
    seededNames.push('familySafety');
  }

  if ((seedAll || missing.kidsGuard) && actor.role === 'super_admin') {
    for (const k of INITIAL_KIDS_GUARD) {
      const { id, guardianPhone, ...rest } = k;
      batch.set(doc(db, 'kidsGuard', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'kidsGuard', id, 'private', 'contact'), {
        mobile: guardianPhone,
        updatedAt: serverTimestamp(),
      });
    }
    seededNames.push('kidsGuard');
  }

  if ((seedAll || missing.sosAlerts) && actor.role === 'super_admin') {
    for (const s of INITIAL_SOS_ALERTS) {
      const { id, callerPhone, emergencyContactName, emergencyContactPhone, ...rest } = s;
      batch.set(doc(db, 'sosAlerts', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'sosAlerts', id, 'private', 'contact'), {
        callerPhone,
        emergencyContactName,
        emergencyContactPhone,
        updatedAt: serverTimestamp(),
      });
    }
    seededNames.push('sosAlerts');
  }

  const logId = safeId('log');
  batch.set(doc(db, 'activityLogs', logId), {
    actorUid: actor.uid,
    actorName: clip(actor.name, 100),
    actorEmail: clip(actor.email, 160),
    actorRole: actor.role,
    action: 'Initialized WalkSuraksha Database',
    entityType: 'system',
    entityId: 'workspace-seed',
    details: clip(
      `Seeded collections: ${seededNames.join(', ') || 'all collections verified'}.`,
      500
    ),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'workspace-seed');
  }
}

export async function loadDashboardData(): Promise<{
  users: AppUser[];
  leads: InsuranceLead[];
  challenges: Challenge[];
  appContent: AppContentControl[];
  rewardRules: RewardRuleConfig | null;
  transactions: WalletTransaction[];
  activityLogs: ActivityLog[];
  settings: PlatformSettings | null;
  referrals: Referral[];
  referralSettings: ReferralSettings | null;
  redeemRequests: RedeemRequest[];
  notifications: NotificationItem[];
  supportTickets: SupportTicket[];
  banners: Banner[];
  premiumBenefits: PremiumBenefit[];
  familySafety: FamilySafetyGroup[];
  kidsGuard: KidsGuardProfile[];
  sosAlerts: SosAlert[];
  userBenefitOverrides: UserBenefitOverride[];
}> {
  try {
    const [
      usersSnap,
      leadsSnap,
      challengesSnap,
      contentSnap,
      rulesSnap,
      txSnap,
      logsSnap,
      settingsSnap,
      referralsSnap,
      referralSettingsSnap,
      redeemSnap,
      notificationsSnap,
      ticketsSnap,
      bannersSnap,
      premiumBenefitsSnap,
      familySafetySnap,
      kidsGuardSnap,
      sosAlertsSnap,
      userBenefitOverridesSnap,
    ] = await Promise.all([
      getDocs(query(collection(db, 'users'), limit(100))),
      getDocs(query(collection(db, 'leads'), limit(100))),
      getDocs(query(collection(db, 'challenges'), limit(50))),
      getDocs(query(collection(db, 'appContent'), orderBy('order', 'asc'), limit(30))),
      getDoc(doc(db, 'rewardRules', 'default')),
      getDocs(query(collection(db, 'walletTransactions'), limit(100))),
      getDocs(query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(80))),
      getDoc(doc(db, 'settings', 'platform')),
      getDocs(query(collection(db, 'referrals'), limit(100))),
      getDoc(doc(db, 'referralSettings', 'default')),
      getDocs(query(collection(db, 'redeemRequests'), limit(100))),
      getDocs(query(collection(db, 'notifications'), limit(100))),
      getDocs(query(collection(db, 'supportTickets'), limit(100))),
      getDocs(query(collection(db, 'banners'), orderBy('order', 'asc'), limit(50))),
      getDocs(query(collection(db, 'premiumBenefits'), orderBy('order', 'asc'), limit(50))),
      getDocs(query(collection(db, 'familySafety'), limit(100))),
      getDocs(query(collection(db, 'kidsGuard'), limit(100))),
      getDocs(query(collection(db, 'sosAlerts'), limit(100))),
      getDocs(query(collection(db, 'userBenefitOverrides'), limit(100))),
    ]);

    return {
      users: usersSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AppUser, 'id'>) })),
      leads: leadsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InsuranceLead, 'id'>) })),
      challenges: challengesSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Challenge, 'id'>),
      })),
      appContent: contentSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AppContentControl, 'id'>),
      })),
      rewardRules: rulesSnap.exists() ? (rulesSnap.data() as RewardRuleConfig) : null,
      transactions: txSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<WalletTransaction, 'id'>),
      })),
      activityLogs: logsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ActivityLog, 'id'>),
      })),
      settings: settingsSnap.exists() ? (settingsSnap.data() as PlatformSettings) : null,
      referrals: referralsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Referral, 'id'>),
      })),
      referralSettings: referralSettingsSnap.exists()
        ? (referralSettingsSnap.data() as ReferralSettings)
        : null,
      redeemRequests: redeemSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<RedeemRequest, 'id'>),
      })),
      notifications: notificationsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<NotificationItem, 'id'>),
      })),
      supportTickets: ticketsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SupportTicket, 'id'>),
      })),
      banners: bannersSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Banner, 'id'>),
      })),
      premiumBenefits: premiumBenefitsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<PremiumBenefit, 'id'>),
      })),
      familySafety: familySafetySnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<FamilySafetyGroup, 'id'>),
      })),
      kidsGuard: kidsGuardSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<KidsGuardProfile, 'id'>),
      })),
      sosAlerts: sosAlertsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SosAlert, 'id'>),
      })),
      userBenefitOverrides: userBenefitOverridesSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<UserBenefitOverride, 'id'>),
      })),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'dashboard-collections');
  }
}

export async function getUserPrivateMobile(userId: string): Promise<string | null> {
  const path = `users/${userId}/private/contact`;
  try {
    const snap = await getDoc(doc(db, 'users', userId, 'private', 'contact'));
    if (!snap.exists()) return null;
    return String(snap.data().mobile ?? '');
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getLeadPrivateMobile(leadId: string): Promise<string | null> {
  const path = `leads/${leadId}/private/contact`;
  try {
    const snap = await getDoc(doc(db, 'leads', leadId, 'private', 'contact'));
    if (!snap.exists()) return null;
    return String(snap.data().mobile ?? '');
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createUserRecord(
  actor: ActorInfo,
  data: {
    name: string;
    email: string;
    plan: 'Free' | 'Premium';
    city: string;
    mobile?: string;
    stepsToday?: number;
    coins?: number;
  }
): Promise<string> {
  const id = safeId('usr');
  const path = `users/${id}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', id), {
      name: clip(data.name, 100),
      email: clip(data.email, 160),
      plan: data.plan,
      stepsToday: Math.max(0, Math.min(500000, Number(data.stepsToday ?? 0))),
      coins: Math.max(0, Math.min(100000000, Number(data.coins ?? 0))),
      status: 'Active',
      city: clip(data.city || 'Mumbai', 80),
      joinedDate: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    if (actor.role === 'super_admin' && data.mobile) {
      batch.set(doc(db, 'users', id, 'private', 'contact'), {
        mobile: clip(data.mobile, 24),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    await logActivity(actor, 'Created User', 'users', id, `Added user ${data.name} (${data.plan})`);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserStatus(
  actor: ActorInfo,
  user: AppUser,
  nextStatus: UserStatus,
  blockedReason?: string
): Promise<void> {
  const path = `users/${user.id}`;
  try {
    const payload: Record<string, unknown> = {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    };
    if (blockedReason !== undefined) {
      payload.blockedReason = clip(blockedReason, 240);
    }
    await updateDoc(doc(db, 'users', user.id), payload);
    const label = nextStatus === 'Blocked' ? 'Blocked User' : 'Updated User Status';
    await logActivity(
      actor,
      label,
      'users',
      user.id,
      `${user.name} status changed from ${user.status} to ${nextStatus}${blockedReason ? ` — ${blockedReason}` : ''}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteUserRecord(actor: ActorInfo, user: AppUser): Promise<void> {
  const path = `users/${user.id}`;
  try {
    if (actor.role === 'super_admin') {
      await deleteDoc(doc(db, 'users', user.id, 'private', 'contact'));
    }
    await deleteDoc(doc(db, 'users', user.id));
    await logActivity(actor, 'Deleted User', 'users', user.id, `Removed user account ${user.name} (${user.email})`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adjustUserCoins(
  actor: ActorInfo,
  user: AppUser,
  delta: number,
  reason: string
): Promise<number> {
  const nextCoins = Math.max(0, Math.min(100000000, user.coins + delta));
  const path = `users/${user.id}`;
  const txId = safeId('tx');
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', user.id), {
      coins: nextCoins,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'walletTransactions', txId), {
      userId: user.id,
      userName: clip(user.name, 100),
      type: delta >= 0 ? 'credit' : 'debit',
      amount: Math.max(1, Math.abs(delta)),
      reason: clip(reason || 'Manual admin adjustment', 200),
      status: 'Completed',
      createdBy: clip(actor.name, 100),
      createdAt: serverTimestamp(),
    });
    await batch.commit();
    await logActivity(
      actor,
      delta >= 0 ? 'Credited Coins' : 'Debited Coins',
      'walletTransactions',
      txId,
      `${delta >= 0 ? '+' : ''}${delta} coins for ${user.name}: ${reason}`
    );
    return nextCoins;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createLeadRecord(
  actor: ActorInfo,
  data: {
    fullName: string;
    city: string;
    plan: InsuranceLead['plan'];
    company: string;
    mobile?: string;
    notes?: string;
  }
): Promise<string> {
  const id = safeId('lead');
  const path = `leads/${id}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'leads', id), {
      fullName: clip(data.fullName, 100),
      city: clip(data.city, 80),
      plan: data.plan,
      company: clip(data.company, 80),
      status: 'New',
      notes: clip(data.notes || '', 1200),
      source: 'Admin Panel Entry',
      assignedTo: clip(actor.name, 100),
      createdLabel: 'Just now',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    if (actor.role === 'super_admin' && data.mobile) {
      batch.set(doc(db, 'leads', id, 'private', 'contact'), {
        mobile: clip(data.mobile, 24),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    await logActivity(
      actor,
      'Created Insurance Lead',
      'leads',
      id,
      `${data.fullName} — ${data.plan} • ${data.company}`
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateLeadDetails(
  actor: ActorInfo,
  lead: InsuranceLead,
  updates: { status: LeadStatus; notes: string; assignedTo?: string }
): Promise<void> {
  const path = `leads/${lead.id}`;
  try {
    await updateDoc(doc(db, 'leads', lead.id), {
      status: updates.status,
      notes: clip(updates.notes, 1200),
      ...(updates.assignedTo !== undefined ? { assignedTo: clip(updates.assignedTo, 100) } : {}),
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actor,
      'Updated Lead',
      'leads',
      lead.id,
      `${lead.fullName} status: ${lead.status} -> ${updates.status}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleAppContent(
  actor: ActorInfo,
  item: AppContentControl,
  nextEnabled: boolean
): Promise<void> {
  const path = `appContent/${item.id}`;
  try {
    await updateDoc(doc(db, 'appContent', item.id), {
      enabled: nextEnabled,
      updatedBy: clip(actor.name, 100),
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actor,
      nextEnabled ? 'Enabled App Feature' : 'Disabled App Feature',
      'appContent',
      item.id,
      `${item.title} toggled ${nextEnabled ? 'ON' : 'OFF'} (live in user app)`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveRewardRules(
  actor: ActorInfo,
  rules: RewardRuleConfig
): Promise<void> {
  const path = 'rewardRules/default';
  try {
    await updateDoc(doc(db, 'rewardRules', 'default'), {
      coinsPer1000Steps: Math.max(1, Math.min(1000, Number(rules.coinsPer1000Steps))),
      dailyCapCoins: Math.max(10, Math.min(50000, Number(rules.dailyCapCoins))),
      quizBonusCoins: Math.max(0, Math.min(5000, Number(rules.quizBonusCoins))),
      streak7BonusCoins: Math.max(0, Math.min(10000, Number(rules.streak7BonusCoins))),
      referralBonusCoins: Math.max(0, Math.min(10000, Number(rules.referralBonusCoins))),
      minRedeemCoins: Math.max(10, Math.min(100000, Number(rules.minRedeemCoins))),
      updatedBy: clip(actor.name, 100),
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actor,
      'Updated Reward Rules',
      'rewardRules',
      'default',
      `Coins/1K steps: ${rules.coinsPer1000Steps}, Daily Cap: ${rules.dailyCapCoins}, Quiz Bonus: ${rules.quizBonusCoins}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function upsertChallenge(
  actor: ActorInfo,
  challenge: Omit<Challenge, 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const id = isNew ? safeId('chl') : challenge.id;
  const path = `challenges/${id}`;
  try {
    const payload = {
      title: clip(challenge.title, 120),
      description: clip(challenge.description || '', 400),
      participants: Math.max(0, Math.min(10000000, Number(challenge.participants))),
      progress: Math.max(0, Math.min(100, Number(challenge.progress))),
      targetSteps: Math.max(100, Math.min(5000000, Number(challenge.targetSteps))),
      rewardCoins: Math.max(0, Math.min(1000000, Number(challenge.rewardCoins))),
      accentColor: challenge.accentColor,
      status: challenge.status,
      endDate: clip(challenge.endDate || '30 Apr 2025', 40),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'challenges', id), payload);
    } else {
      await updateDoc(doc(db, 'challenges', id), payload);
    }
    await logActivity(
      actor,
      isNew ? 'Created Challenge' : 'Updated Challenge',
      'challenges',
      id,
      `${challenge.title} (${challenge.status}, ${challenge.rewardCoins} coins)`
    );
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function savePlatformSettings(
  actor: ActorInfo,
  settings: PlatformSettings
): Promise<void> {
  const path = 'settings/platform';
  try {
    await updateDoc(doc(db, 'settings', 'platform'), {
      appName: clip(settings.appName, 80),
      tagline: clip(settings.tagline, 140),
      supportEmail: clip(settings.supportEmail, 160),
      dailyReminderTime: clip(settings.dailyReminderTime, 20),
      otpRequired: Boolean(settings.otpRequired),
      maintenanceMode: Boolean(settings.maintenanceMode),
      planTier: clip(settings.planTier, 80),
      updatedBy: clip(actor.name, 100),
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actor,
      'Updated Platform Settings',
      'settings',
      'platform',
      `OTP Required: ${settings.otpRequired ? 'ON' : 'OFF'}, Maintenance: ${settings.maintenanceMode ? 'ON' : 'OFF'}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/* ---------- REFERRALS & REFERRAL SETTINGS ---------- */

export async function approveReferralReward(
  actor: ActorInfo,
  referral: Referral,
  referrerUser?: AppUser
): Promise<void> {
  const path = `referrals/${referral.id}`;
  const txId = safeId('tx');
  const logId = safeId('log');
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'referrals', referral.id), {
      status: 'rewarded',
      updatedAt: serverTimestamp(),
    });
    if (referrerUser) {
      const nextCoins = Math.min(100000000, referrerUser.coins + referral.rewardCoins);
      batch.update(doc(db, 'users', referrerUser.id), {
        coins: nextCoins,
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'walletTransactions', txId), {
      userId: referral.referrerId,
      userName: clip(referral.referrerName, 100),
      type: 'reward',
      amount: Math.max(1, Number(referral.rewardCoins)),
      reason: clip(
        `Referral reward for inviting ${referral.referredUserName} (${referral.referrerCode})`,
        200
      ),
      status: 'Completed',
      createdBy: clip(actor.name, 100),
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'activityLogs', logId), {
      actorUid: actor.uid,
      actorName: clip(actor.name, 100),
      actorEmail: clip(actor.email, 160),
      actorRole: actor.role,
      action: 'Approved Referral Reward',
      entityType: 'referrals',
      entityId: referral.id,
      details: clip(
        `Awarded ${referral.rewardCoins} coins to ${referral.referrerName} for ${referral.referredUserName} (${referral.referrerCode}).`,
        500
      ),
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateReferralStatus(
  actor: ActorInfo,
  referral: Referral,
  nextStatus: ReferralStatus
): Promise<void> {
  const path = `referrals/${referral.id}`;
  try {
    await updateDoc(doc(db, 'referrals', referral.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actor,
      'Updated Referral Status',
      'referrals',
      referral.id,
      `${referral.referrerCode} (${referral.referredUserName}) status: ${referral.status} -> ${nextStatus}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveReferralSettings(
  actor: ActorInfo,
  settings: ReferralSettings
): Promise<void> {
  const path = 'referralSettings/default';
  try {
    await setDoc(doc(db, 'referralSettings', 'default'), {
      enabled: Boolean(settings.enabled),
      referrerBonusCoins: Math.max(0, Math.min(50000, Number(settings.referrerBonusCoins))),
      referredBonusCoins: Math.max(0, Math.min(50000, Number(settings.referredBonusCoins))),
      minStepsToUnlock: Math.max(0, Math.min(100000, Number(settings.minStepsToUnlock))),
      maxReferralsPerDay: Math.max(1, Math.min(500, Number(settings.maxReferralsPerDay))),
      shareMessage: clip(settings.shareMessage, 400),
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actor,
      'Updated Referral Settings',
      'referralSettings',
      'default',
      `Enabled: ${settings.enabled ? 'ON' : 'OFF'}, Referrer: ${settings.referrerBonusCoins}c, Referred: ${settings.referredBonusCoins}c, Min Steps: ${settings.minStepsToUnlock}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/* ---------- REDEEM REQUESTS ---------- */

export async function getRedeemPrivateContact(
  requestId: string
): Promise<{ mobile: string; upiId: string } | null> {
  const path = `redeemRequests/${requestId}/private/contact`;
  try {
    const snap = await getDoc(doc(db, 'redeemRequests', requestId, 'private', 'contact'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      mobile: String(data.mobile ?? ''),
      upiId: String(data.upiId ?? ''),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateRedeemRequestStatus(
  actor: ActorInfo,
  req: RedeemRequest,
  nextStatus: RedeemStatus,
  adminNote: string
): Promise<void> {
  const path = `redeemRequests/${req.id}`;
  try {
    await updateDoc(doc(db, 'redeemRequests', req.id), {
      status: nextStatus,
      adminNote: clip(adminNote, 400),
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actor,
      `Redeem Request ${nextStatus.toUpperCase()}`,
      'redeemRequests',
      req.id,
      `${req.userName} (${req.coins} coins / ₹${req.amountInRupees}): ${req.status} -> ${nextStatus}${adminNote ? ` — ${adminNote}` : ''}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/* ---------- NOTIFICATIONS ---------- */

export async function createNotification(
  actor: ActorInfo,
  data: {
    title: string;
    message: string;
    target: NotificationItem['target'];
    status: NotificationItem['status'];
  }
): Promise<string> {
  const id = safeId('ntf');
  const path = `notifications/${id}`;
  try {
    await setDoc(doc(db, 'notifications', id), {
      title: clip(data.title, 120),
      message: clip(data.message, 500),
      target: data.target,
      status: data.status,
      ...(data.status === 'sent' ? { sentAt: serverTimestamp() } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actor,
      data.status === 'sent' ? 'Sent Notification' : 'Created Notification Draft',
      'notifications',
      id,
      `${data.title} (target: ${data.target})`
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function markNotificationSent(
  actor: ActorInfo,
  item: NotificationItem
): Promise<void> {
  const path = `notifications/${item.id}`;
  try {
    await updateDoc(doc(db, 'notifications', item.id), {
      status: 'sent',
      sentAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actor,
      'Sent Notification',
      'notifications',
      item.id,
      `Broadcasted "${item.title}" to ${item.target} users`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteNotification(
  actor: ActorInfo,
  item: NotificationItem
): Promise<void> {
  const path = `notifications/${item.id}`;
  try {
    await deleteDoc(doc(db, 'notifications', item.id));
    await logActivity(actor, 'Deleted Notification', 'notifications', item.id, `Removed "${item.title}"`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ---------- SUPPORT TICKETS ---------- */

export async function updateSupportTicketStatus(
  actor: ActorInfo,
  ticket: SupportTicket,
  nextStatus: SupportTicketStatus
): Promise<void> {
  const path = `supportTickets/${ticket.id}`;
  try {
    await updateDoc(doc(db, 'supportTickets', ticket.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actor,
      nextStatus === 'closed' ? 'Closed Support Ticket' : 'Updated Support Ticket',
      'supportTickets',
      ticket.id,
      `${ticket.subject} (${ticket.userName}): ${ticket.status} -> ${nextStatus}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSupportTicket(
  actor: ActorInfo,
  ticket: SupportTicket
): Promise<void> {
  const path = `supportTickets/${ticket.id}`;
  try {
    await deleteDoc(doc(db, 'supportTickets', ticket.id));
    await logActivity(actor, 'Deleted Support Ticket', 'supportTickets', ticket.id, `Deleted "${ticket.subject}"`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ---------- BANNERS ---------- */

function sanitizeBannerImageUrl(raw: string): string {
  const v = raw.trim().slice(0, 500);
  if (!v) return '';
  if (v.startsWith('https://') || v.startsWith('http://') || v.startsWith('/')) {
    return v;
  }
  return '';
}

export async function upsertBanner(
  actor: ActorInfo,
  banner: Omit<Banner, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const id = isNew ? safeId('bnr') : banner.id;
  const path = `banners/${id}`;
  const cleanUrl = sanitizeBannerImageUrl(banner.imageUrl);
  try {
    if (isNew) {
      await setDoc(doc(db, 'banners', id), {
        title: clip(banner.title, 100),
        subtitle: clip(banner.subtitle, 180),
        imageUrl: cleanUrl,
        linkType: banner.linkType,
        enabled: Boolean(banner.enabled),
        order: Math.max(0, Math.min(100, Number(banner.order))),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'banners', id), {
        title: clip(banner.title, 100),
        subtitle: clip(banner.subtitle, 180),
        imageUrl: cleanUrl,
        linkType: banner.linkType,
        enabled: Boolean(banner.enabled),
        order: Math.max(0, Math.min(100, Number(banner.order))),
        updatedAt: serverTimestamp(),
      });
    }
    await logActivity(
      actor,
      isNew ? 'Created Banner' : 'Updated Banner',
      'banners',
      id,
      `${banner.title} (${banner.enabled ? 'ON' : 'OFF'}, link: ${banner.linkType})`
    );
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function toggleBannerEnabled(
  actor: ActorInfo,
  banner: Banner,
  nextEnabled: boolean
): Promise<void> {
  const path = `banners/${banner.id}`;
  try {
    await updateDoc(doc(db, 'banners', banner.id), {
      enabled: nextEnabled,
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actor,
      nextEnabled ? 'Enabled Banner' : 'Disabled Banner',
      'banners',
      banner.id,
      `${banner.title} toggled ${nextEnabled ? 'ON' : 'OFF'}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBanner(actor: ActorInfo, banner: Banner): Promise<void> {
  const path = `banners/${banner.id}`;
  try {
    await deleteDoc(doc(db, 'banners', banner.id));
    await logActivity(actor, 'Deleted Banner', 'banners', banner.id, `Removed banner "${banner.title}"`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ---------- PREMIUM BENEFITS ---------- */

export async function togglePremiumBenefit(
  actor: ActorInfo,
  benefit: PremiumBenefit,
  nextEnabled: boolean
): Promise<void> {
  const path = `premiumBenefits/${benefit.id}`;
  try {
    await updateDoc(doc(db, 'premiumBenefits', benefit.id), {
      enabled: nextEnabled,
      updatedBy: clip(actor.name, 100),
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actor,
      nextEnabled ? 'Enabled Premium Benefit' : 'Disabled Premium Benefit',
      'premiumBenefits',
      benefit.id,
      `${benefit.title} toggled ${nextEnabled ? 'ON' : 'OFF'} for Premium users`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function upsertPremiumBenefit(
  actor: ActorInfo,
  benefit: Omit<PremiumBenefit, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const id = isNew ? safeId('prm') : benefit.id;
  const path = `premiumBenefits/${id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'premiumBenefits', id), {
        title: clip(benefit.title, 100),
        description: clip(benefit.description, 220),
        badgeValue: clip(benefit.badgeValue, 40),
        iconKey: benefit.iconKey,
        enabled: Boolean(benefit.enabled),
        order: Math.max(0, Math.min(100, Number(benefit.order))),
        updatedBy: clip(actor.name, 100),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'premiumBenefits', id), {
        title: clip(benefit.title, 100),
        description: clip(benefit.description, 220),
        badgeValue: clip(benefit.badgeValue, 40),
        iconKey: benefit.iconKey,
        enabled: Boolean(benefit.enabled),
        order: Math.max(0, Math.min(100, Number(benefit.order))),
        updatedBy: clip(actor.name, 100),
        updatedAt: serverTimestamp(),
      });
    }
    await logActivity(
      actor,
      isNew ? 'Created Premium Benefit' : 'Updated Premium Benefit',
      'premiumBenefits',
      id,
      `${benefit.title} (${benefit.enabled ? 'ON' : 'OFF'}, badge: ${benefit.badgeValue || 'none'})`
    );
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deletePremiumBenefit(
  actor: ActorInfo,
  benefit: PremiumBenefit
): Promise<void> {
  const path = `premiumBenefits/${benefit.id}`;
  try {
    await deleteDoc(doc(db, 'premiumBenefits', benefit.id));
    await logActivity(
      actor,
      'Deleted Premium Benefit',
      'premiumBenefits',
      benefit.id,
      `Removed premium benefit "${benefit.title}"`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ---------- FAMILY SAFETY, KIDS GUARD & SOS ALERTS ---------- */

export async function toggleFamilyLocationSharing(
  actor: ActorInfo,
  group: FamilySafetyGroup,
  nextEnabled: boolean
): Promise<void> {
  const path = `familySafety/${group.id}`;
  try {
    await updateDoc(doc(db, 'familySafety', group.id), {
      locationSharingEnabled: nextEnabled,
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actor,
      nextEnabled ? 'Enabled Family Location Sharing' : 'Disabled Family Location Sharing',
      'familySafety',
      group.id,
      `${group.groupName} location sharing toggled ${nextEnabled ? 'ON' : 'OFF'}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateFamilyCheckInStatus(
  actor: ActorInfo,
  group: FamilySafetyGroup,
  nextStatus: FamilyCheckInStatus
): Promise<void> {
  const path = `familySafety/${group.id}`;
  try {
    await updateDoc(doc(db, 'familySafety', group.id), {
      checkInStatus: nextStatus,
      lastCheckInLabel: 'Just now',
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actor,
      'Updated Family Check-In Status',
      'familySafety',
      group.id,
      `${group.groupName} status: ${group.checkInStatus} -> ${nextStatus}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function getFamilyEmergencyPhone(groupId: string): Promise<string | null> {
  const path = `familySafety/${groupId}/private/contact`;
  try {
    const snap = await getDoc(doc(db, 'familySafety', groupId, 'private', 'contact'));
    if (!snap.exists()) return null;
    return String(snap.data().mobile ?? '');
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function toggleKidsGuardControl(
  actor: ActorInfo,
  profile: KidsGuardProfile,
  key: KidsGuardToggleKey,
  nextEnabled: boolean
): Promise<void> {
  const path = `kidsGuard/${profile.id}`;
  const labels: Record<KidsGuardToggleKey, string> = {
    safeZoneEnabled: 'Safe Zone',
    sosButtonEnabled: 'SOS Button',
    lowBatteryAlertEnabled: 'Low Battery Alert',
    routeAlertEnabled: 'Route Alert',
  };
  try {
    await updateDoc(doc(db, 'kidsGuard', profile.id), {
      [key]: nextEnabled,
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actor,
      `${nextEnabled ? 'Enabled' : 'Disabled'} Kids Guard ${labels[key]}`,
      'kidsGuard',
      profile.id,
      `${profile.childName}: ${labels[key]} toggled ${nextEnabled ? 'ON' : 'OFF'}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateKidsGuardStatus(
  actor: ActorInfo,
  profile: KidsGuardProfile,
  nextStatus: KidsGuardStatus
): Promise<void> {
  const path = `kidsGuard/${profile.id}`;
  try {
    await updateDoc(doc(db, 'kidsGuard', profile.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actor,
      'Updated Kids Guard Status',
      'kidsGuard',
      profile.id,
      `${profile.childName} status: ${profile.status} -> ${nextStatus}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function getKidsGuardianPhone(profileId: string): Promise<string | null> {
  const path = `kidsGuard/${profileId}/private/contact`;
  try {
    const snap = await getDoc(doc(db, 'kidsGuard', profileId, 'private', 'contact'));
    if (!snap.exists()) return null;
    return String(snap.data().mobile ?? '');
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getSosPrivateContact(alertId: string): Promise<{
  callerPhone: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
} | null> {
  const path = `sosAlerts/${alertId}/private/contact`;
  try {
    const snap = await getDoc(doc(db, 'sosAlerts', alertId, 'private', 'contact'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      callerPhone: String(data.callerPhone ?? ''),
      emergencyContactName: String(data.emergencyContactName ?? ''),
      emergencyContactPhone: String(data.emergencyContactPhone ?? ''),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateSosAlert(
  actor: ActorInfo,
  alert: SosAlert,
  nextStatus: SosStatus,
  adminNote: string
): Promise<void> {
  const path = `sosAlerts/${alert.id}`;
  try {
    await updateDoc(doc(db, 'sosAlerts', alert.id), {
      status: nextStatus,
      adminNote: clip(adminNote, 400),
      handledBy: clip(actor.name, 100),
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actor,
      `SOS Alert ${nextStatus.replace('_', ' ').toUpperCase()}`,
      'sosAlerts',
      alert.id,
      `${alert.userName} (${alert.alertType}): ${alert.status} -> ${nextStatus}${adminNote ? ` — ${adminNote}` : ''}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/* ---------- PER-USER PREMIUM BENEFIT OVERRIDES ---------- */

export async function saveUserBenefitOverrides(
  actor: ActorInfo,
  user: AppUser,
  disabledBenefitIds: string[],
  enabledBenefitIds: string[],
  details: string
): Promise<void> {
  const path = `userBenefitOverrides/${user.id}`;
  try {
    await setDoc(doc(db, 'userBenefitOverrides', user.id), {
      userId: user.id,
      userName: clip(user.name, 100),
      disabledBenefitIds: disabledBenefitIds.slice(0, 50),
      enabledBenefitIds: enabledBenefitIds.slice(0, 50),
      updatedBy: clip(actor.name, 100),
      updatedAt: serverTimestamp(),
    });
    await logActivity(
      actor,
      'Updated User Benefit Access',
      'userBenefitOverrides',
      user.id,
      details
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetUserBenefitOverrides(
  actor: ActorInfo,
  user: AppUser
): Promise<void> {
  const path = `userBenefitOverrides/${user.id}`;
  try {
    await deleteDoc(doc(db, 'userBenefitOverrides', user.id));
    await logActivity(
      actor,
      'Reset User Benefits to Global',
      'userBenefitOverrides',
      user.id,
      `Cleared custom benefit overrides for ${user.name}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upgradeUserPlanAndSyncBenefits(
  actor: ActorInfo,
  user: AppUser,
  nextPlan: UserPlan,
  benefits: PremiumBenefit[]
): Promise<number> {
  const path = `users/${user.id}`;
  const enabledGlobalIds = benefits
    .filter((b) => b.enabled)
    .map((b) => b.id)
    .slice(0, 50);
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', user.id), {
      plan: nextPlan,
      updatedAt: serverTimestamp(),
    });
    if (nextPlan === 'Premium') {
      batch.set(doc(db, 'userBenefitOverrides', user.id), {
        userId: user.id,
        userName: clip(user.name, 100),
        disabledBenefitIds: [],
        enabledBenefitIds: enabledGlobalIds,
        updatedBy: clip(actor.name, 100),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.delete(doc(db, 'userBenefitOverrides', user.id));
    }
    const logId = safeId('log');
    batch.set(doc(db, 'activityLogs', logId), {
      actorUid: actor.uid,
      actorName: clip(actor.name || 'Admin', 100),
      actorEmail: clip(actor.email, 160),
      actorRole: actor.role,
      action:
        nextPlan === 'Premium'
          ? 'Upgraded to Premium & Activated Benefits'
          : 'Downgraded User to Free Plan',
      entityType: 'users',
      entityId: user.id,
      details: clip(
        nextPlan === 'Premium'
          ? `${user.name} upgraded Free -> Premium. Automatically activated ${enabledGlobalIds.length} Premium benefits.`
          : `${user.name} downgraded Premium -> Free. Cleared custom Premium benefit overrides.`,
        500
      ),
      createdAt: serverTimestamp(),
    });
    await batch.commit();
    return enabledGlobalIds.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribePremiumSync(
  onUsers: (users: AppUser[]) => void,
  onBenefits: (benefits: PremiumBenefit[]) => void,
  onOverrides: (overrides: UserBenefitOverride[]) => void
): () => void {
  const unsubUsers = onSnapshot(
    query(collection(db, 'users'), limit(100)),
    (snap) => {
      onUsers(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AppUser, 'id'>) })));
    },
    () => {
      // Ignore transient snapshot errors; explicit loads handle reporting.
    }
  );
  const unsubBenefits = onSnapshot(
    query(collection(db, 'premiumBenefits'), orderBy('order', 'asc'), limit(50)),
    (snap) => {
      onBenefits(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PremiumBenefit, 'id'>) }))
      );
    },
    () => {}
  );
  const unsubOverrides = onSnapshot(
    query(collection(db, 'userBenefitOverrides'), limit(100)),
    (snap) => {
      onOverrides(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UserBenefitOverride, 'id'>) }))
      );
    },
    () => {}
  );
  return () => {
    unsubUsers();
    unsubBenefits();
    unsubOverrides();
  };
}
