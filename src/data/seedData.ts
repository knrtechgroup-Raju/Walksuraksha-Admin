import type {
  AppContentControl,
  AppUser,
  Banner,
  Challenge,
  FamilySafetyGroup,
  GrowthRange,
  InsuranceLead,
  KidsGuardProfile,
  NotificationItem,
  PlatformSettings,
  PremiumBenefit,
  RedeemRequest,
  Referral,
  ReferralSettings,
  RewardRuleConfig,
  SosAlert,
  SupportTicket,
  WalletTransaction,
} from '../types';

export const ADMIN_AVATAR = '/src/assets/images/avatar_admin_arjun_1797672453487.jpg';
export const GOLD_COINS_IMAGE = '/src/assets/images/gold_coins_pile_1797672454906.jpg';

export const INITIAL_USERS: (Omit<AppUser, 'createdAt' | 'updatedAt' | 'mobilePreviewOnly'> & {
  mobile: string;
})[] = [
  {
    id: 'usr-priya-nair',
    name: 'Priya Nair',
    email: 'priya.nair@gmail.com',
    plan: 'Premium',
    stepsToday: 11420,
    coins: 4860,
    status: 'Active',
    city: 'Mumbai',
    avatarUrl: '/src/assets/images/avatar_user_1_1797672453796.jpg',
    joinedDate: '04 Feb 2025',
    mobile: '+91 98204 51234',
  },
  {
    id: 'usr-rohan-kulkarni',
    name: 'Rohan Kulkarni',
    email: 'rohan.k@outlook.com',
    plan: 'Free',
    stepsToday: 8340,
    coins: 2150,
    status: 'Active',
    city: 'Pune',
    avatarUrl: '/src/assets/images/avatar_user_2_1797672452842.jpg',
    joinedDate: '12 Feb 2025',
    mobile: '+91 97652 38910',
  },
  {
    id: 'usr-meera-iyer',
    name: 'Meera Iyer',
    email: 'meera.iyer@yahoo.in',
    plan: 'Premium',
    stepsToday: 14210,
    coins: 6720,
    status: 'Active',
    city: 'Bengaluru',
    avatarUrl: '/src/assets/images/avatar_user_3_1797672454772.jpg',
    joinedDate: '21 Jan 2025',
    mobile: '+91 99001 77421',
  },
  {
    id: 'usr-vikram-deshmukh',
    name: 'Vikram Deshmukh',
    email: 'vikram.d@gmail.com',
    plan: 'Free',
    stepsToday: 2890,
    coins: 940,
    status: 'Inactive',
    city: 'Hyderabad',
    avatarUrl: '/src/assets/images/avatar_user_4_1797672453597.jpg',
    joinedDate: '02 Mar 2025',
    mobile: '+91 94402 61809',
  },
  {
    id: 'usr-sneha-patel',
    name: 'Sneha Patel',
    email: 'sneha.patel@gmail.com',
    plan: 'Premium',
    stepsToday: 9680,
    coins: 3980,
    status: 'Active',
    city: 'Ahmedabad',
    joinedDate: '19 Mar 2025',
    mobile: '+91 98981 22450',
  },
  {
    id: 'usr-aditya-rao',
    name: 'Aditya Rao',
    email: 'aditya.rao@proton.me',
    plan: 'Free',
    stepsToday: 5410,
    coins: 1520,
    status: 'Inactive',
    city: 'Chennai',
    joinedDate: '28 Mar 2025',
    mobile: '+91 98409 30512',
  },
];

