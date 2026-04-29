import React, { useState } from 'react';
import { PatientLayout } from '../../components/PatientLayout';
import { CreditCard, Calendar, CheckCircle, Clock, XCircle, Download } from 'lucide-react';

interface Payment {
  id: string;
  doctor_name: string;
  amount: number;
  date: string;
  status: 'completed' | 'pending' | 'failed';
  description: string;
  invoice_number: string;
}

export const Payments: React.FC = () => {
  const [payments] = useState<Payment[]>([
    {
      id: '1',
      doctor_name: 'د. أحمد محمد',
      amount: 200,
      date: '2024-04-05',
      status: 'completed',
      description: 'كشف طبي - قلب وأوعية دموية',
      invoice_number: 'INV-001',
    },
    {
      id: '2',
      doctor_name: 'د. سارة علي',
      amount: 150,
      date: '2024-04-03',
      status: 'completed',
      description: 'كشف طبي - أطفال',
      invoice_number: 'INV-002',
    },
    {
      id: '3',
      doctor_name: 'د. محمد حسن',
      amount: 180,
      date: '2024-04-01',
      status: 'pending',
      description: 'كشف طبي - باطنة',
      invoice_number: 'INV-003',
    },
  ]);

  const totalPaid = payments
    .filter((p) => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalPending = payments
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0);

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'completed':
        return {
          label: 'مكتمل',
          color: 'bg-green-50 text-green-700',
          icon: CheckCircle,
        };
      case 'pending':
        return {
          label: 'قيد الانتظار',
          color: 'bg-yellow-50 text-yellow-700',
          icon: Clock,
        };
      case 'failed':
        return {
          label: 'فشل',
          color: 'bg-red-50 text-red-700',
          icon: XCircle,
        };
      default:
        return {
          label: status,
          color: 'bg-gray-50 text-gray-700',
          icon: Clock,
        };
    }
  };

  return (
    <PatientLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">المدفوعات</h2>
          <p className="text-gray-600">سجل المدفوعات والفواتير</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 rounded-xl bg-green-50 flex items-center justify-center">
                <CheckCircle size={28} className="text-green-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-800 mb-1">{totalPaid} ر.س</div>
            <div className="text-sm text-gray-600">إجمالي المدفوعات</div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 rounded-xl bg-yellow-50 flex items-center justify-center">
                <Clock size={28} className="text-yellow-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-800 mb-1">{totalPending} ر.س</div>
            <div className="text-sm text-gray-600">قيد الانتظار</div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-xl font-bold text-gray-800">سجل المدفوعات</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-right py-3 px-6 text-sm font-bold text-gray-700">رقم الفاتورة</th>
                  <th className="text-right py-3 px-6 text-sm font-bold text-gray-700">الطبيب</th>
                  <th className="text-right py-3 px-6 text-sm font-bold text-gray-700">الوصف</th>
                  <th className="text-right py-3 px-6 text-sm font-bold text-gray-700">التاريخ</th>
                  <th className="text-right py-3 px-6 text-sm font-bold text-gray-700">المبلغ</th>
                  <th className="text-right py-3 px-6 text-sm font-bold text-gray-700">الحالة</th>
                  <th className="text-center py-3 px-6 text-sm font-bold text-gray-700">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => {
                  const statusConfig = getStatusConfig(payment.status);
                  const StatusIcon = statusConfig.icon;
                  return (
                    <tr key={payment.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                      <td className="py-4 px-6 text-sm font-semibold text-gray-800">
                        {payment.invoice_number}
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-800 font-semibold">
                        {payment.doctor_name}
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-600">
                        {payment.description}
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Calendar size={14} className="text-gray-400" />
                          {payment.date}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-sm font-bold text-gray-800">
                        {payment.amount} ر.س
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${statusConfig.color}`}>
                          <StatusIcon size={14} />
                          {statusConfig.label}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-center gap-2">
                          <button className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition text-xs font-semibold">
                            <Download size={14} />
                            تحميل
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {payments.length === 0 && (
          <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
            <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">لا توجد مدفوعات</h3>
            <p className="text-gray-600">لم تقم بإجراء أي مدفوعات بعد</p>
          </div>
        )}
      </div>
    </PatientLayout>
  );
};
