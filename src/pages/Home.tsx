import React, { useState } from 'react';
import {
  Heart, Bone, Smile, Eye, Droplet, Baby,
  Activity, Stethoscope, Search, Star,
  MessageCircle, CheckCircle, Menu, X, Download,
  User, Building2, ShieldCheck, ChevronDown
} from 'lucide-react';
import { AuthModal } from '../components/AuthModal';
import { usePWAInstall } from '../hooks/usePWAInstall';

type UserTypeModal = 'patient' | 'business' | 'admin' | null;

export const Home: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');
  const [loginDropdown, setLoginDropdown] = useState(false);
  const [registerDropdown, setRegisterDropdown] = useState(false);
  const [userTypeModal, setUserTypeModal] = useState<UserTypeModal>(null);
  const { canInstall, install } = usePWAInstall();

  const openAuth = (tab: 'login' | 'register') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
    setLoginDropdown(false);
    setRegisterDropdown(false);
    setMobileMenuOpen(false);
  };

  const specialties = [
    { icon: Heart, name: 'قلب', color: '#FF6B6B' },
    { icon: Bone, name: 'عظام', color: '#4ECDC4' },
    { icon: Smile, name: 'أسنان', color: '#95E1D3' },
    { icon: Eye, name: 'عيون', color: '#F38181' },
    { icon: Droplet, name: 'جلدية', color: '#AA96DA' },
    { icon: Baby, name: 'أطفال', color: '#FCBAD3' },
    { icon: Activity, name: 'نساء وولادة', color: '#A8D8EA' },
    { icon: Stethoscope, name: 'باطنة', color: '#FFD93D' },
  ];

  const topDoctors = [
    {
      name: 'د. أحمد محمود',
      specialty: 'قلب وأوعية دموية',
      clinic: 'عيادة القلب المتقدم',
      rating: 4.9,
      reviews: 250,
      fee: 300,
      image: 'https://images.pexels.com/photos/5215024/pexels-photo-5215024.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      name: 'د. سارة عبدالله',
      specialty: 'أطفال',
      clinic: 'مركز رعاية الطفل',
      rating: 4.8,
      reviews: 198,
      fee: 250,
      image: 'https://images.pexels.com/photos/5452293/pexels-photo-5452293.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      name: 'د. محمد حسن',
      specialty: 'عظام',
      clinic: 'عيادة العظام الشاملة',
      rating: 4.7,
      reviews: 175,
      fee: 350,
      image: 'https://images.pexels.com/photos/5215024/pexels-photo-5215024.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      name: 'د. فاطمة علي',
      specialty: 'نساء وولادة',
      clinic: 'مركز صحة المرأة',
      rating: 5.0,
      reviews: 310,
      fee: 400,
      image: 'https://images.pexels.com/photos/5452293/pexels-photo-5452293.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
  ];

  const steps = [
    { icon: Search, title: 'ابحث عن دكتور', description: 'اختر التخصص والمدينة المناسبة' },
    { icon: CheckCircle, title: 'احجز موعد', description: 'اختر الوقت المناسب لك' },
    { icon: MessageCircle, title: 'ادفع أونلاين', description: 'ادفع بأمان عبر المحفظة' },
    { icon: Stethoscope, title: 'احصل على الكشف', description: 'زيارة الطبيب في الموعد المحدد' },
  ];

  const testimonials = [
    {
      name: 'أحمد محمد',
      rating: 5,
      comment: 'منصة رائعة وسهلة الاستخدام. حجزت موعد وتم تأكيده في دقائق!',
      avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200'
    },
    {
      name: 'مريم أحمد',
      rating: 5,
      comment: 'أفضل منصة طبية استخدمتها. الأطباء محترفون والخدمة ممتازة.',
      avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200'
    },
    {
      name: 'خالد عبدالله',
      rating: 4,
      comment: 'تجربة مميزة. الدفع الإلكتروني آمن وسريع.',
      avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200'
    },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a1a]" dir="rtl" onClick={() => { setLoginDropdown(false); setRegisterDropdown(false); }}>
      <nav className="glass-effect sticky top-0 z-50 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3">
              <div className="gradient-primary p-2 rounded-xl">
                <Stethoscope className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-white hidden sm:block">منصة العيادات الطبية</h1>
              <h1 className="text-xl font-bold text-white sm:hidden">العيادات الطبية</h1>
            </div>

            <div className="hidden md:flex items-center gap-8">
              <a href="#" className="text-white/80 hover:text-white transition">الرئيسية</a>
              <a href="#specialties" className="text-white/80 hover:text-white transition">التخصصات</a>
              <a href="#doctors" className="text-white/80 hover:text-white transition">ابحث عن دكتور</a>
              <a href="#contact" className="text-white/80 hover:text-white transition">تواصل معنا</a>
            </div>

            <div className="hidden md:flex items-center gap-3">
              <div className="relative">
                <button
                  onClick={() => { setLoginDropdown(!loginDropdown); setRegisterDropdown(false); }}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-white/20 text-white hover:bg-white/10 transition text-sm"
                >
                  تسجيل الدخول
                  <ChevronDown size={14} className={`transition-transform ${loginDropdown ? 'rotate-180' : ''}`} />
                </button>
                {loginDropdown && (
                  <div className="absolute left-0 top-full mt-2 w-52 rounded-2xl border border-white/10 bg-[#0f0f2a] shadow-2xl overflow-hidden z-50">
                    <button onClick={() => openAuth('login')} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/80 hover:bg-white/10 transition text-right">
                      <User size={16} className="text-blue-400 flex-shrink-0" />
                      <div>
                        <p className="font-medium">مريض</p>
                        <p className="text-white/40 text-xs">دخول كمريض</p>
                      </div>
                    </button>
                    <button onClick={() => openAuth('login')} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/80 hover:bg-white/10 transition text-right border-t border-white/5">
                      <Building2 size={16} className="text-green-400 flex-shrink-0" />
                      <div>
                        <p className="font-medium">مزودو الخدمة</p>
                        <p className="text-white/40 text-xs">عيادة، طبيب، صيدلية...</p>
                      </div>
                    </button>
                    <button onClick={() => openAuth('login')} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/80 hover:bg-white/10 transition text-right border-t border-white/5">
                      <ShieldCheck size={16} className="text-yellow-400 flex-shrink-0" />
                      <div>
                        <p className="font-medium">المنصة</p>
                        <p className="text-white/40 text-xs">لوحة تحكم الإدارة</p>
                      </div>
                    </button>
                  </div>
                )}
              </div>
              <div className="relative">
                <button
                  onClick={() => { setRegisterDropdown(!registerDropdown); setLoginDropdown(false); }}
                  className="flex items-center gap-1.5 btn-primary text-sm"
                >
                  إنشاء حساب
                  <ChevronDown size={14} className={`transition-transform ${registerDropdown ? 'rotate-180' : ''}`} />
                </button>
                {registerDropdown && (
                  <div className="absolute left-0 top-full mt-2 w-52 rounded-2xl border border-white/10 bg-[#0f0f2a] shadow-2xl overflow-hidden z-50">
                    <button onClick={() => openAuth('register')} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/80 hover:bg-white/10 transition text-right">
                      <User size={16} className="text-blue-400 flex-shrink-0" />
                      <div>
                        <p className="font-medium">مريض</p>
                        <p className="text-white/40 text-xs">احجز مواعيدك</p>
                      </div>
                    </button>
                    <button onClick={() => openAuth('register')} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/80 hover:bg-white/10 transition text-right border-t border-white/5">
                      <Building2 size={16} className="text-green-400 flex-shrink-0" />
                      <div>
                        <p className="font-medium">مزودو الخدمة</p>
                        <p className="text-white/40 text-xs">عيادة، طبيب، صيدلية...</p>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </div>

            <button
              className="md:hidden text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden glass-effect border-t border-white/10">
            <div className="px-4 py-6 space-y-4">
              <a href="#" className="block text-white/80 hover:text-white py-2">الرئيسية</a>
              <a href="#specialties" className="block text-white/80 hover:text-white py-2">التخصصات</a>
              <a href="#doctors" className="block text-white/80 hover:text-white py-2">ابحث عن دكتور</a>
              <a href="#contact" className="block text-white/80 hover:text-white py-2">تواصل معنا</a>
              <div className="pt-4 space-y-2">
                <p className="text-white/40 text-xs mb-2">تسجيل الدخول كـ:</p>
                <button onClick={() => openAuth('login')} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-white/10 text-white text-sm hover:bg-white/10 transition">
                  <User size={16} className="text-blue-400" />
                  مريض
                </button>
                <button onClick={() => openAuth('login')} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-white/10 text-white text-sm hover:bg-white/10 transition">
                  <Building2 size={16} className="text-green-400" />
                  مزودو الخدمة (عيادة / طبيب / صيدلية)
                </button>
                <button onClick={() => openAuth('login')} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-white/10 text-white text-sm hover:bg-white/10 transition">
                  <ShieldCheck size={16} className="text-yellow-400" />
                  المنصة (الإدارة)
                </button>
                <div className="border-t border-white/10 pt-2 mt-2">
                  <p className="text-white/40 text-xs mb-2">إنشاء حساب جديد:</p>
                  <button onClick={() => openAuth('register')} className="w-full btn-primary">
                    إنشاء حساب مريض
                  </button>
                  <button onClick={() => openAuth('register')} className="w-full btn-secondary mt-2">
                    تسجيل مزود خدمة
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>

      <section className="relative py-20 sm:py-32 overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 right-20 w-72 h-72 bg-[#00d2ff] rounded-full blur-[100px]"></div>
          <div className="absolute bottom-20 left-20 w-96 h-96 bg-[#7b2ff7] rounded-full blur-[120px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-12">
            <h2 className="text-4xl sm:text-6xl font-bold text-white mb-6">
              صحتك أولويتنا
            </h2>
            <p className="text-xl sm:text-2xl text-white/70 mb-8 max-w-3xl mx-auto">
              احجز موعدك مع أفضل الأطباء في مصر بكل سهولة وأمان
            </p>

            <div className="card max-w-4xl mx-auto p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row gap-4">
                <input
                  type="text"
                  placeholder="ابحث عن دكتور، تخصص، أو مدينة..."
                  className="flex-1 text-lg"
                />
                <button className="btn-primary whitespace-nowrap">
                  <Search className="inline ml-2" size={20} />
                  بحث
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl sm:text-5xl font-bold gradient-primary bg-clip-text text-transparent mb-2">+5000</div>
              <div className="text-white/60">مريض</div>
            </div>
            <div>
              <div className="text-4xl sm:text-5xl font-bold gradient-primary bg-clip-text text-transparent mb-2">+200</div>
              <div className="text-white/60">دكتور</div>
            </div>
            <div>
              <div className="text-4xl sm:text-5xl font-bold gradient-primary bg-clip-text text-transparent mb-2">+50</div>
              <div className="text-white/60">عيادة</div>
            </div>
            <div>
              <div className="text-4xl sm:text-5xl font-bold gradient-primary bg-clip-text text-transparent mb-2">+30</div>
              <div className="text-white/60">تخصص</div>
            </div>
          </div>
        </div>
      </section>

      <section id="specialties" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl sm:text-4xl font-bold text-white mb-4">التخصصات الشائعة</h3>
            <p className="text-xl text-white/60">اختر التخصص المناسب لك</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {specialties.map((specialty, index) => (
              <div key={index} className="card p-6 text-center cursor-pointer group">
                <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center"
                     style={{ backgroundColor: specialty.color + '20' }}>
                  <specialty.icon size={32} style={{ color: specialty.color }} />
                </div>
                <h4 className="text-lg sm:text-xl font-bold text-white">{specialty.name}</h4>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="doctors" className="py-20 bg-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl sm:text-4xl font-bold text-white mb-4">أفضل الأطباء</h3>
            <p className="text-xl text-white/60">الأطباء الأعلى تقييماً على المنصة</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {topDoctors.map((doctor, index) => (
              <div key={index} className="card p-6">
                <div className="w-full aspect-square rounded-xl overflow-hidden mb-4">
                  <img src={doctor.image} alt={doctor.name} className="w-full h-full object-cover" />
                </div>
                <h4 className="text-xl font-bold text-white mb-2">{doctor.name}</h4>
                <p className="text-[#00d2ff] mb-1">{doctor.specialty}</p>
                <p className="text-white/60 text-sm mb-3">{doctor.clinic}</p>
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={16} className={i < Math.floor(doctor.rating) ? 'fill-[#FFD700] text-[#FFD700]' : 'text-white/20'} />
                    ))}
                  </div>
                  <span className="text-white/60 text-sm">({doctor.reviews})</span>
                </div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold gradient-secondary bg-clip-text text-transparent">{doctor.fee} ج.م</span>
                </div>
                <button className="btn-primary w-full">احجز الآن</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl sm:text-4xl font-bold text-white mb-4">كيف تعمل المنصة؟</h3>
            <p className="text-xl text-white/60">أربع خطوات بسيطة للوصول إلى طبيبك</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, index) => (
              <div key={index} className="card p-6 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl gradient-primary flex items-center justify-center">
                  <step.icon size={32} className="text-white" />
                </div>
                <h4 className="text-xl font-bold text-white mb-2">{step.title}</h4>
                <p className="text-white/60">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl sm:text-4xl font-bold text-white mb-4">آراء مرضانا</h3>
            <p className="text-xl text-white/60">ماذا يقول مستخدمو المنصة</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="card p-6">
                <div className="flex items-center gap-4 mb-4">
                  <img src={testimonial.avatar} alt={testimonial.name} className="w-14 h-14 rounded-full object-cover" />
                  <div>
                    <h4 className="text-lg font-bold text-white">{testimonial.name}</h4>
                    <div className="flex">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} size={14} className="fill-[#FFD700] text-[#FFD700]" />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-white/70">{testimonial.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl sm:text-4xl font-bold text-white mb-4">انضم إلى منصتنا</h3>
            <p className="text-xl text-white/60">سواء كنت مريضاً أو مزوداً للخدمة</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card p-8 text-center hover:ring-2 hover:ring-blue-500/40 transition-all">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-blue-500/20 flex items-center justify-center">
                <User size={32} className="text-blue-400" />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">مريض</h4>
              <p className="text-white/60 text-sm mb-6">احجز مواعيد، تابع وصفاتك، وتواصل مع طبيبك</p>
              <div className="space-y-2">
                <button onClick={() => openAuth('register')} className="btn-primary w-full text-sm">
                  إنشاء حساب مريض
                </button>
                <button onClick={() => openAuth('login')} className="w-full py-2 rounded-xl text-white/60 text-sm hover:text-white transition">
                  تسجيل الدخول
                </button>
              </div>
            </div>
            <div className="card p-8 text-center hover:ring-2 hover:ring-green-500/40 transition-all ring-2 ring-green-500/20">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-green-500/20 flex items-center justify-center">
                <Building2 size={32} className="text-green-400" />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">مزودو الخدمة</h4>
              <p className="text-white/60 text-sm mb-6">عيادات، أطباء، صيدليات، ومختبرات - انضم وأدر منشأتك</p>
              <div className="space-y-2">
                <button onClick={() => openAuth('register')} className="w-full py-2.5 rounded-xl bg-green-600 hover:bg-green-500 text-white font-bold text-sm transition">
                  تسجيل منشأة
                </button>
                <button onClick={() => openAuth('login')} className="w-full py-2 rounded-xl text-white/60 text-sm hover:text-white transition">
                  تسجيل الدخول
                </button>
              </div>
            </div>
            <div className="card p-8 text-center hover:ring-2 hover:ring-yellow-500/40 transition-all">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-yellow-500/20 flex items-center justify-center">
                <ShieldCheck size={32} className="text-yellow-400" />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">المنصة</h4>
              <p className="text-white/60 text-sm mb-6">لوحة تحكم الإدارة للإشراف على المنصة وجميع مستخدميها</p>
              <div className="space-y-2">
                <button onClick={() => openAuth('login')} className="w-full py-2.5 rounded-xl bg-yellow-600 hover:bg-yellow-500 text-white font-bold text-sm transition">
                  دخول المدير
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="card p-8 sm:p-12 text-center">
            <h3 className="text-3xl sm:text-4xl font-bold text-white mb-4">تطبيق الجوال متاح الآن</h3>
            <p className="text-xl text-white/60 mb-8">ثبّت تطبيقنا على جهازك واحجز مواعيدك من أي مكان</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {canInstall && (
                <button
                  onClick={install}
                  className="btn-primary flex items-center justify-center gap-2 px-8 py-3 text-lg"
                >
                  <Download size={20} />
                  تثبيت التطبيق
                </button>
              )}
              <div className="px-8 py-3 rounded-xl border border-white/20 text-white opacity-50">
                قريباً على App Store
              </div>
              <div className="px-8 py-3 rounded-xl border border-white/20 text-white opacity-50">
                قريباً على Google Play
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer id="contact" className="py-16 bg-black/30 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="gradient-primary p-2 rounded-xl">
                  <Stethoscope className="w-6 h-6 text-white" />
                </div>
                <h4 className="text-xl font-bold text-white">منصة العيادات</h4>
              </div>
              <p className="text-white/60">
                منصة شاملة لربط المرضى بالأطباء والعيادات في مصر
              </p>
            </div>
            <div>
              <h4 className="text-xl font-bold text-white mb-4">روابط سريعة</h4>
              <ul className="space-y-2 text-white/60">
                <li><a href="#" className="hover:text-white transition">عن المنصة</a></li>
                <li><a href="#" className="hover:text-white transition">سياسة الخصوصية</a></li>
                <li><a href="#" className="hover:text-white transition">الشروط والأحكام</a></li>
                <li><a href="#" className="hover:text-white transition">الأسئلة الشائعة</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xl font-bold text-white mb-4">التخصصات</h4>
              <ul className="space-y-2 text-white/60">
                <li><a href="#" className="hover:text-white transition">قلب</a></li>
                <li><a href="#" className="hover:text-white transition">عظام</a></li>
                <li><a href="#" className="hover:text-white transition">أسنان</a></li>
                <li><a href="#" className="hover:text-white transition">أطفال</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xl font-bold text-white mb-4">تواصل معنا</h4>
              <ul className="space-y-2 text-white/60">
                <li>البريد: info@medclinics.com</li>
                <li>الهاتف: 0123456789</li>
                <li>العنوان: القاهرة، مصر</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-8 text-center text-white/60">
            <p>© 2026 منصة العيادات الطبية. جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>

      <a
        href="https://wa.me/0123456789"
        target="_blank"
        rel="noopener noreferrer"
        className="floating-whatsapp"
      >
        <MessageCircle size={28} className="text-white" />
      </a>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        defaultTab={authModalTab}
      />
    </div>
  );
};