export const INITIAL_LEADS: (Omit<InsuranceLead, 'createdAt' | 'updatedAt' | 'mobilePreviewOnly'> & {
  mobile: string;
})[] = [
  {
    id: 'lead-rahul-verma',
    fullName: 'Rahul Verma',
    city: 'Mumbai',
    plan: 'Family Protection',
    company: 'TATA AIA',
    status: 'New',
    notes: 'Interested in ₹1 Cr term cover with family rider. Prefers callback after 6 PM.',
    source: 'Home Banner Offer',
    assignedTo: 'Arjun Mehta',
    createdLabel: '2 min ago',
    mobile: '+91 98211 45678',
  },
  {
    id: 'lead-anjali-gupta',
    fullName: 'Anjali Gupta',
    city: 'Delhi NCR',
    plan: 'Health Cover',
    company: 'HDFC Ergo',
    status: 'Contacted',
    notes: 'Shared family floater brochure for 2 adults and 1 child. Follow up scheduled tomorrow.',
    source: 'Daily Quiz Reward',
    assignedTo: 'Arjun Mehta',
    createdLabel: '18 min ago',
    mobile: '+91 98103 88214',
  },
  {
    id: 'lead-karan-mehta',
    fullName: 'Karan Mehta',
    city: 'Ahmedabad',
    plan: 'Child Education',
    company: 'LIC',
    status: 'New',
    notes: 'Requested 15-year maturity illustration for daughter aged 6.',
    source: 'Insurance Offers Tab',
    assignedTo: 'Unassigned',
    createdLabel: '1 hr ago',
    mobile: '+91 98790 61235',
  },
  {
    id: 'lead-neha-joshi',
    fullName: 'Neha Joshi',
    city: 'Pune',
    plan: 'Retirement Plan',
    company: 'Tata AIA',
    status: 'Converted',
    notes: 'Policy issued under guaranteed pension plan. Coin cashback credited to wallet.',
    source: '10K Steps Milestone',
    assignedTo: 'Arjun Mehta',
    createdLabel: '3 hrs ago',
    mobile: '+91 97640 99321',
  },
  {
    id: 'lead-siddharth-bose',
    fullName: 'Siddharth Bose',
    city: 'Kolkata',
    plan: 'Family Protection',
    company: 'HDFC Ergo',
    status: 'Contacted',
    notes: 'Comparing annual vs monthly premium schedules.',
    source: 'Weekend Walk Fest',
    assignedTo: 'Arjun Mehta',
    createdLabel: '5 hrs ago',
    mobile: '+91 98301 55412',
  },
  {
    id: 'lead-divya-menon',
    fullName: 'Divya Menon',
    city: 'Kochi',
    plan: 'Health Cover',
    company: 'LIC',
    status: 'Lost',
    notes: 'Renewed existing employer top-up policy for this year.',
    source: 'Push Notification',
    assignedTo: 'Arjun Mehta',
    createdLabel: '1 day ago',
    mobile: '+91 94471 78120',
  },
];

export const INITIAL_CHALLENGES: Omit<Challenge, 'updatedAt'>[] = [
  {
    id: 'chl-10k-daily',
    title: '10K Steps Daily Challenge',
    description: 'Walk 10,000 steps every day for 7 consecutive days to unlock bonus coins.',
    participants: 12430,
    progress: 78,
    targetSteps: 70000,
    rewardCoins: 250,
    accentColor: 'green',
    status: 'Active',
    endDate: '25 Apr 2025',
  },
  {
    id: 'chl-weekend-walk',
    title: 'Weekend Walk Fest',
    description: 'Complete 25,000 combined steps across Saturday and Sunday.',
    participants: 8920,
    progress: 62,
    targetSteps: 25000,
    rewardCoins: 150,
    accentColor: 'orange',
    status: 'Active',
    endDate: '20 Apr 2025',
  },
  {
    id: 'chl-30-day-streak',
    title: '30-Day Fitness Streak',
    description: 'Stay consistent with at least 6,000 steps daily for an entire month.',
    participants: 5210,
    progress: 45,
    targetSteps: 180000,
    rewardCoins: 600,
    accentColor: 'purple',
    status: 'Active',
    endDate: '30 Apr 2025',
  },
  {
    id: 'chl-heart-health',
    title: 'Heart Health Month',
    description: 'Brisk walking goal aligned with preventive cardiac protection awareness.',
    participants: 9340,
    progress: 88,
    targetSteps: 150000,
    rewardCoins: 500,
    accentColor: 'teal',
    status: 'Active',
    endDate: '28 Apr 2025',
  },
];

