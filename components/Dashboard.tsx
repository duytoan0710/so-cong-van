import React from 'react';
import { Inbox, Send, AlertCircle, FileCheck, ArrowRight, Filter, BookOpen, Clock } from 'lucide-react';
import { IncomingDocument, UserRole, DocumentStatus } from '../types';

interface DashboardProps {
  incomingDocs: IncomingDocument[];
  outgoingCount: number;
  role: UserRole;
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  dateRange: { from: string; to: string };
  setDateRange: (range: { from: string; to: string }) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  incomingDocs, 
  outgoingCount, 
  role,
  selectedYear,
  setSelectedYear,
  dateRange,
  setDateRange,
}) => {
  
  const tasks = React.useMemo(() => {
    switch(role) {
      case UserRole.PRINCIPAL:
        // Prioritize new documents needing directives
        return incomingDocs
          .filter(d => d.status === DocumentStatus.NEW || (d.status === DocumentStatus.COMPLETED && d.report))
          .sort((a, b) => (a.status === DocumentStatus.NEW ? -1 : 1));
      case UserRole.TEACHER:
        return incomingDocs.filter(d => d.executor.toLowerCase().includes('giáo viên') && d.status !== DocumentStatus.COMPLETED);
      case UserRole.CLERK:
        return incomingDocs.filter(d => d.status === DocumentStatus.NEW);
      default:
        return [];
    }
  }, [incomingDocs, role]);

  const stats = [
    { label: 'Công văn đến', value: incomingDocs.length, icon: Inbox, color: 'text-sky-600', bg: 'bg-sky-100', borderColor: 'hover:border-sky-500' },
    { label: 'Công văn đi', value: outgoingCount, icon: Send, color: 'text-emerald-600', bg: 'bg-emerald-100', borderColor: 'hover:border-emerald-500' },
    { label: 'Chờ xử lý', value: incomingDocs.filter(d => d.status !== DocumentStatus.COMPLETED).length, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100', borderColor: 'hover:border-amber-500' },
    { label: 'Đã hoàn thành', value: incomingDocs.filter(d => d.status === DocumentStatus.COMPLETED).length, icon: FileCheck, color: 'text-violet-600', bg: 'bg-violet-100', borderColor: 'hover:border-violet-500' },
  ];
  
  const academicYears = ['2023-2024', '2022-2023', '2021-2022'];

  const handleClearFilters = () => {
    setSelectedYear('2023-2024');
    setDateRange({ from: '', to: '' });
  };
  
  const getTaskInfo = (task: IncomingDocument) => {
    if (role === UserRole.PRINCIPAL) {
      return task.status === DocumentStatus.NEW 
        ? { title: "Cần chỉ đạo", color: "text-amber-600", icon: AlertCircle }
        : { title: "Cần xem báo cáo", color: "text-emerald-600", icon: FileCheck };
    }
    if (role === UserRole.TEACHER) {
      return { title: "Cần thực hiện", color: "text-sky-600", icon: AlertCircle };
    }
    if (role === UserRole.CLERK) {
      return { title: "Cần xử lý", color: "text-indigo-600", icon: AlertCircle };
    }
    return { title: "", color: "", icon: AlertCircle};
  }

  return (
    <div className="space-y-8">
       {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center gap-4 flex-wrap shadow-sm">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label htmlFor="academic-year" className="text-sm font-medium text-slate-600 shrink-0">Năm học:</label>
          <select 
            id="academic-year" 
            className="w-full sm:w-auto bg-slate-50 border-slate-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-500 focus:ring-opacity-50 text-sm py-2 px-3 transition"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
          >
            {academicYears.map(year => <option key={year} value={year}>{year}</option>)}
            <option value="all">Tất cả</option>
          </select>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
           <label htmlFor="from-date" className="text-sm font-medium text-slate-600">Từ:</label>
           <input 
             type="date" 
             id="from-date"
             className="w-full sm:w-auto bg-slate-50 border-slate-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-500 focus:ring-opacity-50 text-sm p-1.5 transition"
             value={dateRange.from}
             onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
           />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
           <label htmlFor="to-date" className="text-sm font-medium text-slate-600">Đến:</label>
           <input 
             type="date" 
             id="to-date"
             className="w-full sm:w-auto bg-slate-50 border-slate-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-500 focus:ring-opacity-50 text-sm p-1.5 transition"
             value={dateRange.to}
             onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
           />
        </div>
        <button 
          onClick={handleClearFilters}
          className="text-sm text-indigo-600 hover:underline ml-auto font-medium"
        >
          Xóa bộ lọc
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((item, index) => (
          <div key={index} className={`bg-white rounded-xl border border-slate-200 p-6 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 hover:border-t-4 ${item.borderColor}`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">{item.label}</p>
                <p className="text-4xl font-bold text-slate-800 mt-2">{item.value}</p>
              </div>
              <div className={`p-4 rounded-full ${item.bg}`}>
                <item.icon className={`w-7 h-7 ${item.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Công Việc Của Tôi ({tasks.length})</h3>
          <div className="space-y-3 max-h-80 overflow-y-auto custom-scrollbar pr-2">
            {tasks.length > 0 ? tasks.map((task) => {
              const taskInfo = getTaskInfo(task);
              return (
              <div key={task.id} className="flex items-center p-3 rounded-lg hover:bg-slate-100 transition-colors">
                 <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-4 shrink-0 ${task.status === DocumentStatus.NEW ? 'bg-amber-100' : 'bg-emerald-100'}`}>
                    <taskInfo.icon className={`w-5 h-5 ${taskInfo.color}`} />
                 </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-800">
                    <span className={taskInfo.color}>{taskInfo.title}: </span>
                    <span className="font-medium text-slate-600">{task.documentNumber}</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-1">{task.documentName}</p>
                </div>
                 <button className="ml-4 text-indigo-600 hover:text-indigo-800 text-sm font-bold shrink-0 group flex items-center gap-1">
                   Xử lý <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                 </button>
              </div>
            )}) : (
              <div className="text-center py-12">
                <FileCheck className="w-12 h-12 mx-auto text-emerald-400"/>
                <p className="mt-4 font-semibold text-slate-700">Tuyệt vời!</p>
                <p className="text-sm text-slate-500">Không có công việc nào cần bạn xử lý.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};