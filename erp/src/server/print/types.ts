// A printable document in a neutral shape (TX-01, TD-035). Builders map stored documents to this; the PDF
// renderer lays it out. Every figure is a pre-formatted string from the stored values (never recomputed).
export type PrintColumn = { key: string; label: string; align?: "left" | "right"; width?: number };
export type PrintDoc = {
  title: string;
  number: string;
  /** Right-hand header facts: date, status, references… */
  facts: [string, string][];
  /** "Bill to", "Supplier", "Customer"… with its lines (name, address, TRN…). */
  party?: { label: string; lines: string[] };
  /** Optional second block (e.g. delivery / shipment details). */
  extra?: { label: string; lines: string[] };
  columns: PrintColumn[];
  rows: Record<string, string>[];
  totals?: [string, string][];
  notes?: string[];
  /** Signature boxes at the bottom (e.g. "Prepared by", "Received by"). */
  signatures?: string[];
  /** File name without extension. */
  fileName: string;
  /** Proforma / tax invoice: rendered with the client's invoice design instead of the generic layout. */
  invoice?: InvoiceLayout;
};

/** The client's invoice design (requirements/PI260181.pdf, TI-260113.pdf). Strings are pre-formatted. */
export type InvoiceLayout = {
  /** Light tint of the item rows: light blue for a proforma, light green for a tax invoice. */
  tint: string;
  titleAlign: "center" | "right";
  /** Invoice #, Date… under the title. */
  facts: [string, string][];
  /** Customer box: name first, then address / mobile; TRN printed last. */
  customer: { lines: string[]; trn: string };
  /** Supplier box beside the customer (tax invoice). */
  supplier?: string[];
  lines: { n: string; code: string; desc: string; qty: string; uom: string; unit: string; price: string }[];
  totalQty: string;
  /** Gross amount, discount, net amount, VAT, total (last row is the grand total). */
  totals: [string, string][];
  /** Further rows under the total (received, balance due). */
  extraTotals?: [string, string][];
  amountInWords?: string;
  certify?: string[];
  /** Disclaimer, delivery term, payment term, note… */
  terms: [string, string][];
  /** Show "Authorised Signatory" under the stamp. */
  signatory: boolean;
};

export type CompanyImage = { data: Buffer; format: "png" | "jpg" };
export type CompanyHeader = {
  name: string;
  lines: string[];
  bank?: string[];
  logo?: CompanyImage | null;
  stamp?: CompanyImage | null;
  /** Display name ("For JAME JAM"). */
  shortName?: string;
  address?: string | null;
  phone?: string | null;
  trn?: string | null;
  /** Bank details as label → value rows for the invoice bank box. */
  bankRows?: [string, string][];
};