export const INITIAL_APP_CONTENT: Omit<AppContentControl, 'updatedAt'>[] = [
  {
    id: 'cnt-daily-quiz',
    title: 'Daily Quiz',
    subtitle: '5 Questions • 50 Coins',
    iconKey: 'quiz',
    enabled: true,
    category: 'Engagement',
    order: 1,
    updatedBy: 'Arjun Mehta',
  },
  {
    id: 'cnt-fitness-challenges',
    title: 'Fitness Challenges',
    subtitle: 'Weekly Step Challenge',
    iconKey: 'trophy',
    enabled: true,
    category: 'Challenges',
    order: 2,
    updatedBy: 'Arjun Mehta',
  },
  {
    id: 'cnt-home-banner',
    title: 'Home Banner',
    subtitle: 'Walk • Earn • Stay Protected',
    iconKey: 'banner',
    enabled: true,
    category: 'Home',
    order: 3,
    updatedBy: 'Arjun Mehta',
  },
  {
    id: 'cnt-reward-rules',
    title: 'Reward Rules',
    subtitle: 'Coins per 1,000 Steps',
    iconKey: 'coins',
    enabled: true,
    category: 'Rewards',
    order: 4,
    updatedBy: 'Arjun Mehta',
  },
  {
    id: 'cnt-insurance-offers',
    title: 'Insurance Offers',
    subtitle: 'TATA AIA • Featured Plans',
    iconKey: 'shield',
    enabled: true,
    category: 'Insurance',
    order: 5,
    updatedBy: 'Arjun Mehta',
  },
  {
    id: 'cnt-push-notifications',
    title: 'Push Notifications',
    subtitle: 'Daily Reminder • 8:00 AM',
    iconKey: 'bell',
    enabled: false,
    category: 'Messaging',
    order: 6,
    updatedBy: 'Arjun Mehta',
  },
];

export const INITIAL_REWARD_RULES: Omit<RewardRuleConfig, 'updatedAt'> = {
  coinsPer1000Steps: 10,
  dailyCapCoins: 200,
  quizBonusCoins: 50,
  streak7BonusCoins: 150,
  referralBonusCoins: 120,
  minRedeemCoins: 500,
  updatedBy: 'Arjun Mehta',
};

export const INITIAL_TRANSACTIONS: Omit<WalletTransaction, 'createdAt'>[] = [
  {
    id: 'tx-1001',
    userId: 'usr-priya-nair',
    userName: 'Priya Nair',
    type: 'reward',
    amount: 250,
    reason: 'Completed 10K Steps Daily Challenge',
    status: 'Completed',
    createdBy: 'System Rule',
  },
  {
    id: 'tx-1002',
    userId: 'usr-meera-iyer',
    userName: 'Meera Iyer',
    type: 'redeem',
    amount: 500,
    reason: 'Redeemed for Health Checkup Voucher',
    status: 'Completed',
    createdBy: 'User Request',
  },
  {
    id: 'tx-1003',
    userId: 'usr-rohan-kulkarni',
    userName: 'Rohan Kulkarni',
    type: 'credit',
    amount: 120,
    reason: 'Referral Bonus — Verified Sign-Up',
    status: 'Completed',
    createdBy: 'Arjun Mehta',
  },
  {
    id: 'tx-1004',
    userId: 'usr-sneha-patel',
    userName: 'Sneha Patel',
    type: 'reward',
    amount: 50,
    reason: 'Daily Health Quiz 5/5 Score',
    status: 'Completed',
    createdBy: 'System Rule',
  },
  {
    id: 'tx-1005',
    userId: 'usr-vikram-deshmukh',
    userName: 'Vikram Deshmukh',
    type: 'debit',
    amount: 100,
    reason: 'Expired Promo Coin Adjustment',
    status: 'Pending',
    createdBy: 'Arjun Mehta',
  },
];

export const INITIAL_SETTINGS: Omit<PlatformSettings, 'updatedAt'> = {
  appName: 'WalkSuraksha',
  tagline: 'Every Step. More Rewards.',
  supportEmail: 'support@walksuraksha.in',
  dailyReminderTime: '08:00 AM',
  otpRequired: true,
  maintenanceMode: false,
  planTier: 'Premium Admin - RevInsure Suite',
  updatedBy: 'Arjun Mehta',
};

