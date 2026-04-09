import React from 'react';
import { X, MessageCircle, Printer } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import QRCodeDisplay from '../QRCodeDisplay';

export default function ReceiptModal({ 
  showReceipt, setShowReceipt, lastOrder, settings, shareViaWhatsApp, printReceipt 
}) {
  const { t } = useLanguage();

  if (!showReceipt || !lastOrder) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 print:p-0 print:bg-transparent animate-in fade-in duration-200 print:absolute print:inset-0">
      <div className="bg-white text-black w-full max-w-[320px] rounded-xl shadow-2xl overflow-hidden print:shadow-none print:w-full border border-border print:border-none relative">
        
        {/* Action buttons - Hidden in Print */}
        <div className="absolute top-2 right-2 flex gap-1 print:hidden">
          <button onClick={() => setShowReceipt(false)} className="p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Receipt Content - Styled specifically for thermal printers */}
        <div className="p-6 pt-8 font-mono text-sm" id="thermal-receipt">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-black tracking-tighter">{settings.storeName}</h2>
            <p className="text-xs text-gray-500 mt-1">{settings.address}</p>
            <p className="text-xs text-gray-500">Tel: {settings.contactPhone}</p>
            {settings.vatNumber && (
              <p className="text-xs text-gray-500 mt-0.5">VAT: {settings.vatNumber}</p>
            )}
            {settings.receiptHeader && <p className="text-xs text-gray-500 mt-1">{settings.receiptHeader}</p>}
          </div>

          <div className="flex justify-between border-b border-dashed border-gray-300 pb-3 mb-3 text-xs">
            <div>
              <p>Order: {lastOrder.id}</p>
              <p>Date: {lastOrder.date.split(',')[0]} {lastOrder.date.split(',')[1]}</p>
            </div>
            <div className="text-right">
              <p>Cashier: Admin</p>
              <p>Customer: {lastOrder.customer === 'Walk-in Customer' ? 'Walk-in' : 'Member'}</p>
            </div>
          </div>

          <table className="w-full text-xs mb-4">
            <thead>
              <tr className="border-b border-dashed border-gray-300">
                <th className="py-2 text-left w-1/2">Item</th>
                <th className="py-2 text-center w-1/4">Qty</th>
                <th className="py-2 text-right w-1/4">Total</th>
              </tr>
            </thead>
            <tbody>
              {lastOrder.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-1.5 align-top">
                    <div className="truncate pr-2">{item.name}</div>
                    <div className="text-[10px] text-gray-500">{settings.currency}{item.price.toFixed(2)}</div>
                  </td>
                  <td className="py-1.5 text-center align-top">{item.qty}</td>
                  <td className="py-1.5 text-right align-top">{settings.currency}{(item.price * item.qty).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-dashed border-gray-300 pt-3 space-y-1 text-xs">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{settings.currency}{lastOrder.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax ({settings.taxRate}%):</span>
              <span>{settings.currency}{lastOrder.tax.toFixed(2)}</span>
            </div>
            {lastOrder.discount > 0 && (
              <div className="flex justify-between font-bold">
                <span>Discount:</span>
                <span>-{settings.currency}{lastOrder.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-black border-t border-black mt-2 pt-2">
              <span>TOTAL:</span>
              <span>{settings.currency}{lastOrder.total.toFixed(2)}</span>
            </div>
            {lastOrder.amountPaid > lastOrder.total && (
              <>
                <div className="flex justify-between mt-1 text-gray-600">
                  <span>{t('pos.amountPaid') || 'Paid'}:</span>
                  <span>{settings.currency}{lastOrder.amountPaid.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>{t('pos.changeDue') || 'Change'}:</span>
                  <span>{settings.currency}{lastOrder.changeDue.toFixed(2)}</span>
                </div>
              </>
            )}
          </div>

          {/* ──── E-Invoice QR Code Section ──── */}
          <div className="mt-6 mb-4 text-center">
            {settings.eInvoiceEnabled !== false ? (
              <div className="border-t border-dashed border-gray-300 pt-4">
                <QRCodeDisplay 
                  invoice={{
                    total: lastOrder.total,
                    tax: lastOrder.tax,
                    timestamp: lastOrder.timestamp || new Date().toISOString(),
                  }} 
                  settings={settings} 
                  size="receipt"
                  showBadge={true}
                />
              </div>
            ) : (
              <>
                {/* Fallback barcode for non-e-invoice mode */}
                <div className="flex justify-center mt-3 h-10 w-full px-4">
                  <div className="w-1 bg-black h-full mx-0.5" />
                  <div className="w-0.5 bg-black h-full mx-0.5" />
                  <div className="w-2 bg-black h-full mx-0.5" />
                  <div className="w-1 bg-black h-full mx-0.5" />
                  <div className="w-1 bg-black h-full mx-0.5" />
                  <div className="w-0.5 bg-black h-full mx-0.5" />
                  <div className="w-1.5 bg-black h-full mx-0.5" />
                  <div className="w-1 bg-black h-full mx-0.5" />
                  <div className="w-0.5 bg-black h-full mx-0.5" />
                  <div className="w-2 bg-black h-full mx-0.5" />
                  <div className="w-1 bg-black h-full mx-0.5" />
                  <div className="w-1 bg-black h-full mx-0.5" />
                  <div className="w-0.5 bg-black h-full mx-0.5" />
                  <div className="w-2 bg-black h-full mx-0.5" />
                </div>
              </>
            )}
            <p className="text-[10px] tracking-[0.3em] font-mono mt-1">{lastOrder.id}</p>
            <p className="text-[10px] mt-2">{settings.receiptFooter || 'Thank you for your business!'}</p>
          </div>

          {/* Action Buttons - Hidden in Print */}
          <div className="flex flex-col gap-2 mt-6 print:hidden">
            <button 
              onClick={shareViaWhatsApp}
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-bold text-sm bg-green-500 text-white hover:bg-green-600 transition-colors w-full"
            >
              <MessageCircle className="h-4 w-4" />
              {t('pos.shareWhatsApp') || 'Share via WhatsApp'}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => setShowReceipt(false)}
                className="py-2.5 px-4 rounded-lg font-bold text-sm bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
              >
                {t('pos.newSale')}
              </button>
              <button 
                onClick={printReceipt}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-bold text-sm bg-black text-white hover:bg-black/80 transition-colors"
              >
                <Printer className="h-4 w-4" />
                {t('pos.printReceipt')}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
