import { IncomingDocument, OutgoingDocument, DocumentStatus, OutgoingDocumentStatus } from './types';

export const SCHOOL_STAFF = [
  { id: 'ht-lvc', name: 'Hiệu Trưởng Lê Văn C', role: 'Hiệu Trưởng' },
  { id: 'pht-ptd', name: 'Phó HT Phạm Thị D', role: 'Phó Hiệu Trưởng' },
  { id: 'vt-nva', name: 'Nguyễn Văn A (Văn thư)', role: 'Văn Thư' },
  { id: 'vt-ttb', name: 'Trần Thị B (Văn thư)', role: 'Văn Thư' },
  { id: 'bgh', name: 'Ban Giám Hiệu', role: 'Ban Giám Hiệu' },
  { id: 'ttcm', name: 'Tổ Trưởng Chuyên Môn', role: 'Tổ Trưởng' },
  { id: 'gv-k9', name: 'Tất cả giáo viên khối 9', role: 'Giáo Viên' },
  { id: 'gv-k10', name: 'Tất cả giáo viên khối 10', role: 'Giáo Viên' },
  { id: 'gv-k11', name: 'Tất cả giáo viên khối 11', role: 'Giáo Viên' },
  { id: 'gv-k12', name: 'Tất cả giáo viên khối 12', role: 'Giáo Viên' },
  { id: 'kt', name: 'Kế toán', role: 'Kế toán' },
  { id: 'dtn', name: 'Đoàn Thanh Niên', role: 'Đoàn thể' },
];

