import React, { useState, useMemo, useEffect } from 'react';
import { 
  LayoutDashboard, 
  FileInput, 
  FileOutput, 
  Settings, 
  LogOut, 
  UserCircle,
  Workflow
} from 'lucide-react';
import { IncomingDocs } from './components/IncomingDocs';
import { OutgoingDocs } from './components/OutgoingDocs';
import { Dashboard } from './components/Dashboard';
import { RoleSwitcher } from './components/RoleSwitcher';
import { ProcessWorkflow } from './components/ProcessWorkflow';
import { Notifications } from './components/Notifications';
import { UserRole, ViewState, IncomingDocument, DocumentStatus, Notification, OutgoingDocument, OutgoingDocumentStatus } from './types';
import { INCOMING_DATA, OUTGOING_DATA } from './constants';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>(UserRole.CLERK);
  const [showProcess, setShowProcess] = useState(false);
  
  // Global State for documents
  const [incomingDocs, setIncomingDocs] = useState(INCOMING_DATA);
  const [outgoingDocs, setOutgoingDocs] = useState(OUTGOING_DATA);
  
  // State for notifications
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [docToOpen, setDocToOpen] = useState<{view: ViewState, docId: string} | null>(null);

  // State for filters
  const [selectedYear, setSelectedYear] = useState('2023-2024'); // Default to current academic year
  const [dateRange, setDateRange] = useState({ from: '', to: '' });

  // Helper function to parse academic year to a date range
  const getYearDateRange = (year: string) => {
    if (!year || !year.includes('-') || year === 'all') return { start: null, end: null };
    const startYear = parseInt(year.split('-')[0]);
    // Academic year is considered from August 1st to July 31st of the next year
    return {
        start: new Date(`${startYear}-08-01`),
        end: new Date(`${startYear + 1}-07-31T23:59:59`)
    };
  };

  // Memoized filtered data
  const filteredIncomingDocs = useMemo(() => {
    return incomingDocs.filter(doc => {
        const docDate = new Date(doc.arrivalDate);
        
        // Filter by academic year
        if (selectedYear && selectedYear !== 'all') {
            const { start, end } = getYearDateRange(selectedYear);
            if (start && end && (docDate < start || docDate > end)) {
                return false;
            }
        }
        
        // Filter by date range
        if (dateRange.from) {
            if (docDate < new Date(dateRange.from)) return false;
        }
        if (dateRange.to) {
            const toDate = new Date(dateRange.to);
            toDate.setHours(23, 59, 59, 999); // Include the whole "to" day
            if (docDate > toDate) return false;
        }
        
        return true;
    });
  }, [incomingDocs, selectedYear, dateRange]);

  const filteredOutgoingDocs = useMemo(() => {
    return outgoingDocs.filter(doc => {
        const docDate = new Date(doc.sendDate);

        // Filter by academic year
        if (selectedYear && selectedYear !== 'all') {
            const { start, end } = getYearDateRange(selectedYear);
            if (start && end && (docDate < start || docDate > end)) {
                return false;
            }
        }

        // Filter by date range
        if (dateRange.from) {
            if (docDate < new Date(dateRange.from)) return false;
        }
        if (dateRange.to) {
            const toDate = new Date(dateRange.to);
            toDate.setHours(23, 59, 59, 999); // Include the whole "to" day
            if (docDate > toDate) return false;
        }

        return true;
    });
  }, [outgoingDocs, selectedYear, dateRange]);


  // Generate notifications based on role and data changes
  useEffect(() => {
    const generateNotifications = () => {
      const newNotifications: Notification[] = [];
      const now = new Date();

      if (currentUserRole === UserRole.PRINCIPAL) {
        incomingDocs.forEach(doc => {
          if (doc.status === DocumentStatus.NEW && !doc.directive) {
            newNotifications.push({
              id: `notif-${doc.id}-new`,
              message: 'Văn bản mới cần chỉ đạo',
              context: doc.documentNumber,
              timestamp: now,
              read: false,
              linkTo: { view: ViewState.INCOMING, docId: doc.id }
            });
          }
          if (doc.status === DocumentStatus.COMPLETED && doc.report) {
             // Simple check to avoid spamming for old reports, ideally use a timestamp
            const isRecent = (new Date().getTime() - new Date(doc.arrivalDate).getTime()) < 1000 * 60 * 60 * 24 * 7;
            if (isRecent) {
              newNotifications.push({
                id: `notif-${doc.id}-report`,
                message: 'Có báo cáo mới cần xem',
                context: doc.documentNumber,
                timestamp: now,
                read: false,
                linkTo: { view: ViewState.INCOMING, docId: doc.id }
              });
            }
          }
        });
      } else if (currentUserRole === UserRole.TEACHER) {
        incomingDocs.forEach(doc => {
          if (doc.executor.includes('giáo viên') && (doc.status === DocumentStatus.NEW || doc.status === DocumentStatus.IN_PROGRESS)) {
             newNotifications.push({
              id: `notif-${doc.id}-assign`,
              message: 'Bạn có công việc mới',
              context: doc.documentNumber,
              timestamp: now,
              read: false,
              linkTo: { view: ViewState.INCOMING, docId: doc.id }
            });
          }
        });
      }
      setNotifications(newNotifications.slice(0, 7)); // Show latest 7 notifications
    };

    generateNotifications();
  }, [currentUserRole, incomingDocs]);


  // Handlers
  const handleAddIncoming = (doc: Omit<IncomingDocument, 'id' | 'status'>) => {
    const newDoc: IncomingDocument = {
      ...doc,
      id: `in-${Date.now()}`,
      status: DocumentStatus.NEW,
    };
    setIncomingDocs([newDoc, ...incomingDocs]);
  };
  
  const handleUpdateIncoming = (updatedDoc: IncomingDocument) => {
    setIncomingDocs(prev => prev.map(d => d.id === updatedDoc.id ? updatedDoc : d));
  };

  const handleAddOutgoing = (doc: any) => {
    setOutgoingDocs([doc, ...outgoingDocs]);
  };

  const handleSignDocument = (id: string, signatureDetails: { dataUrl: string; placement: any }) => {
    setOutgoingDocs(prev => prev.map(d => d.id === id ? { 
      ...d, 
      status: OutgoingDocumentStatus.SIGNED_WAITING_ISSUE,
      signatureDataUrl: signatureDetails.dataUrl,
      signaturePlacement: signatureDetails.placement,
    } : d));
  };
  
  const handlePromulgateDocument = (id: string, details: Partial<OutgoingDocument>) => {
    setOutgoingDocs(prev => prev.map(d => d.id === id ? {
      ...d,
      ...details,
      status: OutgoingDocumentStatus.ISSUED,
    } : d));
  };
  
  const handleNotificationClick = (notification: Notification) => {
    setDocToOpen(notification.linkTo);
    setCurrentView(notification.linkTo.view);
    setNotifications(prev => prev.map(n => n.id === notification.id ? {...n, read: true} : n));
  };
  
  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({...n, read: true})));
  };

  const renderContent = () => {
    switch (currentView) {
      case ViewState.DASHBOARD:
        return <Dashboard 
                  incomingDocs={filteredIncomingDocs} 
                  outgoingCount={filteredOutgoingDocs.length} 
                  role={currentUserRole}
                  selectedYear={selectedYear}
                  setSelectedYear={setSelectedYear}
                  dateRange={dateRange}
                  setDateRange={setDateRange}
                />;
      case ViewState.INCOMING:
        return <IncomingDocs 
                  role={currentUserRole} 
                  data={incomingDocs} 
                  onAdd={handleAddIncoming} 
                  onUpdate={handleUpdateIncoming} 
                  docToOpen={docToOpen?.view === ViewState.INCOMING ? docToOpen.docId : undefined}
                  onDocOpened={() => setDocToOpen(null)}
                />;
      case ViewState.OUTGOING:
        return (
          <OutgoingDocs 
            role={currentUserRole} 
            data={outgoingDocs} 
            onAdd={handleAddOutgoing} 
            onSign={(id, details) => handleSignDocument(id, details)}
            onPromulgate={handlePromulgateDocument}
          />
        );
      default:
        return <Dashboard 
                  incomingDocs={filteredIncomingDocs} 
                  outgoingCount={filteredOutgoingDocs.length} 
                  role={currentUserRole}
                  selectedYear={selectedYear}
                  setSelectedYear={setSelectedYear}
                  dateRange={dateRange}
                  setDateRange={setDateRange}
                />;
    }
  };

  const navItemClass = (view: ViewState) => 
    `flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer ${
      currentView === view 
        ? 'bg-indigo-50 text-indigo-600 font-semibold' 
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen flex bg-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white text-slate-600 fixed h-full z-10 hidden md:flex flex-col border-r border-slate-200">
        <div className="h-20 flex items-center px-6 border-b border-slate-200">
           <div className="flex items-center gap-3">
             <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="32" height="32" rx="8" fill="#4f46e5"/>
                <path d="M12 23.5L12 8.5L23.5 16L12 23.5Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M20 23.5L20 8.5" stroke="#a5b4fc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="3 4"/>
            </svg>
            <span className="text-lg font-bold text-slate-800">QL Công Văn</span>
           </div>
        </div>

        <nav className="mt-4 px-4 space-y-2 flex-1">
          <div 
            onClick={() => setCurrentView(ViewState.DASHBOARD)}
            className={navItemClass(ViewState.DASHBOARD)}
          >
            <LayoutDashboard className="w-5 h-5 mr-3" />
            Tổng quan
          </div>
          <div 
            onClick={() => setCurrentView(ViewState.INCOMING)}
            className={navItemClass(ViewState.INCOMING)}
          >
            <FileInput className="w-5 h-5 mr-3" />
            Sổ Công Văn Đến
          </div>
          <div 
            onClick={() => setCurrentView(ViewState.OUTGOING)}
            className={navItemClass(ViewState.OUTGOING)}
          >
            <FileOutput className="w-5 h-5 mr-3" />
            Sổ Công Văn Đi
          </div>
        </nav>

        <div className="w-full border-t border-slate-200 p-4">
          <div className="flex items-center mb-4">
             <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-indigo-500">
               <UserCircle className="w-6 h-6" />
             </div>
             <div className="ml-3">
               <p className="text-sm font-medium text-slate-700">Người dùng: {currentUserRole}</p>
               <p className="text-xs text-slate-500">Trạng thái: Trực tuyến</p>
             </div>
          </div>
          <button className="flex items-center justify-center text-sm text-slate-500 hover:text-red-600 hover:bg-red-50 w-full font-medium py-2 rounded-lg transition-colors">
            <LogOut className="w-4 h-4 mr-2" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="md:ml-64 flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white/80 backdrop-blur-lg border-b border-slate-200 flex items-center justify-between px-6 md:px-8 z-20">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-slate-900 hidden sm:block">
              {currentView === ViewState.DASHBOARD && 'Tổng Quan Hệ Thống'}
              {currentView === ViewState.INCOMING && 'Sổ Theo Dõi Công Văn Đến'}
              {currentView === ViewState.OUTGOING && 'Sổ Theo Dõi Công Văn Đi'}
            </h1>
          </div>
          
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden lg:block">
             <button 
              onClick={() => setShowProcess(true)}
              className="flex items-center px-5 py-2.5 bg-white border border-slate-300 hover:border-indigo-500 hover:text-indigo-600 hover:bg-indigo-50 text-slate-700 rounded-full shadow-sm hover:shadow-md transform hover:-translate-y-0.5 transition-all duration-200 text-sm font-semibold group"
            >
              <Workflow className="w-4 h-4 mr-2 text-slate-500 group-hover:rotate-12 transition-transform" />
              Xem Quy Trình
            </button>
          </div>

          <div className="flex items-center space-x-2 ml-auto">
            <RoleSwitcher currentRole={currentUserRole} setRole={setCurrentUserRole} />
            <Notifications 
              notifications={notifications}
              onNotificationClick={handleNotificationClick}
              onMarkAllAsRead={handleMarkAllAsRead}
            />
            <button className="p-2.5 text-slate-600 hover:text-indigo-600 rounded-full hover:bg-slate-100 transition-colors">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-slate-100 p-6 lg:p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </div>
      </main>
      
      {/* Workflow Modal */}
      {showProcess && (
        <ProcessWorkflow 
          onClose={() => setShowProcess(false)} 
          onNavigate={(view, role) => {
            setCurrentView(view);
            if (role) setCurrentUserRole(role);
            setShowProcess(false);
          }}
        />
      )}
    </div>
  );
};

export default App;
