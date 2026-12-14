import { useState, FormEvent } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  DollarSign,
  Gift,
  Lock,
  Network,
  Share2,
  Sparkles,
  Star,
  Target,
  Trophy,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';

interface BonusTier {
  id: string;
  name: string;
  requiredReferrals: number;
  bonusAmount: number;
  badge: string;
  perk: string;
}

const BONUS_TIERS: BonusTier[] = [
  {
    id: 'tier-1',
    name: 'Starter Ambassador',
    requiredReferrals: 5,
    bonusAmount: 500,
    badge: 'STARTER',
    perk: 'Instant Wallet Bounty',
  },
  {
    id: 'tier-2',
    name: 'Bronze Leader',
    requiredReferrals: 15,
    bonusAmount: 2000,
    badge: 'BRONZE',
    perk: '+0.5% Commission Boost',
  },
  {
    id: 'tier-3',
    name: 'Silver Director',
    requiredReferrals: 35,
    bonusAmount: 6000,
    badge: 'SILVER',
    perk: 'Weekly Leader Allowance',
  },
  {
    id: 'tier-4',
    name: 'Gold Executive',
    requiredReferrals: 75,
    bonusAmount: 18000,
    badge: 'GOLD',
    perk: '+1.0% Commission Boost',
  },
  {
    id: 'tier-5',
    name: 'Platinum VIP',
    requiredReferrals: 150,
    bonusAmount: 50000,
    badge: 'PLATINUM',
    perk: 'Priority Fast Withdrawals',
  },
  {
    id: 'tier-6',
    name: 'Crown Apex',
    requiredReferrals: 300,
    bonusAmount: 120000,
    badge: 'CROWN',
    perk: 'Lifetime VIP Royalty Share',
  },
];

