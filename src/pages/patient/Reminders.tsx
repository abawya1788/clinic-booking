import React, { useState } from 'react';
import { PatientLayout } from '../../components/PatientLayout';
import { Bell, Clock, Plus, Trash2, CreditCard as Edit2, Calendar } from 'lucide-react';

interface Reminder {
  id: string;
  title: string;
  description: string;
  time: string;
  date: string;
  type: 'medicine' | 'appointment' | 'general';
  active: boolean;
}

export const Reminders: React.FC = () => {
  const [reminders] = useState<Reminder[]>([
    {
      id: '1',
      title: 'موعد تناول دواء الضغط',
      description: 'تناول حبة واحدة من دواء الضغط',
      time: '08:00 ص',
      date: '2024-04-08',
      type: 'medicine',
      active: true,
    },
    {
      id: '2',
      title: 'موعد مع د. أحمد محمد',
      description: 'موعد كشف دوري',
      time: '10:00 ص',
      date: '2024-04-10',
      type: 'appointment',
      active: true,
    },
  ]);

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'medicine':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'appointment':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'general':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'medicine':
        return 'دواء';
      case 'appointment':
        return 'موعد';
      case 'general':
        return 'عام';
      default:
        return type;
    }
  };

  return (
    <PatientLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">تذكيراتي</h2>
            <p className="text-gray-600">إدارة تذكيرات الأدوية والمواعيد</p>
          </div>
          <button className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-semibold">
            <Plus size={20} />
            إضافة تذكير
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reminders.map((reminder) => (
            <div key={reminder.id} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                  <Bell className="text-white" size={24} />
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getTypeColor(reminder.type)}`}>
                  {getTypeLabel(reminder.type)}
                </span>
              </div>

              <h3 className="text-lg font-bold text-gray-800 mb-2">{reminder.title}</h3>
              <p className="text-sm text-gray-600 mb-4">{reminder.description}</p>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Calendar size={16} className="text-gray-400" />
                  <span>{reminder.date}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Clock size={16} className="text-gray-400" />
                  <span>{reminder.time}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
                <button className="flex-1 flex items-center justify-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-100 transition text-sm font-semibold">
                  <Edit2 size={16} />
                  تعديل
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 bg-red-50 text-red-700 px-4 py-2 rounded-lg hover:bg-red-100 transition text-sm font-semibold">
                  <Trash2 size={16} />
                  حذف
                </button>
              </div>
            </div>
          ))}
        </div>

        {reminders.length === 0 && (
          <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
            <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">لا توجد تذكيرات</h3>
            <p className="text-gray-600 mb-6">ابدأ بإضافة تذكيرات لمواعيدك وأدويتك</p>
            <button className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-semibold mx-auto">
              <Plus size={20} />
              إضافة تذكير جديد
            </button>
          </div>
        )}
      </div>
    </PatientLayout>
  );
};
