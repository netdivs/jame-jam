// Amount in words for printed invoices: "SEVENTY EIGHT THOUSAND SIX HUNDRED SIXTY THREE DIRHAMS AND 00 FILS".
// Works on the decimal string (no floats).
const ONES = ["", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE", "TEN", "ELEVEN", "TWELVE", "THIRTEEN", "FOURTEEN", "FIFTEEN", "SIXTEEN", "SEVENTEEN", "EIGHTEEN", "NINETEEN"];
const TENS = ["", "", "TWENTY", "THIRTY", "FORTY", "FIFTY", "SIXTY", "SEVENTY", "EIGHTY", "NINETY"];
const N = (v: number | string) => BigInt(v);
const SCALES: [bigint, string][] = [
  [N(1_000_000_000), "BILLION"],
  [N(1_000_000), "MILLION"],
  [N(1_000), "THOUSAND"],
];

function below1000(n: number): string {
  const out: string[] = [];
  if (n >= 100) {
    out.push(`${ONES[Math.floor(n / 100)]} HUNDRED`);
    n %= 100;
  }
  if (n >= 20) {
    out.push(TENS[Math.floor(n / 10)] + (n % 10 ? ` ${ONES[n % 10]}` : ""));
  } else if (n > 0) {
    out.push(ONES[n]);
  }
  return out.join(" ");
}

export function integerInWords(value: bigint): string {
  if (value === N(0)) return "ZERO";
  const out: string[] = [];
  let n = value;
  for (const [size, name] of SCALES) {
    if (n >= size) {
      out.push(`${integerInWords(n / size)} ${name}`);
      n %= size;
    }
  }
  if (n > N(0)) out.push(below1000(Number(n)));
  return out.join(" ");
}

/** "1234.5" → "ONE THOUSAND TWO HUNDRED THIRTY FOUR DIRHAMS AND 50 FILS". Rounds to 2 dp half-up. */
export function aedInWords(amount: { toString(): string } | string): string {
  const s = amount.toString().trim();
  const m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(s);
  if (!m) return s;
  const frac = (m[3] ?? "").padEnd(3, "0");
  let cents = BigInt(m[2]) * N(100) + BigInt(frac.slice(0, 2));
  if (Number(frac[2]) >= 5) cents += N(1);
  const dirhams = cents / N(100);
  const fils = String(cents % N(100)).padStart(2, "0");
  return `${m[1] && cents > N(0) ? "MINUS " : ""}${integerInWords(dirhams)} ${dirhams === N(1) ? "DIRHAM" : "DIRHAMS"} AND ${fils} FILS`;
}