export function ReferralsView() {
  const { currentUser, users, linkUserReferral, showToast, settings } = useApp();
  const [copied, setCopied] = useState(false);
  const [showAllTiers, setShowAllTiers] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [sponsorInput, setSponsorInput] = useState('');
  const [linking, setLinking] = useState(false);

  const myReferrals = users.filter(
    (u) =>
      u.referralBy &&
      currentUser?.username &&
      u.referralBy.toLowerCase() === currentUser.username.toLowerCase() &&
      u.id !== currentUser.id
  );

  const currentReferrals = Math.max(currentUser?.teamCount || 0, myReferrals.length);

  const isDirect =
    !currentUser?.referralBy ||
    currentUser.referralBy === 'Direct User' ||
    currentUser.referralBy === 'Direct Registration' ||
    currentUser.referralBy === 'Direct';

  const handleLinkSponsorSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!sponsorInput.trim()) {
      showToast("Please enter your sponsor's username.", 'error');
      return;
    }
    setLinking(true);
    const success = await linkUserReferral(sponsorInput.trim());
    setLinking(false);
    if (success) {
      setShowLinkModal(false);
      setSponsorInput('');
    }
  };

  let currentTierIndex = -1;
  for (let i = 0; i < BONUS_TIERS.length; i++) {
    if (currentReferrals >= BONUS_TIERS[i].requiredReferrals) {
      currentTierIndex = i;
    }
  }

  const currentTier = currentTierIndex >= 0 ? BONUS_TIERS[currentTierIndex] : null;
  const nextTier =
    currentTierIndex + 1 < BONUS_TIERS.length ? BONUS_TIERS[currentTierIndex + 1] : null;

  const prevThreshold = currentTier ? currentTier.requiredReferrals : 0;
  const nextThreshold = nextTier
    ? nextTier.requiredReferrals
    : BONUS_TIERS[BONUS_TIERS.length - 1].requiredReferrals;
  const referralsNeeded = nextTier
    ? Math.max(0, nextTier.requiredReferrals - currentReferrals)
    : 0;

  const progressPercent = nextTier
    ? Math.min(
        100,
        Math.max(0, ((currentReferrals - prevThreshold) / (nextThreshold - prevThreshold)) * 100)
      )
    : 100;

  const referralUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}?ref=${currentUser?.username || 'user'}`
      : `https://systeminvest.com?ref=${currentUser?.username || 'user'}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(referralUrl);
    setCopied(true);
    showToast('Referral invitation URL copied!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    const siteTitle = settings?.siteName || 'System Invest';
    if (navigator.share) {
      navigator
        .share({
          title: `Join ${siteTitle}`,
          text: `Join ${siteTitle} to earn daily returns on savings certificates and investment schemes!`,
          url: referralUrl,
        })
        .catch(() => handleCopy());
    } else {
      window.open(
        `https://api.whatsapp.com/send?text=${encodeURIComponent(
          `Join ${siteTitle} using my invitation link: ${referralUrl}`
        )}`,
        '_blank',
        'noopener,noreferrer'
      );
    }
  };

  return (
    <div className="w-full min-h-screen bg-transparent pb-28 text-[#111827] dark:text-[#FAF7F2] flex flex-col items-center">
      <Header
        title={settings?.siteName || 'System Invest'}
        subtitle="Member Network"
        showBack
        rightAction="profile"
      />

      <main className="w-full max-w-2xl px-3 sm:px-4 space-y-4 sm:space-y-5 mt-4 sm:mt-6">
        {/* Referral Network Card */}
        <div className="rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-5 shadow-[0_8px_24px_rgba(234,88,12,0.08)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-[#F97316] to-[#C2410C] flex items-center justify-center text-white shadow-[0_4px_14px_rgba(234,88,12,0.3)] shrink-0">
              <Network className="w-6 h-6 text-[#FEF08A]" />
            </div>

            <div className="flex-1 min-w-0">
              <span className="text-[11px] uppercase font-bold text-[#C2410C] dark:text-[#FB923C] tracking-wider block">
                Affiliate Protocol
              </span>
              <h2 className="font-jakarta text-base sm:text-lg font-bold text-[#111827] dark:text-[#FAF7F2] truncate">
                {currentUser?.username || 'investor'}
              </h2>
              <div className="flex items-center gap-2 mt-0.5">
                <p className="text-xs text-[#374151] dark:text-[#D6CFC7]">
                  Referred by{' '}
                  <span className="font-bold text-[#C2410C] dark:text-[#FB923C]">
                    {currentUser?.referralBy || 'Direct Registration'}
                  </span>
                </p>
                {isDirect && (
                  <button
                    type="button"
                    onClick={() => setShowLinkModal(true)}
                    className="text-xs font-bold text-[#EA580C] dark:text-[#FB923C] hover:underline cursor-pointer"
                  >
                    Link Sponsor
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#EFE2D1] dark:border-[#2D2019] flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#111827] dark:text-[#FAF7F2] font-bold tabular-nums">
              <Users className="w-3.5 h-3.5 text-[#EA580C] dark:text-[#FB923C]" />
              <span>{currentReferrals} Network Partners</span>
            </span>
            <span className="px-2.5 py-0.5 rounded-lg bg-[#ECFDF5] dark:bg-emerald-950/50 border border-[#BDE7D1] dark:border-emerald-800/50 text-xs font-bold text-[#15803D] dark:text-emerald-400">
              15% Direct Commission
            </span>
          </div>
        </div>

        {/* Bonus Tier Progress Card */}
        <div className="rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-5 shadow-[0_8px_24px_rgba(234,88,12,0.08)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#FB923C] to-[#C2410C] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(234,88,12,0.28)]">
                <Trophy className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-jakarta text-xs font-bold text-[#111827] dark:text-[#FAF7F2] uppercase tracking-wider flex items-center gap-2">
                  <span>Bonus Tier Progress</span>
                  {nextTier && (
                    <span className="text-[11px] font-mono text-[#D97706] dark:text-amber-400 normal-case">
                      · Tier {currentTierIndex + 2} Next
                    </span>
                  )}
                </h3>
                <p className="text-xs text-[#57534E] dark:text-[#D6CFC7]">
                  {nextTier
                    ? `Reach ${nextTier.requiredReferrals} referrals to unlock Rs ${nextTier.bonusAmount.toLocaleString()} bonus`
                    : 'Maximum referral royalty tier achieved!'}
                </p>
              </div>
            </div>

            {nextTier ? (
              <span className="text-xs font-mono tabular-nums font-bold text-[#15803D] dark:text-emerald-400">
                +Rs {nextTier.bonusAmount.toLocaleString()}
              </span>
            ) : (
              <span className="text-xs font-bold text-[#15803D] dark:text-emerald-400 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-[#15803D] dark:fill-emerald-400" />
                <span>Apex Crown</span>
              </span>
            )}
          </div>

          <div className="p-4 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] space-y-3">
            <div className="flex items-center justify-between text-xs">
              <div>
                <span className="text-[11px] text-[#57534E] dark:text-[#D6CFC7] block font-medium">Current Rank</span>
                <span className="font-bold text-[#111827] dark:text-[#FAF7F2]">
                  {currentTier ? currentTier.name : 'Novice Affiliate'}
                </span>
              </div>

              {nextTier ? (
                <div className="text-right">
                  <span className="text-[11px] text-[#57534E] dark:text-[#D6CFC7] block font-medium">Target Rank</span>
                  <span className="font-bold text-[#C2410C] dark:text-[#FB923C] flex items-center justify-end gap-1">
                    {nextTier.name}
                    <Target className="w-3.5 h-3.5 text-[#EA580C] dark:text-[#FB923C]" />
                  </span>
                </div>
              ) : (
                <div className="text-right">
                  <span className="text-[11px] text-[#57534E] dark:text-[#D6CFC7] block font-medium">Rank Status</span>
                  <span className="font-bold text-[#15803D] dark:text-emerald-400">All Tiers Completed</span>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs font-mono tabular-nums">
                <span className="text-[#57534E] dark:text-[#D6CFC7]">
                  {currentReferrals} {currentReferrals === 1 ? 'Referral' : 'Referrals'}
                </span>
                <span className="text-[#C2410C] dark:text-[#FB923C] font-bold">
                  {nextTier
                    ? `${currentReferrals} / ${nextTier.requiredReferrals} (${Math.round(
                        progressPercent
                      )}%)`
                    : '100%'}
                </span>
              </div>

              <div className="relative w-full h-2.5 bg-[#EFE2D1] dark:bg-[#2D2019] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#9A3412] via-[#EA580C] to-[#FBBF24] transition-all duration-700"
                  style={{ width: `${Math.max(4, Math.min(100, progressPercent))}%` }}
                />
              </div>
            </div>

            {nextTier ? (
              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="text-[#111827] dark:text-[#FAF7F2] flex items-center gap-1.5 font-medium">
                  <Zap className="w-3.5 h-3.5 text-[#EA580C] dark:text-[#FB923C]" />
                  <span>
                    Need <strong className="text-[#C2410C] dark:text-[#FB923C] font-mono">{referralsNeeded}</strong>{' '}
                    more {referralsNeeded === 1 ? 'referral' : 'referrals'} for next bonus
                  </span>
                </span>
                <span className="text-[#15803D] dark:text-emerald-400 font-mono tabular-nums font-bold">
                  Rs {nextTier.bonusAmount.toLocaleString()} Reward
                </span>
              </div>
            ) : (
              <div className="pt-1 text-xs text-[#15803D] dark:text-emerald-400 flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Congratulations! You have unlocked all milestone bonus rewards.</span>
              </div>
            )}
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowAllTiers(!showAllTiers)}
              className="w-full min-h-[44px] py-2.5 px-3.5 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] hover:border-[#EA580C] dark:hover:border-[#FB923C] text-xs font-bold text-[#111827] dark:text-[#FAF7F2] flex items-center justify-between transition-all duration-200 cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C]" />
                <span>View All 6 Bonus Milestone Tiers</span>
              </span>
              <ChevronRight
                className={`w-4 h-4 text-[#57534E] dark:text-[#D6CFC7] transition-transform duration-200 ${
                  showAllTiers ? 'rotate-90' : ''
                }`}
              />
            </button>

            {showAllTiers && (
              <div className="mt-3 space-y-2">
                {BONUS_TIERS.map((tier) => {
                  const isUnlocked = currentReferrals >= tier.requiredReferrals;
                  const isNext = nextTier?.id === tier.id;

                  return (
                    <div
                      key={tier.id}
                      className={`p-3 rounded-xl border transition flex items-center justify-between ${
                        isUnlocked
                          ? 'bg-[#ECFDF5] dark:bg-emerald-950/45 border-[#BDE7D1] dark:border-emerald-800/50 text-[#111827] dark:text-[#FAF7F2]'
                          : isNext
                            ? 'bg-[#FFF3E6] dark:bg-orange-950/50 border-[#EA580C]/45 dark:border-orange-500/40'
                            : 'bg-[#FFF9F2] dark:bg-[#19120F] border-[#EFE2D1] dark:border-[#2D2019] opacity-85'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                            isUnlocked
                              ? 'bg-[#15803D] text-white'
                              : isNext
                                ? 'bg-[#EA580C] text-white'
                                : 'bg-[#EFE2D1] dark:bg-[#2D2019] text-[#374151] dark:text-[#D6CFC7]'
                          }`}
                        >
                          {isUnlocked ? (
                            <Check className="w-4 h-4" />
                          ) : isNext ? (
                            <Sparkles className="w-3.5 h-3.5" />
                          ) : (
                            <Lock className="w-3.5 h-3.5" />
                          )}
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-[#111827] dark:text-[#FAF7F2]">
                            <span>{tier.name}</span>
                            <span className="text-[#EA580C] dark:text-[#FB923C]" aria-hidden="true">·</span>
                            <span className="text-[11px] font-bold text-[#D97706] dark:text-amber-400">
                              {tier.badge}
                            </span>
                          </div>
                          <span className="text-xs text-[#57534E] dark:text-[#D6CFC7]">
                            Requires {tier.requiredReferrals} Referrals · {tier.perk}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-bold font-mono tabular-nums text-[#15803D] dark:text-emerald-400 block">
                          Rs {tier.bonusAmount.toLocaleString()}
                        </span>
                        <span className="text-[11px] font-mono tabular-nums">
                          {isUnlocked ? (
                            <span className="text-[#15803D] dark:text-emerald-400 font-bold">Unlocked</span>
                          ) : isNext ? (
                            <span className="text-[#C2410C] dark:text-[#FB923C] font-bold">
                              {tier.requiredReferrals - currentReferrals} left
                            </span>
                          ) : (
                            <span className="text-[#57534E] dark:text-[#D6CFC7]">Locked</span>
                          )}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Network Analytics */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-jakarta text-xs font-bold text-[#111827] dark:text-[#FAF7F2] uppercase tracking-wider">
              Network Analytics
            </h3>
            <span className="text-xs text-[#C2410C] dark:text-[#FB923C] font-semibold">Real-time sync</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
            <div className="p-4 rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] shadow-xs dark:shadow-none">
              <div className="w-8 h-8 rounded-xl bg-[#C2410C] text-white flex items-center justify-center mb-2">
                <Users className="w-4 h-4" />
              </div>
              <span className="text-xs text-[#57534E] dark:text-[#D6CFC7] font-medium block">Total Team</span>
              <span className="text-base font-bold font-mono tabular-nums text-[#111827] dark:text-[#FAF7F2] mt-0.5 block">
                {currentUser?.teamCount || 0}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] shadow-xs dark:shadow-none">
              <div className="w-8 h-8 rounded-xl bg-[#EA580C] text-white flex items-center justify-center mb-2">
                <DollarSign className="w-4 h-4" />
              </div>
              <span className="text-xs text-[#57534E] dark:text-[#D6CFC7] font-medium block">Network Volume</span>
              <span className="text-base font-bold font-mono tabular-nums text-[#111827] dark:text-[#FAF7F2] mt-0.5 block">
                Rs{' '}
                {currentUser?.teamInvestment?.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                }) || '0.00'}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] shadow-xs dark:shadow-none">
              <div className="w-8 h-8 rounded-xl bg-[#15803D] text-white flex items-center justify-center mb-2">
                <Gift className="w-4 h-4" />
              </div>
              <span className="text-xs text-[#57534E] dark:text-[#D6CFC7] font-medium block">
                Total Commission
              </span>
              <span className="text-base font-bold font-mono tabular-nums text-[#15803D] dark:text-emerald-400 mt-0.5 block">
                Rs{' '}
                {currentUser?.teamCommission?.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                }) || '0.00'}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] shadow-xs dark:shadow-none">
              <div className="w-8 h-8 rounded-xl bg-[#F97316] text-white flex items-center justify-center mb-2">
                <UserCheck className="w-4 h-4" />
              </div>
              <span className="text-xs text-[#57534E] dark:text-[#D6CFC7] font-medium block">
                Active Partners
              </span>
              <span className="text-base font-bold font-mono tabular-nums text-[#111827] dark:text-[#FAF7F2] mt-0.5 block">
                {currentUser?.teamCount ? Math.floor(currentUser.teamCount * 0.8) : 0}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] shadow-xs dark:shadow-none">
              <div className="w-8 h-8 rounded-xl bg-[#DC2626] text-white flex items-center justify-center mb-2">
                <UserMinus className="w-4 h-4" />
              </div>
              <span className="text-xs text-[#57534E] dark:text-[#D6CFC7] font-medium block">
                Inactive Partners
              </span>
              <span className="text-base font-bold font-mono tabular-nums text-[#374151] dark:text-[#D6CFC7] mt-0.5 block">
                {currentUser?.teamCount ? Math.ceil(currentUser.teamCount * 0.2) : 0}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] shadow-xs dark:shadow-none">
              <div className="w-8 h-8 rounded-xl bg-[#D97706] text-white flex items-center justify-center mb-2">
                <UserPlus className="w-4 h-4" />
              </div>
              <span className="text-xs text-[#57534E] dark:text-[#D6CFC7] font-medium block">
                Direct Referrals
              </span>
              <span className="text-base font-bold font-mono tabular-nums text-[#D97706] dark:text-amber-400 mt-0.5 block">
                {currentUser?.teamCount || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Invitation Link Card */}
        <div className="rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-5 shadow-[0_8px_24px_rgba(234,88,12,0.08)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-jakarta text-xs font-bold text-[#111827] dark:text-[#FAF7F2] uppercase tracking-wider">
              Invitation Link
            </h3>
            <span className="text-xs text-[#15803D] dark:text-emerald-400 font-bold">
              Invite &amp; receive instant yield
            </span>
          </div>

          <div>
            <label className="text-xs font-bold text-[#374151] dark:text-[#D6CFC7] block mb-1.5">
              Personal Referral URL
            </label>
            <div className="flex items-center gap-2 p-1.5 rounded-xl bg-[#FFF9F2] dark:bg-[#0B0807] border border-[#E3CCA9] dark:border-[#3D2A1F]">
              <input
                type="text"
                readOnly
                value={referralUrl}
                className="w-full bg-transparent px-2.5 py-1.5 text-xs text-[#111827] dark:text-[#FAF7F2] font-mono focus:outline-none truncate"
              />
              <button
                type="button"
                onClick={handleCopy}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-white text-xs font-bold transition-transform active:scale-95 shrink-0 flex items-center gap-1 cursor-pointer ${
                  copied
                    ? 'bg-[#15803D]'
                    : 'bg-gradient-to-b from-[#FB923C] to-[#EA580C]'
                }`}
                title="Copy Link"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleShare}
            className="w-full min-h-[44px] py-2.5 rounded-xl bg-gradient-to-b from-[#16A34A] to-[#15803D] text-white font-bold text-xs flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer shadow-xs"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Invitation Link</span>
          </button>
        </div>

        {/* Commission Levels */}
        <div className="rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-5 shadow-[0_8px_24px_rgba(234,88,12,0.08)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-jakarta text-xs font-bold text-[#111827] dark:text-[#FAF7F2] uppercase tracking-wider">
              Multi-Tier Commission Structure
            </h3>
            <span className="text-xs text-[#C2410C] dark:text-[#FB923C] font-semibold">Auto Distribution</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-[#15803D] text-white font-bold flex items-center justify-center text-xs">
                  1
                </span>
                <span className="font-bold text-[#111827] dark:text-[#FAF7F2]">Tier 1 (Direct Referrals)</span>
              </div>
              <span className="font-bold text-[#15803D] dark:text-emerald-400 tabular-nums">15% Reward</span>
            </div>

            <div className="p-3 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-[#EA580C] text-white font-bold flex items-center justify-center text-xs">
                  2
                </span>
                <span className="font-bold text-[#111827] dark:text-[#FAF7F2]">Tier 2 (Secondary Referrals)</span>
              </div>
              <span className="font-bold text-[#C2410C] dark:text-[#FB923C] tabular-nums">5% Reward</span>
            </div>

            <div className="p-3 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-[#D97706] text-white font-bold flex items-center justify-center text-xs">
                  3
                </span>
                <span className="font-bold text-[#111827] dark:text-[#FAF7F2]">Tier 3 (Extended Network)</span>
              </div>
              <span className="font-bold text-[#D97706] dark:text-amber-400 tabular-nums">2% Reward</span>
            </div>
          </div>
        </div>

        {/* Direct Referral Partners List */}
        <div className="rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-5 shadow-[0_8px_24px_rgba(234,88,12,0.08)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#EA580C] text-white flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-jakarta text-xs font-bold text-[#111827] dark:text-[#FAF7F2] uppercase tracking-wider">
                  Direct Referral Partners ({myReferrals.length})
                </h3>
                <p className="text-xs text-[#57534E] dark:text-[#D6CFC7]">
                  Users registered with your unique invitation link
                </p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-[#15803D] dark:text-emerald-400">
              15% Comm.
            </span>
          </div>

          {myReferrals.length === 0 ? (
            <div className="p-6 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] text-center space-y-2">
              <UserPlus className="w-8 h-8 text-[#EA580C] dark:text-[#FB923C] mx-auto" />
              <p className="text-xs font-bold text-[#111827] dark:text-[#FAF7F2]">No Referral Partners Yet</p>
              <p className="text-xs text-[#57534E] dark:text-[#D6CFC7] max-w-xs mx-auto leading-relaxed">
                Share your personal invitation link above with friends and investors. When they create an account, they will automatically appear here.
              </p>
              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[42px] mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#C2410C] via-[#EA580C] to-[#F97316] text-white text-xs font-bold transition-transform active:scale-95 cursor-pointer shadow-[0_4px_14px_rgba(234,88,12,0.28)]"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Invite Link</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {myReferrals.map((partner) => {
                const joinedDate = partner.createdAt
                  ? new Date(partner.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : 'Recent';

                return (
                  <div
                    key={partner.id}
                    className="p-3 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-b from-[#F97316] to-[#C2410C] text-white font-bold font-mono text-xs flex items-center justify-center shrink-0">
                        {partner.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#111827] dark:text-[#FAF7F2] font-mono truncate">
                          @{partner.username}
                        </p>
                        <p className="text-xs text-[#57534E] dark:text-[#D6CFC7]">Joined {joinedDate}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold font-mono tabular-nums text-[#15803D] dark:text-emerald-400 block">
                        Rs {(partner.totalDeposit || 0).toLocaleString()}
                      </span>
                      <span className="text-[11px] text-[#57534E] dark:text-[#D6CFC7]">Total Deposit</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Link Sponsor Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/45 dark:bg-black/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-6 shadow-[0_20px_50px_rgba(234,88,12,0.22)] dark:shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EA580C] text-white flex items-center justify-center">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-jakarta text-xs font-bold text-[#111827] dark:text-[#FAF7F2] uppercase tracking-wider">
                    Link Sponsor / Upliner
                  </h3>
                  <p className="text-xs text-[#57534E] dark:text-[#D6CFC7]">
                    Connect your account to your inviter
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowLinkModal(false)}
                className="text-[#57534E] dark:text-[#D6CFC7] hover:text-[#111827] dark:hover:text-white text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleLinkSponsorSubmit} className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#374151] dark:text-[#D6CFC7] block">
                  Sponsor Username
                </label>
                <input
                  type="text"
                  placeholder="e.g. adnansanghri41"
                  value={sponsorInput}
                  onChange={(e) => setSponsorInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] dark:bg-[#0B0807] border border-[#E3CCA9] dark:border-[#3D2A1F] text-[#111827] dark:text-[#FAF7F2] placeholder:text-[#78716C] dark:placeholder:text-stone-500 text-xs font-mono focus:outline-none focus:border-[#EA580C] dark:focus:border-[#FB923C]"
                  required
                />
                <p className="text-xs text-[#57534E] dark:text-[#D6CFC7]">
                  Enter the username of the member whose invitation link you intended to use.
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLinkModal(false)}
                  className="flex-1 min-h-[42px] py-2.5 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] text-xs text-[#111827] dark:text-[#FAF7F2] font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={linking}
                  className="flex-1 min-h-[42px] py-2.5 rounded-xl bg-gradient-to-r from-[#C2410C] via-[#EA580C] to-[#F97316] text-white text-xs font-bold disabled:opacity-50 cursor-pointer shadow-[0_4px_14px_rgba(234,88,12,0.28)]"
                >
                  {linking ? 'Linking...' : 'Confirm Sponsor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
