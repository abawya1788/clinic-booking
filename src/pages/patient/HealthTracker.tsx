import React, { useState, useEffect } from 'react';
import { PatientLayout } from '../../components/PatientLayout';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Activity, Plus, Thermometer, Heart, Droplets, Wind, Calendar, Clock, AlertCircle, CheckCircle, X, BarChart3 } from 'lucide-react';

type SymptomSeverity = 1 | 2 | 3 | 4 | 5;
type MetricType = 'blood_pressure' | 'blood_sugar' | 'heart_rate' | 'temperature' | 'weight' | 'oxygen';

interface SymptomLog {
  id: string;
  date: string;
  time: string;
  symptoms: string[];
  severity: SymptomSeverity;
  notes: string;
}

interface VitalReading {
  id: string;
  type: MetricType;
  value: string;
  unit: string;
  date: string;
  time: string;
  status: 'normal' | 'warning' | 'critical';
}

const COMMON_SYMPTOMS = [
  'صداع', 'دوار', 'غثيان', 'ألم في الصدر', 'ضيق في التنفس',
  'تعب وإرهاق', 'ارتفاع حرارة', 'سعال', 'ألم في البطن',
  'آلام في المفاصل', 'ضعف عام', 'أرق', 'ألم في الظهر', 'حكة جلدية',
];

const METRIC_CONFIG: Record<MetricType, { label: string; unit: string; Icon: React.FC<{ size?: number; className?: string }>; color: string; normalRange: string }> = {
  blood_pressure: { label: 'ضغط الدم', unit: 'mmHg', Icon: Activity, color: '#ef4444', normalRange: '90-120 / 60-80' },
  blood_sugar: { label: 'سكر الدم', unit: 'mg/dL', Icon: Droplets, color: '#f59e0b', normalRange: '70-100 صيامي' },
  heart_rate: { label: 'النبض', unit: 'bpm', Icon: Heart, color: '#ec4899', normalRange: '60-100' },
  temperature: { label: 'الحرارة', unit: '°C', Icon: Thermometer, color: '#f97316', normalRange: '36.1-37.2' },
  weight: { label: 'الوزن', unit: 'كجم', Icon: BarChart3, color: '#8b5cf6', normalRange: 'حسب الطول' },
  oxygen: { label: 'أكسجين الدم', unit: '%', Icon: Wind, color: '#3b82f6', normalRange: '95-100' },
};

const STATUS_COLORS = { normal: '#10b981', warning: '#f59e0b', critical: '#ef4444' };

const SEVERITY_LABELS: Record<SymptomSeverity, string> = { 1: 'خفيف جداً', 2: 'خفيف', 3: 'متوسط', 4: 'شديد', 5: 'شديد جداً' };
const SEVERITY_COLORS: Record<SymptomSeverity, string> = { 1: '#10b981', 2: '#84cc16', 3: '#f59e0b', 4: '#ef4444', 5: '#dc2626' };

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('ar-EG', { weekday: 'short', month: 'short', day: 'numeric' });
}

function computeStatus(type: MetricType, value: string): 'normal' | 'warning' | 'critical' {
  const num = parseFloat(value);
  if (type === 'heart_rate') return (num >= 60 && num <= 100) ? 'normal' : (num > 100 && num <= 120) || (num >= 50 && num < 60) ? 'warning' : 'critical';
  if (type === 'blood_sugar') return num < 100 ? 'normal' : num < 126 ? 'warning' : 'critical';
  if (type === 'temperature') return num <= 37.5 ? 'normal' : num <= 38.5 ? 'warning' : 'critical';
  if (type === 'oxygen') return num >= 95 ? 'normal' : num >= 90 ? 'warning' : 'critical';
  return 'normal';
}

interface AddVitalModalProps { onClose: () => void; onAdd: (reading: VitalReading) => void; }

