import React, { useState, useEffect, useRef } from 'react';
import { Plus, Search, Filter, Download, FileText, User, MessageSquare, CheckSquare, X, UploadCloud, Paperclip, Trash2, ChevronDown, Workflow, Info } from 'lucide-react';
import { IncomingDocument, UserRole, DocumentStatus, Attachment } from '../types';
import { SCHOOL_STAFF } from '../constants';

interface IncomingDocsProps {
  data: IncomingDocument[];
  role: UserRole;
  onAdd: (doc: Omit<IncomingDocument, 'id' | 'status'>) => void;
  onUpdate: (doc: IncomingDocument) => void;
  docToOpen?: string;
  onDocOpened: () => void;
}

const StatusBadge: React.FC<{ status: DocumentStatus }> = ({ status }) => {
  const statusStyles = {
    [DocumentStatus.NEW]: 'bg-amber-100 text-amber-800',
    [DocumentStatus.IN_PROGRESS]: 'bg-sky-100 text-sky-800',
    [DocumentStatus.COMPLETED]: 'bg-emerald-100 text-emerald-800',
  };
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${statusStyles[status]}`}>
      {status}
    </span>
  );
};

const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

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


export const IncomingDocs: React.FC<IncomingDocsProps> = ({ data, role, onAdd, onUpdate, docToOpen, onDocOpened }) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<IncomingDocument | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const handleOpenDetail = (doc: IncomingDocument) => {
    setSelectedDoc(doc);
    setIsDetailModalOpen(true);
  };
  
  const handleAdd = (doc: Omit<IncomingDocument, 'id' | 'status'>) => {
    onAdd(doc);
    setIsAddModalOpen(false);
  };

  useEffect(() => {
    if (docToOpen) {
      const doc = data.find(d => d.id === docToOpen);
      if (doc) {
        handleOpenDetail(doc);
      }
      onDocOpened(); // Reset the trigger in App.tsx
    }
  }, [docToOpen, data, onDocOpened]);

  const filteredData = data.filter(d => 
    d.contentSummary.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.documentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.documentName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Tìm kiếm theo tên, số CV, nội dung..." 
            className="w-full pl-11 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          {role === UserRole.CLERK && (
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="flex-1 sm:flex-none flex items-center justify-center px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-semibold shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-px"
            >
              <Plus className="w-5 h-5 mr-2" /> Thêm mới
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-100 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-12">STT</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-40">Số CV / Cơ quan BH</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Tên & Nội dung công văn</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-40">Thời gian</th>
                <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-48">Phân công</th>
                <th className="px-5 py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-wider w-32">Trạng thái</th>
                <th className="px-5 py-3 text-right text-xs font-bold text-slate-500 uppercase tracking-wider w-28">Thao tác</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {filteredData.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500 text-center font-medium">{doc.stt}</td>
                  <td className="px-5 py-4 whitespace-nowrap text-sm">
                    <div className="font-semibold text-slate-900">{doc.documentNumber}</div>
                    <div className="text-xs text-slate-500">{doc.issuingAuthority}</div>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-600 max-w-xs">
                    <div className="font-semibold text-slate-900 line-clamp-1 flex items-center">
                       <span className="truncate" title={doc.documentName}>{doc.documentName}</span>
                       {doc.notes && <MessageSquare className="w-3.5 h-3.5 ml-2 text-slate-400 shrink-0" title={doc.notes} />}
                    </div>
                    <div className="text-xs text-slate-500 line-clamp-1" title={doc.contentSummary}>{doc.contentSummary}</div>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-sm">
                    <div className="text-slate-900">
                      <span className="text-slate-500 text-xs font-medium">BH: </span>
                      {new Date(doc.issueDate).toLocaleDateString('vi-VN')}
                    </div>
                    <div className="text-slate-900">
                      <span className="text-slate-500 text-xs font-medium">Đến: </span>
                      {new Date(doc.arrivalDate).toLocaleDateString('vi-VN')}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-700">
                     <div className="text-slate-900 line-clamp-1" title={doc.receiver}>
                       <span className="text-slate-500 text-xs font-medium">Nhận: </span>
                       {doc.receiver}
                     </div>
                     <div className="text-slate-900 line-clamp-1" title={doc.executor}>
                       <span className="text-slate-500 text-xs font-medium">TH: </span>
                       {doc.executor}
                     </div>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-sm text-center">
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

      {/* Add Modal */}
      {isAddModalOpen && (
        <AddModal 
          isOpen={isAddModalOpen} 
          onClose={() => setIsAddModalOpen(false)}
          onSubmit={handleAdd}
          stt={data.length + 1}
        />
      )}
      
      {/* Detail Modal */}
      {isDetailModalOpen && selectedDoc && (
        <DetailModal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          doc={selectedDoc}
          role={role}
          onUpdate={onUpdate}
        />
      )}
    </div>
  );
};

// MODALS as separate components for clarity

const AddModal = ({ isOpen, onClose, onSubmit, stt }: any) => {
  const [docData, setDocData] = useState({
    stt: stt,
    documentName: '',
    documentNumber: '',
    issuingAuthority: '',
    contentSummary: '',
    issueDate: new Date().toISOString().split('T')[0],
    arrivalDate: new Date().toISOString().split('T')[0],
    receiver: '',
    executor: ''
  });
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const staffOptions = SCHOOL_STAFF.map(staff => ({ value: staff.id, label: staff.name }));

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prevFiles => [...prevFiles, ...Array.from(e.target.files)]);
    }
     // Reset file input to allow selecting the same file again
    if(e.target) e.target.value = '';
  };

  const handleRemoveFile = (fileName: string) => {
    setFiles(prevFiles => prevFiles.filter(file => file.name !== fileName));
  };
  
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (docData.documentNumber && docData.contentSummary && docData.documentName) {
      const attachments: Attachment[] = files.map(file => ({
        name: file.name,
        size: formatBytes(file.size),
        file: file,
      }));
      onSubmit({ ...docData, attachments });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="px-6 py-5 bg-slate-50 border-b border-slate-200 flex justify-between items-center sticky top-0 z-10 rounded-t-lg">
          <h3 className="text-lg font-bold text-slate-800">Thêm Công Văn Đến Mới</h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleFormSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 overflow-y-auto custom-scrollbar">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Tên công văn <span className="text-red-500">*</span></label>
            <input type="text" required className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" onChange={e => setDocData({...docData, documentName: e.target.value})} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Nội dung / Trích yếu <span className="text-red-500">*</span></label>
            <textarea required rows={3} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" onChange={e => setDocData({...docData, contentSummary: e.target.value})} />
          </div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Số Công Văn <span className="text-red-500">*</span></label><input type="text" required className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" onChange={e => setDocData({...docData, documentNumber: e.target.value})} /></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Cơ quan ban hành</label><input type="text" className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" onChange={e => setDocData({...docData, issuingAuthority: e.target.value})} /></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Ngày ban hành</label><input type="date" className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" value={docData.issueDate} onChange={e => setDocData({...docData, issueDate: e.target.value})} /></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Ngày nhận</label><input type="date" className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" value={docData.arrivalDate} onChange={e => setDocData({...docData, arrivalDate: e.target.value})} /></div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Người nhận (Văn thư)</label>
            <SearchableSelect 
              options={staffOptions}
              value={docData.receiver}
              onChange={(value) => setDocData({...docData, receiver: value})}
              placeholder='Tìm & chọn người nhận'
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Người thực hiện</label>
            <SearchableSelect 
              options={staffOptions}
              value={docData.executor}
              onChange={(value) => setDocData({...docData, executor: value})}
              placeholder='Tìm & chọn người thực hiện'
            />
          </div>
          
          <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Tệp đính kèm</label>
              <div 
                  className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer hover:border-indigo-500 transition-colors bg-slate-50"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files) {
                      setFiles(prevFiles => [...prevFiles, ...Array.from(e.dataTransfer.files)]);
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
                  <div className="mt-4 space-y-2 max-h-32 overflow-y-auto custom-scrollbar pr-2">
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
          <div className="md:col-span-2 pt-4 flex justify-end gap-3"><button type="button" onClick={onClose} className="px-5 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-semibold transition">Hủy</button><button type="submit" className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold transition">Lưu vào sổ</button></div>
        </form>
      </div>
    </div>
  );
};

// MultiSearchableSelect Component for DetailModal
interface MultiSearchableSelectProps {
  options: { value: string; label: string }[];
  value: string; // comma-separated string
  onChange: (value: string) => void;
  placeholder?: string;
}

const MultiSearchableSelect: React.FC<MultiSearchableSelectProps> = ({ options, value, onChange, placeholder }) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const selectedLabels = value ? value.split(',').map(s => s.trim()).filter(Boolean) : [];

  const filteredOptions = options.filter(option =>
    !selectedLabels.includes(option.label) &&
    option.label.toLowerCase().includes(query.toLowerCase())
  );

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
    const newSelectedLabels = [...selectedLabels, optionLabel];
    onChange(newSelectedLabels.join(', '));
    setQuery('');
    setIsOpen(false);
  };

  const handleRemove = (labelToRemove: string) => {
    const newSelectedLabels = selectedLabels.filter(label => label !== labelToRemove);
    onChange(newSelectedLabels.join(', '));
  };

  return (
    <div className="relative mt-1" ref={wrapperRef}>
      <div 
        className="w-full border border-slate-300 rounded-lg p-1.5 pr-10 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 flex flex-wrap items-center gap-1.5 min-h-[46px] bg-white cursor-text transition"
        onClick={() => {
            const input = wrapperRef.current?.querySelector('input');
            if (input) input.focus();
        }}
      >
        {selectedLabels.map(label => (
          <span key={label} className="bg-indigo-100 text-indigo-800 text-sm font-medium px-2.5 py-1 rounded-md flex items-center gap-1.5 whitespace-nowrap">
            {label}
            <button type="button" onClick={(e) => { e.stopPropagation(); handleRemove(label); }} className="text-indigo-500 hover:text-indigo-700">
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
        ))}
        <input
          type="text"
          placeholder={selectedLabels.length === 0 ? placeholder : ''}
          className="flex-grow border-none focus:ring-0 p-1 outline-none text-sm bg-transparent"
          value={query}
          onChange={e => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-2">
            <button type="button" onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }} className="p-1 text-slate-400 hover:text-slate-600">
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
                className={`px-4 py-2 text-sm text-slate-800 cursor-pointer hover:bg-indigo-50`}
                onClick={() => handleSelect(option.label)}
              >
                {option.label}
              </li>
            ))
          ) : (
             <li className="px-4 py-2 text-sm text-slate-500">{query ? 'Không tìm thấy' : 'Không có lựa chọn'}</li>
          )}
        </ul>
      )}
    </div>
  );
};


const DetailModal = ({ isOpen, onClose, doc, role, onUpdate }: any) => {
  const [formData, setFormData] = useState(doc);
  const [newReportFiles, setNewReportFiles] = useState<File[]>([]);
  const reportFileInputRef = useRef<HTMLInputElement>(null);
  const staffOptions = SCHOOL_STAFF.map(staff => ({ value: staff.id, label: staff.name }));
  
  useEffect(() => {
    setFormData(doc);
    setNewReportFiles([]);
  }, [doc]);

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

  const handleSave = () => {
    const newAttachments: Attachment[] = newReportFiles.map(file => ({
      name: file.name,
      size: formatBytes(file.size),
      file: file,
    }));
    const updatedDoc = {
      ...formData,
      reportAttachments: [...(formData.reportAttachments || []), ...newAttachments]
    };
    onUpdate(updatedDoc);
    onClose();
  };
  
  const handleReportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setNewReportFiles(prev => [...prev, ...Array.from(e.target.files)]);
    }
    if (e.target) e.target.value = '';
  };

  const handleRemoveExistingReportAttachment = (fileName: string) => {
    setFormData((prev: IncomingDocument) => ({
      ...prev,
      reportAttachments: prev.reportAttachments?.filter((att: Attachment) => att.name !== fileName)
    }));
  };

  const handleRemoveNewReportFile = (fileName: string) => {
    setNewReportFiles(prev => prev.filter(file => file.name !== fileName));
  };
  
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="px-6 py-5 bg-slate-50 border-b border-slate-200 flex justify-between items-center rounded-t-lg">
          <div>
            <h3 className="text-lg font-bold text-slate-800">{doc.documentName}</h3>
            <p className="text-sm text-slate-500">{doc.documentNumber}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100"><X className="w-5 h-5" /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-slate-50">
           <div className="space-y-6">
              {/* Main Info */}
              <div className="bg-white p-5 rounded-lg border border-slate-200">
                  <h4 className="text-base font-bold text-slate-800 flex items-center mb-4"><Info className="w-5 h-5 mr-2 text-indigo-600" />Thông tin công văn</h4>
                  <dl>
                    <dt className="text-xs font-medium text-slate-500">Nội dung trích yếu</dt>
                    <dd className="text-slate-700 mb-4 text-sm">{doc.contentSummary}</dd>
                    
                    <dt className="text-xs font-medium text-slate-500">Cơ quan ban hành</dt>
                    <dd className="text-slate-700 mb-4 text-sm">{doc.issuingAuthority}</dd>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <dt className="text-xs font-medium text-slate-500">Ngày ban hành</dt>
                        <dd className="text-slate-700 font-medium">{new Date(doc.issueDate).toLocaleDateString('vi-VN')}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-slate-500">Ngày đến</dt>
                        <dd className="text-slate-700 font-medium">{new Date(doc.arrivalDate).toLocaleDateString('vi-VN')}</dd>
                      </div>
                    </div>
                  </dl>
              </div>

              {/* Attachments */}
              {doc.attachments && doc.attachments.length > 0 && (
                 <div className="bg-white p-5 rounded-lg border border-slate-200">
                    <h4 className="text-base font-bold text-slate-800 flex items-center mb-4"><Paperclip className="w-5 h-5 mr-2 text-indigo-600" />Tệp đính kèm ({doc.attachments.length})</h4>
                    <div className="space-y-2">
                      {doc.attachments.map((file: Attachment, index: number) => (
                         <div key={index} className="flex items-center justify-between bg-slate-50 hover:bg-slate-100 border border-slate-200 p-2.5 rounded-md transition-colors">
                            <div className="flex items-center gap-3 overflow-hidden">
                              <FileText className="w-6 h-6 text-slate-500 shrink-0" />
                              <div>
                                <p className="text-sm font-semibold text-slate-800 truncate" title={file.name}>{file.name}</p>
                                <p className="text-xs text-slate-500">{file.size}</p>
                              </div>
                            </div>
                            <button onClick={() => handleDownload(file)} className="text-indigo-600 hover:text-indigo-800 text-xs font-bold shrink-0 ml-4 px-3.5 py-1.5 bg-white border border-slate-300 hover:border-indigo-500 rounded-md shadow-sm transition">Tải xuống</button>
                          </div>
                      ))}
                    </div>
                </div>
              )}

              {/* Workflow Card */}
              <div className="bg-white p-5 rounded-lg border border-slate-200">
                <h4 className="text-base font-bold text-slate-800 flex items-center mb-4"><Workflow className="w-5 h-5 mr-2 text-indigo-600" />Quy trình xử lý</h4>
                <div className="space-y-4">
                    <div>
                      <label className="text-sm font-semibold text-slate-600 mb-2 block">Trạng thái hiện tại</label>
                      <StatusBadge status={formData.status} />
                    </div>
                    <div>
                        <label className="text-sm font-semibold text-slate-600 mb-1 block">Người thực hiện</label>
                        {role === UserRole.PRINCIPAL ? (
                          <MultiSearchableSelect 
                            options={staffOptions}
                            value={formData.executor}
                            onChange={(value) => setFormData({...formData, executor: value})}
                            placeholder="Tìm & chọn người thực hiện"
                          />
                        ) : (
                          <div className="bg-slate-100 p-2.5 rounded-md text-sm text-slate-800 min-h-[46px] flex items-center">{formData.executor}</div>
                        )}
                    </div>
                    {role === UserRole.TEACHER && (
                      <div>
                        <label className="text-sm font-semibold text-slate-600 mb-2 block">Cập nhật trạng thái</label>
                         <div className="flex flex-wrap gap-2">
                            {Object.values(DocumentStatus).map(status => (
                              <button key={status} onClick={() => setFormData({...formData, status})} className={`px-3 py-1.5 text-xs font-semibold rounded-full border-2 ${formData.status === status ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white hover:bg-slate-100'}`}>
                                {status}
                              </button>
                            ))}
                          </div>
                      </div>
                    )}
                </div>
              </div>

              {/* Directive Card */}
              <div className="bg-white p-5 rounded-lg border border-slate-200">
                  <h4 className="text-base font-bold text-slate-800 flex items-center mb-4"><MessageSquare className="w-5 h-5 mr-2 text-indigo-600" />Ý kiến chỉ đạo</h4>
                  {role === UserRole.PRINCIPAL ? (
                      <textarea 
                        rows={5} 
                        className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-y min-h-[120px] transition" 
                        placeholder="Nhập ý kiến chỉ đạo..."
                        value={formData.directive} 
                        onChange={e => setFormData({...formData, directive: e.target.value})} 
                      />
                  ) : (
                    <div className="bg-slate-100 p-3 rounded-md text-sm text-slate-800 min-h-[120px] whitespace-pre-wrap">{formData.directive || <span className="text-slate-400">Chưa có chỉ đạo.</span>}</div>
                  )}
              </div>

              {/* Report Card */}
              <div className="bg-white p-5 rounded-lg border border-slate-200">
                  <h4 className="text-base font-bold text-slate-800 flex items-center mb-4"><CheckSquare className="w-5 h-5 mr-2 text-emerald-600" />Nội dung báo cáo</h4>
                  {role === UserRole.TEACHER ? (
                    <>
                      <textarea 
                        rows={5} 
                        className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-y min-h-[120px] transition" 
                        placeholder="Nhập nội dung báo cáo..."
                        value={formData.report || ''} 
                        onChange={e => setFormData({...formData, report: e.target.value})} 
                      />
                      <div className="mt-4">
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Đính kèm tệp báo cáo</label>
                        <div 
                            className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer hover:border-indigo-500 transition-colors bg-slate-50"
                            onClick={() => reportFileInputRef.current?.click()}
                        >
                            <div className="space-y-1 text-center">
                                <UploadCloud className="mx-auto h-10 w-10 text-slate-400" />
                                <p className="text-sm text-slate-600">
                                    Kéo thả hoặc <span className="font-semibold text-indigo-600">tải tệp lên</span>
                                </p>
                            </div>
                            <input ref={reportFileInputRef} type="file" multiple className="hidden" onChange={handleReportFileChange} />
                        </div>
                      </div>

                      {(formData.reportAttachments?.length > 0 || newReportFiles.length > 0) && (
                          <div className="mt-4 space-y-2 max-h-32 overflow-y-auto custom-scrollbar pr-2">
                              {formData.reportAttachments?.map((file: Attachment, index: number) => (
                                  <div key={`existing-report-${index}`} className="flex items-center justify-between bg-slate-100 p-2 rounded-md text-sm">
                                      <div className="flex items-center gap-2 overflow-hidden">
                                          <FileText className="w-5 h-5 text-slate-500 shrink-0" />
                                          <span className="font-medium text-slate-800 truncate" title={file.name}>{file.name}</span>
                                          <span className="text-slate-500 text-xs shrink-0">({file.size})</span>
                                      </div>
                                      <button type="button" onClick={() => handleRemoveExistingReportAttachment(file.name)} className="text-red-500 hover:text-red-700 p-1 rounded-full">
                                          <Trash2 className="w-4 h-4" />
                                      </button>
                                  </div>
                              ))}
                              {newReportFiles.map((file, index) => (
                                  <div key={`new-report-${index}`} className="flex items-center justify-between bg-white p-2 rounded-md text-sm border border-slate-200">
                                      <div className="flex items-center gap-2 overflow-hidden">
                                          <FileText className="w-5 h-5 text-indigo-500 shrink-0" />
                                          <span className="font-medium text-slate-800 truncate" title={file.name}>{file.name}</span>
                                          <span className="text-slate-500 text-xs shrink-0">({formatBytes(file.size)})</span>
                                      </div>
                                      <button type="button" onClick={() => handleRemoveNewReportFile(file.name)} className="text-red-500 hover:text-red-700 p-1 rounded-full">
                                          <Trash2 className="w-4 h-4" />
                                      </button>
                                  </div>
                              ))}
                          </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="bg-slate-100 p-3 rounded-md text-sm text-slate-800 min-h-[120px] whitespace-pre-wrap">{formData.report || <span className="text-slate-400">Chưa có báo cáo.</span>}</div>
                       {formData.reportAttachments && formData.reportAttachments.length > 0 && (
                          <div className="mt-4">
                              <h5 className="text-sm font-semibold text-slate-600 mb-2">Tệp báo cáo đính kèm:</h5>
                              <div className="space-y-2">
                                  {formData.reportAttachments.map((file: Attachment, index: number) => (
                                      <div key={index} className="flex items-center justify-between bg-white hover:bg-slate-50 border border-slate-200 p-2.5 rounded-md transition-colors">
                                          <div className="flex items-center gap-3 overflow-hidden">
                                              <FileText className="w-6 h-6 text-slate-500 shrink-0" />
                                              <div>
                                                  <p className="text-sm font-semibold text-slate-800 truncate" title={file.name}>{file.name}</p>
                                                  <p className="text-xs text-slate-500">{file.size}</p>
                                              </div>
                                          </div>
                                          <button onClick={() => handleDownload(file)} className="text-indigo-600 hover:text-indigo-800 text-xs font-bold shrink-0 ml-4 px-3.5 py-1.5 bg-white border border-slate-300 hover:border-indigo-500 rounded-md shadow-sm transition">Tải xuống</button>
                                      </div>
                                  ))}
                              </div>
                          </div>
                      )}
                    </>
                  )}
              </div>
           </div>
        </div>

        <div className="px-6 py-4 bg-white border-t border-slate-200 flex justify-end gap-3 rounded-b-lg">
          <button type="button" onClick={onClose} className="px-5 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-semibold transition">Đóng</button>
          {(role === UserRole.PRINCIPAL || role === UserRole.TEACHER) &&
            <button type="button" onClick={handleSave} className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 font-semibold shadow-sm transition">
              <CheckSquare className="w-5 h-5"/> Lưu thay đổi
            </button>
          }
        </div>
      </div>
    </div>
  )
};