export const INITIAL_REFERRALS: Omit<Referral, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'ref-1001',
    referrerId: 'usr-priya-nair',
    referrerName: 'Priya Nair',
    referrerCode: 'PRIYA120',
    referredUserId: 'usr-rohan-kulkarni',
    referredUserName: 'Rohan Kulkarni',
    referredMobileLast4: '8910',
    status: 'joined',
    rewardCoins: 120,
  },
  {
    id: 'ref-1002',
    referrerId: 'usr-meera-iyer',
    referrerName: 'Meera Iyer',
    referrerCode: 'MEERA240',
    referredUserId: 'usr-aditya-rao',
    referredUserName: 'Aditya Rao',
    referredMobileLast4: '0512',
    status: 'pending',
    rewardCoins: 120,
  },
  {
    id: 'ref-1003',
    referrerId: 'usr-sneha-patel',
    referrerName: 'Sneha Patel',
    referrerCode: 'SNEHA500',
    referredUserId: 'usr-vikram-deshmukh',
    referredUserName: 'Vikram Deshmukh',
    referredMobileLast4: '1809',
    status: 'rewarded',
    rewardCoins: 120,
  },
];

export const INITIAL_REFERRAL_SETTINGS: Omit<ReferralSettings, 'updatedAt'> = {
  enabled: true,
  referrerBonusCoins: 120,
  referredBonusCoins: 60,
  minStepsToUnlock: 3000,
  maxReferralsPerDay: 10,
  shareMessage:
    'Join me on WalkSuraksha! Walk daily, earn gold coins, and protect your family. Use my referral code to claim bonus coins!',
};

export const INITIAL_REDEEM_REQUESTS: (Omit<RedeemRequest, 'createdAt' | 'updatedAt'> & {
  mobile: string;
  upiId: string;
})[] = [
  {
    id: 'rdm-2001',
    userId: 'usr-priya-nair',
    userName: 'Priya Nair',
    coins: 1000,
    amountInRupees: 100,
    upiIdLast4: 'nair',
    status: 'pending',
    adminNote: 'Awaiting payout batch verification.',
    mobile: '+91 98204 51234',
    upiId: 'priya.nair@okhdfcbank',
  },
  {
    id: 'rdm-2002',
    userId: 'usr-meera-iyer',
    userName: 'Meera Iyer',
    coins: 2500,
    amountInRupees: 250,
    upiIdLast4: 'iyer',
    status: 'approved',
    adminNote: 'Approved for Friday settlement.',
    mobile: '+91 99001 77421',
    upiId: 'meera.iyer@ybl',
  },
  {
    id: 'rdm-2003',
    userId: 'usr-sneha-patel',
    userName: 'Sneha Patel',
    coins: 500,
    amountInRupees: 50,
    upiIdLast4: 'patl',
    status: 'paid',
    adminNote: 'Paid via IMPS/UPI ref WS884201.',
    mobile: '+91 98981 22450',
    upiId: 'sneha.patl@okaxis',
  },
];

export const INITIAL_NOTIFICATIONS: Omit<NotificationItem, 'createdAt' | 'updatedAt' | 'sentAt'>[] = [
  {
    id: 'ntf-3001',
    title: 'Weekend Walk Fest is Live!',
    message: 'Complete 25,000 combined steps this weekend to unlock 150 bonus WalkSuraksha coins.',
    target: 'all',
    status: 'sent',
  },
  {
    id: 'ntf-3002',
    title: 'Exclusive Term Cover Checkup',
    message: 'Premium members earn 2x bonus coins on verified family protection consultations.',
    target: 'premium',
    status: 'sent',
  },
  {
    id: 'ntf-3003',
    title: 'Double Coins on Morning Walks',
    message: 'Walk between 6 AM and 8 AM tomorrow to earn double step coins automatically.',
    target: 'free',
    status: 'draft',
  },
];

