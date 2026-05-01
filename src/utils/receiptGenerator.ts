/**
 * Receipt Generator Utility
 * Generates unique order IDs and downloadable HTML receipts
 * with GST/CGST breakdown, customer info, and order details.
 */

export function generateOrderId(): string {
  const prefix = "EVO";
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

export interface ReceiptData {
  orderId: string;
  customerName: string;
  customerEmail: string;
  description: string;
  amount: number; // base amount before tax
  date: string;
  paymentMethod?: string;
  status: string;
  type: "trainer" | "subscription";
}

function calculateTax(amount: number) {
  // GST 18% (split into CGST 9% + SGST 9%)
  const baseAmount = +(amount / 1.18).toFixed(2);
  const cgst = +((baseAmount * 9) / 100).toFixed(2);
  const sgst = +((baseAmount * 9) / 100).toFixed(2);
  const totalTax = +(cgst + sgst).toFixed(2);
  const grandTotal = +(baseAmount + totalTax).toFixed(2);
  return { baseAmount, cgst, sgst, totalTax, grandTotal };
}

export function downloadReceipt(data: ReceiptData) {
  const tax = calculateTax(data.amount);
  const receiptDate = new Date(data.date).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const receiptTime = new Date(data.date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Receipt - ${data.orderId}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background: #f0f2f5;
      color: #1a1a2e;
      padding: 40px 20px;
      display: flex;
      justify-content: center;
    }
    .receipt-container {
      width: 100%;
      max-width: 600px;
      background: #ffffff;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 20px 60px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.06);
    }
    .receipt-header {
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);
      padding: 32px 36px;
      color: #fff;
      position: relative;
      overflow: hidden;
    }
    .receipt-header::before {
      content: '';
      position: absolute;
      top: -50%;
      right: -20%;
      width: 300px;
      height: 300px;
      background: radial-gradient(circle, rgba(34,197,94,0.15) 0%, transparent 70%);
      border-radius: 50%;
    }
    .receipt-header .logo {
      font-size: 28px;
      font-weight: 800;
      letter-spacing: 3px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .receipt-header .logo span {
      color: #22c55e;
    }
    .receipt-header .subtitle {
      font-size: 11px;
      color: rgba(255,255,255,0.5);
      letter-spacing: 2px;
      text-transform: uppercase;
      margin-top: 4px;
    }
    .receipt-header .receipt-badge {
      position: absolute;
      top: 32px;
      right: 36px;
      background: rgba(34,197,94,0.15);
      border: 1px solid rgba(34,197,94,0.3);
      color: #22c55e;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 2px;
      text-transform: uppercase;
      padding: 6px 14px;
      border-radius: 20px;
    }
    .order-strip {
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      padding: 16px 36px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .order-strip .order-id {
      font-size: 13px;
      font-weight: 700;
      color: #0f172a;
      letter-spacing: 0.5px;
    }
    .order-strip .order-date {
      font-size: 12px;
      color: #64748b;
    }
    .receipt-body {
      padding: 32px 36px;
    }
    .section-title {
      font-size: 10px;
      font-weight: 700;
      color: #94a3b8;
      letter-spacing: 2px;
      text-transform: uppercase;
      margin-bottom: 12px;
    }
    .customer-info {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 28px;
      padding-bottom: 24px;
      border-bottom: 1px dashed #e2e8f0;
    }
    .info-item .label {
      font-size: 10px;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }
    .info-item .value {
      font-size: 14px;
      font-weight: 600;
      color: #1e293b;
    }
    .line-items {
      margin-bottom: 24px;
    }
    .line-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid #f1f5f9;
    }
    .line-item:last-child { border-bottom: none; }
    .line-item .item-label {
      font-size: 14px;
      color: #475569;
    }
    .line-item .item-value {
      font-size: 14px;
      font-weight: 600;
      color: #1e293b;
    }
    .line-item.tax .item-label {
      font-size: 13px;
      color: #94a3b8;
    }
    .line-item.tax .item-value {
      font-size: 13px;
      font-weight: 500;
      color: #64748b;
    }
    .total-section {
      background: linear-gradient(135deg, #0f172a, #1e293b);
      margin: 0 -36px;
      padding: 24px 36px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .total-section .total-label {
      font-size: 12px;
      color: rgba(255,255,255,0.6);
      text-transform: uppercase;
      letter-spacing: 2px;
      font-weight: 700;
    }
    .total-section .total-value {
      font-size: 28px;
      font-weight: 800;
      color: #22c55e;
    }
    .gst-notice {
      margin-top: 24px;
      padding: 16px;
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 10px;
      font-size: 11px;
      color: #166534;
      line-height: 1.5;
    }
    .gst-notice strong { font-weight: 700; }
    .receipt-footer {
      background: #f8fafc;
      border-top: 1px solid #e2e8f0;
      padding: 24px 36px;
      text-align: center;
    }
    .receipt-footer .company {
      font-size: 12px;
      font-weight: 700;
      color: #475569;
      letter-spacing: 1px;
    }
    .receipt-footer .address {
      font-size: 11px;
      color: #94a3b8;
      margin-top: 4px;
      line-height: 1.6;
    }
    .receipt-footer .gstin {
      font-size: 11px;
      font-weight: 600;
      color: #64748b;
      margin-top: 8px;
    }
    .receipt-footer .thank-you {
      margin-top: 16px;
      font-size: 13px;
      font-weight: 600;
      color: #22c55e;
    }
    .watermark {
      margin-top: 20px;
      font-size: 10px;
      color: #cbd5e1;
      letter-spacing: 1px;
    }
    .print-actions {
      text-align: center;
      padding: 20px;
    }
    .print-actions button {
      background: linear-gradient(135deg, #0f172a, #1e293b);
      color: #fff;
      border: none;
      padding: 14px 36px;
      font-size: 14px;
      font-weight: 700;
      border-radius: 10px;
      cursor: pointer;
      letter-spacing: 1px;
      margin: 0 8px;
      transition: opacity 0.2s;
    }
    .print-actions button:hover { opacity: 0.85; }
    .print-actions button.save-btn { background: linear-gradient(135deg, #16a34a, #22c55e); }
    @media print {
      body { background: #fff; padding: 0; }
      .receipt-container { box-shadow: none; border-radius: 0; }
      .print-actions { display: none; }
    }
  </style>
</head>
<body>
  <div class="print-actions">
    <button onclick="window.print()" class="save-btn">🖨️ Print / Save as PDF</button>
  </div>
  <div class="receipt-container">
    <div class="receipt-header">
      <div class="logo">⚡ <span>EVO</span> FITNESS</div>
      <div class="subtitle">Payment Receipt</div>
      <div class="receipt-badge">✓ ${data.status === "paid" || data.status === "success" || data.status === "approved" ? "PAID" : data.status.toUpperCase()}</div>
    </div>

    <div class="order-strip">
      <div class="order-id">Order ID: ${data.orderId}</div>
      <div class="order-date">${receiptDate} · ${receiptTime}</div>
    </div>

    <div class="receipt-body">
      <div class="section-title">Customer Details</div>
      <div class="customer-info">
        <div class="info-item">
          <div class="label">Name</div>
          <div class="value">${data.customerName || "Customer"}</div>
        </div>
        <div class="info-item">
          <div class="label">Email</div>
          <div class="value">${data.customerEmail || "—"}</div>
        </div>
        <div class="info-item">
          <div class="label">Payment Type</div>
          <div class="value">${data.type === "subscription" ? "Subscription" : "Trainer Session"}</div>
        </div>
        <div class="info-item">
          <div class="label">Payment Method</div>
          <div class="value">${data.paymentMethod || "Online (UPI/Card)"}</div>
        </div>
      </div>

      <div class="section-title">Order Summary</div>
      <div class="line-items">
        <div class="line-item">
          <span class="item-label">${data.description}</span>
          <span class="item-value">₹${tax.baseAmount.toFixed(2)}</span>
        </div>
        <div class="line-item tax">
          <span class="item-label">CGST @ 9%</span>
          <span class="item-value">₹${tax.cgst.toFixed(2)}</span>
        </div>
        <div class="line-item tax">
          <span class="item-label">SGST @ 9%</span>
          <span class="item-value">₹${tax.sgst.toFixed(2)}</span>
        </div>
      </div>

      <div class="total-section">
        <div class="total-label">Grand Total</div>
        <div class="total-value">₹${tax.grandTotal.toFixed(2)}</div>
      </div>

      <div class="gst-notice">
        <strong>GST Summary:</strong> This invoice includes Goods and Services Tax (GST) at 18%,
        split equally as Central GST (CGST) at 9% and State GST (SGST) at 9%.
        <br/>Base Amount: ₹${tax.baseAmount.toFixed(2)} | Tax: ₹${tax.totalTax.toFixed(2)} | Total: ₹${tax.grandTotal.toFixed(2)}
      </div>
    </div>

    <div class="receipt-footer">
      <div class="company">EVO FITNESS PRIVATE LIMITED</div>
      <div class="address">
        Bhubaneswar, Odisha, India — 751024<br/>
        support@evofitness.in | +91-7752068710
      </div>
      <div class="gstin">GSTIN: 21AABCE1234F1Z5</div>
      <div class="thank-you">Thank you for your purchase! 💪</div>
      <div class="watermark">This is a computer-generated receipt and does not require a signature.</div>
    </div>
  </div>
</body>
</html>`;

  const newWindow = window.open("", "_blank");
  if (newWindow) {
    newWindow.document.write(html);
    newWindow.document.close();
  }
}
