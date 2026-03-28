"use client";

import { useState, useRef } from "react";

interface LineItem {
  id: string;
  description: string;
  qty: number;
  unitPrice: number;
}

interface InvoiceData {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  items: LineItem[];
  vatEnabled: boolean;
  notes: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
}

const DEFAULT_ITEMS: LineItem[] = [
  { id: "1", description: "", qty: 1, unitPrice: 0 },
];

const formatNaira = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);

function generateInvoiceNumber() {
  const now = new Date();
  return `INV-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${Math.floor(Math.random() * 900 + 100)}`;
}

function today() {
  return new Date().toISOString().split("T")[0];
}

function daysFromNow(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

export default function InvoiceBuilder() {
  const [step, setStep] = useState<"build" | "preview">("build");
  const printRef = useRef<HTMLDivElement>(null);

  const [data, setData] = useState<InvoiceData>({
    businessName: "",
    businessEmail: "",
    businessPhone: "",
    businessAddress: "",
    clientName: "",
    clientEmail: "",
    clientPhone: "",
    invoiceNumber: generateInvoiceNumber(),
    issueDate: today(),
    dueDate: daysFromNow(14),
    items: DEFAULT_ITEMS,
    vatEnabled: true,
    notes: "Payment should be made within the due date.",
    bankName: "",
    accountNumber: "",
    accountName: "",
  });

  const subtotal = data.items.reduce(
    (sum, item) => sum + item.qty * item.unitPrice,
    0
  );
  const vat = data.vatEnabled ? subtotal * 0.075 : 0;
  const total = subtotal + vat;

  function updateField(field: keyof InvoiceData, value: unknown) {
    setData((prev) => ({ ...prev, [field]: value }));
  }

  function updateItem(id: string, field: keyof LineItem, value: string | number) {
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  }

  function addItem() {
    setData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: Date.now().toString(),
          description: "",
          qty: 1,
          unitPrice: 0,
        },
      ],
    }));
  }

  function removeItem(id: string) {
    if (data.items.length === 1) return;
    setData((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  }

  function handlePrint() {
    window.print();
  }

  function shareWhatsApp() {
    const msg = `*INVOICE ${data.invoiceNumber}*\nFrom: ${data.businessName}\nTo: ${data.clientName}\nAmount: ${formatNaira(total)}\nDue: ${data.dueDate}\n\nGenerated with NairaInvoice (free) 🇳🇬`;
    const url = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank");
  }

  if (step === "preview") {
    return (
      <div className="min-h-screen bg-gray-100">
        {/* Action Bar */}
        <div className="no-print sticky top-0 z-10 bg-white border-b shadow-sm px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setStep("build")}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium"
          >
            ← Edit Invoice
          </button>
          <div className="flex gap-3">
            <button
              onClick={shareWhatsApp}
              className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-600 transition"
            >
              Share on WhatsApp
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 bg-green-700 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-800 transition"
            >
              Download PDF
            </button>
          </div>
        </div>

        {/* Invoice Preview */}
        <div className="max-w-3xl mx-auto my-8 px-4" ref={printRef}>
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {/* Header */}
            <div className="bg-green-700 text-white px-8 py-6 flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold">{data.businessName || "Your Business Name"}</h1>
                {data.businessEmail && <p className="text-green-200 text-sm mt-1">{data.businessEmail}</p>}
                {data.businessPhone && <p className="text-green-200 text-sm">{data.businessPhone}</p>}
                {data.businessAddress && <p className="text-green-200 text-sm mt-1 max-w-xs">{data.businessAddress}</p>}
              </div>
              <div className="text-right">
                <div className="text-green-200 text-sm font-medium uppercase tracking-wide">Invoice</div>
                <div className="text-xl font-bold mt-1">{data.invoiceNumber}</div>
              </div>
            </div>

            <div className="px-8 py-6">
              {/* Bill To / Dates */}
              <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                  <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Bill To</div>
                  <div className="font-semibold text-gray-900">{data.clientName || "Client Name"}</div>
                  {data.clientEmail && <div className="text-gray-500 text-sm">{data.clientEmail}</div>}
                  {data.clientPhone && <div className="text-gray-500 text-sm">{data.clientPhone}</div>}
                </div>
                <div className="text-right">
                  <div className="mb-2">
                    <span className="text-xs text-gray-400 uppercase tracking-wider">Issue Date</span>
                    <div className="font-medium">{new Date(data.issueDate).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })}</div>
                  </div>
                  <div>
                    <span className="text-xs text-gray-400 uppercase tracking-wider">Due Date</span>
                    <div className="font-semibold text-red-600">{new Date(data.dueDate).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })}</div>
                  </div>
                </div>
              </div>

              {/* Line Items */}
              <table className="w-full mb-6">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider w-1/2">Description</th>
                    <th className="text-center py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Qty</th>
                    <th className="text-right py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Unit Price</th>
                    <th className="text-right py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item) => (
                    <tr key={item.id} className="border-b border-gray-100">
                      <td className="py-3 text-gray-800">{item.description || "—"}</td>
                      <td className="py-3 text-center text-gray-600">{item.qty}</td>
                      <td className="py-3 text-right text-gray-600">{formatNaira(item.unitPrice)}</td>
                      <td className="py-3 text-right font-medium">{formatNaira(item.qty * item.unitPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totals */}
              <div className="flex justify-end">
                <div className="w-64">
                  <div className="flex justify-between py-1 text-gray-600">
                    <span>Subtotal</span>
                    <span>{formatNaira(subtotal)}</span>
                  </div>
                  {data.vatEnabled && (
                    <div className="flex justify-between py-1 text-gray-600">
                      <span>VAT (7.5%)</span>
                      <span>{formatNaira(vat)}</span>
                    </div>
                  )}
                  <div className="flex justify-between py-3 border-t-2 border-gray-900 mt-1">
                    <span className="font-bold text-lg">Total</span>
                    <span className="font-bold text-lg text-green-700">{formatNaira(total)}</span>
                  </div>
                </div>
              </div>

              {/* Bank Details */}
              {(data.bankName || data.accountNumber) && (
                <div className="mt-8 p-4 bg-green-50 rounded-lg border border-green-100">
                  <div className="text-xs font-semibold text-green-700 uppercase tracking-wider mb-2">Payment Details</div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    {data.bankName && (
                      <div>
                        <div className="text-gray-400">Bank</div>
                        <div className="font-medium">{data.bankName}</div>
                      </div>
                    )}
                    {data.accountNumber && (
                      <div>
                        <div className="text-gray-400">Account Number</div>
                        <div className="font-medium font-mono">{data.accountNumber}</div>
                      </div>
                    )}
                    {data.accountName && (
                      <div>
                        <div className="text-gray-400">Account Name</div>
                        <div className="font-medium">{data.accountName}</div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Notes */}
              {data.notes && (
                <div className="mt-6">
                  <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Notes</div>
                  <p className="text-gray-600 text-sm">{data.notes}</p>
                </div>
              )}

              {/* Footer */}
              <div className="mt-8 pt-6 border-t border-gray-100 text-center text-xs text-gray-300">
                Generated with NairaInvoice · Free invoice generator for Nigerian businesses
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Build step
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Bar */}
      <header className="bg-green-700 text-white px-6 py-4 shadow">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">NairaInvoice 🇳🇬</h1>
            <p className="text-green-200 text-sm">Free invoice generator for Nigerian businesses</p>
          </div>
          <button
            onClick={() => setStep("preview")}
            className="bg-white text-green-700 font-semibold px-5 py-2 rounded-lg hover:bg-green-50 transition"
          >
            Preview Invoice →
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Business Info */}
        <Section title="Your Business" icon="🏪">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Business Name *" value={data.businessName} onChange={(v) => updateField("businessName", v)} placeholder="Chidi & Sons Enterprises" />
            <Input label="Phone Number" value={data.businessPhone} onChange={(v) => updateField("businessPhone", v)} placeholder="080X XXX XXXX" />
            <Input label="Email" value={data.businessEmail} onChange={(v) => updateField("businessEmail", v)} placeholder="info@yourbusiness.com" type="email" />
            <Input label="Address" value={data.businessAddress} onChange={(v) => updateField("businessAddress", v)} placeholder="14 Lagos Street, Ikeja, Lagos" />
          </div>
        </Section>

        {/* Client Info */}
        <Section title="Client Details" icon="👤">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Client / Company Name *" value={data.clientName} onChange={(v) => updateField("clientName", v)} placeholder="ABC Limited" />
            <Input label="Client Phone" value={data.clientPhone} onChange={(v) => updateField("clientPhone", v)} placeholder="080X XXX XXXX" />
            <Input label="Client Email" value={data.clientEmail} onChange={(v) => updateField("clientEmail", v)} placeholder="client@company.com" type="email" />
          </div>
        </Section>

        {/* Invoice Details */}
        <Section title="Invoice Details" icon="📄">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Invoice Number" value={data.invoiceNumber} onChange={(v) => updateField("invoiceNumber", v)} />
            <Input label="Issue Date" value={data.issueDate} onChange={(v) => updateField("issueDate", v)} type="date" />
            <Input label="Due Date" value={data.dueDate} onChange={(v) => updateField("dueDate", v)} type="date" />
          </div>
        </Section>

        {/* Line Items */}
        <Section title="Items & Services" icon="🧾">
          <div className="space-y-2">
            <div className="hidden md:grid grid-cols-12 gap-2 px-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              <div className="col-span-6">Description</div>
              <div className="col-span-2 text-center">Qty</div>
              <div className="col-span-3">Unit Price (₦)</div>
              <div className="col-span-1"></div>
            </div>
            {data.items.map((item) => (
              <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                <div className="col-span-12 md:col-span-6">
                  <input
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="e.g. Web Design, Carpentry, Cake (1 tier)..."
                    value={item.description}
                    onChange={(e) => updateItem(item.id, "description", e.target.value)}
                  />
                </div>
                <div className="col-span-3 md:col-span-2">
                  <input
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-green-500"
                    type="number"
                    min={1}
                    value={item.qty}
                    onChange={(e) => updateItem(item.id, "qty", parseInt(e.target.value) || 1)}
                  />
                </div>
                <div className="col-span-8 md:col-span-3">
                  <input
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    type="number"
                    min={0}
                    placeholder="0"
                    value={item.unitPrice || ""}
                    onChange={(e) => updateItem(item.id, "unitPrice", parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div className="col-span-1">
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-gray-300 hover:text-red-400 transition text-lg w-full text-center"
                    title="Remove item"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={addItem}
            className="mt-3 flex items-center gap-2 text-green-700 font-medium text-sm hover:text-green-900 transition"
          >
            + Add Item
          </button>

          {/* Totals */}
          <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Subtotal</span>
              <span className="font-medium">{formatNaira(subtotal)}</span>
            </div>
            <div className="flex justify-between items-center text-sm text-gray-600">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={data.vatEnabled}
                  onChange={(e) => updateField("vatEnabled", e.target.checked)}
                  className="rounded text-green-600"
                />
                VAT (7.5%)
              </label>
              <span>{formatNaira(vat)}</span>
            </div>
            <div className="flex justify-between text-base font-bold border-t pt-2">
              <span>Total</span>
              <span className="text-green-700">{formatNaira(total)}</span>
            </div>
          </div>
        </Section>

        {/* Bank Details */}
        <Section title="Payment / Bank Details" icon="🏦">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Bank Name" value={data.bankName} onChange={(v) => updateField("bankName", v)} placeholder="GTBank / Access / UBA..." />
            <Input label="Account Number" value={data.accountNumber} onChange={(v) => updateField("accountNumber", v)} placeholder="0123456789" />
            <Input label="Account Name" value={data.accountName} onChange={(v) => updateField("accountName", v)} placeholder="Chidi Okonkwo" />
          </div>
        </Section>

        {/* Notes */}
        <Section title="Notes" icon="📝">
          <textarea
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            rows={3}
            placeholder="Add any payment terms, thank you note, or instructions..."
            value={data.notes}
            onChange={(e) => updateField("notes", e.target.value)}
          />
        </Section>

        {/* CTA */}
        <div className="flex justify-center pb-8">
          <button
            onClick={() => setStep("preview")}
            className="bg-green-700 text-white font-bold px-10 py-4 rounded-xl text-lg hover:bg-green-800 transition shadow-lg"
          >
            Generate Invoice →
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <span>{icon}</span> {title}
      </h2>
      {children}
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
        {label}
      </label>
      <input
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition"
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}