export const INITIAL_SUPPORT_TICKETS: Omit<SupportTicket, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'tkt-4001',
    userId: 'usr-rohan-kulkarni',
    userName: 'Rohan Kulkarni',
    category: 'Step Sync',
    subject: 'Morning steps not synced from phone sensor',
    message: 'My 6,400 morning walk steps are showing as 4,100 after switching phones. Please check sync logs.',
    status: 'open',
    priority: 'high',
  },
  {
    id: 'tkt-4002',
    userId: 'usr-priya-nair',
    userName: 'Priya Nair',
    category: 'Redeem Payout',
    subject: 'Status update on ₹100 UPI redemption',
    message: 'I requested a 1,000 coin redemption yesterday evening. When will the amount reflect?',
    status: 'in_progress',
    priority: 'medium',
  },
  {
    id: 'tkt-4003',
    userId: 'usr-aditya-rao',
    userName: 'Aditya Rao',
    category: 'Referral Bonus',
    subject: 'Referral code bonus confirmation',
    message: 'Thanks! I received the 60 bonus coins after completing 3,000 daily steps.',
    status: 'closed',
    priority: 'low',
  },
];

export const INITIAL_BANNERS: Omit<Banner, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'bnr-5001',
    title: 'Walk • Earn • Stay Protected',
    subtitle: 'Turn daily steps into gold coins and family insurance benefits.',
    imageUrl: GOLD_COINS_IMAGE,
    linkType: 'challenge',
    enabled: true,
    order: 1,
  },
  {
    id: 'bnr-5002',
    title: 'Refer Friends, Earn 120 Coins',
    subtitle: 'Invite family and friends to hit 3,000 steps together.',
    imageUrl: '',
    linkType: 'referral',
    enabled: true,
    order: 2,
  },
  {
    id: 'bnr-5003',
    title: 'Instant UPI Coin Redemption',
    subtitle: 'Redeem 500+ WalkSuraksha coins directly to your UPI handle.',
    imageUrl: '',
    linkType: 'redeem',
    enabled: false,
    order: 3,
  },
];

export const INITIAL_PREMIUM_BENEFITS: Omit<PremiumBenefit, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'prm-2x-coins',
    title: '2x Step Coins Multiplier',
    description: 'Earn double WalkSuraksha coins on every 1,000 verified daily steps.',
    badgeValue: '2x Coins',
    iconKey: 'multiplier',
    enabled: true,
    order: 1,
    updatedBy: 'Arjun Mehta',
  },
  {
    id: 'prm-higher-cap',
    title: 'Higher Daily Coin Cap',
    description: 'Unlock up to 500 coins per day instead of the standard 200-coin Free limit.',
    badgeValue: '500 / day',
    iconKey: 'cap',
    enabled: true,
    order: 2,
    updatedBy: 'Arjun Mehta',
  },
  {
    id: 'prm-priority-redeem',
    title: 'Instant UPI Redemptions',
    description: 'Fast-track payout approval for coin withdrawals with zero processing fee.',
    badgeValue: 'Priority',
    iconKey: 'zap',
    enabled: true,
    order: 3,
    updatedBy: 'Arjun Mehta',
  },
  {
    id: 'prm-exclusive-challenges',
    title: 'VIP Step Challenges',
    description: 'Access invite-only monthly fitness leagues with boosted gold coin prize pools.',
    badgeValue: 'VIP Access',
    iconKey: 'trophy',
    enabled: true,
    order: 4,
    updatedBy: 'Arjun Mehta',
  },
  {
    id: 'prm-health-advisor',
    title: 'Free Family Health Consult',
    description: 'Complimentary quarterly tele-consultation and insurance review with certified advisors.',
    badgeValue: 'Free Call',
    iconKey: 'shield',
    enabled: true,
    order: 5,
    updatedBy: 'Arjun Mehta',
  },
  {
    id: 'prm-ad-free',
    title: 'Ad-Free App Experience',
    description: 'Hide third-party promotional pop-ups across the WalkSuraksha home feed.',
    badgeValue: 'No Ads',
    iconKey: 'crown',
    enabled: false,
    order: 6,
    updatedBy: 'Arjun Mehta',
  },
];

