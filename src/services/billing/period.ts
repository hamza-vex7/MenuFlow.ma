export function addBillingPeriod(start: Date, interval: string) {
  const next = new Date(start);
  if (interval === "year") next.setFullYear(next.getFullYear() + 1);
  else next.setMonth(next.getMonth() + 1);
  return next;
}

export function addDays(start: Date, days: number) {
  return new Date(start.getTime() + days * 24 * 60 * 60 * 1000);
}

export async function nextInvoiceNumber(prisma: {
  invoice: { count: (args: { where: { invoiceNumber: { startsWith: string } } }) => Promise<number> };
}) {
  const year = new Date().getFullYear();
  const prefix = `INV-${year}-`;
  const count = await prisma.invoice.count({ where: { invoiceNumber: { startsWith: prefix } } });
  return `${prefix}${String(count + 1).padStart(4, "0")}`;
}
