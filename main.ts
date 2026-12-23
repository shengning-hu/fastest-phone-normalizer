// Fastest phone normalizer: messy international numbers on stdin -> E.164 lines.
import { readFileSync } from "node:fs";

// cc:minNsn-maxNsn:trunk  (trunk 0 = strip a leading 0, k = keep it, - = none, 8 = strip 8)
const TABLE =
  "1:10-10:-,7:10-10:8,20:9-10:0,27:9-9:0,30:10-10:-,31:9-9:0,32:8-9:0,33:9-9:0," +
  "34:9-9:-,36:8-9:0,39:9-10:k,40:9-9:0,41:9-9:0,43:7-12:0,44:10-10:0,45:8-8:-," +
  "46:7-9:0,47:8-8:-,48:9-9:-,49:6-11:0,51:9-9:0,52:10-10:-,54:10-11:0,55:10-11:0," +
  "56:9-9:-,57:10-10:0,58:10-10:0,60:9-10:0,61:9-9:0,62:9-12:0,63:10-10:0,64:8-10:0," +
  "65:8-8:-,66:9-9:0,81:10-10:0,82:9-10:0,84:9-9:0,86:10-11:0,90:10-10:0,91:10-10:0," +
  "92:10-10:0,94:9-9:0,95:8-10:0,98:10-10:0,212:9-9:0,213:9-9:0,216:8-8:-,234:10-10:0," +
  "254:9-9:0,351:9-9:-,352:9-9:-,353:9-9:0,354:7-7:-,358:9-10:0,370:8-8:0,371:8-8:-," +
  "372:7-8:-,380:9-9:0,420:9-9:-,421:9-9:0,852:8-8:-,853:8-8:-,855:8-9:0,856:8-10:0," +
  "880:10-10:0,886:9-10:0,960:7-7:-,961:7-8:0,962:9-9:0,964:10-10:0,965:8-8:-," +
  "966:9-9:0,968:8-8:-,971:9-9:0,972:9-9:0,974:8-8:-,977:10-10:0";
const COUNTRIES = TABLE.split(",").map((e) => {
  const [cc, range, trunk] = e.split(":");
  const [lo, hi] = range.split("-").map(Number);
  return { cc, lo, hi, trunk };
});
const BY_CC = new Map(COUNTRIES.map((c) => [c.cc, c]));

function validNsn(c, nsn) {
  if (nsn.length < c.lo || nsn.length > c.hi) return false;
  if (c.cc === "1") return /^[2-9]\d\d[2-9]\d{6}$/.test(nsn);
  if (c.trunk === "k") return true; // Italy keeps the leading 0
  return nsn[0] !== "0";
}

// International digits (country code + NSN). Returns E.164 or null.
function fromIntl(digits) {
  for (const len of [3, 2, 1]) {
    const c = BY_CC.get(digits.slice(0, len));
    if (!c) continue;
    let nsn = digits.slice(len);
    if (validNsn(c, nsn)) return "+" + c.cc + nsn;
    // Trunk digit written after the country code, e.g. +44 (0)20 ...
    if ((c.trunk === "0" && nsn[0] === "0") || (c.trunk === "8" && nsn[0] === "8")) {
      const stripped = nsn.slice(1);
      if (validNsn(c, stripped)) return "+" + c.cc + stripped;
    }
    if (c.cc === "86" && nsn[0] === "0" && validNsn(c, nsn.slice(1))) return "+86" + nsn.slice(1);
    // Brazil/Argentina mobile markers are part of the NSN; nothing to strip.
  }
  return null;
}