export const INITIAL_FAMILY_SAFETY: (Omit<FamilySafetyGroup, 'createdAt' | 'updatedAt'> & {
  emergencyPhone: string;
})[] = [
  {
    id: 'fam-nair-circle',
    ownerUserId: 'usr-priya-nair',
    ownerName: 'Priya Nair',
    groupName: 'Nair Family Circle',
    membersCount: 4,
    memberNames: 'Priya Nair, Arun Nair, Diya Nair, Kamala Nair',
    safeZoneName: 'Bandra West Home Zone',
    checkInStatus: 'safe',
    locationSharingEnabled: true,
    lastCheckInLabel: '8 min ago',
    emergencyPhone: '+91 98204 51234',
  },
  {
    id: 'fam-iyer-circle',
    ownerUserId: 'usr-meera-iyer',
    ownerName: 'Meera Iyer',
    groupName: 'Iyer Home Shield',
    membersCount: 3,
    memberNames: 'Meera Iyer, Karthik Iyer, Aarav Iyer',
    safeZoneName: 'Indiranagar 12th Main Zone',
    checkInStatus: 'pending',
    locationSharingEnabled: true,
    lastCheckInLabel: '42 min ago',
    emergencyPhone: '+91 99001 77421',
  },
  {
    id: 'fam-patel-circle',
    ownerUserId: 'usr-sneha-patel',
    ownerName: 'Sneha Patel',
    groupName: 'Patel Safety Group',
    membersCount: 5,
    memberNames: 'Sneha Patel, Rajesh Patel, Dev Patel, Nisha Patel, Hiren Patel',
    safeZoneName: 'Navrangpura Home & Office',
    checkInStatus: 'alert',
    locationSharingEnabled: true,
    lastCheckInLabel: '3 min ago',
    emergencyPhone: '+91 98981 22450',
  },
];

export const INITIAL_KIDS_GUARD: (Omit<KidsGuardProfile, 'createdAt' | 'updatedAt'> & {
  guardianPhone: string;
})[] = [
  {
    id: 'kid-diya-nair',
    parentUserId: 'usr-priya-nair',
    parentName: 'Priya Nair',
    childName: 'Diya Nair',
    age: 10,
    schoolZone: 'St. Andrews High School, Bandra',
    safeZoneEnabled: true,
    sosButtonEnabled: true,
    lowBatteryAlertEnabled: true,
    routeAlertEnabled: true,
    batteryPercent: 76,
    status: 'safe',
    lastSeenLabel: '5 min ago',
    guardianPhone: '+91 98204 51234',
  },
  {
    id: 'kid-aarav-iyer',
    parentUserId: 'usr-meera-iyer',
    parentName: 'Meera Iyer',
    childName: 'Aarav Iyer',
    age: 8,
    schoolZone: 'National Public School, Indiranagar',
    safeZoneEnabled: true,
    sosButtonEnabled: true,
    lowBatteryAlertEnabled: true,
    routeAlertEnabled: false,
    batteryPercent: 18,
    status: 'outside_zone',
    lastSeenLabel: '11 min ago',
    guardianPhone: '+91 99001 77421',
  },
  {
    id: 'kid-dev-patel',
    parentUserId: 'usr-sneha-patel',
    parentName: 'Sneha Patel',
    childName: 'Dev Patel',
    age: 12,
    schoolZone: 'Zydus School, Ahmedabad',
    safeZoneEnabled: true,
    sosButtonEnabled: true,
    lowBatteryAlertEnabled: true,
    routeAlertEnabled: true,
    batteryPercent: 54,
    status: 'alert',
    lastSeenLabel: '2 min ago',
    guardianPhone: '+91 98981 22450',
  },
];