// Mock File Objects
const mockPdfIncoming1 = new File(['Nội dung file PDF giả cho công văn "Hướng dẫn kiểm tra học kỳ I".'], 'HD-kiem-tra-HK1.pdf', { type: 'application/pdf' });
const mockDocxIncoming1 = new File(['Nội dung file Word giả.'], 'Phu-luc-kem-theo.docx', { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
const mockPdfIncoming4 = new File(['Nội dung file PDF giả cho công văn "Kế hoạch tổ chức hoạt động ngoại khóa tháng 11".'], 'ke-hoach-tham-quan.pdf', { type: 'application/pdf' });
const mockPdfReport1 = new File(['Nội dung file PDF giả cho biên bản họp tổ Toán.'], 'bien-ban-hop-to-toan.pdf', { type: 'application/pdf' });
const mockDocxReport1 = new File(['Nội dung file Word giả cho đề cương ôn tập.'], 'de-cuong-on-tap-van.docx', { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });

const mockPdfOutgoing1 = new File(['Nội dung file PDF giả cho công văn "Báo cáo cơ sở vật chất đầu năm".'], 'BC_CSVC_2023.pdf', { type: 'application/pdf' });
const mockPdfOutgoing2 = new File(['Nội dung file PDF giả cho công văn "Thông báo nghỉ lễ Quốc Khánh 2/9".'], 'TB_NghiLe_2-9.pdf', { type: 'application/pdf' });
const mockDocxOutgoing3 = new File(['Nội dung file Word giả cho kế hoạch hội trại.'], 'KH_Hoitrai_26-3.docx', { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
const mockPdfOutgoingHoliday = new File(['Nội dung file PDF giả cho công văn "Thông báo nghỉ lễ".'], 'TB_NghiLe.pdf', { type: 'application/pdf' });


// Placeholder signature image
const mockSignatureUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAPoAAABkCAYAAACvgC0DAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAPmSURBVHgB7d3BThVlHMfxR8E4joZJdHbEJG5GZz+AIz+AY+I0Mpo44AAxMhpdjO4kjdGxiWMENxGExG2YwsXo6KgyLjjj98Ervt8v8D1vT2/3e/N7X/K9vUIAAAAAAAAAAADwZ/Nudg8AAAAAAAAAAAAAAAAA4CtS9L/ZPUIAAAAAAAAAAAAAAAAAAMB3pOgH2T1CAAAAAAAAAAAAAAAAAADAd6ToB9k9QoDl2tvbi7q7u+Xg4GC5ubmZ3cMcM6d9+/alr6+v7B4hAAAAAAAAAABgX4t0tN1TjBnl5eXl9+/fl4GBgexeYY7ZlJSUJJ8/f5bdIwQAAAAAAAAAALCnRTtau6cYMePj4yVZWVnJ3tXmGN20adPk4uJids8QAAAAAAAAAADAni3S0e+z2wD9+vVLe3t72b3aHGOsra2V/v7+7B4hAAAAAAAAAABgT4t09PosNkCjo6Pl6Oho9q42x+jTp0+TdevWZXePEAAAAAAAAAAAAPZ0SUe/x+IDNDw8XAYGBtIHDx5k93pzzJlevXol27ZtS+49AQAAAAAAAADAnizp6NfYfIAODg6WY8eOZe9rc8yYvLw8efPmzex+AgAAAAAAAACAPVvS0e+weACdnZ3l8OHD2X3anLNmzZo1iY+Pz2YSAAAAAAAAAACAPV/S0a+weACdnJwsr1+/zu7T5pwxOTlZ/v7+biYBAAAAAAAAAMDerOjoV1E8QIODg+XIkSOZe9qcs1u3bpV3795lEwEAAAAAAAAAwJ6v6OhVUTxAeno6+eDBA3dPc85OTk7K4cOH2UQAAAAAAAAAAPC2FH01iweIr6+v7J4gAAAAAAAAAACAb0nRV7N4gMTERHn//n12TwAAAAAAAAAAAN+SovtVDgAAAAAAAAAAAAAAAADA6FL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0AwAAAAAAAAAAAAAAAADAKFL0A8seAIAAA4klEQVSA7wIAAAAAAAAAAAAAAADA/8s/w2wVl26/XWkAAAAASUVORK5CYII=';

export const INCOMING_DATA: IncomingDocument[] = [
  {
    id: 'in-1',
    stt: 1,
    documentName: 'Hướng dẫn kiểm tra học kỳ I',
    documentNumber: '123/SGDĐT-VP',
    issueDate: '2023-10-25',
    issuingAuthority: 'Sở Giáo dục và Đào tạo',
    contentSummary: 'V/v Hướng dẫn tổ chức kiểm tra học kỳ I năm học 2023-2024 cho các khối lớp.',
    arrivalDate: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString().split('T')[0], // Gần đây để tạo thông báo
    receiver: 'Nguyễn Văn A (Văn thư)',
    executor: 'Ban Giám Hiệu, Tổ Trưởng CM',
    isUrgent: true,
    status: DocumentStatus.COMPLETED,
    directive: 'Các tổ trưởng chuyên môn triển khai gấp theo đúng hướng dẫn của Sở.',
    report: `Báo cáo kết quả triển khai công văn 123/SGDĐT-VP:

1.  Tổ Toán-Tin: Đã phổ biến đến tất cả giáo viên. Lên kế hoạch ôn tập và ra đề cương chi tiết cho các khối lớp.
2.  Tổ Ngữ Văn: Đã tổ chức họp tổ, thống nhất ma trận đề thi.
3.  Tổ Ngoại Ngữ: Đã triển khai và nhắc nhở giáo viên tuân thủ đúng lịch kiểm tra của Sở.

Tất cả các tổ đã hoàn thành việc triển khai.`,
    reportAttachments: [
      { name: 'bien-ban-hop-to-toan.pdf', size: '256 KB', file: mockPdfReport1 },
      { name: 'de-cuong-on-tap-van.docx', size: '128 KB', file: mockDocxReport1 },
    ],
    attachments: [
      { name: 'HD-kiem-tra-HK1.pdf', size: '1.2 MB', file: mockPdfIncoming1 },
      { name: 'Phu-luc-kem-theo.docx', size: '345 KB', file: mockDocxIncoming1 },
    ]
  },
  {
    id: 'in-2',
    stt: 2,
    documentName: 'Triệu tập hội nghị sơ kết công tác thi đua',
    documentNumber: '45/UBND-VX',
    issueDate: '2023-10-27',
    issuingAuthority: 'UBND Quận',
    contentSummary: 'Triệu tập Hiệu trưởng các trường THPT trên địa bàn tham dự hội nghị sơ kết công tác thi đua, khen thưởng.',
    arrivalDate: '2023-10-28',
    receiver: 'Trần Thị B',
    executor: 'Hiệu Trưởng',
    notes: 'Lịch họp vào thứ 2 tuần sau',
    status: DocumentStatus.COMPLETED,
    directive: 'Văn thư chuẩn bị tài liệu báo cáo để tham dự họp.',
    report: 'Đã tham dự và báo cáo tại hội nghị.'
  },
  {
    id: 'in-3',
    stt: 3,
    documentName: 'Tập huấn sử dụng sách giáo khoa mới lớp 9',
    documentNumber: '88/BGDĐT-GDTrH',
    issueDate: '2023-10-20',
    issuingAuthority: 'Bộ Giáo dục',
    contentSummary: 'V/v tổ chức tập huấn trực tuyến cho giáo viên cốt cán về việc sử dụng SGK mới cho lớp 9.',
    arrivalDate: '2023-10-29',
    receiver: 'Nguyễn Văn A',
    executor: 'Tất cả giáo viên khối 9',
    status: DocumentStatus.NEW,
    directive: '',
    report: ''
  },
  {
    id: 'in-4',
    stt: 4,
    documentName: 'Kế hoạch tổ chức hoạt động ngoại khóa tháng 11',
    documentNumber: '15/KH-THPTXYZ',
    issueDate: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString().split('T')[0],
    issuingAuthority: 'Trường THPT XYZ',
    contentSummary: 'Triển khai kế hoạch tham quan và học tập tại Bảo tàng Lịch sử cho học sinh khối 10.',
    arrivalDate: new Date().toISOString().split('T')[0],
    receiver: 'Nguyễn Văn A (Văn thư)',
    executor: 'Tất cả giáo viên khối 10, Đoàn Thanh Niên',
    status: DocumentStatus.IN_PROGRESS,
    directive: 'Đoàn Thanh niên phối hợp GVCN khối 10 lên kế hoạch chi tiết, đảm bảo an toàn cho học sinh.',
    report: '',
    attachments: [
      { name: 'ke-hoach-tham-quan.pdf', size: '512 KB', file: mockPdfIncoming4 },
    ]
  },
  {
    id: 'in-5',
    stt: 5,
    documentName: 'Thư mời tham dự Lễ khai giảng năm học mới',
    documentNumber: 'TM-05/SGDĐT',
    issueDate: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString().split('T')[0],
    issuingAuthority: 'Sở Giáo dục và Đào tạo',
    contentSummary: 'Trân trọng kính mời Hiệu trưởng trường THPT XYZ tham dự Lễ khai giảng năm học 2023-2024.',
    arrivalDate: new Date().toISOString().split('T')[0],
    receiver: 'Nguyễn Văn A (Văn thư)',
    executor: 'Hiệu Trưởng',
    status: DocumentStatus.NEW,
    isUrgent: true,
    directive: '',
    report: '',
    attachments: []
  }
];

export const OUTGOING_DATA: OutgoingDocument[] = [
  {
    id: 'out-1',
    stt: 1,
    documentName: 'Báo cáo cơ sở vật chất đầu năm',
    documentNumber: '01/BC-THPT',
    department: 'Ban Giám Hiệu',
    contentSummary: 'Báo cáo tình hình cơ sở vật chất đầu năm học 2023-2024.',
    sendDate: '2023-11-01',
    signer: 'Hiệu Trưởng Lê Văn C',
    recipient: 'Phòng GD&ĐT',
    status: OutgoingDocumentStatus.ISSUED,
    signatureDataUrl: mockSignatureUrl,
    signaturePlacement: { x: 550, y: 650, width: 150, height: 75 },
    dispatchMethod: 'Gửi qua hệ thống',
    notes: 'Cần gửi sớm trước cuối tuần.',
    attachments: [{ name: 'BC_CSVC_2023.pdf', size: '1.5 MB', file: mockPdfOutgoing1 }],
  },
  {
    id: 'out-2',
    stt: 2,
    documentName: 'Thông báo nghỉ lễ',
    documentNumber: '02/TB-THPT',
    department: 'Phòng Hành Chính',
    contentSummary: 'V/v thông báo lịch nghỉ lễ đến toàn thể cán bộ, giáo viên, nhân viên.',
    sendDate: '2023-08-28',
    signer: 'Phó HT Phạm Thị D',
    recipient: 'Toàn trường',
    status: OutgoingDocumentStatus.SIGNED_WAITING_ISSUE,
    signatureDataUrl: mockSignatureUrl,
    signaturePlacement: { x: 540, y: 660, width: 160, height: 80 },
    attachments: [{ name: 'TB_NghiLe.pdf', size: '210 KB', file: mockPdfOutgoingHoliday }],
  },
  {
    id: 'out-3',
    stt: 3,
    documentName: 'Kế hoạch Hội trại 26/3',
    documentNumber: '03/KH-DoanTN',
    department: 'Đoàn Thanh Niên',
    contentSummary: 'Kế hoạch chi tiết tổ chức hội trại truyền thống Chào mừng ngày thành lập Đoàn 26/3.',
    sendDate: '2023-11-05',
    signer: 'Bí thư Đoàn',
    recipient: 'BGH duyệt',
    status: OutgoingDocumentStatus.WAITING_SIGNATURE,
    notes: 'Họp triển khai vào T2',
    attachments: [{ name: 'KH_Hoitrai_26-3.docx', size: '450 KB', file: mockDocxOutgoing3 }],
  }
];