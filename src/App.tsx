import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ToastProvider } from './components/Toast';
import { ProgressBar } from './components/ProgressBar';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Search } from './pages/Search';
import { DoctorProfile } from './pages/DoctorProfile';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { Approvals } from './pages/admin/Approvals';
import { Features } from './pages/admin/Features';
import { Reports } from './pages/admin/Reports';
import { ClinicsManagement } from './pages/admin/ClinicsManagement';
import { PharmaciesManagement } from './pages/admin/PharmaciesManagement';
import { LaboratoriesManagement } from './pages/admin/LaboratoriesManagement';
import { PharmaCompaniesManagement } from './pages/admin/PharmaCompaniesManagement';
import { DoctorsManagement } from './pages/admin/DoctorsManagement';
import { Settings } from './pages/admin/Settings';
import { ProfileSettings } from './pages/profile/ProfileSettings';
import { PatientDashboard } from './pages/patient/PatientDashboard';
import { Appointments } from './pages/patient/Appointments';
import { MedicalRecords } from './pages/patient/MedicalRecords';
import { Prescriptions } from './pages/patient/Prescriptions';
import { Reminders } from './pages/patient/Reminders';
import { Payments } from './pages/patient/Payments';
import { PatientWallet } from './pages/patient/PatientWallet';
import { BookAppointment } from './pages/patient/BookAppointment';
import { ClinicDashboard } from './pages/clinic/ClinicDashboard';
import { ClinicDoctors } from './pages/clinic/ClinicDoctors';
import { AddDoctor } from './pages/clinic/AddDoctor';
import { ClinicWallet } from './pages/clinic/ClinicWallet';
import { Subscription } from './pages/clinic/Subscription';
import { PublicClinicPage } from './pages/PublicClinicPage';
import { DoctorDashboard } from './pages/doctor/DoctorDashboard';
import { TodayAppointments } from './pages/doctor/TodayAppointments';
import { PatientRecord } from './pages/doctor/PatientRecord';
import { PaymentRequests } from './pages/doctor/PaymentRequests';
import { DoctorPublicPage } from './pages/DoctorPublicPage';
import { DoctorAIChatbotSettings } from './pages/doctor/DoctorAIChatbotSettings';
import { DoctorPrescriptions } from './pages/doctor/DoctorPrescriptions';
import { Notifications } from './pages/Notifications';
import { Messages } from './pages/Messages';
import { MessagingCenter } from './pages/MessagingCenter';
import { PatientMessages } from './pages/patient/PatientMessages';
import { DoctorMessages } from './pages/doctor/DoctorMessages';
import { About } from './pages/About';
import { FAQ } from './pages/FAQ';
import { Privacy } from './pages/Privacy';
import { Terms } from './pages/Terms';
import { Contact } from './pages/Contact';
import { Blog } from './pages/Blog';
import { BlogArticle } from './pages/BlogArticle';
import { NotFound } from './pages/NotFound';
import { SubscriptionsManagement } from './pages/admin/SubscriptionsManagement';
import { Wallets } from './pages/admin/Wallets';
import { ActivityLog } from './pages/admin/ActivityLog';
import { ClinicAppointments } from './pages/clinic/ClinicAppointments';
import { DoctorPatients } from './pages/doctor/DoctorPatients';
import { TreatmentAssistant } from './pages/doctor/TreatmentAssistant';
import { HealthTracker } from './pages/patient/HealthTracker';
import { ClinicAnalytics } from './pages/clinic/ClinicAnalytics';
import { ClinicRegistration } from './pages/onboarding/ClinicRegistration';
import { DoctorRegistration } from './pages/onboarding/DoctorRegistration';
import { PendingApproval } from './pages/onboarding/PendingApproval';
import { InviteRegister } from './pages/onboarding/InviteRegister';
import { InvitationsManagement } from './pages/admin/InvitationsManagement';
import { UserFeaturesManagement } from './pages/admin/UserFeaturesManagement';
import { PharmacyPublicPage } from './pages/PharmacyPublicPage';
import { LaboratoryPublicPage } from './pages/LaboratoryPublicPage';
import { PharmaCompanyPublicPage } from './pages/PharmaCompanyPublicPage';

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <ProgressBar />
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/search" element={<Search />} />
            <Route path="/doctor/:slug" element={<DoctorProfile />} />
            <Route path="/dr/:slug" element={<DoctorPublicPage />} />
            <Route path="/clinic/:slug" element={<PublicClinicPage />} />
            <Route path="/pharmacy/:id" element={<PharmacyPublicPage />} />
            <Route path="/laboratory/:id" element={<LaboratoryPublicPage />} />
            <Route path="/pharma-company/:id" element={<PharmaCompanyPublicPage />} />

            {/* Admin routes */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/dashboard" element={<Navigate to="/admin" replace />} />
            <Route path="/admin/clinics" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ClinicsManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/doctors" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DoctorsManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/pharmacies" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <PharmaciesManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/laboratories" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <LaboratoriesManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/pharma" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <PharmaCompaniesManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/pharma-companies" element={<Navigate to="/admin/pharma" replace />} />
            <Route path="/admin/subscriptions" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <SubscriptionsManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/wallets" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Wallets />
              </ProtectedRoute>
            } />
            <Route path="/admin/activity-log" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ActivityLog />
              </ProtectedRoute>
            } />
            <Route path="/admin/reports" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Reports />
              </ProtectedRoute>
            } />
            <Route path="/admin/settings" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Settings />
              </ProtectedRoute>
            } />
            <Route path="/admin/approvals" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Approvals />
              </ProtectedRoute>
            } />
            <Route path="/admin/features" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Features />
              </ProtectedRoute>
            } />
            <Route path="/admin/invitations" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <InvitationsManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/user-features" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <UserFeaturesManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/patients" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Approvals />
              </ProtectedRoute>
            } />
            <Route path="/admin/transactions" element={<Navigate to="/admin/wallets" replace />} />
            <Route path="/admin/activity" element={<Navigate to="/admin/reports" replace />} />

            {/* Clinic routes */}
            <Route path="/clinic" element={
              <ProtectedRoute allowedRoles={['clinic']}>
                <ClinicDashboard />
              </ProtectedRoute>
            } />
            <Route path="/clinic/dashboard" element={<Navigate to="/clinic" replace />} />
            <Route path="/clinic/doctors" element={
              <ProtectedRoute allowedRoles={['clinic']}>
                <ClinicDoctors />
              </ProtectedRoute>
            } />
            <Route path="/clinic/doctors/add" element={
              <ProtectedRoute allowedRoles={['clinic']}>
                <AddDoctor />
              </ProtectedRoute>
            } />
            <Route path="/clinic/appointments" element={
              <ProtectedRoute allowedRoles={['clinic']}>
                <ClinicAppointments />
              </ProtectedRoute>
            } />
            <Route path="/clinic/wallet" element={
              <ProtectedRoute allowedRoles={['clinic']}>
                <ClinicWallet />
              </ProtectedRoute>
            } />
            <Route path="/clinic/subscription" element={
              <ProtectedRoute allowedRoles={['clinic']}>
                <Subscription />
              </ProtectedRoute>
            } />
            <Route path="/clinic/analytics" element={
              <ProtectedRoute allowedRoles={['clinic']}>
                <ClinicAnalytics />
              </ProtectedRoute>
            } />
            <Route path="/clinic/settings" element={<Navigate to="/profile" replace />} />

            {/* Doctor routes */}
            <Route path="/doctor" element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <DoctorDashboard />
              </ProtectedRoute>
            } />
            <Route path="/doctor/dashboard" element={<Navigate to="/doctor" replace />} />
            <Route path="/doctor/appointments" element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <TodayAppointments />
              </ProtectedRoute>
            } />
            <Route path="/doctor/appointments/today" element={<Navigate to="/doctor/appointments" replace />} />
            <Route path="/doctor/patients" element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <DoctorPatients />
              </ProtectedRoute>
            } />
            <Route path="/doctor/patients/:id/record" element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <PatientRecord />
              </ProtectedRoute>
            } />
            <Route path="/doctor/prescriptions" element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <DoctorPrescriptions />
              </ProtectedRoute>
            } />
            <Route path="/doctor/messages" element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <DoctorMessages />
              </ProtectedRoute>
            } />
            <Route path="/doctor/ai-chatbot" element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <DoctorAIChatbotSettings />
              </ProtectedRoute>
            } />
            <Route path="/doctor/ai-bot" element={<Navigate to="/doctor/ai-chatbot" replace />} />
            <Route path="/doctor/bot-settings" element={<Navigate to="/doctor/ai-chatbot" replace />} />
            <Route path="/doctor/wallet" element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <PaymentRequests />
              </ProtectedRoute>
            } />
            <Route path="/doctor/settings" element={<Navigate to="/profile" replace />} />
            <Route path="/doctor/treatment-assistant" element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <TreatmentAssistant />
              </ProtectedRoute>
            } />

            {/* Patient routes */}
            <Route path="/patient" element={
              <ProtectedRoute allowedRoles={['patient']}>
                <PatientDashboard />
              </ProtectedRoute>
            } />
            <Route path="/patient/dashboard" element={<Navigate to="/patient" replace />} />
            <Route path="/patient/appointments" element={
              <ProtectedRoute allowedRoles={['patient']}>
                <Appointments />
              </ProtectedRoute>
            } />
            <Route path="/patient/messages" element={
              <ProtectedRoute allowedRoles={['patient']}>
                <PatientMessages />
              </ProtectedRoute>
            } />
            <Route path="/patient/medical-record" element={
              <ProtectedRoute allowedRoles={['patient']}>
                <MedicalRecords />
              </ProtectedRoute>
            } />
            <Route path="/patient/records" element={<Navigate to="/patient/medical-record" replace />} />
            <Route path="/patient/reminders" element={
              <ProtectedRoute allowedRoles={['patient']}>
                <Reminders />
              </ProtectedRoute>
            } />
            <Route path="/patient/prescriptions" element={
              <ProtectedRoute allowedRoles={['patient']}>
                <Prescriptions />
              </ProtectedRoute>
            } />
            <Route path="/patient/book" element={
              <ProtectedRoute allowedRoles={['patient']}>
                <BookAppointment />
              </ProtectedRoute>
            } />
            <Route path="/patient/payments" element={
              <ProtectedRoute allowedRoles={['patient']}>
                <Payments />
              </ProtectedRoute>
            } />
            <Route path="/patient/wallet" element={
              <ProtectedRoute allowedRoles={['patient']}>
                <PatientWallet />
              </ProtectedRoute>
            } />
            <Route path="/patient/health-tracker" element={
              <ProtectedRoute allowedRoles={['patient']}>
                <HealthTracker />
              </ProtectedRoute>
            } />
            <Route path="/patient/profile" element={<Navigate to="/profile" replace />} />
            <Route path="/patient/settings" element={<Navigate to="/profile" replace />} />

            {/* Shared routes */}
            <Route path="/profile" element={
              <ProtectedRoute allowedRoles={['admin', 'clinic', 'doctor', 'patient']}>
                <ProfileSettings />
              </ProtectedRoute>
            } />
            <Route path="/profile/settings" element={<Navigate to="/profile" replace />} />

            <Route path="/notifications" element={
              <ProtectedRoute allowedRoles={['admin', 'clinic', 'doctor', 'patient']}>
                <Notifications />
              </ProtectedRoute>
            } />
            <Route path="/messages" element={
              <ProtectedRoute allowedRoles={['admin', 'clinic', 'doctor', 'patient']}>
                <Messages />
              </ProtectedRoute>
            } />
            <Route path="/messaging" element={
              <ProtectedRoute allowedRoles={['admin', 'clinic', 'doctor', 'patient']}>
                <MessagingCenter />
              </ProtectedRoute>
            } />
            <Route path="/admin/messaging" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <MessagingCenter />
              </ProtectedRoute>
            } />

            {/* Public invitation registration route */}
            <Route path="/invite/:token" element={<InviteRegister />} />

            {/* Onboarding / Registration wizard routes */}
            <Route path="/clinic/register" element={
              <ProtectedRoute allowedRoles={['clinic']}>
                <ClinicRegistration />
              </ProtectedRoute>
            } />
            <Route path="/clinic/pending" element={
              <ProtectedRoute allowedRoles={['clinic']}>
                <PendingApproval />
              </ProtectedRoute>
            } />
            <Route path="/doctor/register" element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <DoctorRegistration />
              </ProtectedRoute>
            } />
            <Route path="/doctor/pending" element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <PendingApproval />
              </ProtectedRoute>
            } />

            {/* Info pages */}
            <Route path="/about" element={<About />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:id" element={<BlogArticle />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