export const INITIAL_SOS_ALERTS: (Omit<SosAlert, 'createdAt' | 'updatedAt'> & {
  callerPhone: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
})[] = [
  {
    id: 'sos-9001',
    userId: 'usr-sneha-patel',
    userName: 'Dev Patel',
    memberType: 'child',
    alertType: 'geofence_exit',
    severity: 'critical',
    status: 'active',
    locationSummary: 'Outside school perimeter — CG Road Junction, Ahmedabad',
    coordsLabel: '23.0338, 72.5612',
    triggeredLabel: '2 min ago',
    batteryPercent: 54,
    adminNote: 'Awaiting guardian callback confirmation.',
    callerPhone: '+91 98981 22450',
    emergencyContactName: 'Sneha Patel (Mother)',
    emergencyContactPhone: '+91 98981 22450',
  },
  {
    id: 'sos-9002',
    userId: 'usr-priya-nair',
    userName: 'Kamala Nair',
    memberType: 'senior',
    alertType: 'fall_detected',
    severity: 'high',
    status: 'acknowledged',
    locationSummary: 'Joggers Park Promenade, Bandra West, Mumbai',
    coordsLabel: '19.0607, 72.8235',
    triggeredLabel: '14 min ago',
    batteryPercent: 41,
    adminNote: 'Family member Arun Nair informed and heading to location.',
    handledBy: 'Arjun Mehta',
    callerPhone: '+91 98204 51234',
    emergencyContactName: 'Arun Nair (Son)',
    emergencyContactPhone: '+91 98201 44510',
  },
  {
    id: 'sos-9003',
    userId: 'usr-meera-iyer',
    userName: 'Aarav Iyer',
    memberType: 'child',
    alertType: 'no_checkin',
    severity: 'medium',
    status: 'active',
    locationSummary: '100 Feet Road Bus Stop, Indiranagar, Bengaluru',
    coordsLabel: '12.9716, 77.6412',
    triggeredLabel: '19 min ago',
    batteryPercent: 18,
    adminNote: 'Low device battery (18%) flagged alongside missed check-in.',
    callerPhone: '+91 99001 77421',
    emergencyContactName: 'Meera Iyer (Mother)',
    emergencyContactPhone: '+91 99001 77421',
  },
  {
    id: 'sos-9004',
    userId: 'usr-rohan-kulkarni',
    userName: 'Rohan Kulkarni',
    memberType: 'adult',
    alertType: 'sos_panic',
    severity: 'high',
    status: 'resolved',
    locationSummary: 'Baner Road Cycling Track, Pune',
    coordsLabel: '18.5590, 73.7868',
    triggeredLabel: '2 hrs ago',
    batteryPercent: 68,
    adminNote: 'User confirmed safe after accidental pocket press during morning run.',
    handledBy: 'Arjun Mehta',
    callerPhone: '+91 97652 38910',
    emergencyContactName: 'Kiran Kulkarni (Spouse)',
    emergencyContactPhone: '+91 97650 11298',
  },
];

export const USER_GROWTH_SERIES: Record<
  GrowthRange,
  { label: string; total: number; active: number; totalLabel: string; activeLabel: string }[]
