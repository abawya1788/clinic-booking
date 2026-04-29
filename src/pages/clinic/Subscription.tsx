import React, { useState } from 'react';
import { ClinicLayout } from '../../components/ClinicLayout';
import { Check, RefreshCw, Loader2 } from 'lucide-react';

export const Subscription: React.FC = () => {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [renewing, setRenewing] = useState(false);
  const [renewSuccess, setRenewSuccess] = useState(false);

  const plans = [
    {
      id: 'basic',
      name: 'أساسية',
      price: 500,
      features: ['حتى 3 أطباء', 'حتى 100 مريض شهرياً', 'صفحة عامة'],
    },
    {
      id: 'pro',
      name: 'احترافية',
      price: 1200,
      features: ['حتى 10 أطباء', 'مرضى غير محدود', 'صفحة عامة مخصصة', 'تقارير متقدمة'],
      recommended: true,
    },
    {
      id: 'advanced',
      name: 'متقدمة',
      price: 2500,
      features: ['أطباء غير محدود', 'مرضى غير محدود', 'كل الميزات', 'دعم فني مخصص'],
    },
  ];

  const handleRenew = async () => {
    setRenewing(true);
    await new Promise(r => setTimeout(r, 1200));
    setRenewing(false);
    setRenewSuccess(true);
    setTimeout(() => setRenewSuccess(false), 3000);
  };

  const handleSelectPlan = async (planId: string) => {
    setSelectedPlan(planId);
    await new Promise(r => setTimeout(r, 800));
    setSelectedPlan(null);
  };

  return (
    <ClinicLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">الاشتراك</h2>
          <p className="text-white/60">إدارة اشتراك العيادة</p>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-white">الاشتراك الحالي</h3>
              <p className="text-white/60 mt-1">الخطة الاحترافية</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-white/60">ينتهي في</div>
              <div className="text-lg font-bold text-white">30 يوم</div>
            </div>
          </div>
          {renewSuccess && (
            <div className="mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 text-sm text-center">
              تم تجديد الاشتراك بنجاح!
            </div>
          )}
          <button
            onClick={handleRenew}
            disabled={renewing}
            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {renewing ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <RefreshCw size={18} />
            )}
            {renewing ? 'جاري التجديد...' : 'تجديد الاشتراك'}
          </button>
        </div>

        <div>
          <h3 className="text-xl font-bold text-white mb-6">الخطط المتاحة</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`card p-6 relative ${
                  plan.recommended ? 'ring-2 ring-[#00d2ff]' : ''
                }`}
              >
                {plan.recommended && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-4 py-1 gradient-primary rounded-full text-xs text-white font-bold">
                      الأكثر شعبية
                    </span>
                  </div>
                )}
                <h4 className="text-2xl font-bold text-white mb-2">{plan.name}</h4>
                <div className="text-4xl font-bold gradient-secondary bg-clip-text text-transparent mb-6">
                  {plan.price} ج.م
                  <span className="text-sm text-white/60">/شهر</span>
                </div>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-white/70">
                      <Check size={16} className="text-green-400" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => handleSelectPlan(plan.id)}
                  disabled={selectedPlan === plan.id}
                  className={`w-full flex items-center justify-center gap-2 disabled:opacity-60 ${plan.recommended ? 'btn-primary' : 'btn-secondary'}`}
                >
                  {selectedPlan === plan.id ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : null}
                  {selectedPlan === plan.id ? 'جاري المعالجة...' : 'اختر الخطة'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ClinicLayout>
  );
};
