import { useState } from 'react';
import { Users, FileText, Award, Clock } from 'lucide-react';
import { Toaster } from 'sonner';
import Header from './components/Header';
import StatsCard from './components/StatsCard';
import ApplicationForm from './components/ApplicationForm';
import Timeline from './components/Timeline';
import DepartmentSelection, { Department, departments } from './components/DepartmentSelection';
import SpecializationStats from './components/SpecializationStats';
import AdminLogin from './components/AdminLogin';
import DepartmentDashboard from './components/DepartmentDashboard';
import { authenticateDepartment, DepartmentAdmin } from './components/DepartmentAuth';
// وأضيفي مساراً أو زراً يؤدي إليه

type AppMode = 'public' | 'department-admin' | 'login';

export default function App() {
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [appMode, setAppMode] = useState<AppMode>('public');
  const [loggedInAdmin, setLoggedInAdmin] = useState<DepartmentAdmin | null>(null);

  const totalSeats = departments.reduce((sum, dept) =>
    sum + dept.specializations.reduce((s, spec) => s + spec.availableSeats, 0), 0
  );

  const totalApplicants = departments.reduce((sum, dept) =>
    sum + dept.specializations.reduce((s, spec) => s + spec.applicants, 0), 0
  );

  const daysRemaining = Math.floor((new Date('2026-06-30').getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

  const handleLogin = (username: string, password: string): DepartmentAdmin | null => {
    const admin = authenticateDepartment(username, password);
    if (admin) {
      setLoggedInAdmin(admin);
      setAppMode('department-admin');
      return admin;
    }
    return null;
  };

  const handleLogout = () => {
    setLoggedInAdmin(null);
    setAppMode('public');
  };

  const showLoginPage = () => {
    setAppMode('login');
  };

  // عرض صفحة تسجيل الدخول
  if (appMode === 'login' && !loggedInAdmin) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  // عرض لوحة التحكم للقسم
  if (appMode === 'department-admin' && loggedInAdmin) {
    return <DepartmentDashboard admin={loggedInAdmin} onLogout={handleLogout} />;
  }

  // عرض المنصة العامة
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-green-50">
      <Toaster position="top-center" richColors />
      <Header onAdminClick={showLoginPage} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="إجمالي المترشحين"
            value={totalApplicants.toString()}
            icon={Users}
            gradient="bg-gradient-to-br from-green-500 to-emerald-600"
          />
          <StatsCard
            title="الطلبات المقدمة"
            value={totalApplicants.toString()}
            icon={FileText}
            gradient="bg-gradient-to-br from-orange-500 to-amber-600"
          />
          <StatsCard
            title="المقاعد المتاحة"
            value={totalSeats.toString()}
            icon={Award}
            gradient="bg-gradient-to-br from-blue-500 to-cyan-600"
          />
          <StatsCard
            title="أيام متبقية"
            value={daysRemaining > 0 ? daysRemaining.toString() : '0'}
            icon={Clock}
            gradient="bg-gradient-to-br from-purple-500 to-pink-600"
          />
        </div>

        {!selectedDepartment ? (
          <div className="mb-8">
            <DepartmentSelection onSelectDepartment={setSelectedDepartment} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <ApplicationForm
                department={selectedDepartment}
                onBack={() => setSelectedDepartment(null)}
              />
            </div>
            <div className="lg:col-span-1 space-y-6">
              <SpecializationStats specializations={selectedDepartment.specializations} />
              <Timeline />
            </div>
          </div>
        )}

        <footer className="mt-12 text-center text-gray-600 text-sm pb-8">
          <p dir="rtl">© 2026 جامعة قاصدي مرباح ورقلة - جميع الحقوق محفوظة</p>
        </footer>
      </main>
    </div>
  );
}