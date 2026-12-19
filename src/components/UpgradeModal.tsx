import { Check, Crown, X } from 'lucide-react';

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
}

export function UpgradeModal({ open, onClose }: UpgradeModalProps) {
  if (!open) return null;

  const tiers = [
    {
      name: 'RevInsure Core',
      price: 'Active Plan',
      desc: 'For regional wellness & insurance ops teams.',
      features: [
        'Up to 1,00,000 active walkers',
        'Role-based admin panel & audit log',
        'Live App Content Control toggles',
        'CSV exports & lead pipeline tracking',
      ],
      highlighted: false,
    },
    {
      name: 'RevInsure Enterprise',
      price: 'Custom Annual',
      desc: 'For national insurers & multi-city campaigns.',
      features: [
        'Unlimited users & multi-brand sub-portals',
        'Dedicated insurer CRM webhook sync',
        'Automated WhatsApp & SMS OTP gateway',
        'SLA support & compliance exports',
      ],
      highlighted: true,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#0A3D2A]/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="RevInsure Suite Plans"
        className="relative z-10 w-full max-w-2xl bg-white rounded-2xl border border-[#E4EBE6] shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-5 bg-[#0A3D2A] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#A8E063] text-[#0A3D2A] flex items-center justify-center">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold">Premium Admin — RevInsure Suite</h2>
              <p className="text-xs text-white/75">Scale WalkSuraksha across insurer partners & cities.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close upgrade modal"
            className="p-1.5 rounded-lg text-white/75 hover:bg-[#115239] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {tiers.map((t) => (
            <div
              key={t.name}
              className={`rounded-xl p-5 border flex flex-col justify-between ${
                t.highlighted
                  ? 'border-[#0A3D2A] bg-[#F4F9F5]'
                  : 'border-[#E4EBE6] bg-white'
              }`}
            >
              <div>
                <div className="text-xs font-semibold text-[#0A3D2A]">{t.price}</div>
                <div className="font-display text-lg font-bold text-[#111E17] mt-1">{t.name}</div>
                <p className="text-xs text-[#5A6B62] mt-1">{t.desc}</p>
                <ul className="mt-4 space-y-2 text-xs text-[#111E17]">
                  {t.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={onClose}
                className={`mt-5 w-full py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  t.highlighted
                    ? 'bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A]'
                    : 'bg-[#F2F5F3] text-[#5A6B62] hover:bg-[#E4EBE6]'
                }`}
              >
                {t.highlighted ? 'Request Enterprise Upgrade' : 'Current Workspace Tier'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
