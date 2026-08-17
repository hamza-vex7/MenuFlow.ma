export type WhatsAppOrderLine = {
  name: string;
  quantity: number;
  lineTotal: number;
  currency?: string;
  extras?: string[];
  note?: string | null;
};

export type WhatsAppOrderPayload = {
  restaurantName: string;
  whatsappNumber: string;
  lines: WhatsAppOrderLine[];
  total: number;
  currency?: string;
  customerName?: string | null;
  customerPhone?: string | null;
  tableNumber?: string | null;
  notes?: string | null;
};

export function normalizeWhatsAppNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 10) {
    return `212${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppMessage(payload: WhatsAppOrderPayload) {
  const currency = payload.currency || "DH";
  const lines = payload.lines
    .map((l) => {
      const details = [
        l.extras?.length ? `   + ${l.extras.join(", ")}` : null,
        l.note ? `   Note: ${l.note}` : null,
      ].filter(Boolean);
      return [`${l.quantity}x ${l.name} — ${l.lineTotal} ${currency}`, ...details].join("\n");
    })
    .join("\n");

  const parts = [
    `Bonjour, je souhaite commander chez ${payload.restaurantName}:`,
    "",
    lines,
    "",
    `Total: ${payload.total} ${currency}`,
  ];

  if (payload.customerName) parts.push(`Nom: ${payload.customerName}`);
  if (payload.customerPhone) parts.push(`Tél: ${payload.customerPhone}`);
  if (payload.tableNumber) parts.push(`Table: ${payload.tableNumber}`);
  if (payload.notes) parts.push(`Note: ${payload.notes}`);

  return parts.join("\n");
}

export function buildWhatsAppUrl(payload: WhatsAppOrderPayload) {
  const number = normalizeWhatsAppNumber(payload.whatsappNumber);
  const text = encodeURIComponent(buildWhatsAppMessage(payload));
  return `https://wa.me/${number}?text=${text}`;
}
