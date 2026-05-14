// ============================================================
// ApplicationForm.tsx — محدَّث ليعمل مع REST API
// فقط الجزء المتعلق بـ Firebase تغيّر، الواجهة كما هي
// ============================================================

import { useState } from 'react';
import { Upload, Check, X, AlertCircle, GripVertical, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { Department } from './DepartmentSelection';
import { toast } from 'sonner';
import { pushToFirebase } from './firebaseConfig';

type CandidateCategory = 'new-ouargla' | 'previous-ouargla' | 'new-external' | 'previous-external' | 'classic';

interface NewStudentFormData {
  fullName: string;      // ← أضيفي هذا هنا (السطر 16 الجديد)
  registrationNumber: string;
  bacNumber: string;
  preferences: string[];
}

interface OtherCategoryFormData {
 
  registrationNumber: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  birthPlace: string;
  bacYear: string;
  email: string;
  phone: string;
  licenseUniversity: string;
  licenseSpecialization: string;
  semester1: string;
  semester2: string;
  semester3: string;
  semester4: string;
  semester5: string;
  semester6: string;
  year1: string;
  year2: string;
  year3: string;
  year4: string;
  year5: string;
  department: string;
  desiredMaster: string;
}

const categories = [
  {
    id: 'new-ouargla' as const,
    title: 'طلبة ورقلة الجدد',
    subtitle: 'خريجو السنة الحالية',
    badge: 'فئة 80%',
    badgeColor: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
  },
  {
    id: 'previous-ouargla' as const,
    title: 'طلبة ورقلة السابقين',
    subtitle: 'خريجو السنوات الماضية',
    badge: '',
    badgeColor: '',
  },
  {
    id: 'new-external' as const,
    title: 'خارج الجامعة (جدد)',
    subtitle: 'خريجو الجامعات الأخرى حديثاً',
    badge: '',
    badgeColor: '',
  },
  {
    id: 'previous-external' as const,
    title: 'خارج الجامعة (سابقين)',
    subtitle: 'خريجو الجامعات الأخرى سابقاً',
    badge: '',
    badgeColor: '',
  },
  {
    id: 'classic' as const,
    title: 'النظام الكلاسيكي',
    subtitle: 'جميع الجامعات - النظام القديم',
    badge: '',
    badgeColor: '',
  },
];

interface ApplicationFormProps {
  department: Department;
  onBack: () => void;
}

const emptyOtherForm: OtherCategoryFormData = {
  registrationNumber: '',
  firstName: '',
  lastName: '',
  birthDate: '',
  birthPlace: '',
  bacYear: '',
  email: '',
  phone: '',
  licenseUniversity: '',
  licenseSpecialization: '',
  semester1: '',
  semester2: '',
  semester3: '',
  semester4: '',
  semester5: '',
  semester6: '',
  year1: '',
  year2: '',
  year3: '',
  year4: '',
  year5: '',
  department: '',
  desiredMaster: '',
};

export default function ApplicationForm({ department, onBack }: ApplicationFormProps) {
  const [selectedCategory, setSelectedCategory] = useState<CandidateCategory | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [newStudentForm, setNewStudentForm] = useState<NewStudentFormData>({
    fullName: '',           // ← أضيفي هذا هنا (السطر 123 الجديد)
    registrationNumber: '',
    bacNumber: '',
    preferences: [],
  });

  const [otherCategoryForm, setOtherCategoryForm] = useState<OtherCategoryFormData>(emptyOtherForm);

  const [files, setFiles] = useState<{
    bacTranscript?: File;
    licenseDocument?: File;
    transcripts?: File;
  }>({});

  const isClassic = selectedCategory === 'classic';

  const handleNewStudentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewStudentForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleOtherCategoryChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setOtherCategoryForm((prev) => ({ ...prev, [name]: value }));
  };

  const addPreference = (master: string) => {
    if (!newStudentForm.preferences.includes(master)) {
      setNewStudentForm((prev) => ({
        ...prev,
        preferences: [...prev.preferences, master],
      }));
    }
  };

  const removePreference = (master: string) => {
    setNewStudentForm((prev) => ({
      ...prev,
      preferences: prev.preferences.filter((p) => p !== master),
    }));
  };

  const movePreference = (index: number, direction: 'up' | 'down') => {
    const newPreferences = [...newStudentForm.preferences];
    if (direction === 'up' && index > 0) {
      [newPreferences[index], newPreferences[index - 1]] = [newPreferences[index - 1], newPreferences[index]];
    } else if (direction === 'down' && index < newPreferences.length - 1) {
      [newPreferences[index], newPreferences[index + 1]] = [newPreferences[index + 1], newPreferences[index]];
    }
    setNewStudentForm((prev) => ({ ...prev, preferences: newPreferences }));
  };

  const handleFileUpload = (type: 'bacTranscript' | 'licenseDocument' | 'transcripts', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      const maxSizes = {
        bacTranscript: 1024 * 1024,
        licenseDocument: 500 * 1024,
        transcripts: 1.5 * 1024 * 1024,
      };
      if (file.size <= maxSizes[type]) {
        setFiles((prev) => ({ ...prev, [type]: file }));
      } else {
        alert(`حجم الملف يتجاوز الحد المسموح`);
      }
    }
  };

  const removeFile = (type: 'bacTranscript' | 'licenseDocument' | 'transcripts') => {
    setFiles((prev) => {
      const newFiles = { ...prev };
      delete newFiles[type];
      return newFiles;
    });
  };

  const getCategoryLabel = (cat: CandidateCategory) => {
    return categories.find((c) => c.id === cat)?.title ?? cat;
  };

  // ─── دالة الإرسال المحدَّثة ───────────────────────────────
  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // بناء كائن البيانات
      const applicationData: any = {
        department: department.name,
        departmentId: department.id, // ← مهم: معرف القسم
        category: selectedCategory ? getCategoryLabel(selectedCategory) : '',
        submittedAt: new Date().toISOString(),
        status: 'pending',
      };

      if (selectedCategory === 'new-ouargla') {
        applicationData.registrationNumber = newStudentForm.registrationNumber;
        applicationData.bacNumber = newStudentForm.bacNumber;
        applicationData.preferences = newStudentForm.preferences;
      } else {
        applicationData.registrationNumber = otherCategoryForm.registrationNumber;
        applicationData.firstName = otherCategoryForm.firstName;
        applicationData.lastName = otherCategoryForm.lastName;
        applicationData.birthDate = otherCategoryForm.birthDate;
        applicationData.birthPlace = otherCategoryForm.birthPlace;
        applicationData.bacYear = otherCategoryForm.bacYear;
        applicationData.email = otherCategoryForm.email;
        applicationData.phone = otherCategoryForm.phone;
        applicationData.licenseUniversity = otherCategoryForm.licenseUniversity;
        applicationData.licenseSpecialization = otherCategoryForm.licenseSpecialization;
        applicationData.desiredMaster = otherCategoryForm.desiredMaster;

        // أسماء الملفات فقط (لا يمكن رفع ملفات لـ Realtime DB)
        applicationData.uploadedFiles = {
          bacTranscript: files.bacTranscript?.name ?? null,
          licenseDocument: files.licenseDocument?.name ?? null,
          transcripts: files.transcripts?.name ?? null,
        };

        if (isClassic) {
          applicationData.years = {
            year1: otherCategoryForm.year1,
            year2: otherCategoryForm.year2,
            year3: otherCategoryForm.year3,
            year4: otherCategoryForm.year4,
            year5: otherCategoryForm.year5,
          };
        } else {
          applicationData.semesters = {
            semester1: otherCategoryForm.semester1,
            semester2: otherCategoryForm.semester2,
            semester3: otherCategoryForm.semester3,
            semester4: otherCategoryForm.semester4,
            semester5: otherCategoryForm.semester5,
            semester6: otherCategoryForm.semester6,
          };
        }
      }

      // ── حفظ في Firebase تحت مسار القسم ──
      await pushToFirebase(`applications/${department.id}`, applicationData);

      // ── عرض رسالة نجاح للطالب ──
      toast.success(
        <div className="flex items-start gap-3" dir="rtl">
          <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
          <div>
            <p className="font-semibold text-green-800">تم استلام طلبك بنجاح!</p>
            <p className="text-sm text-green-700 mt-1">
              تم حفظ طلبك في منصة {department.name}
            </p>
            <p className="text-xs text-green-600 mt-2">
              سيتم مراجعته من قبل رئيس القسم وإعلامك بالنتيجة قريباً
            </p>
          </div>
        </div>,
        {
          duration: 6000,
          style: {
            background: '#f0fdf4',
            border: '1px solid #86efac',
          },
        }
      );

      // ── إعادة تعيين النموذج ──
      if (selectedCategory === 'new-ouargla') {
        setNewStudentForm({
          fullName: '',
          registrationNumber: '',
          bacNumber: '',
          preferences: []
        });
      } else {
        setOtherCategoryForm(emptyOtherForm);
        setFiles({});
      }

      // العودة للصفحة الرئيسية بعد 3 ثواني
      setTimeout(() => {
        onBack();
      }, 3000);

    } catch (error) {
      console.error('خطأ في العملية:', error);
      toast.error('حدث خطأ غير متوقع', {
        description: 'يرجى التحقق من الاتصال بالإنترنت والمحاولة مرة أخرى',
        duration: 5000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const availableMasters = department.specializations.map((spec) => spec.name);

  // ─── عرض اختيار الفئة ────────────────────────────────────
  if (!selectedCategory) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          العودة لاختيار القسم
        </button>

        <h2 className="mb-2 text-2xl font-semibold text-gray-800">اختر فئة الترشح</h2>
        <p className="text-gray-600 mb-6 text-sm" dir="rtl">
          اختر الفئة المناسبة لك لبدء عملية الترشح في {department.name}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className="bg-gray-50 p-6 rounded-xl border-2 border-gray-200 hover:border-green-400 hover:bg-green-50 transition-all text-right group"
              dir="rtl"
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-gray-800 group-hover:text-green-600 transition-colors font-medium">
                  {category.title}
                </h3>
                {category.badge && (
                  <span className={`text-xs px-2 py-1 rounded-full border ${category.badgeColor}`}>
                    {category.badge}
                  </span>
                )}
              </div>
              <p className="text-gray-600 text-sm">{category.subtitle}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ─── النماذج (كما هي بدون تغيير في الواجهة) ──────────────
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">
            {selectedCategory === 'new-ouargla' ? 'نموذج الترشح - طلبة ورقلة الجدد' : 'نموذج الترشح'}
          </h2>
          <p className="text-sm text-gray-600 mt-1" dir="rtl">{department.name}</p>
        </div>
        <button
          onClick={() => setSelectedCategory(null)}
          className="text-gray-600 hover:text-gray-800 text-sm px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-all"
        >
          تغيير الفئة
        </button>
      </div>

      {selectedCategory === 'new-ouargla' ? (
        <div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6" dir="rtl">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-green-700 text-sm">
                  بالنسبة للطلبة الجدد، يكفي إدخال رقم التسجيل ورقم البكالوريا.
                </p>
                <p className="text-green-600 text-xs mt-1">تحميل الوثائق غير إجباري لهذه الفئة</p>
              </div>
            </div>
          </div>

         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
    {/* 1. الحقل الأول: الاسم واللقب (على اليمين) */}
    <div>
      <label className="block mb-2 text-gray-700 font-medium">الاسم واللقب <span className="text-red-500">*</span></label>
      <input 
        type="text" 
        name="fullName" 
        value={newStudentForm.fullName} 
        onChange={handleNewStudentChange}
        className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-300 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
        placeholder="أدخل الاسم واللقب" 
        dir="rtl" 
      />
    </div>

    {/* 2. الحقل الثاني: رقم البكالوريا (الآن أصبح في الوسط) */}
    <div>
      <label className="block mb-2 text-gray-700 font-medium">رقم البكالوريا <span className="text-red-500">*</span></label>
      <input 
        type="text" 
        name="bacNumber" 
        value={newStudentForm.bacNumber}
        onChange={handleNewStudentChange}
        className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-300 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
        placeholder="أدخل رقم البكالوريا" 
        dir="rtl" 
      />
    </div>

    {/* 3. الحقل الثالث: رقم التسجيل (على اليسار) */}
    <div>
      <label className="block mb-2 text-gray-700 font-medium">رقم التسجيل <span className="text-red-500">*</span></label>
      <input 
        type="text" 
        name="registrationNumber" 
        value={newStudentForm.registrationNumber}
        onChange={handleNewStudentChange}
        className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-300 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
        placeholder="أدخل رقم التسجيل" 
        dir="rtl" 
      />
    </div>
 </div>
         
          <button onClick={handleSubmit} disabled={isSubmitting}
            className="w-full md:w-auto px-8 py-4 rounded-lg bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-medium transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
            {isSubmitting ? <><Loader2 className="w-5 h-5 animate-spin" />جاري الإرسال...</> : `إرسال الطلب إلى ${department.email}`}
          </button>
        </div>
      ) : (
        /* ─── نموذج الفئات الأخرى ─── */
        <div>
          <div className="mb-8">
            <h3 className="mb-4 text-lg font-semibold text-gray-800" dir="rtl">البيانات الشخصية</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { id: 'registrationNumber', label: 'رقم التسجيل', required: true, type: 'text', placeholder: 'أدخل رقم التسجيل' },
                { id: 'firstName', label: 'الاسم', required: true, type: 'text', placeholder: 'الاسم الشخصي' },
                { id: 'lastName', label: 'اللقب', required: true, type: 'text', placeholder: 'اللقب العائلي' },
                { id: 'birthDate', label: 'تاريخ الميلاد', required: true, type: 'date', placeholder: '' },
                { id: 'birthPlace', label: 'مكان الميلاد', required: false, type: 'text', placeholder: 'مكان الميلاد' },
                { id: 'bacYear', label: 'سنة البكالوريا', required: false, type: 'text', placeholder: 'مثال: 2022' },
                { id: 'email', label: 'البريد الإلكتروني', required: false, type: 'email', placeholder: 'example@email.com' },
                { id: 'phone', label: 'رقم الهاتف', required: false, type: 'tel', placeholder: '05XXXXXXXX' },
              ].map(({ id, label, required, type, placeholder }) => (
                <div key={id}>
                  <label className="block mb-2 text-green-700 font-medium">
                    {label} {required && <span className="text-red-500">*</span>}
                  </label>
                  <input type={type} name={id}
                    value={otherCategoryForm[id as keyof OtherCategoryFormData] as string}
                    onChange={handleOtherCategoryChange} placeholder={placeholder} dir="rtl"
                    className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-300 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all" />
                </div>
              ))}
            </div>
          </div>

          <div className="mb-8">
            <h3 className="mb-4 text-lg font-semibold text-gray-800" dir="rtl">البيانات الأكاديمية</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block mb-2 text-green-700 font-medium">جامعة شهادة الليسانس</label>
                <input type="text" name="licenseUniversity" value={otherCategoryForm.licenseUniversity}
                  onChange={handleOtherCategoryChange} placeholder="جامعة قاصدي مرباح - ورقلة" dir="rtl"
                  className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-300 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all" />
              </div>
              <div>
                <label className="block mb-2 text-green-700 font-medium">تخصص الليسانس <span className="text-red-500">*</span></label>
                <input type="text" name="licenseSpecialization" value={otherCategoryForm.licenseSpecialization}
                  onChange={handleOtherCategoryChange} placeholder="التخصص في الليسانس" dir="rtl"
                  className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-300 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all" />
              </div>
            </div>

            {isClassic ? (
              <>
                <p className="text-green-700 font-medium mb-4" dir="rtl">معدلات السنوات (النظام الكلاسيكي)</p>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {[1,2,3,4,5].map((yr) => (
                    <div key={yr}>
                      <label className="block mb-2 text-green-700 text-sm font-medium">السنة {yr} <span className="text-red-500">*</span></label>
                      <input type="text" name={`year${yr}`}
                        value={otherCategoryForm[`year${yr}` as keyof OtherCategoryFormData] as string}
                        onChange={handleOtherCategoryChange} placeholder="0.00"
                        className="w-full px-3 py-2 rounded-lg bg-gray-50 border border-gray-300 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all text-center" />
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="text-green-700 font-medium mb-4" dir="rtl">معدلات السداسيات</p>
                <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                  {[1,2,3,4,5,6].map((sem) => (
                    <div key={sem}>
                      <label className="block mb-2 text-green-700 text-sm font-medium">السداسي {sem} <span className="text-red-500">*</span></label>
                      <input type="text" name={`semester${sem}`}
                        value={otherCategoryForm[`semester${sem}` as keyof OtherCategoryFormData] as string}
                        onChange={handleOtherCategoryChange} placeholder="0.00"
                        className="w-full px-3 py-2 rounded-lg bg-gray-50 border border-gray-300 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all text-center" />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="mb-8">
            <h3 className="mb-4 text-lg font-semibold text-gray-800" dir="rtl">اختيار التخصص</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block mb-2 text-green-700 font-medium">القسم المختار</label>
                <div className="w-full px-4 py-3 rounded-lg bg-gray-100 border border-gray-200 text-gray-600 cursor-not-allowed" dir="rtl">
                  {department.name}
                </div>
              </div>
              <div>
                <label className="block mb-2 text-green-700 font-medium">التخصص المطلوب <span className="text-red-500">*</span></label>
                <select name="desiredMaster" value={otherCategoryForm.desiredMaster}
                  onChange={handleOtherCategoryChange} dir="rtl"
                  className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-300 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all">
                  <option value="">-- اختر التخصص --</option>
                  {availableMasters.map((master) => (
                    <option key={master} value={master}>{master}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4" dir="rtl">
              <h3 className="text-lg font-semibold text-gray-800">تحميل الوثائق المطلوبة</h3>
              <span className="text-red-500">*</span>
            </div>
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6" dir="rtl">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <p className="text-orange-700 text-sm">
                  PDF فقط | كشف الباكالوريا 1 ميجا | شهادة الليسانس 500 ك.ب | كشوف النقاط 1.5 ميجا
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {([
                { type: 'bacTranscript' as const, label: 'كشف نقاط الباكالوريا', size: '1 ميجا' },
                { type: 'licenseDocument' as const, label: 'شهادة الليسانس', size: '500 ك.ب' },
                { type: 'transcripts' as const, label: 'كشوف نقاط سنوات الليسانس', size: '1.5 ميجا' },
              ]).map(({ type, label, size }) => (
                <div key={type} className="bg-gray-50 p-4 rounded-xl border-2 border-gray-200 hover:border-blue-300 transition-colors">
                  {!files[type] ? (
                    <label className="cursor-pointer block">
                      <input type="file" accept="application/pdf" onChange={(e) => handleFileUpload(type, e)} className="hidden" />
                      <div className="flex flex-col items-center justify-center py-6 text-center">
                        <Upload className="w-8 h-8 mb-2 text-blue-500" />
                        <span className="text-sm text-gray-700 font-medium" dir="rtl">{label}</span>
                        <span className="text-xs text-gray-500 mt-1" dir="rtl">حد أقصى: {size}</span>
                        <span className="text-xs text-gray-400 mt-1">PDF فقط</span>
                      </div>
                    </label>
                  ) : (
                    <div className="py-2">
                      <div className="flex items-center justify-between mb-2">
                        <Check className="w-5 h-5 text-green-500" />
                        <button onClick={() => removeFile(type)} className="p-1 hover:bg-red-100 rounded">
                          <X className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                      <p className="text-xs text-gray-500 truncate">{files[type]!.name}</p>
                      <p className="text-xs text-gray-400 mt-1">{(files[type]!.size / 1024).toFixed(1)} ك.ب</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <button onClick={handleSubmit} disabled={isSubmitting}
            className="w-full md:w-auto px-8 py-4 rounded-lg bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-medium transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
            {isSubmitting ? <><Loader2 className="w-5 h-5 animate-spin" />جاري الإرسال...</> : `إرسال الطلب إلى ${department.email}`}
          </button>
        </div>
      )}
    </div>
  );
}