function AddVitalModal({ onClose, onAdd }: AddVitalModalProps) {
  const [type, setType] = useState<MetricType>('blood_pressure');
  const [value, setValue] = useState('');

  const handleAdd = () => {
    if (!value.trim()) return;
    const cfg = METRIC_CONFIG[type];
    onAdd({
      id: `v_${Date.now()}`,
      type, value, unit: cfg.unit,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' }),
      status: computeStatus(type, value),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#12121e] border border-white/10 rounded-2xl w-full max-w-md p-5" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold">إضافة قراءة جديدة</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={20} /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-white/60 text-xs mb-2 block">نوع القياس</label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.entries(METRIC_CONFIG) as [MetricType, typeof METRIC_CONFIG[MetricType]][]).map(([key, cfg]) => {
                const Icon = cfg.Icon;
                return (
                  <button key={key} onClick={() => setType(key)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl text-sm transition ${type === key ? 'border text-white' : 'bg-white/5 text-white/50'}`}
                    style={type === key ? { backgroundColor: `${cfg.color}20`, borderColor: `${cfg.color}40`, color: cfg.color } : {}}>
                    <Icon size={15} />{cfg.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="text-white/60 text-xs mb-2 block">القيمة ({METRIC_CONFIG[type].unit}) - المعدل الطبيعي: {METRIC_CONFIG[type].normalRange}</label>
            <input value={value} onChange={e => setValue(e.target.value)}
              placeholder={type === 'blood_pressure' ? '120/80' : '...'}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 text-sm focus:outline-none focus:border-[#00d2ff]/40" />
          </div>
          <button onClick={handleAdd} disabled={!value.trim()}
            className="w-full py-3 rounded-xl text-white font-bold text-sm disabled:opacity-40"
            style={{ background: 'linear-gradient(135deg,#00d2ff,#0072ff)' }}>
            إضافة القراءة
          </button>
        </div>
      </div>
    </div>
  );
}

interface AddSymptomModalProps { onClose: () => void; onAdd: (log: SymptomLog) => void; }

function AddSymptomModal({ onClose, onAdd }: AddSymptomModalProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [severity, setSeverity] = useState<SymptomSeverity>(3);
  const [notes, setNotes] = useState('');

  const toggle = (s: string) => setSelected(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);

  const handleAdd = () => {
    if (selected.length === 0) return;
    onAdd({
      id: `s_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' }),
      symptoms: selected, severity, notes,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#12121e] border border-white/10 rounded-2xl w-full max-w-md p-5 max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold">تسجيل أعراض</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={20} /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-white/60 text-xs mb-2 block">الأعراض (اختر ما ينطبق)</label>
            <div className="flex flex-wrap gap-2">
              {COMMON_SYMPTOMS.map(s => (
                <button key={s} onClick={() => toggle(s)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${selected.includes(s) ? 'bg-[#00d2ff]/20 text-[#00d2ff] border border-[#00d2ff]/30' : 'bg-white/5 text-white/50 hover:text-white'}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-white/60 text-xs mb-2 block">شدة الأعراض</label>
            <div className="flex gap-2">
              {([1, 2, 3, 4, 5] as SymptomSeverity[]).map(v => (
                <button key={v} onClick={() => setSeverity(v)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${severity === v ? 'text-white' : 'bg-white/5 text-white/40'}`}
                  style={severity === v ? { backgroundColor: `${SEVERITY_COLORS[v]}25`, color: SEVERITY_COLORS[v], border: `1px solid ${SEVERITY_COLORS[v]}40` } : {}}>
                  {v}
                </button>
              ))}
            </div>
            <p className="text-center mt-1" style={{ color: SEVERITY_COLORS[severity], fontSize: '11px' }}>{SEVERITY_LABELS[severity]}</p>
          </div>
          <div>
            <label className="text-white/60 text-xs mb-2 block">ملاحظات إضافية</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="متى بدأت؟ ما الذي يخففها؟..." rows={3}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 text-sm focus:outline-none focus:border-[#00d2ff]/40 resize-none" />
          </div>
          <button onClick={handleAdd} disabled={selected.length === 0}
            className="w-full py-3 rounded-xl text-white font-bold text-sm disabled:opacity-40"
            style={{ background: 'linear-gradient(135deg,#00d2ff,#0072ff)' }}>
            تسجيل الأعراض
          </button>
        </div>
      </div>
    </div>
  );
}

export const HealthTracker: React.FC = () => {
  const { user } = useAuth();
  const [vitals, setVitals] = useState<VitalReading[]>([]);
  const [symptoms, setSymptoms] = useState<SymptomLog[]>([]);
  const [activeTab, setActiveTab] = useState<'vitals' | 'symptoms'>('vitals');
  const [showAddVital, setShowAddVital] = useState(false);
  const [showAddSymptom, setShowAddSymptom] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [vitalsRes, symptomsRes] = await Promise.all([
        supabase.from('health_vitals').select('*').eq('user_id', user!.id).order('date', { ascending: false }).order('time', { ascending: false }),
        supabase.from('symptom_logs').select('*').eq('user_id', user!.id).order('date', { ascending: false }),
      ]);
      if (vitalsRes.data) setVitals(vitalsRes.data as VitalReading[]);
      if (symptomsRes.data) setSymptoms(symptomsRes.data.map((s: { id: string; date: string; time: string; symptoms: string[]; severity: SymptomSeverity; notes: string }) => ({
        id: s.id, date: s.date, time: s.time,
        symptoms: Array.isArray(s.symptoms) ? s.symptoms : [],
        severity: s.severity as SymptomSeverity,
        notes: s.notes || '',
      })));
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const handleAddVital = async (reading: VitalReading) => {
    setVitals(prev => [reading, ...prev]);
    if (user?.id) {
      await supabase.from('health_vitals').insert({
        user_id: user.id,
        type: reading.type,
        value: reading.value,
        unit: reading.unit,
        date: reading.date,
        time: reading.time,
        status: reading.status,
      });
    }
  };

  const handleAddSymptom = async (log: SymptomLog) => {
    setSymptoms(prev => [log, ...prev]);
    if (user?.id) {
      await supabase.from('symptom_logs').insert({
        user_id: user.id,
        date: log.date,
        time: log.time,
        symptoms: log.symptoms,
        severity: log.severity,
        notes: log.notes,
      });
    }
  };

  const latestVitals = (Object.keys(METRIC_CONFIG) as MetricType[]).map(type => {
    const readings = vitals.filter(v => v.type === type);
    return { type, reading: readings[0] ?? null };
  });

  const criticalCount = vitals.filter(v => v.status === 'critical').length;
  const warningCount = vitals.filter(v => v.status === 'warning').length;

  return (
    <PatientLayout>
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-3xl font-bold text-white">متابعة الصحة</h2>
            <p className="text-white/50 mt-1">تتبع مؤشراتك الصحية وأعراضك يومياً</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowAddVital(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold"
              style={{ background: 'linear-gradient(135deg,#00d2ff,#0072ff)' }}>
              <Plus size={16} />إضافة قراءة
            </button>
            <button onClick={() => setShowAddSymptom(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/8 text-white text-sm font-semibold hover:bg-white/12 transition">
              <Activity size={16} />تسجيل أعراض
            </button>
          </div>
        </div>

        {(criticalCount > 0 || warningCount > 0) && (
          <div className={`glass-effect p-4 border rounded-xl ${criticalCount > 0 ? 'border-red-500/30' : 'border-yellow-500/30'}`}>
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className={criticalCount > 0 ? 'text-red-400' : 'text-yellow-400'} />
              <div>
                <p className={`font-semibold text-sm mb-1 ${criticalCount > 0 ? 'text-red-400' : 'text-yellow-400'}`}>
                  {criticalCount > 0 ? 'تنبيه: قراءات تحتاج انتباهاً عاجلاً' : 'قراءات تحتاج متابعة'}
                </p>
                <p className="text-white/50 text-xs">
                  {criticalCount > 0 && `${criticalCount} قراءة حرجة. `}
                  {warningCount > 0 && `${warningCount} قراءة خارج المعدل الطبيعي. `}
                  يُنصح بالتواصل مع طبيبك.
                </p>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-10">
            <div className="w-8 h-8 border-2 border-[#00d2ff] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {latestVitals.map(({ type, reading }) => {
                const cfg = METRIC_CONFIG[type];
                const Icon = cfg.Icon;
                const statusColor = reading ? STATUS_COLORS[reading.status] : '#64748b';
                return (
                  <div key={type} className="glass-effect rounded-xl p-4 border border-white/10">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${cfg.color}18` }}>
                        <Icon size={16} style={{ color: cfg.color }} />
                      </div>
                      <span className="text-white/70 text-xs font-medium">{cfg.label}</span>
                    </div>
                    {reading ? (
                      <>
                        <div className="text-2xl font-bold mb-1" style={{ color: statusColor }}>{reading.value}</div>
                        <div className="text-white/30 text-xs">{cfg.unit}</div>
                        <div className="mt-2 flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: statusColor }} />
                          <span className="text-xs" style={{ color: statusColor }}>
                            {reading.status === 'normal' ? 'طبيعي' : reading.status === 'warning' ? 'يحتاج متابعة' : 'حرج'}
                          </span>
                        </div>
                        <div className="text-white/25 text-xs mt-1">{formatDate(reading.date)}</div>
                      </>
                    ) : (
                      <div className="text-white/20 text-sm">لا توجد قراءات</div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex gap-1 border-b border-white/8">
              <button onClick={() => setActiveTab('vitals')}
                className={`px-5 py-2.5 text-sm font-medium transition border-b-2 ${activeTab === 'vitals' ? 'text-[#00d2ff] border-[#00d2ff]' : 'text-white/50 border-transparent hover:text-white'}`}>
                سجل القراءات ({vitals.length})
              </button>
              <button onClick={() => setActiveTab('symptoms')}
                className={`px-5 py-2.5 text-sm font-medium transition border-b-2 ${activeTab === 'symptoms' ? 'text-[#00d2ff] border-[#00d2ff]' : 'text-white/50 border-transparent hover:text-white'}`}>
                سجل الأعراض ({symptoms.length})
              </button>
            </div>

            {activeTab === 'vitals' && (
              <div className="space-y-3">
                {vitals.length === 0 ? (
                  <div className="text-center py-10 text-white/30">لا توجد قراءات. ابدأ بإضافة أول قراءة!</div>
                ) : vitals.map(v => {
                  const cfg = METRIC_CONFIG[v.type];
                  const Icon = cfg.Icon;
                  const statusColor = STATUS_COLORS[v.status];
                  return (
                    <div key={v.id} className="glass-effect rounded-xl p-4 border border-white/10 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${cfg.color}18` }}>
                        <Icon size={18} style={{ color: cfg.color }} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-white font-semibold text-sm">{cfg.label}</span>
                          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: `${statusColor}18`, color: statusColor }}>
                            {v.status === 'normal' ? <CheckCircle size={10} /> : <AlertCircle size={10} />}
                            {v.status === 'normal' ? 'طبيعي' : v.status === 'warning' ? 'يحتاج متابعة' : 'حرج'}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-white/40">
                          <span>{formatDate(v.date)}</span>
                          <span>{v.time}</span>
                        </div>
                      </div>
                      <div className="text-left">
                        <span className="text-lg font-bold" style={{ color: statusColor }}>{v.value}</span>
                        <span className="text-white/30 text-xs mr-1">{v.unit}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'symptoms' && (
              <div className="space-y-3">
                {symptoms.length === 0 ? (
                  <div className="text-center py-10 text-white/30">لا توجد أعراض مسجلة</div>
                ) : symptoms.map(log => (
                  <div key={log.id} className="glass-effect rounded-xl p-4 border border-white/10">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2 text-xs text-white/40">
                        <Calendar size={12} />{formatDate(log.date)}
                        <Clock size={12} />{log.time}
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-xs font-bold" style={{ backgroundColor: `${SEVERITY_COLORS[log.severity]}20`, color: SEVERITY_COLORS[log.severity] }}>
                        {SEVERITY_LABELS[log.severity]}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {log.symptoms.map((s, i) => (
                        <span key={i} className="px-2.5 py-1 bg-[#00d2ff]/10 text-[#00d2ff] rounded-xl text-xs font-medium">{s}</span>
                      ))}
                    </div>
                    {log.notes && <p className="text-white/40 text-xs">{log.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {showAddVital && <AddVitalModal onClose={() => setShowAddVital(false)} onAdd={handleAddVital} />}
      {showAddSymptom && <AddSymptomModal onClose={() => setShowAddSymptom(false)} onAdd={handleAddSymptom} />}
    </PatientLayout>
  );
};
