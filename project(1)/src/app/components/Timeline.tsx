import { Calendar, FileCheck, UserCheck, Award } from 'lucide-react';

interface TimelineItem {
  id: number;
  title: string;
  date: string;
  description: string;
  status: 'completed' | 'current' | 'upcoming';
  icon: React.ElementType;
}

const timelineData: TimelineItem[] = [
  {
    id: 1,
    title: 'فتح التسجيلات',
    date: '01 يونيو 2026',
    description: 'بداية استقبال طلبات الترشح للماستر',
    status: 'completed',
    icon: Calendar,
  },
  {
    id: 2,
    title: 'إغلاق التسجيلات',
    date: '30 يونيو 2026',
    description: 'آخر موعد لإيداع ملفات الترشح',
    status: 'current',
    icon: FileCheck,
  },
  {
    id: 3,
    title: 'الفرز الأولي',
    date: '15 يوليو 2026',
    description: 'دراسة الملفات والفرز الأولي للمترشحين',
    status: 'upcoming',
    icon: UserCheck,
  },
  {
    id: 4,
    title: 'إعلان النتائج',
    date: '01 أغسطس 2026',
    description: 'نشر القائمة النهائية للمقبولين',
    status: 'upcoming',
    icon: Award,
  },
];

export default function Timeline() {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
      <h2 className="mb-6 text-lg font-semibold text-gray-800" dir="rtl">الجدول الزمني للمراحل</h2>

      <div className="relative">
        <div className="absolute right-[1.75rem] top-0 bottom-0 w-0.5 bg-gradient-to-b from-green-500 via-orange-500 to-transparent"
             style={{ direction: 'ltr' }}></div>

        <div className="space-y-8" dir="rtl">
          {timelineData.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={item.id} className="relative flex gap-6 items-start">
                <div className={`flex-shrink-0 w-14 h-14 rounded-full flex items-center justify-center border-2 z-10 transition-all ${
                  item.status === 'completed'
                    ? 'bg-green-100 border-green-500 shadow-lg shadow-green-500/20'
                    : item.status === 'current'
                    ? 'bg-orange-100 border-orange-500 shadow-lg shadow-orange-500/20 animate-pulse'
                    : 'bg-gray-100 border-gray-300'
                }`}>
                  <Icon className={`w-6 h-6 ${
                    item.status === 'completed'
                      ? 'text-green-600'
                      : item.status === 'current'
                      ? 'text-orange-600'
                      : 'text-gray-400'
                  }`} />
                </div>

                <div className="flex-1 pb-8">
                  <div className={`bg-gray-50 p-3 rounded-lg border transition-all ${
                    item.status === 'completed'
                      ? 'border-green-200 bg-green-50'
                      : item.status === 'current'
                      ? 'border-orange-200 bg-orange-50 shadow-md'
                      : 'border-gray-200'
                  }`}>
                    <div className="flex justify-between items-start mb-1">
                      <h3 className={`text-sm font-medium ${
                        item.status === 'completed'
                          ? 'text-green-700'
                          : item.status === 'current'
                          ? 'text-orange-700'
                          : 'text-gray-600'
                      }`}>
                        {item.title}
                      </h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        item.status === 'completed'
                          ? 'bg-green-100 text-green-700'
                          : item.status === 'current'
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-gray-200 text-gray-600'
                      }`}>
                        {item.date}
                      </span>
                    </div>
                    <p className="text-gray-600 text-xs">{item.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
