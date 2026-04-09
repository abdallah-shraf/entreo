/**
 * E-Invoice Engine — ZATCA / ETA Compliant
 * 
 * Generates TLV-encoded QR codes for electronic invoices
 * Compatible with:
 *   - ZATCA (Saudi Arabia) — Phase 1 & 2
 *   - ETA  (Egypt) — E-Invoicing standard
 * 
 * TLV Tags:
 *   Tag 1: Seller Name
 *   Tag 2: VAT Registration Number
 *   Tag 3: Invoice Timestamp (ISO 8601)
 *   Tag 4: Invoice Total (with VAT)
 *   Tag 5: VAT Amount
 */

import QRCode from 'qrcode';

// ─── TLV Encoder ────────────────────────────────────────────────
// Tag-Length-Value encoding as required by ZATCA Phase 2

/**
 * Encode a single TLV field
 * @param {number} tag - Tag number (1-5)
 * @param {string} value - The value string
 * @returns {Uint8Array}
 */
function encodeTLV(tag, value) {
  const encoder = new TextEncoder();
  const valueBytes = encoder.encode(value);
  const tlv = new Uint8Array(2 + valueBytes.length);
  tlv[0] = tag;
  tlv[1] = valueBytes.length;
  tlv.set(valueBytes, 2);
  return tlv;
}

/**
 * Build complete TLV buffer from invoice fields
 * @param {Object} fields
 * @param {string} fields.sellerName
 * @param {string} fields.vatNumber
 * @param {string} fields.timestamp - ISO 8601 date string
 * @param {string} fields.totalWithVat
 * @param {string} fields.vatAmount
 * @returns {Uint8Array}
 */
function buildTLVBuffer(fields) {
  const parts = [
    encodeTLV(1, fields.sellerName),
    encodeTLV(2, fields.vatNumber),
    encodeTLV(3, fields.timestamp),
    encodeTLV(4, fields.totalWithVat),
    encodeTLV(5, fields.vatAmount),
  ];
  
  const totalLength = parts.reduce((sum, p) => sum + p.length, 0);
  const buffer = new Uint8Array(totalLength);
  let offset = 0;
  
  for (const part of parts) {
    buffer.set(part, offset);
    offset += part.length;
  }
  
  return buffer;
}

/**
 * Convert Uint8Array to Base64 string
 * @param {Uint8Array} buffer
 * @returns {string}
 */
function uint8ArrayToBase64(buffer) {
  let binary = '';
  for (let i = 0; i < buffer.length; i++) {
    binary += String.fromCharCode(buffer[i]);
  }
  return btoa(binary);
}

// ─── Public API ─────────────────────────────────────────────────

/**
 * Build the e-invoice payload from order/invoice + settings
 * @param {Object} invoice - The invoice/order object
 * @param {Object} settings - The app settings (storeName, vatNumber, etc.)
 * @returns {Object} eInvoice payload
 */
export function buildEInvoicePayload(invoice, settings) {
  const timestamp = invoice.timestamp || new Date().toISOString();
  const totalWithVat = typeof invoice.total === 'number' ? invoice.total.toFixed(2) : String(invoice.total);
  const vatAmount = typeof invoice.tax === 'number' ? invoice.tax.toFixed(2) : 
                    typeof invoice.vatAmount === 'number' ? invoice.vatAmount.toFixed(2) :
                    (parseFloat(totalWithVat) * (settings.taxRate / (100 + settings.taxRate))).toFixed(2);

  return {
    sellerName: settings.storeName || 'Smart ERP',
    vatNumber: settings.vatNumber || '000000000000000',
    timestamp,
    totalWithVat,
    vatAmount,
    standard: settings.eInvoiceStandard || 'ETA',
  };
}

/**
 * Generate TLV-encoded Base64 string for QR code content
 * @param {Object} payload - eInvoice payload from buildEInvoicePayload
 * @returns {string} Base64 encoded TLV string
 */
export function generateTLVBase64(payload) {
  const buffer = buildTLVBuffer({
    sellerName: payload.sellerName,
    vatNumber: payload.vatNumber,
    timestamp: payload.timestamp,
    totalWithVat: payload.totalWithVat,
    vatAmount: payload.vatAmount,
  });
  return uint8ArrayToBase64(buffer);
}

/**
 * Generate QR Code as Data URL (PNG)
 * @param {Object} payload - eInvoice payload
 * @param {Object} [options] - QR code options
 * @param {number} [options.width=200] - Width in pixels
 * @param {string} [options.color='#000000'] - Foreground color
 * @param {string} [options.background='#ffffff'] - Background color
 * @returns {Promise<string>} Data URL of the QR code image
 */
export async function generateQRDataUrl(payload, options = {}) {
  const tlvBase64 = generateTLVBase64(payload);
  
  const qrOptions = {
    width: options.width || 200,
    margin: 1,
    color: {
      dark: options.color || '#000000',
      light: options.background || '#ffffff',
    },
    errorCorrectionLevel: 'M',
  };
  
  try {
    const dataUrl = await QRCode.toDataURL(tlvBase64, qrOptions);
    return dataUrl;
  } catch (err) {
    console.error('[E-Invoice] QR Code generation failed:', err);
    throw err;
  }
}

/**
 * Decode a TLV Base64 string back to human-readable fields (for verification)
 * @param {string} base64String
 * @returns {Object} Decoded fields
 */
export function decodeTLVBase64(base64String) {
  try {
    const binary = atob(base64String);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    
    const decoder = new TextDecoder();
    const fields = {};
    const tagNames = {
      1: 'sellerName',
      2: 'vatNumber',
      3: 'timestamp',
      4: 'totalWithVat',
      5: 'vatAmount',
    };
    
    let offset = 0;
    while (offset < bytes.length) {
      const tag = bytes[offset];
      const length = bytes[offset + 1];
      const value = decoder.decode(bytes.slice(offset + 2, offset + 2 + length));
      fields[tagNames[tag] || `tag${tag}`] = value;
      offset += 2 + length;
    }
    
    return fields;
  } catch (err) {
    console.error('[E-Invoice] TLV decode failed:', err);
    return null;
  }
}