> = {
  '7D': [
    { label: '12 Apr', total: 42400, active: 15100, totalLabel: '42.4K', activeLabel: '15.1K' },
    { label: '13 Apr', total: 43800, active: 15800, totalLabel: '43.8K', activeLabel: '15.8K' },
    { label: '14 Apr', total: 44600, active: 16200, totalLabel: '44.6K', activeLabel: '16.2K' },
    { label: '15 Apr', total: 45900, active: 16900, totalLabel: '45.9K', activeLabel: '16.9K' },
    { label: '16 Apr', total: 46800, active: 17400, totalLabel: '46.8K', activeLabel: '17.4K' },
    { label: '17 Apr', total: 47500, active: 18100, totalLabel: '47.5K', activeLabel: '18.1K' },
    { label: '18 Apr', total: 48200, active: 18700, totalLabel: '48.2K', activeLabel: '18.7K' },
  ],
  '30D': [
    { label: '20 Mar', total: 34200, active: 11800, totalLabel: '34.2K', activeLabel: '11.8K' },
    { label: '25 Mar', total: 36900, active: 12900, totalLabel: '36.9K', activeLabel: '12.9K' },
    { label: '30 Mar', total: 39100, active: 13800, totalLabel: '39.1K', activeLabel: '13.8K' },
    { label: '04 Apr', total: 41800, active: 14900, totalLabel: '41.8K', activeLabel: '14.9K' },
    { label: '09 Apr', total: 44200, active: 16100, totalLabel: '44.2K', activeLabel: '16.1K' },
    { label: '14 Apr', total: 46600, active: 17400, totalLabel: '46.6K', activeLabel: '17.4K' },
    { label: '18 Apr', total: 52480, active: 18726, totalLabel: '52.5K', activeLabel: '18.7K' },
  ],
  '3M': [
    { label: 'Feb W1', total: 24100, active: 8400, totalLabel: '24.1K', activeLabel: '8.4K' },
    { label: 'Feb W3', total: 28600, active: 10200, totalLabel: '28.6K', activeLabel: '10.2K' },
    { label: 'Mar W1', total: 33400, active: 11900, totalLabel: '33.4K', activeLabel: '11.9K' },
    { label: 'Mar W3', total: 38900, active: 14100, totalLabel: '38.9K', activeLabel: '14.1K' },
    { label: 'Apr W1', total: 45200, active: 16500, totalLabel: '45.2K', activeLabel: '16.5K' },
    { label: 'Apr W3', total: 52480, active: 18726, totalLabel: '52.5K', activeLabel: '18.7K' },
  ],
  '1Y': [
    { label: 'May 24', total: 6800, active: 2100, totalLabel: '6.8K', activeLabel: '2.1K' },
    { label: 'Jul 24', total: 12400, active: 4200, totalLabel: '12.4K', activeLabel: '4.2K' },
    { label: 'Sep 24', total: 19800, active: 7100, totalLabel: '19.8K', activeLabel: '7.1K' },
    { label: 'Nov 24', total: 27600, active: 10400, totalLabel: '27.6K', activeLabel: '10.4K' },
    { label: 'Jan 25', total: 36500, active: 13800, totalLabel: '36.5K', activeLabel: '13.8K' },
    { label: 'Mar 25', total: 45100, active: 16600, totalLabel: '45.1K', activeLabel: '16.6K' },
    { label: 'Apr 25', total: 52480, active: 18726, totalLabel: '52.5K', activeLabel: '18.7K' },
  ],
};

export const INSURANCE_DONUT_DATA = [
  { name: 'Family Protection', value: 42, count: 375, color: '#0A3D2A' },
  { name: 'Health Cover', value: 28, count: 250, color: '#65C466' },
  { name: 'Child Education', value: 18, count: 160, color: '#EAB308' },
  { name: 'Retirement', value: 12, count: 107, color: '#0F766E' },
];

export const COINS_BAR_DATA = [
  { day: 'M', coins: 42 },
  { day: 'T', coins: 58 },
  { day: 'W', coins: 49 },
  { day: 'T', coins: 74 },
  { day: 'F', coins: 65 },
  { day: 'S', coins: 89 },
  { day: 'S', coins: 96 },
];

export const SPARKLINES = {
  users: [32, 36, 38, 42, 46, 49, 52],
  active: [14, 15, 14.8, 16.2, 17.1, 18.0, 18.7],
  leads: [18, 22, 20, 26, 29, 31, 35],
  challenges: [16, 17, 19, 20, 21, 22, 24],
  rewards: [78, 86, 94, 108, 118, 132, 145],
  insurance: [520, 580, 610, 690, 760, 825, 892],
};

export function maskMobile(mobile?: string): string {
  if (!mobile) return '+91 ••••• ••••';
  return '+91 ••••• ••' + mobile.replace(/\D/g, '').slice(-2);
}

export function formatIndianNumber(num: number): string {
  return new Intl.NumberFormat('en-IN').format(num);
}

export function sanitizeCsvCell(val: unknown): string {
  const s = String(val ?? '');
  const escaped = s.replace(/"/g, '""');
  const safe = /^[=+\-@\t\r]/.test(escaped) ? "'" + escaped : escaped;
  return `"${safe}"`;
}

export function downloadCsv(filename: string, headers: string[], rows: unknown[][]): void {
  const csv = [
    headers.map(sanitizeCsvCell).join(','),
    ...rows.map((r) => r.map(sanitizeCsvCell).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
