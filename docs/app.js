import { createBill, payBill, cancelBill, formatAmount } from "./bill.js";

const listEl = document.getElementById("bills");
const statusEl = document.getElementById("status");
const amountEl = document.getElementById("amount");
const memoEl = document.getElementById("memo");
const payeeEl = document.getElementById("payee");

const ISSUER = "0xA11CE0000000000000000000000000000000000A11CE";
const PAYER = "0xCAFE0000000000000000000000000000000000CAFE";
let state = { bills: [] };
let fixture = null;

function shortAddr(a) {
  return a.slice(0, 6) + "…" + a.slice(-4);
}

function render() {
  listEl.replaceChildren();
  for (const bill of state.bills) {
    const art = document.createElement("article");
    const h = document.createElement("h3");
    h.textContent = "Bill " + bill.id;
    const memo = document.createElement("p");
    memo.textContent = bill.memo || "(no memo)";
    const meta = document.createElement("p");
    meta.className = "meta";
    const status = bill.paid ? "Paid by " + shortAddr(bill.payer) : bill.cancelled ? "Cancelled" : "Unpaid";
    meta.textContent = formatAmount(bill.amount) + "  ·  payee " + shortAddr(bill.payee) + "  ·  " + status;
    art.append(h, memo, meta);
    if (!bill.paid && !bill.cancelled) {
      const row = document.createElement("div");
      row.className = "row";
      const pay = document.createElement("button");
      pay.type = "button";
      pay.textContent = "Pay (simulator)";
      pay.addEventListener("click", () => run(() => { state = payBill(state, bill.id, PAYER); }));
      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.className = "secondary";
      cancel.textContent = "Cancel";
      cancel.addEventListener("click", () => run(() => { state = cancelBill(state, bill.id, ISSUER); }));
      row.append(pay, cancel);
      art.append(row);
    }
    listEl.append(art);
  }
}

function run(fn) {
  try {
    fn();
    statusEl.textContent = "This page is a simulator. It does not send a transaction on Aevum.";
    render();
  } catch (err) {
    statusEl.textContent = err.message;
  }
}

document.getElementById("create").addEventListener("click", () => {
  run(() => {
    state = createBill(state, {
      issuer: ISSUER,
      payee: payeeEl.value.trim(),
      amountText: amountEl.value,
      memo: memoEl.value,
    });
  });
});

document.getElementById("reset").addEventListener("click", () => {
  state = { bills: (fixture.bills || []).map((b) => ({ ...b })) };
  statusEl.textContent = "Sample bill restored. This is a fixture, not a live payment.";
  render();
});

fetch("./data/bills.json")
  .then((r) => r.json())
  .then((data) => {
    fixture = data;
    state = { bills: (data.bills || []).map((b) => ({ ...b })) };
    statusEl.textContent = data.contract
      ? "A deployed ClearBill address is recorded. This page is still a simulator until you send a transaction from a wallet."
      : "No Aevum deployment is recorded yet. The sample bill is a fixture.";
    render();
  })
  .catch((err) => { statusEl.textContent = err.message; });
