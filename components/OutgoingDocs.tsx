import React, { useState, useRef, useEffect } from 'react';
import { 
    Plus, Search, PenTool, CheckCircle, XCircle, Download, MessageSquare, Paperclip, 
    UploadCloud, FileText, Trash2, Edit3, List, ChevronDown, X, Bold, Italic, 
    Underline, Strikethrough, Heading2, ListOrdered, AlignLeft, AlignCenter, 
    AlignRight, AlignJustify, Link, Quote, Minus, Info, ShieldCheck, MousePointer, Image as ImageIcon, RotateCcw, ArrowLeft, Send
} from 'lucide-react';
import { OutgoingDocument, UserRole, Attachment, OutgoingDocumentStatus } from '../types';
import { SCHOOL_STAFF } from '../constants';

// Reusable Searchable Select Component
interface SearchableSelectProps {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const SearchableSelect: React.FC<SearchableSelectProps> = ({ options, value, onChange, placeholder }) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const filteredOptions = query
    ? options.filter(option => option.label.toLowerCase().includes(query.toLowerCase()))
    : options;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelect = (optionLabel: string) => {
    onChange(optionLabel);
    setQuery('');
    setIsOpen(false);
  };
  
  const handleClear = (e: React.MouseEvent) => {
      e.stopPropagation();
      onChange('');
      setQuery('');
  }

  return (
    <div className="relative" ref={wrapperRef}>
      <div className="relative">
        <input
          type="text"
          placeholder={placeholder}
          className="w-full border border-slate-300 rounded-lg p-2.5 pr-16 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
          value={isOpen ? query : value}
          onChange={e => {
              setQuery(e.target.value);
              if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => {
              setIsOpen(true);
              setQuery('');
          }}
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-2">
            {value && !isOpen && (
                <button type="button" onClick={handleClear} className="p-1 text-slate-400 hover:text-slate-600">
                    <X className="w-4 h-4" />
                </button>
            )}
            <button type="button" onClick={() => setIsOpen(!isOpen)} className="p-1 text-slate-400 hover:text-slate-600">
                <ChevronDown className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
        </div>
      </div>

      {isOpen && (
        <ul className="absolute z-20 mt-1 w-full bg-white rounded-lg shadow-lg border border-slate-200 max-h-60 overflow-y-auto custom-scrollbar">
          {filteredOptions.length > 0 ? (
            filteredOptions.map(option => (
              <li
                key={option.value}
                className={`px-4 py-2 text-sm text-slate-800 cursor-pointer hover:bg-indigo-50 ${value === option.label ? 'bg-indigo-100' : ''}`}
                onClick={() => handleSelect(option.label)}
              >
                {option.label}
              </li>
            ))
          ) : (
            <li className="px-4 py-2 text-sm text-slate-500">Không tìm thấy</li>
          )}
        </ul>
      )}
    </div>
  );
};


const formatBytes = (bytes: number, decimals = 2) => {
    if (!+bytes) return '0 Bytes'
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`
}

// FIX: Define OutgoingDocsProps interface for component props type safety.
interface OutgoingDocsProps {
  data: OutgoingDocument[];
  role: UserRole;
  onAdd: (doc: OutgoingDocument) => void;
  onSign: (id: string, details: { dataUrl: string; placement: any }) => void;
  onPromulgate: (id: string, details: Partial<OutgoingDocument>) => void;
}

const StatusBadge: React.FC<{ status: OutgoingDocumentStatus }> = ({ status }) => {
  const statusStyles = {
    [OutgoingDocumentStatus.WAITING_SIGNATURE]: 'bg-slate-100 text-slate-700',
    [OutgoingDocumentStatus.SIGNED_WAITING_ISSUE]: 'bg-amber-100 text-amber-800',
    [OutgoingDocumentStatus.ISSUED]: 'bg-emerald-100 text-emerald-800',
  };
  const statusIcons = {
    [OutgoingDocumentStatus.WAITING_SIGNATURE]: <PenTool className="w-3.5 h-3.5 mr-1.5" />,
    [OutgoingDocumentStatus.SIGNED_WAITING_ISSUE]: <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />,
    [OutgoingDocumentStatus.ISSUED]: <Send className="w-3.5 h-3.5 mr-1.5" />,
  }
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${statusStyles[status]}`}>
      {statusIcons[status]}
      {status}
    </span>
  );
};

