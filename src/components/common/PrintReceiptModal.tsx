import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FiPrinter, FiX } from 'react-icons/fi';
import { parseLocalDateTime } from '../../utils/formatters';

interface Invoice {
  id: number;
  amount: number;
  type: string;
  description: string;
  status: string;
  createdAt: string;
  paymentDate?: string;
  paymentMethod?: string;
  patient: {
    id: number;
    fullName: string;
  };
  appointment?: {
    id: number;
    appointmentTime?: string;
  };
}

interface PrintReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
}

const formatPaymentMethod = (method?: string) => {
  if (!method) return 'Tiền mặt';
  const upper = method.trim().toUpperCase();
  if (upper === 'CASH') return 'Tiền mặt';
  if (upper === 'TRANSFER' || upper === 'BANK_TRANSFER' || upper === 'VIETQR') return 'Chuyển khoản (VietQR)';
  if (upper === 'CARD') return 'Thẻ ngân hàng';
  return method;
};

export const PrintReceiptModal: React.FC<PrintReceiptModalProps> = ({
  isOpen,
  onClose,
  invoice,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen || !invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const paymentDate =
    parseLocalDateTime(invoice.paymentDate) ||
    parseLocalDateTime(invoice.appointment?.appointmentTime) ||
    parseLocalDateTime(invoice.createdAt) ||
    new Date();

  const dayStr = String(paymentDate.getDate()).padStart(2, '0');
  const monthStr = String(paymentDate.getMonth() + 1).padStart(2, '0');
  const timeStr = paymentDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/65 backdrop-blur-xs p-2 sm:p-4 overflow-hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl max-h-[92vh] bg-slate-100 rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-slate-200/80">
        {/* Controls Header - Not Printed */}
        <div className="no-print shrink-0 bg-white px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4 shadow-xs z-10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
              <FiPrinter className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-slate-900 text-sm sm:text-base truncate">
                Xem trước Biên lai thu viện phí
              </h3>
              <p className="text-xs text-slate-500 truncate">
                Mẫu in phiếu thu tiền viện phí khổ A5 ngang
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <FiPrinter className="w-4 h-4 shrink-0" />
              <span>In biên lai / Lưu PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              title="Đóng (Esc)"
              className="p-2.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Paper Area */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-6 bg-slate-200/80">
          <div
            id="printable-receipt"
            className="w-full max-w-[700px] mx-auto bg-white text-slate-900 p-6 sm:p-8 rounded-xl shadow-lg border border-slate-300 leading-normal font-sans box-border"
          >
            {/* Header */}
            <div className="flex justify-between items-start gap-4 border-b-2 border-slate-900 pb-3.5 mb-4">
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-black text-emerald-800 uppercase tracking-tight leading-snug">
                  Phòng Khám Đa Khoa YouMed
                </h1>
                <p className="text-[11px] sm:text-xs text-slate-600 font-medium mt-0.5 leading-snug">
                  123 Hải Triều, P. Bến Nghé, Quận 1, TP.HCM &bull; Hotline: 1900 1234
                </p>
              </div>
              <div className="text-right text-xs shrink-0 whitespace-nowrap space-y-0.5">
                <p>
                  <span className="text-slate-500">Số phiếu:</span>{' '}
                  <strong className="text-slate-900 font-mono">HD-{invoice.id}</strong>
                </p>
                <p>
                  <span className="text-slate-500">Ca khám:</span>{' '}
                  <strong className="text-slate-900 font-mono">#{invoice.appointment?.id || '—'}</strong>
                </p>
              </div>
            </div>

            {/* Title */}
            <div className="text-center my-4">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 uppercase tracking-wide whitespace-nowrap">
                Biên Lai Thu Tiền Viện Phí
              </h2>
              <p className="text-xs text-slate-500 italic mt-1 whitespace-nowrap">
                Ngày {dayStr} tháng {monthStr} năm {paymentDate.getFullYear()} ({timeStr})
              </p>
            </div>

            {/* Patient & Content Info */}
            <div className="space-y-2.5 text-xs mb-5">
              <div className="flex justify-between items-baseline gap-4 border-b border-dashed border-slate-200 pb-2">
                <span className="text-slate-600 shrink-0 whitespace-nowrap">Họ tên bệnh nhân / Người nộp:</span>
                <strong className="text-slate-900 uppercase text-sm font-bold text-right">
                  {invoice.patient.fullName}
                </strong>
              </div>
              <div className="flex justify-between items-baseline gap-4 border-b border-dashed border-slate-200 pb-2">
                <span className="text-slate-600 shrink-0 whitespace-nowrap">Nội dung thanh toán:</span>
                <span className="text-slate-800 font-medium text-right">
                  {invoice.description || 'Phí khám bệnh'}
                </span>
              </div>
              <div className="flex justify-between items-baseline gap-4 border-b border-dashed border-slate-200 pb-2">
                <span className="text-slate-600 shrink-0 whitespace-nowrap">Phương thức thanh toán:</span>
                <span className="font-semibold text-emerald-800 whitespace-nowrap text-right">
                  {formatPaymentMethod(invoice.paymentMethod)}
                </span>
              </div>
              <div className="flex justify-between items-center gap-4 border-b-2 border-slate-900 py-2.5">
                <span className="text-sm font-bold text-slate-900 shrink-0 whitespace-nowrap">
                  Tổng số tiền đã thu:
                </span>
                <span className="text-lg sm:text-xl font-black text-emerald-700 whitespace-nowrap shrink-0">
                  {invoice.amount.toLocaleString('vi-VN')} VNĐ
                </span>
              </div>
            </div>

            {/* Signatures */}
            <div className="grid grid-cols-2 gap-6 text-center text-xs pt-4">
              <div className="flex flex-col justify-between h-28">
                <div>
                  <p className="font-bold text-slate-700 uppercase tracking-wide whitespace-nowrap">Người nộp tiền</p>
                  <p className="text-[11px] text-slate-400 italic mt-0.5 whitespace-nowrap">(Ký và ghi rõ họ tên)</p>
                </div>
                <div>
                  <p className="font-bold text-slate-800 text-sm">{invoice.patient.fullName}</p>
                </div>
              </div>

              <div className="flex flex-col justify-between h-28">
                <div>
                  <p className="font-bold text-slate-900 uppercase tracking-wide whitespace-nowrap">
                    Người thu tiền / Thủ quỹ
                  </p>
                  <p className="text-[11px] text-slate-400 italic mt-0.5 whitespace-nowrap">(Ký và đóng dấu)</p>
                </div>
                <div className="my-auto flex flex-col items-center">
                  <span className="text-[11px] text-emerald-700 font-semibold uppercase tracking-wider bg-emerald-50 border border-emerald-300 px-3 py-0.5 rounded-md whitespace-nowrap">
                    ✓ ĐÃ THU TIỀN
                  </span>
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-sm whitespace-nowrap">Bộ phận Thu ngân YouMed</p>
                </div>
              </div>
            </div>

            {/* Notice */}
            <div className="mt-5 pt-2.5 border-t border-slate-200 flex justify-between items-center gap-3 text-[10px] text-slate-400 italic">
              <span className="whitespace-nowrap shrink-0">Hệ thống phòng khám YouMed</span>
              <span className="text-center whitespace-nowrap">Vui lòng giữ lại biên lai để đối chiếu khi cần thiết</span>
              <span className="whitespace-nowrap shrink-0">Trang 1/1</span>
            </div>
          </div>
        </div>
      </div>

      {/* Global Receipt Print Style */}
      <style>{`
        @media print {
          body {
            visibility: hidden !important;
            background: white !important;
          }
          #printable-receipt,
          #printable-receipt * {
            visibility: visible !important;
          }
          #printable-receipt {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: none !important;
            height: auto !important;
            margin: 0 !important;
            padding: 8mm 12mm !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            background: white !important;
            z-index: 999999 !important;
            box-sizing: border-box !important;
          }
          .no-print {
            display: none !important;
          }
          @page {
            size: A5 landscape;
            margin: 6mm;
          }
        }
      `}</style>
    </div>
  );

  return createPortal(modalContent, document.body);
};
