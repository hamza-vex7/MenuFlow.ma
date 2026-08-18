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
  template?: string | null;
  showCustomerPhone?: boolean;
};

export function normalizeWhatsAppNumber(phone: string, defaultCountryCode = "212") {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 10) {
    return `${defaultCountryCode}${digits.slice(1)}`;
  }
  return digits;
}

function formatItems(payload: WhatsAppOrderPayload) {
  const currency = payload.currency || "DH";
  return payload.lines
    .map((l) => {
      const details = [
        l.extras?.length ? `   + ${l.extras.join(", ")}` : null,
        l.note ? `   Note: ${l.note}` : null,
      ].filter(Boolean);
      return [`${l.quantity}x ${l.name} — ${l.lineTotal} ${currency}`, ...details].join("\n");
    })
    .join("\n");
}

export function buildWhatsAppMessage(payload: WhatsAppOrderPayload) {
  const currency = payload.currency || "DH";
  const items = formatItems(payload);
  const total = `${payload.total} ${currency}`;

  if (payload.template?.trim()) {
    const values: Record<string, string> = {
      restaurantName: payload.restaurantName,
      items,
      total,
      customerName: payload.customerName || "",
      tableNumber: payload.tableNumber || "",
      note: payload.notes || "",
      phone: payload.showCustomerPhone === false ? "" : payload.customerPhone || "",
      customerPhone: payload.showCustomerPhone === false ? "" : payload.customerPhone || "",
    };

    // A template line whose every variable is empty is dropped, so optional
    // fields don't leave dangling labels like "Note:" in the message.
    return payload.template
      .split("\n")
      .filter((line) => {
        const used = [...line.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
        if (!used.length) return true;
        return used.some((name) => (values[name] ?? "").trim().length > 0);
      })
      .map((line) => line.replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match))
      .join("\n")
      .trim();
  }

  const parts = [
    `Bonjour, je souhaite commander chez ${payload.restaurantName}:`,
    "",
    items,
    "",
    `Total: ${total}`,
  ];

  if (payload.customerName) parts.push(`Nom: ${payload.customerName}`);
  if (payload.showCustomerPhone !== false && payload.customerPhone) {
    parts.push(`Tél: ${payload.customerPhone}`);
  }
  if (payload.tableNumber) parts.push(`Table: ${payload.tableNumber}`);
  if (payload.notes) parts.push(`Note: ${payload.notes}`);

  return parts.join("\n");
}

export function buildWhatsAppUrl(payload: WhatsAppOrderPayload) {
  const number = normalizeWhatsAppNumber(payload.whatsappNumber);
  const text = encodeURIComponent(buildWhatsAppMessage(payload));
  return `https://wa.me/${number}?text=${text}`;
}
