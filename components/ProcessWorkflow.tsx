import React, { useState } from 'react';
import { 
  X, 
  FileInput, 
  FileOutput, 
  PenTool, 
  Send, 
  CheckCircle2, 
  User,
  ShieldCheck,
  ArrowRight,
  // FIX: Import 'Workflow' icon from 'lucide-react' to fix a compilation error.
  Workflow
} from 'lucide-react';
import { ViewState, UserRole } from '../types';

interface ProcessWorkflowProps {
  onClose: () => void;
  onNavigate: (view: ViewState, role?: UserRole) => void;
}

export const ProcessWorkflow: React.FC<ProcessWorkflowProps> = ({ onClose, onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'incoming' | 'outgoing'>('incoming');

  const incomingSteps = [
    {
      id: 1,
      title: "Tiếp Nhận & Vào Sổ",
      role: UserRole.CLERK,
      icon: FileInput,
      description: "Văn thư tiếp nhận văn bản (giấy/điện tử), kiểm tra thể thức và nhập thông tin vào Sổ Văn Bản Đến.",
      actionLabel: "Mở Sổ Văn Bản Đến",
      targetView: ViewState.INCOMING,
      color: "text-blue-600",
      bgColor: "bg-blue-100"
    },
    {
      id: 2,
      title: "Chỉ Đạo & Phân Công",
      role: UserRole.PRINCIPAL,
      icon: User,
      description: "Hiệu trưởng xem xét nội dung, ghi ý kiến chỉ đạo và phân công người xử lý trên hệ thống.",
      actionLabel: "Xem & Phân Công",
      targetView: ViewState.INCOMING,
      color: "text-indigo-600",
      bgColor: "bg-indigo-100"
    },
    {
      id: 3,
      title: "Thực Hiện & Báo Cáo",
      role: UserRole.TEACHER,
      icon: CheckCircle2,
      description: "Giáo viên/Bộ phận được phân công nhận văn bản, thực hiện nhiệm vụ, cập nhật tiến độ và báo cáo kết quả.",
      actionLabel: "Xem Việc Được Giao",
      targetView: ViewState.INCOMING,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100"
    }
  ];

  const outgoingSteps = [
    {
      id: 1,
      title: "Soạn Thảo & Trình Ký",
      role: UserRole.CLERK,
      icon: PenTool,
      description: "Bộ phận chuyên môn hoặc Văn thư soạn thảo dự thảo văn bản, đính kèm file PDF chính, kiểm tra thể thức và trình ký.",
      actionLabel: "Soạn Văn Bản Mới",
      targetView: ViewState.OUTGOING,
      color: "text-orange-600",
      bgColor: "bg-orange-100"
    },
    {
      id: 2,
      title: "Duyệt & Ký PDF",
      role: UserRole.PRINCIPAL,
      icon: ShieldCheck,
      description: "Hiệu trưởng duyệt nội dung, mở tệp PDF và ký trực tiếp (ký tay hoặc tải ảnh chữ ký) trên phần mềm.",
      actionLabel: "Duyệt & Ký Ngay",
      targetView: ViewState.OUTGOING,
      color: "text-red-600",
      bgColor: "bg-red-100"
    },
    {
      id: 3,
      title: "Cấp Số & Ban Hành",
      role: UserRole.CLERK,
      icon: Send,
      description: "Văn thư cấp số công văn chính thức, đóng dấu (nếu in) và gửi đi qua mạng hoặc bưu điện.",
      actionLabel: "Quản Lý Công Văn Đi",
      targetView: ViewState.OUTGOING,
      color: "text-purple-600",
      bgColor: "bg-purple-100"
    }
  ];

  const steps = activeTab === 'incoming' ? incomingSteps : outgoingSteps;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-white px-8 py-6 flex justify-between items-center shrink-0 border-b border-slate-200">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
              <Workflow className="w-7 h-7 text-indigo-500" />
              Quy Trình Nghiệp Vụ
            </h2>
            <p className="text-slate-500 text-sm mt-1">Luồng xử lý văn bản tiêu chuẩn tại trường học</p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 p-2 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto bg-slate-50 p-8">
          
          {/* Tabs */}
          <div className="flex justify-center mb-8">
            <div className="bg-white p-1.5 rounded-xl shadow-sm border border-slate-200 inline-flex">
              <button
                onClick={() => setActiveTab('incoming')}
                className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 flex items-center gap-2 ${
                  activeTab === 'incoming' 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <FileInput className="w-5 h-5" />
                Quy Trình Văn Bản Đến
              </button>
              <button
                onClick={() => setActiveTab('outgoing')}
                className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 flex items-center gap-2 ${
                  activeTab === 'outgoing' 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <FileOutput className="w-5 h-5" />
                Quy Trình Văn Bản Đi
              </button>
            </div>
          </div>

          {/* Steps Visualization */}
          <div className="relative">
            {/* Connecting Line */}
            <div className="absolute left-8 top-8 bottom-8 w-0.5 bg-slate-200 hidden md:block"></div>

            <div className="space-y-8 relative">
              {steps.map((step, index) => (
                <div key={step.id} className="flex flex-col md:flex-row gap-6 relative group">
                  {/* Step Number/Icon */}
                  <div className={`hidden md:flex shrink-0 w-16 h-16 rounded-2xl items-center justify-center shadow-lg z-10 border-4 border-white ${step.bgColor} ${step.color}`}>
                    <step.icon className="w-8 h-8" />
                  </div>

                  {/* Mobile Icon */}
                  <div className={`md:hidden flex items-center gap-3 mb-2 ${step.color}`}>
                    <step.icon className="w-6 h-6" />
                    <span className="font-bold text-lg">Bước {index + 1}</span>
                  </div>

                  {/* Card */}
                  <div className="flex-1 bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-lg hover:border-slate-200 transition-all">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider">
                            {step.role}
                          </span>
                          <span className="text-slate-300 text-xs">•</span>
                          <span className="text-slate-500 text-xs font-medium">Bước {index + 1}</span>
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                          {step.title}
                        </h3>
                      </div>
                    </div>

                    <p className="text-slate-600 mb-6 leading-relaxed">
                      {step.description}
                    </p>

                    <button 
                      onClick={() => {
                        onNavigate(step.targetView, step.role);
                      }}
                      className="group/btn flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold text-sm shadow-md shadow-indigo-200 hover:shadow-lg hover:shadow-indigo-300 hover:-translate-y-0.5 transition-all duration-200"
                    >
                      {step.actionLabel}
                      <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="bg-slate-100 p-4 border-t border-slate-200 text-center text-xs text-slate-400 shrink-0">
          Quy trình được chuẩn hóa theo tiêu chuẩn ISO 9001:2015 và quy định hành chính hiện hành.
        </div>
      </div>
    </div>
  );
};