export const OutgoingDocs: React.FC<OutgoingDocsProps> = ({ data, role, onAdd, onSign, onPromulgate }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<OutgoingDocument | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleAddDoc = (doc: OutgoingDocument) => {
    onAdd(doc);
    setIsModalOpen(false);
  };

  const handleOpenDetail = (doc: OutgoingDocument) => {
    setSelectedDoc(doc);
    setIsDetailModalOpen(true);
  };
  
  const filteredData = data.filter(d => 
    d.contentSummary.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.documentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.documentName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl border border-slate-200">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Tìm theo tên, số CV, nội dung..." 
            className="w-full pl-11 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2 w-full sm:w-auto">
           <button className="flex-1 sm:flex-none flex items-center justify-center px-4 py-2.5 border border-slate-300 rounded-lg text-slate-700 bg-white hover:bg-slate-50 text-sm font-semibold transition">
            <Download className="w-4 h-4 mr-2" /> Báo cáo
          </button>
          {role === UserRole.CLERK && (
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex-1 sm:flex-none flex items-center justify-center px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-semibold shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-px"
            >
              <Plus className="w-5 h-5 mr-2" /> Soạn công văn
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-12">STT</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-40">Số CV / Ngày Gửi</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Tên & Nội dung công văn</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-48">Người ký / Nơi nhận</th>
                <th className="px-5 py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-wider w-24">Tệp</th>
                <th className="px-5 py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-wider w-40">Trạng thái</th>
                <th className="px-5 py-3 text-right text-xs font-bold text-slate-500 uppercase tracking-wider w-28">Thao tác</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {filteredData.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500 text-center font-medium">{doc.stt}</td>
                  <td className="px-5 py-4 whitespace-nowrap text-sm">
                    <div className="font-semibold text-slate-900">{doc.documentNumber}</div>
                    <div className="text-xs text-slate-500">{new Date(doc.sendDate).toLocaleDateString('vi-VN')}</div>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-600 max-w-xs">
                    <div className="font-semibold text-slate-900 line-clamp-1 flex items-center">
                       <span className="truncate" title={doc.documentName}>{doc.documentName}</span>
                       {doc.notes && <MessageSquare className="w-3.5 h-3.5 ml-2 text-slate-400 shrink-0" title={doc.notes} />}
                    </div>
                    <div className="text-xs text-slate-500 line-clamp-1" title={doc.contentSummary}>{doc.contentSummary}</div>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-700">
                     <div className="text-slate-900 line-clamp-1" title={doc.signer}>
                       <span className="text-slate-500 text-xs font-medium">Ký: </span>
                       {doc.signer}
                     </div>
                     <div className="text-slate-900 line-clamp-1" title={doc.recipient}>
                       <span className="text-slate-500 text-xs font-medium">Nơi nhận: </span>
                       {doc.recipient}
                     </div>
                  </td>
                   <td className="px-5 py-4 whitespace-nowrap text-sm text-center">
                    {doc.attachments && doc.attachments.length > 0 ? (
                      <div className="flex items-center justify-center text-indigo-600 font-medium">
                        <Paperclip className="w-4 h-4 mr-1.5" />
                        <span>{doc.attachments.length}</span>
                      </div>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-center">
                    <StatusBadge status={doc.status} />
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => handleOpenDetail(doc)} className="text-indigo-600 hover:text-indigo-800 font-semibold text-xs px-3.5 py-1.5 bg-indigo-100 hover:bg-indigo-200 rounded-md transition-all">
                      Chi tiết
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Compose Modal */}
      {isModalOpen && (
        <ComposeModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleAddDoc}
          stt={data.length + 1}
        />
      )}
      
       {/* Detail Modal */}
      {isDetailModalOpen && (
        <DetailModal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          doc={selectedDoc}
          role={role}
          onSign={onSign}
          onPromulgate={onPromulgate}
        />
      )}
    </div>
  );
};


// MODALS
const ComposeModal = ({ isOpen, onClose, onSubmit, stt }: any) => {
  const [activeTab, setActiveTab] = useState<'editor' | 'form' | 'attachments'>('editor');
  const [docData, setDocData] = useState({
    stt,
    documentName: '',
    documentNumber: '',
    department: '',
    contentSummary: '',
    sendDate: new Date().toISOString().split('T')[0],
    signer: '',
    recipient: '',
    notes: '',
  });
  const [files, setFiles] = useState<File[]>([]);
  const [editorContent, setEditorContent] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const staffOptions = SCHOOL_STAFF.map(staff => ({ value: staff.id, label: staff.name }));

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prev => [...prev, ...Array.from(e.target.files)]);
    }
    if(e.target) e.target.value = '';
  };

  const handleRemoveFile = (fileName: string) => {
    setFiles(prev => prev.filter(file => file.name !== fileName));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (docData.documentName && docData.documentNumber && docData.contentSummary) {
      const finalFiles = [...files];

      // Check if editor has content and add it as an HTML file attachment
      if (editorRef.current && editorRef.current.innerText.trim().length > 0) {
        const composedHtml = editorRef.current.innerHTML;
        const editorFile = new File([composedHtml], "NoiDungSoanThao.html", { type: "text/html" });
        finalFiles.push(editorFile);
      }

      const attachments: Attachment[] = finalFiles.map(file => ({
        name: file.name,
        size: formatBytes(file.size),
        file: file,
      }));

      onSubmit({
        ...docData,
        id: `out-${Date.now()}`,
        status: OutgoingDocumentStatus.WAITING_SIGNATURE,
        attachments,
      } as OutgoingDocument);
    }
  };

  if (!isOpen) return null;

  const TabButton = ({ tab, label, icon: Icon }: any) => (
    <button
      type="button"
      onClick={() => setActiveTab(tab)}
      className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
        activeTab === tab ? 'bg-indigo-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'
      }`}
    >
      <Icon className="w-5 h-5" /> {label}
    </button>
  );

  const EditorToolbar = () => {
    const handleCommand = (e: React.MouseEvent, command: string, value: string | null = null) => {
      e.preventDefault();
      document.execCommand(command, false, value);
      editorRef.current?.focus();
    };

    const handleLink = (e: React.MouseEvent) => {
      e.preventDefault();
      const url = prompt("Nhập đường dẫn URL:");
      if (url) {
        document.execCommand('createLink', false, url);
      }
      editorRef.current?.focus();
    };

    const ToolbarButton = ({ command, icon: Icon, value = null, title = '' }: { command: string, icon: React.ElementType, value?: string | null, title: string }) => (
      <button
        type="button"
        title={title}
        onMouseDown={e => handleCommand(e, command, value)}
        className="p-2 rounded text-slate-600 hover:bg-slate-200 hover:text-slate-800 transition"
      >
        <Icon className="w-5 h-5" />
      </button>
    );

    return (
      <div className="bg-slate-50 p-2 border-b border-slate-300 flex items-center gap-1 flex-wrap sticky top-0 z-10">
        <ToolbarButton title="Tiêu đề" command="formatBlock" value="h2" icon={Heading2} />
        <div className="w-px h-6 bg-slate-300 mx-1"></div>
        <ToolbarButton title="In đậm" command="bold" icon={Bold} />
        <ToolbarButton title="In nghiêng" command="italic" icon={Italic} />
        <ToolbarButton title="Gạch chân" command="underline" icon={Underline} />
        <ToolbarButton title="Gạch ngang" command="strikeThrough" icon={Strikethrough} />
        <div className="w-px h-6 bg-slate-300 mx-1"></div>
        <ToolbarButton title="Danh sách (không thứ tự)" command="insertUnorderedList" icon={List} />
        <ToolbarButton title="Danh sách (có thứ tự)" command="insertOrderedList" icon={ListOrdered} />
        <ToolbarButton title="Trích dẫn" command="formatBlock" value="blockquote" icon={Quote} />
        <div className="w-px h-6 bg-slate-300 mx-1"></div>
        <ToolbarButton title="Căn trái" command="justifyLeft" icon={AlignLeft} />
        <ToolbarButton title="Căn giữa" command="justifyCenter" icon={AlignCenter} />
        <ToolbarButton title="Căn phải" command="justifyRight" icon={AlignRight} />
        <ToolbarButton title="Căn đều" command="justifyFull" icon={AlignJustify} />
        <div className="w-px h-6 bg-slate-300 mx-1"></div>
        <button type="button" title="Chèn liên kết" onMouseDown={handleLink} className="p-2 rounded text-slate-600 hover:bg-slate-200 hover:text-slate-800">
          <Link className="w-5 h-5" />
        </button>
        <ToolbarButton title="Đường kẻ ngang" command="insertHorizontalRule" icon={Minus} />
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <form onSubmit={handleFormSubmit} className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        <div className="px-6 py-5 border-b border-slate-200 flex justify-between items-center shrink-0">
          <h3 className="text-lg font-bold text-slate-800">Soạn Công Văn Đi</h3>
          <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-slate-100"><X className="w-5 h-5" /></button>
        </div>
        
        <div className="p-6 border-b border-slate-200 shrink-0">
          <div className="flex flex-col sm:flex-row items-center gap-2 bg-slate-100 p-2 rounded-xl">
            <TabButton tab="form" label="Thông tin" icon={FileText} />
            <TabButton tab="editor" label="Soạn thảo" icon={Edit3} />
            <TabButton tab="attachments" label={`Đính kèm (${files.length})`} icon={Paperclip} />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 bg-slate-50/50">
          {activeTab === 'form' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 animate-in fade-in duration-200">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Tên công văn <span className="text-red-500">*</span></label>
                <input type="text" required className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" value={docData.documentName} onChange={e => setDocData({...docData, documentName: e.target.value})} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Trích yếu nội dung <span className="text-red-500">*</span></label>
                <textarea required rows={3} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" value={docData.contentSummary} onChange={e => setDocData({...docData, contentSummary: e.target.value})} />
              </div>
              <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Số Công Văn <span className="text-red-500">*</span></label><input type="text" required className="w-full border border-slate-300 rounded-lg p-2.5 transition" value={docData.documentNumber} onChange={e => setDocData({...docData, documentNumber: e.target.value})} /></div>
              <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Ngày gửi</label><input type="date" className="w-full border border-slate-300 rounded-lg p-2.5 transition" value={docData.sendDate} onChange={e => setDocData({...docData, sendDate: e.target.value})} /></div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Bộ phận soạn thảo</label>
                <SearchableSelect options={staffOptions} value={docData.department} onChange={value => setDocData({...docData, department: value})} placeholder="Chọn bộ phận" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Người ký</label>
                <SearchableSelect options={staffOptions} value={docData.signer} onChange={value => setDocData({...docData, signer: value})} placeholder="Chọn người ký" />
              </div>
              <div className="md:col-span-2"><label className="block text-sm font-medium text-slate-700 mb-1.5">Nơi nhận</label><input type="text" className="w-full border border-slate-300 rounded-lg p-2.5 transition" value={docData.recipient} onChange={e => setDocData({...docData, recipient: e.target.value})} /></div>
              <div className="md:col-span-2"><label className="block text-sm font-medium text-slate-700 mb-1.5">Ghi chú</label><textarea rows={2} className="w-full border border-slate-300 rounded-lg p-2.5 transition" value={docData.notes} onChange={e => setDocData({...docData, notes: e.target.value})} /></div>
            </div>
          )}

          {activeTab === 'editor' && (
            <div className="animate-in fade-in duration-200 h-full flex flex-col">
              <div className="border border-slate-300 rounded-lg overflow-hidden flex flex-col flex-grow bg-white">
                <EditorToolbar />
                <div
                    ref={editorRef}
                    contentEditable
                    onInput={e => setEditorContent(e.currentTarget.innerHTML)}
                    className="w-full p-4 flex-grow focus:outline-none resize-y overflow-auto custom-scrollbar"
                    placeholder="Soạn thảo nội dung công văn tại đây..."
                    style={{ minHeight: '300px' }}
                ></div>
              </div>
            </div>
          )}

          {activeTab === 'attachments' && (
             <div className="animate-in fade-in duration-200">
              <div 
                  className="mt-1 flex justify-center px-6 pt-10 pb-10 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer hover:border-indigo-500 transition-colors bg-slate-50"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files) {
                      setFiles(prev => [...prev, ...Array.from(e.dataTransfer.files)]);
                    }
                  }}
              >
                  <div className="space-y-1 text-center">
                      <UploadCloud className="mx-auto h-12 w-12 text-slate-400" />
                      <p className="text-sm text-slate-600">
                          Kéo và thả hoặc <span className="font-semibold text-indigo-600">tải tệp lên</span>
                      </p>
                      <p className="text-xs text-slate-500">Hỗ trợ đính kèm nhiều tệp tin</p>
                      <input ref={fileInputRef} type="file" multiple className="hidden" onChange={handleFileChange} />
                  </div>
              </div>
              {files.length > 0 && (
                  <div className="mt-4 space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-2">
                      <h4 className="text-sm font-medium text-slate-600">Tệp đã chọn:</h4>
                      {files.map((file, index) => (
                          <div key={index} className="flex items-center justify-between bg-slate-100 p-2.5 rounded-md text-sm">
                              <div className="flex items-center gap-2 overflow-hidden">
                                  <FileText className="w-5 h-5 text-slate-500 shrink-0" />
                                  <span className="font-medium text-slate-800 truncate" title={file.name}>{file.name}</span>
                                  <span className="text-slate-500 text-xs shrink-0">({formatBytes(file.size)})</span>
                              </div>
                              <button type="button" onClick={() => handleRemoveFile(file.name)} className="text-red-500 hover:text-red-700 p-1 rounded-full">
                                  <Trash2 className="w-4 h-4" />
                              </button>
                          </div>
                      ))}
                  </div>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-white border-t border-slate-200 flex justify-end gap-3 shrink-0">
          <button type="button" onClick={onClose} className="px-5 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-semibold transition">Hủy</button>
          <button type="submit" className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 font-semibold shadow-sm transition">
            <CheckCircle className="w-5 h-5"/> Tạo công văn
          </button>
        </div>
      </form>
    </div>
  );
};

const SignatureModal = ({ isOpen, onClose, onSign, doc }: {
  isOpen: boolean;
  onClose: () => void;
  onSign: (details: { dataUrl: string, placement: any }) => void;
  doc: OutgoingDocument;
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [mode, setMode] = useState<'draw' | 'upload' | null>(null);
  const fileUploadRef = useRef<HTMLInputElement>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  
  const pdfContainerRef = useRef<HTMLDivElement>(null);
  const [isPlaced, setIsPlaced] = useState(false);
  const [signaturePlacement, setSignaturePlacement] = useState({ x: 100, y: 100, width: 150, height: 75 });
  
  const interactionState = useRef({
      isDragging: false,
      isResizing: false,
      startX: 0,
      startY: 0,
      startWidth: 0,
      startHeight: 0,
      offsetX: 0,
      offsetY: 0
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const pdfAttachment = doc.attachments?.find(att => att.name.toLowerCase().endsWith('.pdf'));

  useEffect(() => {
    if (pdfAttachment?.file) {
      const url = URL.createObjectURL(pdfAttachment.file);
      setPdfUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [pdfAttachment]);

  useEffect(() => {
    if (mode === 'draw' && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
      }
    }
  }, [mode]);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const pos = e.nativeEvent instanceof MouseEvent 
      ? { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY }
      : { x: e.nativeEvent.touches[0].clientX - canvas.getBoundingClientRect().left, y: e.nativeEvent.touches[0].clientY - canvas.getBoundingClientRect().top };

    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = e.nativeEvent instanceof MouseEvent 
      ? { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY }
      : { x: e.nativeEvent.touches[0].clientX - canvas.getBoundingClientRect().left, y: e.nativeEvent.touches[0].clientY - canvas.getBoundingClientRect().top };
    
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleClearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  };
  
  const proceedToStep2 = (dataUrl: string) => {
      setSignatureDataUrl(dataUrl);
      setCurrentStep(2);
  }

  const handleSaveSignature = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const blank = document.createElement('canvas');
      blank.width = canvas.width;
      blank.height = canvas.height;
      if (canvas.toDataURL() === blank.toDataURL()) {
        alert("Vui lòng vẽ chữ ký của bạn.");
        return;
      }
      proceedToStep2(canvas.toDataURL('image/png'));
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        proceedToStep2(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      alert("Vui lòng chọn một tệp hình ảnh.");
    }
  };
  
  // Drag and Drop Logic
  const handleDragStart = (e: React.DragEvent<HTMLImageElement>) => {
    e.dataTransfer.setData("text/plain", "signature");
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };
  
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.getData("text/plain") === "signature" && pdfContainerRef.current) {
        const rect = pdfContainerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        setSignaturePlacement(prev => ({
            ...prev,
            x: x - (prev.width / 2),
            y: y - (prev.height / 2),
        }));
        setIsPlaced(true);
    }
  };

  // Placed Signature Interaction Logic
  const handleMouseDownOnSignature = (e: React.MouseEvent<HTMLDivElement>) => {
      e.preventDefault();
      interactionState.current.isDragging = true;
      interactionState.current.offsetX = e.clientX - signaturePlacement.x;
      interactionState.current.offsetY = e.clientY - signaturePlacement.y;
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
  };

  const handleMouseDownOnResizeHandle = (e: React.MouseEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      interactionState.current.isResizing = true;
      interactionState.current.startX = e.clientX;
      interactionState.current.startY = e.clientY;
      interactionState.current.startWidth = signaturePlacement.width;
      interactionState.current.startHeight = signaturePlacement.height;
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
  };

  const handleMouseMove = (e: MouseEvent) => {
    const { isDragging, isResizing, offsetX, offsetY, startX, startWidth, startHeight } = interactionState.current;
    if (isDragging && pdfContainerRef.current) {
      const rect = pdfContainerRef.current.getBoundingClientRect();
      const newX = e.clientX - offsetX;
      const newY = e.clientY - offsetY;
      setSignaturePlacement(prev => ({ ...prev, x: newX, y: newY }));
    }
    if (isResizing) {
      const dx = e.clientX - startX;
      const aspectRatio = startWidth / startHeight;
      const newWidth = Math.max(50, startWidth + dx); // Set a minimum width
      const newHeight = newWidth / aspectRatio;
      setSignaturePlacement(prev => ({ ...prev, width: newWidth, height: newHeight }));
    }
  };

  const handleMouseUp = () => {
    interactionState.current.isDragging = false;
    interactionState.current.isResizing = false;
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
  };

  const handleFinalSign = () => {
    if (!isPlaced || !signatureDataUrl) {
      alert("Vui lòng đặt chữ ký vào văn bản trước khi ký.");
      return;
    }
    onSign({
        dataUrl: signatureDataUrl,
        placement: signaturePlacement
    });
  };
  
  const resetSignature = () => {
    setSignatureDataUrl(null);
    setIsPlaced(false);
    setCurrentStep(1);
    setMode(null);
  };

  if (!isOpen) return null;
  
  const Step = ({ step, label, active }: { step: number; label: string; active: boolean }) => (
    <div className="flex items-center gap-3">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all ${active ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-300'}`}>
        {active ? <CheckCircle className="w-5 h-5" /> : step}
      </div>
      <span className={`font-semibold transition-colors ${active ? 'text-indigo-700' : 'text-slate-600'}`}>{label}</span>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl h-[90vh] flex flex-col">
        <div className="px-6 py-5 border-b border-slate-200 flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-800">Ký & Chuyển Ban Hành</h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100"><X className="w-5 h-5" /></button>
        </div>
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar */}
          <div className="w-80 bg-slate-50 border-r border-slate-200 p-6 flex flex-col gap-6 overflow-y-auto custom-scrollbar">
            <div className="space-y-4">
                <Step step={1} label="Tạo Chữ Ký" active={currentStep > 1} />
                <div className={`h-6 w-px bg-slate-300 ml-4 transition-opacity ${currentStep === 1 ? 'opacity-100' : 'opacity-50'}`}></div>
                <Step step={2} label="Chèn Vào Văn Bản" active={currentStep === 2} />
            </div>

            <div className="border-t border-slate-200 pt-6">
                {currentStep === 1 && (
                    <div className='animate-in fade-in duration-300'>
                        <h4 className="text-base font-bold text-slate-800 mb-4">Chọn phương thức</h4>
                        <button onClick={() => setMode('draw')} className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold border-2 transition-all mb-3 ${mode === 'draw' ? 'bg-indigo-100 border-indigo-500 text-indigo-800' : 'bg-white hover:bg-slate-100 border-slate-300'}`}>
                            <PenTool className="w-5 h-5" /> Ký tay
                        </button>
                        <button onClick={() => { setMode('upload'); fileUploadRef.current?.click(); }} className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold border-2 transition-all ${mode === 'upload' ? 'bg-indigo-100 border-indigo-500 text-indigo-800' : 'bg-white hover:bg-slate-100 border-slate-300'}`}>
                            <ImageIcon className="w-5 h-5" /> Tải ảnh lên
                        </button>
                        <input type="file" accept="image/*" ref={fileUploadRef} className="hidden" onChange={handleFileUpload} />
                        
                        {mode === 'draw' && (
                            <div className="mt-4 bg-white rounded-lg border-2 border-dashed border-slate-300 p-2 flex flex-col">
                                <p className="text-xs text-center text-slate-500 mb-2">Vẽ chữ ký của bạn vào ô bên dưới</p>
                                <canvas ref={canvasRef} width="280" height="140" className="bg-white cursor-crosshair rounded-md"
                                    onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={stopDrawing} onMouseLeave={stopDrawing}
                                    onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={stopDrawing}
                                ></canvas>
                                <div className="flex gap-2 mt-2">
                                    <button onClick={handleClearCanvas} className="flex-1 px-2 py-1.5 border rounded-md text-xs font-semibold hover:bg-slate-100 transition">Xóa</button>
                                    <button onClick={handleSaveSignature} className="flex-1 px-2 py-1.5 bg-indigo-600 text-white rounded-md text-xs font-semibold hover:bg-indigo-700 transition">Xác nhận</button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
                {currentStep === 2 && signatureDataUrl && (
                     <div className='animate-in fade-in duration-300'>
                        <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200 text-center">
                          <p className="text-sm font-bold text-indigo-800 mb-2">Kéo chữ ký vào văn bản</p>
                          <div className="bg-white p-2 border border-dashed border-slate-300 rounded-md inline-block">
                              <img 
                                  src={signatureDataUrl} 
                                  alt="Chữ ký" 
                                  className="h-[50px] w-auto max-w-[150px] cursor-grab"
                                  draggable="true"
                                  onDragStart={handleDragStart}
                              />
                          </div>
                          <p className="text-xs text-slate-600 mt-2">
                            Sau khi kéo vào, bạn có thể di chuyển và chỉnh lại kích thước.
                          </p>
                          <button onClick={resetSignature} className="text-xs text-red-600 hover:underline w-full text-center mt-3 flex items-center justify-center gap-1 font-medium">
                            <RotateCcw className="w-3 h-3" /> Tạo lại chữ ký
                          </button>
                        </div>
                     </div>
                )}
            </div>
          </div>
          {/* PDF Viewer */}
          <div className="flex-1 bg-slate-200 overflow-auto p-4 custom-scrollbar">
            {pdfUrl ? (
                <div 
                    ref={pdfContainerRef}
                    className="mx-auto bg-white shadow-lg w-[210mm] h-[297mm] relative overflow-hidden"
                    style={{'--tw-shadow': '0 4px 6px -1px rgba(0,0,0,.1),0 2px 4px -2px rgba(0,0,0,.1)', boxShadow: 'var(--tw-ring-offset-shadow,0 0 #0000),var(--tw-ring-shadow,0 0 #0000),var(--tw-shadow)'}}
                >
                    <img src="https://pro.omni-pdf.com/images/pdf-thumbnail.png" className="w-full h-full object-cover pointer-events-none" alt="PDF Document" />
                    {/* Placeholder content to simulate a real document */}
                    <div className="absolute top-20 left-20 pointer-events-none">
                        <h2 className="text-xl font-bold">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</h2>
                        <p className="text-center font-semibold">Độc lập - Tự do - Hạnh phúc</p>
                    </div>
                    <div className="absolute bottom-40 right-20 text-center pointer-events-none">
                        <p className="font-bold">HIỆU TRƯỞNG</p>
                        <p>(Ký, ghi rõ họ tên và đóng dấu)</p>
                    </div>

                    {/* Interaction Layer */}
                    {currentStep === 2 && signatureDataUrl && (
                        <>
                            {/* Dedicated Drop Zone */}
                            <div 
                                className="absolute inset-0 z-10"
                                onDragOver={handleDragOver}
                                onDrop={handleDrop}
                                onDragLeave={handleDragLeave}
                            >
                                {isDraggingOver && !isPlaced && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-indigo-900/10 backdrop-blur-sm pointer-events-none transition-opacity duration-300">
                                        <div className="bg-black/60 text-white px-4 py-2 rounded-lg text-center">
                                            <p className="font-semibold">Thả chữ ký của bạn vào đây</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                            
                            {/* Placed Signature */}
                            {isPlaced && (
                                <div
                                    className="absolute cursor-grab active:cursor-grabbing border-2 border-dashed border-transparent hover:border-indigo-500 transition-all z-20"
                                    style={{
                                        left: `${signaturePlacement.x}px`,
                                        top: `${signaturePlacement.y}px`,
                                        width: `${signaturePlacement.width}px`,
                                        height: `${signaturePlacement.height}px`,
                                    }}
                                    onMouseDown={handleMouseDownOnSignature}
                                >
                                    <img 
                                    src={signatureDataUrl} 
                                    alt="Chữ ký đã đặt"
                                    className="w-full h-full pointer-events-none"
                                    />
                                    <div
                                    className="absolute -right-1 -bottom-1 w-4 h-4 bg-indigo-600 border-2 border-white rounded-full cursor-nwse-resize"
                                    onMouseDown={handleMouseDownOnResizeHandle}
                                    ></div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            ) : (
                <div className="w-full h-full flex items-center justify-center bg-slate-100 p-8 text-center" style={{height: '297mm'}}>
                    <div>
                        <FileText className="w-16 h-16 mx-auto text-slate-300"/>
                        <p className="mt-4 text-slate-500 font-medium">
                            {doc.attachments?.length ? 'Không tìm thấy tệp PDF để ký.' : 'Công văn này không có tệp đính kèm.'}
                        </p>
                        <p className="text-sm text-slate-400 mt-1">Chức năng ký chỉ hoạt động với tệp .pdf.</p>
                    </div>
                </div>
            )}
          </div>
        </div>
        <div className="px-6 py-4 bg-white border-t border-slate-200 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-5 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-semibold transition">Hủy</button>
          <button
            type="button"
            onClick={handleFinalSign}
            disabled={currentStep !== 2 || !isPlaced}
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 font-semibold shadow-sm transition-all disabled:bg-slate-400 disabled:cursor-not-allowed"
          >
            <ShieldCheck className="w-5 h-5" /> Ký & Chuyển
          </button>
        </div>
      </div>
    </div>
  );
};

const PromulgateModal = ({ isOpen, onClose, doc, onSubmit }: {
  isOpen: boolean;
  onClose: () => void;
  doc: OutgoingDocument;
  onSubmit: (details: Partial<OutgoingDocument>) => void;
}) => {
  const [details, setDetails] = useState({
    documentNumber: doc.documentNumber,
    sendDate: new Date().toISOString().split('T')[0],
    dispatchMethod: '',
    notes: doc.notes || '',
  });
  const [dispatchMethods, setDispatchMethods] = useState<string[]>([]);
  
  const handleMethodToggle = (method: string) => {
    setDispatchMethods(prev => {
      if (prev.includes(method)) {
        return prev.filter(m => m !== method);
      } else {
        return [...prev, method];
      }
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...details,
      dispatchMethod: dispatchMethods.join(', '),
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <form onSubmit={handleFormSubmit} className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="px-6 py-5 border-b border-slate-200 flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-800">Cấp Số & Ban Hành Văn Bản</h3>
          <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-slate-100"><X className="w-5 h-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Số công văn đi (chính thức)</label>
            <input 
              type="text" 
              required 
              className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" 
              value={details.documentNumber}
              onChange={e => setDetails({...details, documentNumber: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Ngày ban hành</label>
            <input 
              type="date" 
              required
              className="w-full border border-slate-300 rounded-lg p-2.5 transition" 
              value={details.sendDate}
              onChange={e => setDetails({...details, sendDate: e.target.value})}
            />
          </div>
           <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Phương thức gửi</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {['Gửi qua email', 'Gửi qua hệ thống', 'In và gửi bưu điện', 'Lưu hành nội bộ'].map(method => (
                <button
                  type="button"
                  key={method}
                  onClick={() => handleMethodToggle(method)}
                  className={`px-3 py-1.5 text-sm font-semibold rounded-full border-2 transition-colors ${
                    dispatchMethods.includes(method)
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white hover:bg-indigo-50 border-slate-300'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Ghi chú ban hành</label>
            <textarea 
              rows={3} 
              className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" 
              placeholder="Thêm ghi chú nếu cần..."
              value={details.notes}
              onChange={e => setDetails({...details, notes: e.target.value})}
            />
          </div>
        </div>
        <div className="px-6 py-4 bg-white border-t border-slate-200 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-5 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-semibold transition">Hủy</button>
          <button type="submit" className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 font-semibold shadow-sm transition">
            <Send className="w-5 h-5" /> Xác nhận Ban Hành
          </button>
        </div>
      </form>
    </div>
  );
};


const DetailModal = ({ isOpen, onClose, doc, role, onSign, onPromulgate }: {
  isOpen: boolean;
  onClose: () => void;
  doc: OutgoingDocument | null;
  role: UserRole;
  onSign: (id: string, details: { dataUrl: string; placement: any }) => void;
  onPromulgate: (id: string, details: Partial<OutgoingDocument>) => void;
}) => {
  const [isSigningModalOpen, setIsSigningModalOpen] = useState(false);
  const [isPromulgateModalOpen, setIsPromulgateModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'details' | 'viewer'>('details');
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  useEffect(() => {
    // Reset view mode when doc changes or modal opens
    if (isOpen) {
      setViewMode('details');
    }
  }, [isOpen, doc]);
  
  // Effect to create PDF URL for viewer
  useEffect(() => {
    if (viewMode === 'viewer' && doc) {
      const pdfAttachment = doc.attachments?.find(att => att.name.toLowerCase().endsWith('.pdf'));
      if (pdfAttachment?.file) {
        const url = URL.createObjectURL(pdfAttachment.file);
        setPdfUrl(url);
        return () => URL.revokeObjectURL(url);
      }
    }
  }, [viewMode, doc]);

  if (!isOpen || !doc) return null;

  const handleSign = (details: { dataUrl: string, placement: any }) => {
    onSign(doc.id, details);
    setIsSigningModalOpen(false);
  };
  
  const handlePromulgate = (details: Partial<OutgoingDocument>) => {
    onPromulgate(doc.id, details);
    setIsPromulgateModalOpen(false);
    onClose();
  }
  
  const handleDownload = (attachment: Attachment) => {
    if (attachment.file) {
      const url = URL.createObjectURL(attachment.file);
      const a = document.createElement('a');
      a.href = url;
      a.download = attachment.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
        <div className={`bg-white rounded-lg shadow-xl w-full ${viewMode === 'viewer' ? 'max-w-4xl' : 'max-w-2xl'} max-h-[90vh] flex flex-col transition-all duration-300`}>
          {/* Header */}
          <div className="px-6 py-5 border-b border-slate-200 flex justify-between items-center">
            <div className="flex items-center gap-3">
              {viewMode === 'viewer' && (
                <button onClick={() => setViewMode('details')} className="text-slate-500 hover:text-slate-800 p-2 rounded-full hover:bg-slate-100">
                  <ArrowLeft className="w-5 h-5"/>
                </button>
              )}
              <div>
                <h3 className="text-lg font-bold text-slate-800">{doc.documentName}</h3>
                <p className="text-sm text-slate-500">{doc.documentNumber}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100"><X className="w-5 h-5" /></button>
          </div>
          
          {/* Body */}
          {viewMode === 'details' && (
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-slate-50">
              <div className="space-y-6">
                {/* Main Info */}
                <div className="bg-white p-5 rounded-lg border border-slate-200">
                  <h4 className="text-base font-bold text-slate-800 flex items-center mb-4"><Info className="w-5 h-5 mr-2 text-indigo-600" />Thông tin công văn</h4>
                  <dl>
                    <dt className="text-xs font-medium text-slate-500">Nội dung trích yếu</dt>
                    <dd className="text-slate-700 mb-4 text-sm">{doc.contentSummary}</dd>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div><dt className="text-xs font-medium text-slate-500">Ngày gửi/ban hành</dt><dd className="text-slate-700 font-medium">{new Date(doc.sendDate).toLocaleDateString('vi-VN')}</dd></div>
                      <div><dt className="text-xs font-medium text-slate-500">Bộ phận soạn thảo</dt><dd className="text-slate-700 font-medium">{doc.department}</dd></div>
                      <div><dt className="text-xs font-medium text-slate-500">Người ký</dt><dd className="text-slate-700 font-medium">{doc.signer}</dd></div>
                      <div><dt className="text-xs font-medium text-slate-500">Nơi nhận</dt><dd className="text-slate-700 font-medium">{doc.recipient}</dd></div>
                    </div>
                     {doc.status === OutgoingDocumentStatus.ISSUED && doc.dispatchMethod && <>
                      <dt className="text-xs font-medium text-slate-500 mt-4">Phương thức gửi</dt>
                      <dd className="text-slate-700 font-medium">{doc.dispatchMethod}</dd>
                    </>}
                    {doc.notes && <>
                      <dt className="text-xs font-medium text-slate-500 mt-4">Ghi chú</dt>
                      <dd className="text-slate-700 whitespace-pre-wrap text-sm">{doc.notes}</dd>
                    </>}
                  </dl>
                </div>

                {/* Attachments */}
                {doc.attachments && doc.attachments.length > 0 && (
                  <div className="bg-white p-5 rounded-lg border border-slate-200">
                    <h4 className="text-base font-bold text-slate-800 flex items-center mb-4"><Paperclip className="w-5 h-5 mr-2 text-indigo-600" />Tệp đính kèm ({doc.attachments.length})</h4>
                    <div className="space-y-2">
                      {doc.attachments.map((file: Attachment, index: number) => {
                        return (
                          <div key={index} className="flex items-center justify-between bg-slate-50 hover:bg-slate-100 border border-slate-200 p-2.5 rounded-md transition-colors">
                            <div className="flex items-center gap-3 overflow-hidden">
                              <FileText className="w-6 h-6 text-slate-500 shrink-0" />
                              <div>
                                <p className="text-sm font-semibold text-slate-800 truncate" title={file.name}>{file.name}</p>
                                <p className="text-xs text-slate-500">{file.size}</p>
                              </div>
                            </div>
                            <button onClick={() => handleDownload(file)} className={'text-indigo-600 hover:text-indigo-800 hover:border-indigo-500 text-xs font-bold shrink-0 ml-4 px-3.5 py-1.5 bg-white border border-slate-300 rounded-md shadow-sm transition'}>
                              Tải xuống
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {viewMode === 'viewer' && (
            <div className="flex-1 bg-slate-200 overflow-auto p-4 custom-scrollbar">
                {pdfUrl ? (
                    <div className="mx-auto bg-white shadow-lg w-[210mm] h-[297mm] relative overflow-hidden">
                        <img src="https://pro.omni-pdf.com/images/pdf-thumbnail.png" className="w-full h-full object-cover" alt="PDF Document" />
                        {/* Placeholder content */}
                        <div className="absolute top-20 left-20 pointer-events-none">
                            <h2 className="text-xl font-bold">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</h2>
                            <p className="text-center font-semibold">Độc lập - Tự do - Hạnh phúc</p>
                        </div>
                        <div className="absolute bottom-40 right-20 text-center pointer-events-none">
                            <p className="font-bold">HIỆU TRƯỞNG</p>
                            <p>(Ký, ghi rõ họ tên và đóng dấu)</p>
                        </div>
                        
                        {/* Placed Signature */}
                        {doc.status !== OutgoingDocumentStatus.WAITING_SIGNATURE && doc.signatureDataUrl && doc.signaturePlacement && (
                            <div
                                className="absolute pointer-events-none"
                                style={{
                                    left: `${doc.signaturePlacement.x}px`,
                                    top: `${doc.signaturePlacement.y}px`,
                                    width: `${doc.signaturePlacement.width}px`,
                                    height: `${doc.signaturePlacement.height}px`,
                                }}
                            >
                                <img 
                                    src={doc.signatureDataUrl} 
                                    alt="Chữ ký đã ký"
                                    className="w-full h-full"
                                />
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-100 p-8 text-center" style={{height: '297mm'}}>
                        <p>Không thể tải tệp PDF để xem.</p>
                    </div>
                )}
            </div>
          )}

          {/* Footer */}
          <div className="px-6 py-4 bg-white border-t border-slate-200 flex justify-between items-center">
            <div>
                 <StatusBadge status={doc.status} />
            </div>
            <div className="flex justify-end gap-2">
              {viewMode === 'details' ? (
                  <>
                      <button type="button" onClick={onClose} className="px-4 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-semibold transition whitespace-nowrap">Đóng</button>
                      
                      {role === UserRole.PRINCIPAL && doc.status === OutgoingDocumentStatus.WAITING_SIGNATURE && (
                        <button
                          type="button"
                          onClick={() => setIsSigningModalOpen(true)}
                          className="px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 font-semibold shadow-sm transition-colors whitespace-nowrap"
                        >
                          <ShieldCheck className="w-5 h-5" /> Ký & Chuyển
                        </button>
                      )}
                      
                       {role === UserRole.CLERK && doc.status === OutgoingDocumentStatus.SIGNED_WAITING_ISSUE && (
                        <button
                          type="button"
                          onClick={() => setIsPromulgateModalOpen(true)}
                          className="px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 font-semibold shadow-sm transition-colors whitespace-nowrap"
                        >
                          <Send className="w-4 h-4" /> Cấp Số & Ban Hành
                        </button>
                      )}

                      {doc.status !== OutgoingDocumentStatus.WAITING_SIGNATURE && (
                        <button
                          type="button"
                          onClick={() => setViewMode('viewer')}
                          disabled={!doc.attachments?.some(att => att.name.toLowerCase().endsWith('.pdf'))}
                          className="px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 font-semibold shadow-sm transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          <FileText className="w-4 h-4" /> Xem bản đã ký
                        </button>
                      )}
                  </>
              ) : (
                   <button type="button" onClick={() => setViewMode('details')} className="px-4 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-semibold transition whitespace-nowrap">Quay lại chi tiết</button>
              )}
            </div>
          </div>
        </div>
      </div>

      {isSigningModalOpen && (
        <SignatureModal 
          isOpen={isSigningModalOpen}
          onClose={() => setIsSigningModalOpen(false)}
          onSign={handleSign}
          doc={doc}
        />
      )}
      
      {isPromulgateModalOpen && (
        <PromulgateModal
            isOpen={isPromulgateModalOpen}
            onClose={() => setIsPromulgateModalOpen(false)}
            onSubmit={handlePromulgate}
            doc={doc}
        />
      )}
    </>
  );
};