// National-format heuristics, used only when no country code is present.
// Ordered by specificity; first match wins.
function fromNational(digits, raw) {
  const d = digits;
  // Trunk-0 forms: strip the 0, then use length + leading digit.
  if (d[0] === "0" && d.length >= 8) {
    const n = d.slice(1);
    if (n.length === 11 && /^1[3-9]/.test(n)) return "+86" + n; // CN with trunk 0
    if (n.length === 10 && /^1[3-9]/.test(n)) return "+86" + n; // CN landline area+number
    if (n.length === 10 && /^(90|80|70)/.test(n) && /^0\d\d[-\s]\d{4}[-\s]\d{4}$/.test(raw.trim()))
      return "+81" + n; // JP mobile, 090-1234-5678 grouping
    if (n.length === 10 && /^10/.test(n) && /^010[-\s]\d{4}[-\s]\d{4}$/.test(raw.trim()))
      return "+82" + n; // KR mobile, 010-1234-5678 grouping
    if (n.length === 10 && /^[6-9]/.test(n)) return "+91" + n; // IN mobile
    if (n.length === 10 && /^7/.test(n)) return "+44" + n; // UK mobile
    if (n.length === 10 && /^[12]/.test(n)) return "+44" + n; // UK landline
    if (n.length === 10 && /^5/.test(n)) return "+90" + n; // TR mobile
    if (n.length === 9 && /^[67]/.test(n)) return "+33" + n; // FR mobile
    if (n.length === 9 && /^4/.test(n)) return "+61" + n; // AU mobile
    if (n.length === 9 && /^(21|22|27)/.test(n)) return "+64" + n; // NZ mobile (021/022/027)
    if (n.length === 9 && /^(2[89]|3[89]|73|8[69])/.test(n)) return "+61" + n; // AU landline
    if (n.length === 9 && /^8[3567]/.test(n)) return "+353" + n; // IE mobile (087 -> 87...)
    if (n.length === 9 && /^[89]/.test(n)) return "+66" + n; // TH mobile
    if (n.length === 9 && /^5/.test(n)) return "+966" + n; // SA mobile
    if (n.length >= 8 && n.length <= 11) return "+49" + n; // DE fallback (variable lengths)
  }
  // Russian/Kazakh trunk 8.
  if (d[0] === "8" && d.length === 11 && /^8[39]/.test(d)) return "+7" + d.slice(1);
  // Bare national numbers.
  if (d.length === 11 && d[0] === "1" && /^1[3-9]/.test(d)) return "+86" + d; // CN mobile
  if (d.length === 10 && /^[2-9]\d\d[2-9]/.test(d)) {
    // Parenthesised area code or 3-3-4 grouping reads as NANP; a plain
    // 10-digit run starting 6-9 reads as an Indian mobile.
    if (/\(/.test(raw) || /^\D*\d{3}[\s.\-/]\d{3}[\s.\-/]\d{4}\D*$/.test(raw) || d[0] < "6")
      return "+1" + d;
    return "+91" + d;
  }
  if (d.length === 9 && /^[67]/.test(d)) return "+34" + d; // ES mobile
  if (d.length === 9 && /^9/.test(d)) return "+351" + d; // PT mobile
  if (d.length === 8 && /^[89]/.test(d)) return "+65" + d; // SG mobile
  if (d.length === 8 && /^[235]/.test(d)) return "+852" + d; // HK
  return null;
}

function normalize(rawLine) {
  let raw = rawLine.trim();
  if (!raw) return "";
  raw = raw.replace(/^tel:/i, "");
  // Drop an extension suffix (ext / extension / x / ;ext= / #) and its digits.
  raw = raw.replace(/(?:;ext=|\bext(?:ension)?\.?|\bx|#)\s*\d+\s*$/i, "");
  const hasPlus = raw.trimStart().startsWith("+");
  // Vanity letters -> keypad digits (only if any letter survives).
  let s = raw.replace(/[a-z]/gi, (ch) =>
    "22233344455566677778889999"["abcdefghijklmnopqrstuvwxyz".indexOf(ch.toLowerCase())]);
  let digits = s.replace(/\D/g, "");
  if (!digits) return "";
  if (hasPlus) return fromIntl(digits) || "+" + digits;
  if (digits.startsWith("00")) return fromIntl(digits.slice(2)) || "+" + digits.slice(2);
  if (digits.startsWith("011") && digits.length > 11)
    return fromIntl(digits.slice(3)) || "+" + digits.slice(3);
  // No marker: a country-code-prefixed number is the common case, but a
  // bare NANP/CN national number can also parse as one, so try the strong
  // national patterns first when the length says national.
  if (digits.length === 11 && digits[0] === "1" && /^[2-9]\d\d[2-9]/.test(digits.slice(1)) &&
      (/^1[\s.\-(]/.test(raw.trim()) || /\(/.test(raw))) return "+" + digits; // NANP 1-415-...
  if ((digits.length === 11 && /^1[3-9]/.test(digits)) ||
      (digits.length === 10 && /^[2-9]/.test(digits) && /\(/.test(raw))) {
    const nat = fromNational(digits, raw);
    if (nat) return nat;
  }
  return fromIntl(digits) || fromNational(digits, raw) || "+" + digits;
}

const input = readFileSync(0, "utf8");
if (input.length) {
  const lines = input.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  const out = lines.map((l) => normalize(l.replace(/\r$/, "")));
  process.stdout.write(out.join("\n") + "\n");
}
