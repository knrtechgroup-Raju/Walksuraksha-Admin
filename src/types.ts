export type AdminRole = 'super_admin' | 'admin' | 'viewer';

export type NavSection =
  | 'dashboard'
  | 'users'
  | 'premium_benefits'
  | 'safety_sos'
  | 'leads'
  | 'challenges'
  | 'rewards'
  | 'referrals'
  | 'redeem_requests'
  | 'insurance_leads'
  | 'notifications'
  | 'app_content'
  | 'banners'
  | 'wallet'
  | 'support'
  | 'reports'
  | 'settings';

export type LeadPlan =
  | 'Family Protection'
  | 'Health Cover'
  | 'Child Education'
  | 'Retirement Plan';

export type LeadStatus = 'New' | 'Contacted' | 'Converted' | 'Lost';

export type UserPlan = 'Free' | 'Premium';

export type UserStatus = 'Active' | 'Inactive' | 'Blocked';

export interface AdminMember {
  id: string;
  uid: string;
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
  avatarUrl?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  plan: UserPlan;
  stepsToday: number;
  coins: number;
  status: UserStatus;
  city: string;
  avatarUrl?: string;
  blockedReason?: string;
  joinedDate?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  // Populated locally ONLY when fetched by Super Admin from isolated /private/contact
  mobilePreviewOnly?: string;
}

export interface InsuranceLead {
  id: string;
  fullName: string;
  city: string;
  plan: LeadPlan;
  company: string;
  status: LeadStatus;
  notes: string;
  source?: string;
  assignedTo?: string;
  createdLabel?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  mobilePreviewOnly?: string;
}

export type ChallengeAccent = 'green' | 'orange' | 'purple' | 'teal';

export interface Challenge {
  id: string;
  title: string;
  description?: string;
  participants: number;
  progress: number;
  targetSteps: number;
  rewardCoins: number;
  accentColor: ChallengeAccent;
  status: 'Active' | 'Scheduled' | 'Completed' | 'Paused';
  endDate?: string;
  updatedAt?: unknown;
}

export interface AppContentControl {
  id: string;
  title: string;
  subtitle: string;
  iconKey: string;
  enabled: boolean;
  category?: string;
  order: number;
  updatedBy?: string;
  updatedAt?: unknown;
}

export interface RewardRuleConfig {
  coinsPer1000Steps: number;
  dailyCapCoins: number;
  quizBonusCoins: number;
  streak7BonusCoins: number;
  referralBonusCoins: number;
  minRedeemCoins: number;
  updatedBy?: string;
  updatedAt?: unknown;
}

export interface WalletTransaction {
  id: string;
  userId: string;
  userName: string;
  type: 'credit' | 'debit' | 'reward' | 'redeem';
  amount: number;
  reason: string;
  status: 'Completed' | 'Pending' | 'Reversed';
  createdBy?: string;
  createdAt?: unknown;
}

export interface ActivityLog {
  id: string;
  actorUid: string;
  actorName: string;
  actorEmail: string;
  actorRole: AdminRole;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  createdAt?: unknown;
}

export interface PlatformSettings {
  appName: string;
  tagline: string;
  supportEmail: string;
  dailyReminderTime: string;
  otpRequired: boolean;
  maintenanceMode: boolean;
  planTier: string;
  updatedBy?: string;
  updatedAt?: unknown;
}

export type ReferralStatus = 'pending' | 'joined' | 'rewarded' | 'rejected';

export interface Referral {
  id: string;
  referrerId: string;
  referrerName: string;
  referrerCode: string;
  referredUserId: string;
  referredUserName: string;
  referredMobileLast4: string;
  status: ReferralStatus;
  rewardCoins: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ReferralSettings {
  enabled: boolean;
  referrerBonusCoins: number;
  referredBonusCoins: number;
  minStepsToUnlock: number;
  maxReferralsPerDay: number;
  shareMessage: string;
  updatedAt?: unknown;
}

export type RedeemStatus = 'pending' | 'approved' | 'paid' | 'rejected';

export interface RedeemRequest {
  id: string;
  userId: string;
  userName: string;
  coins: number;
  amountInRupees: number;
  upiIdLast4: string;
  status: RedeemStatus;
  adminNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type NotificationTarget = 'all' | 'free' | 'premium';
export type NotificationStatus = 'draft' | 'sent';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  target: NotificationTarget;
  status: NotificationStatus;
  sentAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type SupportTicketStatus = 'open' | 'in_progress' | 'closed';
export type SupportTicketPriority = 'low' | 'medium' | 'high';

export interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  category: string;
  subject: string;
  message: string;
  status: SupportTicketStatus;
  priority: SupportTicketPriority;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type BannerLinkType = 'none' | 'challenge' | 'referral' | 'redeem';

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  linkType: BannerLinkType;
  enabled: boolean;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type PremiumBenefitIconKey =
  | 'multiplier'
  | 'cap'
  | 'shield'
  | 'zap'
  | 'trophy'
  | 'gift'
  | 'headset'
  | 'crown';

export interface PremiumBenefit {
  id: string;
  title: string;
  description: string;
  badgeValue: string;
  iconKey: PremiumBenefitIconKey;
  enabled: boolean;
  order: number;
  updatedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserBenefitOverride {
  id: string;
  userId: string;
  userName: string;
  disabledBenefitIds: string[];
  enabledBenefitIds: string[];
  updatedBy?: string;
  updatedAt?: unknown;
}

export type FamilyCheckInStatus = 'safe' | 'pending' | 'alert';

export interface FamilySafetyGroup {
  id: string;
  ownerUserId: string;
  ownerName: string;
  groupName: string;
  membersCount: number;
  memberNames: string;
  safeZoneName: string;
  checkInStatus: FamilyCheckInStatus;
  locationSharingEnabled: boolean;
  lastCheckInLabel: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type KidsGuardStatus = 'safe' | 'outside_zone' | 'alert' | 'offline';
export type KidsGuardToggleKey =
  | 'safeZoneEnabled'
  | 'sosButtonEnabled'
  | 'lowBatteryAlertEnabled'
  | 'routeAlertEnabled';

export interface KidsGuardProfile {
  id: string;
  parentUserId: string;
  parentName: string;
  childName: string;
  age: number;
  schoolZone: string;
  safeZoneEnabled: boolean;
  sosButtonEnabled: boolean;
  lowBatteryAlertEnabled: boolean;
  routeAlertEnabled: boolean;
  batteryPercent: number;
  status: KidsGuardStatus;
  lastSeenLabel: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type SosMemberType = 'adult' | 'child' | 'senior';
export type SosAlertType = 'sos_panic' | 'fall_detected' | 'geofence_exit' | 'no_checkin';
export type SosSeverity = 'critical' | 'high' | 'medium';
export type SosStatus = 'active' | 'acknowledged' | 'resolved' | 'false_alarm';

export interface SosAlert {
  id: string;
  userId: string;
  userName: string;
  memberType: SosMemberType;
  alertType: SosAlertType;
  severity: SosSeverity;
  status: SosStatus;
  locationSummary: string;
  coordsLabel: string;
  triggeredLabel: string;
  batteryPercent: number;
  adminNote: string;
  handledBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type GrowthRange = '7D' | '30D' | '3M' | '1Y';
