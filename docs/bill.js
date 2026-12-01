export const DECIMALS = 6;
export const MAX_MEMO = 256;

export function parseAmount(text) {
  const raw = String(text).trim();
  if (!/^\d+(\.\d+)?$/.test(raw)) throw new Error("amount must be a non-negative decimal");
  if ((raw.match(/\./g) || []).length > 1) throw new Error("amount must have at most one dot");
  const [whole, frac = ""] = raw.split(".");
  if (frac.length > DECIMALS) throw new Error("tUSD8 uses at most 6 decimal places");
  const units = BigInt(whole || "0") * (10n ** BigInt(DECIMALS)) + BigInt((frac + "0".repeat(DECIMALS)).slice(0, DECIMALS));
  if (units === 0n) throw new Error("amount must be greater than zero");
  return units.toString();
}

export function formatAmount(units) {
  const n = BigInt(units);
  const scale = 10n ** BigInt(DECIMALS);
  const whole = n / scale;
  const frac = (n % scale).toString().padStart(DECIMALS, "0");
  return `${whole}.${frac} tUSD8`;
}

export function createBill(state, { issuer, payee, amountText, memo }) {
  if (!payee || !/^0x[0-9a-fA-F]{40}$/.test(payee)) throw new Error("payee must be a 20-byte address");
  if (payee.toLowerCase() === "0x0000000000000000000000000000000000000000") throw new Error("payee cannot be the zero address");
  if (typeof memo !== "string") throw new Error("memo is required");
  const bytes = new TextEncoder().encode(memo);
  if (bytes.length > MAX_MEMO) throw new Error("memo is longer than 256 bytes");
  const amount = parseAmount(amountText);
  const id = state.bills.reduce((m, b) => Math.max(m, b.id), 0) + 1;
  const bill = { id, issuer, payee, amount, memo, paid: false, cancelled: false, payer: null };
  return { ...state, bills: [...state.bills, bill] };
}

export function payBill(state, id, payer) {
  const bills = state.bills.map((b) => ({ ...b }));
  const bill = bills.find((b) => b.id === id);
  if (!bill) throw new Error("unknown bill");
  if (bill.paid) throw new Error("already paid");
  if (bill.cancelled) throw new Error("already cancelled");
  bill.paid = true;
  bill.payer = payer;
  return { ...state, bills };
}

export function cancelBill(state, id, actor) {
  const bills = state.bills.map((b) => ({ ...b }));
  const bill = bills.find((b) => b.id === id);
  if (!bill) throw new Error("unknown bill");
  if (actor.toLowerCase() !== bill.issuer.toLowerCase()) throw new Error("only the issuer can cancel");
  if (bill.paid) throw new Error("already paid");
  if (bill.cancelled) throw new Error("already cancelled");
  bill.cancelled = true;
  return { ...state, bills };
}
