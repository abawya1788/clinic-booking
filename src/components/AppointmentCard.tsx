import React from 'react';
import { Calendar, Clock, MapPin, User, DollarSign } from 'lucide-react';

interface AppointmentCardProps {
  doctorName: string;
  specialty: string;
  clinicName: string;
  address?: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  fee: number;
  onCancel?: () => void;
  onStatusUpdate?: () => void;
}

export const AppointmentCard: React.FC<AppointmentCardProps> = ({
  doctorName,
  specialty,
  clinicName,
  address,
  date,
  time,
  status,
  fee,
  onCancel,
  onStatusUpdate,
}) => {
  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusLabel = (status: string) => {
    const labels: { [key: string]: string } = {
      pending: 'منتظر',
      confirmed: 'مؤكد',
      completed: 'مكتمل',
      cancelled: 'ملغى',
    };
    return labels[status] || status;
  };

  const appointmentDate = new Date(date);
  const formattedDate = appointmentDate.toLocaleDateString('ar-EG', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow border border-gray-200" dir="rtl">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <User className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-bold text-gray-900">{doctorName}</h3>
            </div>
            <p className="text-blue-600 font-medium mb-1">{specialty}</p>
            <p className="text-sm text-gray-600">{clinicName}</p>
            {address && (
              <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>{address}</span>
              </div>
            )}
          </div>
          <span className={`text-xs px-3 py-1 rounded-full font-medium whitespace-nowrap ${getStatusColor(status)}`}>
            {getStatusLabel(status)}
          </span>
        </div>

        <div className="border-t border-gray-200 pt-4 mb-4 grid grid-cols-3 gap-4">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="w-4 h-4 text-gray-500" />
            <div>
              <p className="text-xs text-gray-600">التاريخ</p>
              <p className="font-medium text-gray-900">{formattedDate}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-gray-500" />
            <div>
              <p className="text-xs text-gray-600">الوقت</p>
              <p className="font-medium text-gray-900">{time}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <DollarSign className="w-4 h-4 text-gray-500" />
            <div>
              <p className="text-xs text-gray-600">السعر</p>
              <p className="font-medium text-gray-900">{fee} ج.م</p>
            </div>
          </div>
        </div>

        {(onCancel || onStatusUpdate) && (
          <div className="flex gap-2 mt-4">
            {onStatusUpdate && (
              <button
                onClick={onStatusUpdate}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 rounded transition"
              >
                تحديث الحالة
              </button>
            )}
            {onCancel && (
              <button
                onClick={onCancel}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white text-sm font-medium py-2 rounded transition"
              >
                إلغاء
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
