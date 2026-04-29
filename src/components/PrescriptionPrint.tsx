import React from 'react';

interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

interface PrescriptionPrintProps {
  patientName: string;
  patientAge: number;
  doctorName: string;
  doctorSpecialty: string;
  doctorLicense: string;
  clinicName: string;
  clinicAddress: string;
  clinicPhone: string;
  date: string;
  diagnosis: string;
  medications: Medication[];
  notes?: string;
}

export const PrescriptionPrint: React.FC<PrescriptionPrintProps> = ({
  patientName,
  patientAge,
  doctorName,
  doctorSpecialty,
  doctorLicense,
  clinicName,
  clinicAddress,
  clinicPhone,
  date,
  diagnosis,
  medications,
  notes,
}) => {
  return (
    <div className="prescription-print hidden print:block" dir="rtl">
      <style>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          .prescription-print {
            display: block !important;
            background: white;
            color: black;
            padding: 40px;
            max-width: 210mm;
            margin: 0 auto;
          }
          .prescription-header {
            border-bottom: 3px solid #00d2ff;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .prescription-logo {
            font-size: 32px;
            font-weight: bold;
            color: #00d2ff;
            margin-bottom: 10px;
          }
          .prescription-clinic-info {
            font-size: 14px;
            color: #666;
          }
          .prescription-section {
            margin-bottom: 30px;
          }
          .prescription-label {
            font-weight: bold;
            color: #333;
            margin-bottom: 8px;
            font-size: 14px;
          }
          .prescription-value {
            color: #000;
            font-size: 16px;
          }
          .medication-item {
            background: #f5f5f5;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 10px;
            border-right: 4px solid #00d2ff;
          }
          .prescription-footer {
            margin-top: 60px;
            padding-top: 20px;
            border-top: 2px solid #eee;
          }
          .signature-line {
            border-top: 2px solid #000;
            width: 200px;
            margin-top: 40px;
            text-align: center;
            padding-top: 8px;
          }
        }
      `}</style>

      <div className="prescription-header">
        <div className="prescription-logo">{clinicName}</div>
        <div className="prescription-clinic-info">
          <div>{clinicAddress}</div>
          <div>الهاتف: {clinicPhone}</div>
        </div>
      </div>

      <div className="prescription-section">
        <div className="prescription-label">تاريخ الروشتة:</div>
        <div className="prescription-value">{new Date(date).toLocaleDateString('ar-EG', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })}</div>
      </div>

      <div className="prescription-section">
        <div className="prescription-label">بيانات المريض:</div>
        <div className="prescription-value">الاسم: {patientName}</div>
        <div className="prescription-value">العمر: {patientAge} سنة</div>
      </div>

      <div className="prescription-section">
        <div className="prescription-label">التشخيص:</div>
        <div className="prescription-value">{diagnosis}</div>
      </div>

      <div className="prescription-section">
        <div className="prescription-label">الأدوية الموصوفة:</div>
        {medications.map((med, index) => (
          <div key={index} className="medication-item">
            <div style={{ fontWeight: 'bold', fontSize: '16px', marginBottom: '8px' }}>
              {index + 1}. {med.name}
            </div>
            <div style={{ fontSize: '14px', color: '#555' }}>
              الجرعة: {med.dosage} | التكرار: {med.frequency} | المدة: {med.duration}
            </div>
          </div>
        ))}
      </div>

      {notes && (
        <div className="prescription-section">
          <div className="prescription-label">ملاحظات:</div>
          <div className="prescription-value">{notes}</div>
        </div>
      )}

      <div className="prescription-footer">
        <div style={{ marginBottom: '20px' }}>
          <div className="prescription-label">بيانات الطبيب:</div>
          <div className="prescription-value">د. {doctorName}</div>
          <div className="prescription-value">{doctorSpecialty}</div>
          <div className="prescription-value">رقم الترخيص: {doctorLicense}</div>
        </div>

        <div className="signature-line">
          <div style={{ fontSize: '14px', color: '#666' }}>توقيع الطبيب</div>
        </div>
      </div>

      <div style={{
        marginTop: '40px',
        padding: '15px',
        background: '#fff9e6',
        border: '1px solid #ffd700',
        borderRadius: '8px',
        fontSize: '12px',
        color: '#666'
      }}>
        <strong>تحذير:</strong> هذه الروشتة صالحة لمدة 30 يوماً من تاريخ الإصدار. يجب استشارة الطبيب قبل تغيير أو إيقاف أي دواء.
      </div>
    </div>
  );
};

export const printPrescription = () => {
  window.print();
};
