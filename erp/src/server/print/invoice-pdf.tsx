// The client's invoice design (requirements/PI260181.pdf, TI-260113.pdf): black header and footer bars, customer
// (and supplier) box, black-headed item grid with tinted rows (light blue proforma, light green tax invoice), bank box
// beside the totals box, terms, stamp and signature. Pure layout: the data comes in as a PrintDoc with `invoice`.
import { Font, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { CompanyHeader, InvoiceLayout, PrintDoc } from "./types";

// Never break words with a hyphen (addresses and names wrap whole).
Font.registerHyphenationCallback((word) => [word]);

const black = "#000000";
const B = 0.75; // grid line width
const MIN_ROWS = 7;

const COLS = [
  { key: "n", label: "Item #", width: 0.75, align: "center" },
  { key: "code", label: "Item Code", width: 1, align: "center" },
  { key: "desc", label: "Description", width: 3.9, align: "left" },
  { key: "qty", label: "Qty", width: 0.85, align: "right" },
  { key: "uom", label: "UOM", width: 0.65, align: "center" },
  { key: "unit", label: "Unit price", width: 1.45, align: "right" },
  { key: "price", label: "Price", width: 1.6, align: "right" },
] as const;
const TOTAL_W = COLS.reduce((a, c) => a + c.width, 0);
const pct = (w: number) => `${(w / TOTAL_W) * 100}%`;
/** The totals box sits under the unit price and price columns. */
const TOTALS_W = pct(COLS[5].width + COLS[6].width);

const s = StyleSheet.create({
  page: { paddingTop: 18, paddingBottom: 78, paddingHorizontal: 28, fontSize: 9, fontFamily: "Helvetica", color: black },
  row: { flexDirection: "row" },
  bold: { fontFamily: "Helvetica-Bold" },
  bar: { height: 20, backgroundColor: black },
  tab: { alignSelf: "center", width: 250, height: 7, backgroundColor: black, borderBottomLeftRadius: 4, borderBottomRightRadius: 4 },
  company: { fontFamily: "Helvetica-Bold", fontSize: 15, textAlign: "center", marginTop: 5, letterSpacing: 0.4 },
  title: { fontFamily: "Helvetica-Bold", fontSize: 17, letterSpacing: 0.5 },
  box: { borderWidth: 1, borderColor: black, padding: 4, minHeight: 62 },
  th: { backgroundColor: black, color: "#ffffff", fontFamily: "Helvetica-Bold", paddingVertical: 5, paddingHorizontal: 4 },
  td: { paddingVertical: 4, paddingHorizontal: 4, borderRightWidth: B, borderBottomWidth: B, borderColor: black, minHeight: 17 },
  totalCell: { paddingVertical: 4, paddingHorizontal: 4, borderBottomWidth: B, borderColor: black, minHeight: 19, fontFamily: "Helvetica-Bold" },
  footer: { position: "absolute", left: 28, right: 28, bottom: 16 },
  footerText: { fontFamily: "Helvetica-Bold", fontSize: 9, textAlign: "center", letterSpacing: 0.4 },
});

function Facts({ facts }: { facts: [string, string][] }) {
  return (
    <View style={{ alignSelf: "flex-end", marginTop: 6, width: 190 }}>
      {facts.map(([k, v], i) => (
        <View key={i} style={[s.row, { marginBottom: 1 }]}>
          <Text style={[s.bold, { width: 80 }]}>{k}</Text>
          <Text style={s.bold}>{v}</Text>
        </View>
      ))}
    </View>
  );
}

export function InvoicePage({ doc, inv, company }: { doc: PrintDoc; inv: InvoiceLayout; company: CompanyHeader }) {
  const blanks = Math.max(0, MIN_ROWS - inv.lines.length);
  const allTotals = [...inv.totals, ...(inv.extraTotals ?? [])];
  const grandIdx = inv.totals.length - 1;
  return (
    <Page size="A4" style={s.page}>
      {/* Header: black bar with a tab, company name, logo */}
      <View fixed>
        <View style={s.bar} />
        <View style={s.tab} />
        <Text style={s.company}>{company.name.toUpperCase()}</Text>
        {company.logo && (
          // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image has no alt
          <Image src={company.logo} style={{ alignSelf: "center", height: 30, width: 160, objectFit: "contain", marginTop: 2 }} />
        )}
      </View>

      {/* Title and invoice facts */}
      <View style={{ marginTop: 14, marginBottom: 14 }}>
        <Text style={[s.title, { textAlign: inv.titleAlign }]}>{doc.title.toUpperCase()}</Text>
        <Facts facts={inv.facts} />
      </View>

      {/* Customer (and supplier) */}
      <View style={[s.row, { marginBottom: 12 }]}>
        <View style={[s.box, { width: "56%", justifyContent: "space-between" }]}>
          <View>
            {inv.customer.lines.map((l, i) => (
              <Text key={i} style={i === 0 ? s.bold : { fontSize: 8.5 }}>{l}</Text>
            ))}
          </View>
          <Text style={[s.bold, { marginTop: 8 }]}>{`TRN: ${inv.customer.trn}`}</Text>
        </View>
        {inv.supplier && (
          <View style={[s.box, { flex: 1, borderLeftWidth: 0 }]}>
            {inv.supplier.map((l, i) => (
              <Text key={i} style={i === 0 || /^(TRN|Contact):/.test(l) ? s.bold : undefined}>{l}</Text>
            ))}
          </View>
        )}
      </View>

      {/* Item grid */}
      <View style={{ borderLeftWidth: B, borderColor: black }}>
        <View style={s.row} fixed>
          {COLS.map((c) => (
            <Text key={c.key} style={[s.th, { width: pct(c.width), textAlign: "center" }]}>{c.label}</Text>
          ))}
        </View>
        {inv.lines.map((l, i) => (
          <View key={i} style={[s.row, { backgroundColor: inv.tint }]} wrap={false}>
            {COLS.map((c) => (
              <Text key={c.key} style={[s.td, { width: pct(c.width), textAlign: c.align }, c.key === "n" ? s.bold : {}]}>{l[c.key]}</Text>
            ))}
          </View>
        ))}
        {Array.from({ length: blanks }, (_, i) => (
          <View key={`b${i}`} style={[s.row, { backgroundColor: inv.tint }]}>
            {COLS.map((c) => (
              <View key={c.key} style={[s.td, { width: pct(c.width), height: 17 }]} />
            ))}
          </View>
        ))}
        <View style={[s.row, { backgroundColor: inv.tint }]} wrap={false}>
          {COLS.map((c) => (
            <Text key={c.key} style={[s.td, { width: pct(c.width), textAlign: c.key === "desc" ? "center" : c.align }, s.bold]}>
              {c.key === "desc" ? "TOTAL" : c.key === "qty" ? inv.totalQty : " "}
            </Text>
          ))}
        </View>
      </View>

      {/* Bank details beside the totals */}
      <View style={s.row} wrap={false}>
        <View style={{ flex: 1, borderWidth: 1, borderTopWidth: 0, borderColor: black, paddingHorizontal: 4, paddingVertical: 5, justifyContent: "space-around" }}>
          {(company.bankRows ?? []).map(([k, v], i) => (
            <Text key={i} style={[s.bold, { fontSize: 8.5, marginVertical: 2 }]}>{`${k}: ${v}`}</Text>
          ))}
        </View>
        <View style={{ width: TOTALS_W, borderRightWidth: 1, borderColor: black }}>
          {allTotals.map(([k, v], i) => (
            <View key={i} style={[s.row, i === grandIdx ? { backgroundColor: inv.tint } : {}]}>
              <Text style={[s.totalCell, { width: "48%", borderRightWidth: B }]}>{k}</Text>
              <Text style={[s.totalCell, { width: "52%", textAlign: "right", fontSize: i === grandIdx ? 9.5 : 9 }]}>{v}</Text>
            </View>
          ))}
        </View>
      </View>

      {inv.amountInWords && (
        <View style={[s.row, { borderWidth: 1, borderTopWidth: 0, borderColor: black, paddingVertical: 6, paddingHorizontal: 8 }]} wrap={false}>
          <Text style={[s.bold, { width: 40 }]}>AED:</Text>
          <Text style={[s.bold, { flex: 1 }]}>{inv.amountInWords}</Text>
        </View>
      )}

      {/* Certification, terms, sign-off */}
      <View style={{ marginTop: 8 }} wrap={false}>
        {inv.certify && (
          <View style={{ marginBottom: 6 }}>
            <Text style={[s.bold, { textDecoration: "underline", marginBottom: 4 }]}>WE HEREBY CERTIFY THAT:</Text>
            {inv.certify.map((c, i) => (
              <Text key={i} style={[s.bold, { marginBottom: 4 }]}>{`${i + 1})  ${c}`}</Text>
            ))}
          </View>
        )}
        {inv.terms.map(([k, v], i) => (
          <Text key={i} style={{ marginBottom: 4, fontSize: 8.5, lineHeight: 1.3 }}>
            <Text style={s.bold}>{`${k}: `}</Text>
            {v}
          </Text>
        ))}
        <View style={[s.row, { marginTop: 8, alignItems: "flex-end" }]}>
          <View style={{ flex: 1 }}>
            {inv.signatory && <Text style={{ marginBottom: 8 }}>Best Regards</Text>}
            <Text style={s.bold}>{`For ${(company.shortName ?? company.name).toUpperCase()}`}</Text>
          </View>
          <View style={{ width: 170, alignItems: "center" }}>
            {company.stamp ? (
              // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image has no alt
              <Image src={company.stamp} style={{ width: 90, height: 80, objectFit: "contain", marginBottom: 2 }} />
            ) : (
              <View style={{ height: inv.signatory ? 50 : 0 }} />
            )}
            {inv.signatory && (
              <Text style={[s.bold, { borderTopWidth: 1, borderColor: black, paddingTop: 3, width: 150, textAlign: "center" }]}>Authorised Signatory</Text>
            )}
          </View>
        </View>
      </View>

      {/* Footer: company name, contact, black bar; page number when there is more than one page */}
      <View style={s.footer} fixed>
        <Text style={s.footerText}>{company.name.toUpperCase()}</Text>
        <Text style={[s.footerText, { fontSize: 8 }]}>
          {[company.phone && `TEL: ${company.phone}`, "DUBAI, UNITED ARAB EMIRATES"].filter(Boolean).join("   ")}
        </Text>
        <View style={[s.bar, { height: 12, marginTop: 2 }]} />
        <Text style={{ fontSize: 7, textAlign: "right", marginTop: 2 }} render={({ pageNumber, totalPages }) => (totalPages > 1 ? `Page ${pageNumber} of ${totalPages}` : "")} />
      </View>
    </Page>
  );
}
