import React, { useState, useEffect } from 'react';
import { ShieldCheck, Loader2, AlertTriangle, QrCode } from 'lucide-react';
import { buildEInvoicePayload, generateQRDataUrl } from '../utils/eInvoiceEngine';
import { useLanguage } from '../context/LanguageContext';

/**
 * QRCodeDisplay — Reusable E-Invoice QR Code component
 * 
 * Props:
 * @param {Object} invoice - Invoice/order object with total, tax, timestamp
 * @param {Object} settings - App settings with storeName, vatNumber, taxRate, etc.
 * @param {'receipt'|'invoice'|'large'} size - Display size preset
 * @param {boolean} showBadge - Whether to show the "Verified E-Invoice" badge (default: true)
 * @param {string} className - Additional CSS classes
 */
export default function QRCodeDisplay({ invoice, settings, size = 'receipt', showBadge = true, className = '' }) {
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const { t } = useLanguage();

  // Size presets
  const sizeConfig = {
    receipt: { width: 140, containerClass: 'w-[140px]' },
    invoice: { width: 180, containerClass: 'w-[180px]' },
    large:   { width: 250, containerClass: 'w-[250px]' },
  };

  const config = sizeConfig[size] || sizeConfig.receipt;

  useEffect(() => {
    if (!invoice || !settings) {
      setLoading(false);
      return;
    }

    // Don't generate if e-invoicing is disabled
    if (settings.eInvoiceEnabled === false) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const generate = async () => {
      try {
        setLoading(true);
        setError(false);

        const payload = buildEInvoicePayload(invoice, settings);
        const dataUrl = await generateQRDataUrl(payload, {
          width: config.width,
          color: '#000000',
          background: '#ffffff',
        });

        if (!cancelled) {
          setQrDataUrl(dataUrl);
          setLoading(false);
        }
      } catch (err) {
        console.error('[QRCodeDisplay] Generation failed:', err);
        if (!cancelled) {
          setError(true);
          setLoading(false);
        }
      }
    };

    generate();
    return () => { cancelled = true; };
  }, [invoice, settings, config.width]);

  // If e-invoicing is disabled, don't render anything
  if (settings?.eInvoiceEnabled === false) return null;

  // Loading state
  if (loading) {
    return (
      <div className={`flex flex-col items-center justify-center py-3 ${className}`}>
        <div className="animate-spin">
          <Loader2 className="h-6 w-6 text-gray-400" />
        </div>
        <p className="text-[9px] text-gray-400 mt-1">Generating QR...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className={`flex flex-col items-center justify-center py-3 ${className}`}>
        <AlertTriangle className="h-5 w-5 text-amber-500" />
        <p className="text-[9px] text-amber-600 mt-1">QR Error</p>
      </div>
    );
  }

  // No QR generated (missing data)
  if (!qrDataUrl) {
    return null;
  }

  return (
    <div className={`flex flex-col items-center ${className}`}>
      {/* QR Code Image */}
      <div className={`${config.containerClass} aspect-square`}>
        <img 
          src={qrDataUrl} 
          alt="E-Invoice QR Code" 
          className="w-full h-full object-contain"
          style={{ imageRendering: 'pixelated' }}
        />
      </div>

      {/* Verification Badge */}
      {showBadge && (
        <div className="flex items-center gap-1 mt-2">
          <ShieldCheck className="h-3 w-3 text-green-600" />
          <span className="text-[9px] font-semibold text-green-700 tracking-wide uppercase">
            {t('einvoice.verified') || 'Verified E-Invoice'}
          </span>
        </div>
      )}

      {/* Scan instruction */}
      <p className="text-[8px] text-gray-400 mt-0.5 text-center">
        {t('einvoice.scanToVerify') || 'Scan to verify invoice'}
      </p>

      {/* Standard indicator */}
      {settings?.eInvoiceStandard && (
        <div className="flex items-center gap-1 mt-1">
          <QrCode className="h-2.5 w-2.5 text-gray-400" />
          <span className="text-[8px] text-gray-400 font-medium">
            {settings.eInvoiceStandard === 'ZATCA' ? 'ZATCA' : 'ETA'} Compliant
          </span>
        </div>
      )}
    </div>
  );
}
