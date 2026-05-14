import { useState, useEffect } from 'react';
import { LogOut, Download, FileSpreadsheet, Users, Clock, CheckCircle, XCircle, Filter } from 'lucide-react';
import { DepartmentAdmin } from './DepartmentAuth';
import { ApplicationSubmission, getApplicationsByDepartment, getDepartmentStats } from './ApplicationService';
import * as XLSX from 'xlsx';

interface DepartmentDashboardProps {
  admin: DepartmentAdmin;
  onLogout: () => void;
}

export default function DepartmentDashboard({ admin, onLogout }: DepartmentDashboardProps) {
  const [applications, setApplications] = useState<ApplicationSubmission[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    reviewed: 0,
    accepted: 0,
    rejected: 0,
  });
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    loadApplications();
  }, [admin.departmentId]);

  const loadApplications = async () => {
    setLoading(true);
    try {
      const apps = await getApplicationsByDepartment(admin.departmentId);
      setApplications(apps);

      const departmentStats = await getDepartmentStats(admin.departmentId);
      setStats(departmentStats);
    } catch (error) {
      console.error('خطأ في تحميل الطلبات:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadAsExcel = () => {
    const data = filteredApplications.map((app, index) => ({
      '#': index + 1,
      'التاريخ': new Date(app.submissionDate).toLocaleDateString('ar-DZ'),
      'الفئة': app.category,
      'رقم التسجيل': app.registrationNumber || app.firstName + ' ' + app.lastName,
      'رقم البكالوريا': app.bacNumber || app.bacYear,
      'البريد': app.email || '-',
      'الهاتف': app.phone || '-',
      'التخصص المرغوب': app.desiredMaster || app.preferences?.join(', ') || '-',
      'الحالة': app.status === 'pending' ? 'قيد المراجعة' :
                app.status === 'accepted' ? 'مقبول' :
                app.status === 'rejected' ? 'مرفوض' : 'تمت المراجعة',
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'الطلبات');

    XLSX.writeFile(workbook, `${admin.departmentName}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const downloadAsCSV = () => {
    const data = filteredApplications.map((app, index) => ({
      '#': index + 1,
      'التاريخ': new Date(app.submissionDate).toLocaleDateString('ar-DZ'),
      'الفئة': app.category,
      'رقم التسجيل': app.registrationNumber || app.firstName + ' ' + app.lastName,
      'رقم البكالوريا': app.bacNumber || app.bacYear,
      'البريد': app.email || '-',
      'الهاتف': app.phone || '-',
      'التخصص المرغوب': app.desiredMaster || app.preferences?.join(', ') || '-',
      'الحالة': app.status === 'pending' ? 'قيد المراجعة' :
                app.status === 'accepted' ? 'مقبول' :
                app.status === 'rejected' ? 'مرفوض' : 'تمت المراجعة',
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const csv = XLSX.utils.sheet_to_csv(worksheet);

    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${admin.departmentName}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const filteredApplications = filterStatus === 'all'
    ? applications
    : applications.filter(app => app.status === filterStatus);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-green-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800" dir="rtl">{admin.departmentName}</h1>
              <p className="text-sm text-gray-600" dir="rtl">لوحة تحكم رئيس القسم</p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={loadApplications}
                className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-all text-sm"
              >
                تحديث
              </button>
              <button
                onClick={onLogout}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all"
              >
                <LogOut className="w-4 h-4" />
                تسجيل الخروج
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* الإحصائيات */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-right" dir="rtl">
                <p className="text-gray-600 text-sm">إجمالي الطلبات</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{stats.total}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-right" dir="rtl">
                <p className="text-gray-600 text-sm">قيد المراجعة</p>
                <p className="text-3xl font-bold text-orange-600 mt-1">{stats.pending}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-right" dir="rtl">
                <p className="text-gray-600 text-sm">مقبول</p>
                <p className="text-3xl font-bold text-green-600 mt-1">{stats.accepted}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-right" dir="rtl">
                <p className="text-gray-600 text-sm">مرفوض</p>
                <p className="text-3xl font-bold text-red-600 mt-1">{stats.rejected}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-lg">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* أدوات التحكم */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-3">
              <Filter className="w-5 h-5 text-gray-600" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                dir="rtl"
              >
                <option value="all">جميع الطلبات ({stats.total})</option>
                <option value="pending">قيد المراجعة ({stats.pending})</option>
                <option value="accepted">مقبول ({stats.accepted})</option>
                <option value="rejected">مرفوض ({stats.rejected})</option>
              </select>
            </div>

            <div className="flex gap-3">
              <button
                onClick={downloadAsExcel}
                className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all shadow-md"
              >
                <Download className="w-4 h-4" />
                تنزيل Excel
              </button>
              <button
                onClick={downloadAsCSV}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all shadow-md"
              >
                <FileSpreadsheet className="w-4 h-4" />
                تنزيل CSV
              </button>
            </div>
          </div>
        </div>

        {/* قائمة الطلبات */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800" dir="rtl">
              طلبات الترشح ({filteredApplications.length})
            </h2>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
              <p className="text-gray-600 mt-4">جاري التحميل...</p>
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">لا توجد طلبات حالياً</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">#</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">التاريخ</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الفئة</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">المترشح</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">التخصص المرغوب</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الاتصال</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الحالة</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredApplications.map((app, index) => (
                    <tr key={app.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{index + 1}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(app.submissionDate).toLocaleDateString('ar-DZ')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600" dir="rtl">
                        {app.category}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900" dir="rtl">
                        {app.registrationNumber || `${app.firstName} ${app.lastName}`}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600" dir="rtl">
                        {app.desiredMaster || app.preferences?.join(', ') || '-'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {app.email || app.phone || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          app.status === 'pending' ? 'bg-orange-100 text-orange-800' :
                          app.status === 'accepted' ? 'bg-green-100 text-green-800' :
                          app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {app.status === 'pending' ? 'قيد المراجعة' :
                           app.status === 'accepted' ? 'مقبول' :
                           app.status === 'rejected' ? 'مرفوض' : 'تمت المراجعة'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
