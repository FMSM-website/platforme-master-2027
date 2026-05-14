import { useState } from 'react';
import { LogOut, Save, Plus, Trash2, Edit2, Calendar, Users } from 'lucide-react';
import { departments, Department, Specialization } from './DepartmentSelection';

interface AdminDashboardProps {
  onLogout: () => void;
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [depts, setDepts] = useState<Department[]>(departments);
  const [activeTab, setActiveTab] = useState<'departments' | 'timeline'>('departments');
  const [editingDept, setEditingDept] = useState<string | null>(null);
  const [editingSpec, setEditingSpec] = useState<string | null>(null);

  const updateDepartmentEmail = (deptId: string, email: string) => {
    setDepts(depts.map(dept =>
      dept.id === deptId ? { ...dept, email } : dept
    ));
  };

  const updateSpecialization = (deptId: string, specId: string, field: keyof Specialization, value: string | number) => {
    setDepts(depts.map(dept => {
      if (dept.id === deptId) {
        return {
          ...dept,
          specializations: dept.specializations.map(spec =>
            spec.id === specId ? { ...spec, [field]: value } : spec
          )
        };
      }
      return dept;
    }));
  };

  const deleteSpecialization = (deptId: string, specId: string) => {
    if (confirm('هل أنت متأكد من حذف هذا التخصص؟')) {
      setDepts(depts.map(dept => {
        if (dept.id === deptId) {
          return {
            ...dept,
            specializations: dept.specializations.filter(spec => spec.id !== specId)
          };
        }
        return dept;
      }));
    }
  };

  const addSpecialization = (deptId: string) => {
    const newSpecId = `spec-${Date.now()}`;
    setDepts(depts.map(dept => {
      if (dept.id === deptId) {
        return {
          ...dept,
          specializations: [
            ...dept.specializations,
            {
              id: newSpecId,
              name: 'تخصص جديد',
              availableSeats: 0,
              applicants: 0
            }
          ]
        };
      }
      return dept;
    }));
    setEditingSpec(newSpecId);
  };

  const saveChanges = () => {
    // هنا يمكنك حفظ التغييرات في قاعدة بيانات أو ملف
    console.log('حفظ التغييرات:', depts);

    // لحفظ التغييرات في الكود الفعلي، يجب تحديث ملف DepartmentSelection.tsx
    const code = `export const departments: Department[] = ${JSON.stringify(depts, null, 2)};`;
    console.log('الكود المحدث:', code);

    alert('تم حفظ التغييرات بنجاح! ملاحظة: لتطبيق التغييرات بشكل دائم، يجب تحديث ملف DepartmentSelection.tsx');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-green-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">لوحة التحكم الإدارية</h1>
                <p className="text-sm text-gray-600">إدارة التخصصات والمقاعد</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={saveChanges}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all"
              >
                <Save className="w-4 h-4" />
                حفظ التغييرات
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

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('departments')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === 'departments'
                ? 'bg-white text-green-600 shadow-sm'
                : 'bg-white/50 text-gray-600 hover:bg-white'
            }`}
          >
            الأقسام والتخصصات
          </button>
          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === 'timeline'
                ? 'bg-white text-green-600 shadow-sm'
                : 'bg-white/50 text-gray-600 hover:bg-white'
            }`}
          >
            الجدول الزمني
          </button>
        </div>

        {activeTab === 'departments' && (
          <div className="space-y-6">
            {depts.map((dept) => (
              <div key={dept.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-gray-800 mb-2" dir="rtl">{dept.name}</h2>
                    <div className="flex items-center gap-2">
                      <label className="text-sm text-gray-600">البريد الإلكتروني:</label>
                      {editingDept === dept.id ? (
                        <input
                          type="email"
                          value={dept.email}
                          onChange={(e) => updateDepartmentEmail(dept.id, e.target.value)}
                          className="px-3 py-1 border border-gray-300 rounded-lg text-sm"
                          onBlur={() => setEditingDept(null)}
                          autoFocus
                        />
                      ) : (
                        <span
                          className="text-sm text-blue-600 cursor-pointer hover:underline"
                          onClick={() => setEditingDept(dept.id)}
                        >
                          {dept.email}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => addSpecialization(dept.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    إضافة تخصص
                  </button>
                </div>

                <div className="space-y-3">
                  {dept.specializations.map((spec) => (
                    <div key={spec.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                        <div>
                          <label className="text-xs text-gray-600 block mb-1" dir="rtl">اسم التخصص</label>
                          {editingSpec === spec.id ? (
                            <input
                              type="text"
                              value={spec.name}
                              onChange={(e) => updateSpecialization(dept.id, spec.id, 'name', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                              dir="rtl"
                              onBlur={() => setEditingSpec(null)}
                              autoFocus
                            />
                          ) : (
                            <div
                              className="font-medium text-gray-800 cursor-pointer hover:text-green-600"
                              onClick={() => setEditingSpec(spec.id)}
                            >
                              {spec.name}
                            </div>
                          )}
                        </div>

                        <div>
                          <label className="text-xs text-gray-600 block mb-1" dir="rtl">المقاعد المتاحة</label>
                          <input
                            type="number"
                            value={spec.availableSeats}
                            onChange={(e) => updateSpecialization(dept.id, spec.id, 'availableSeats', parseInt(e.target.value) || 0)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                            min="0"
                          />
                        </div>

                        <div>
                          <label className="text-xs text-gray-600 block mb-1" dir="rtl">عدد المتقدمين</label>
                          <input
                            type="number"
                            value={spec.applicants}
                            onChange={(e) => updateSpecialization(dept.id, spec.id, 'applicants', parseInt(e.target.value) || 0)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                            min="0"
                          />
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => setEditingSpec(spec.id)}
                            className="flex-1 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-all"
                          >
                            <Edit2 className="w-4 h-4 mx-auto" />
                          </button>
                          <button
                            onClick={() => deleteSpecialization(dept.id, spec.id)}
                            className="flex-1 px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-all"
                          >
                            <Trash2 className="w-4 h-4 mx-auto" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4" dir="rtl">تعديل الجدول الزمني</h2>
            <p className="text-gray-600 mb-4" dir="rtl">
              لتعديل الجدول الزمني، افتح ملف <code className="bg-gray-100 px-2 py-1 rounded">src/app/components/Timeline.tsx</code>
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4" dir="rtl">
              <p className="text-blue-800 text-sm">
                يمكنك تعديل التواريخ مباشرة في الكود أو سنضيف واجهة تعديل تفاعلية قريباً.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
