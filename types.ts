export enum UserRole {
  PRINCIPAL = 'Hiệu Trưởng', // Can sign, view all
  CLERK = 'Văn Thư',       // Can add/edit, view all
  TEACHER = 'Giáo Viên',    // Can view assigned,
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  INCOMING = 'INCOMING',
  OUTGOING = 'OUTGOING',
}

export enum DocumentStatus {
  NEW = 'Mới',
  IN_PROGRESS = 'Đang xử lý',
  COMPLETED = 'Hoàn thành',
}

export enum OutgoingDocumentStatus {
  WAITING_SIGNATURE = 'Chờ ký',
  SIGNED_WAITING_ISSUE = 'Đã ký - Chờ ban hành',
  ISSUED = 'Đã ban hành',
}

export interface Attachment {
  name: string;
  size: string;
  file: File;
}

export interface IncomingDocument {
  id: string;
  stt: number; // Số thứ tự
  documentName: string; // Tên công văn
  documentNumber: string; // Số CV / Ký hiệu
  issueDate: string; // Ngày ban hành
  issuingAuthority: string; // Cơ quan ban hành (Sở GD, Bộ GD...)
  contentSummary: string; // Trích yếu nội dung
  arrivalDate: string; // Ngày đến
  receiver: string; // Người nhận
  executor: string; // Người triển khai/thực hiện
  notes?: string; // Ghi chú
  isUrgent?: boolean;
  // New fields for workflow
  status: DocumentStatus;
  directive?: string; // Chỉ đạo của Hiệu trưởng
  report?: string; // Báo cáo của người thực hiện
  reportAttachments?: Attachment[]; // Tệp đính kèm cho báo cáo
  attachments?: Attachment[];
}

export interface OutgoingDocument {
  id: string;
  stt: number;
  documentName: string; // Tên công văn
  documentNumber: string; // Số CV
  department: string; // Bộ phận soạn thảo/ban hành
  contentSummary: string; // Trích yếu nội dung
  sendDate: string; // Ngày gửi
  signer: string; // Người ký
  recipient: string; // Nơi nhận
  status: OutgoingDocumentStatus; // Trạng thái ký & ban hành
  signatureDataUrl?: string; // Base64 data URL of the signature image
  signaturePlacement?: { // Position and size of the signature on the document
    x: number;
    y: number;
    width: number;
    height: number;
  };
  dispatchMethod?: string; // Phương thức gửi
  notes?: string;
  attachments?: Attachment[];
}

export interface MockData {
  incoming: IncomingDocument[];
  outgoing: OutgoingDocument[];
}

export interface Notification {
  id: string;
  message: string;
  context: string;
  timestamp: Date;
  read: boolean;
  linkTo: { view: ViewState, docId: string };
}
