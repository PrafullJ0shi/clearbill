"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const root = path.join(__dirname, "..");

async function load() {
  return import(pathToFileURL(path.join(root, "docs/bill.js")).href);
}

describe("clearbill", () => {
  it("creates a bill and pays the exact tUSD8 amount in the simulator", async () => {
    const { parseAmount, formatAmount, createBill, payBill } = await load();
    assert.equal(parseAmount("0.250000"), "250000");
    assert.equal(formatAmount("250000"), "0.250000 tUSD8");
    const issuer = "0xA11CE0000000000000000000000000000000000A11CE";
    const payee = "0xB0B0000000000000000000000000000000000B0B";
    let state = createBill({ bills: [] }, { issuer, payee, amountText: "0.25", memo: "Invoice 12 for design work" });
    assert.equal(state.bills[0].amount, "250000");
    state = payBill(state, 1, "0xCAFE0000000000000000000000000000000000CAFE");
    assert.equal(state.bills[0].paid, true);
  });

  it("rejects a second payment, a non-issuer cancel, and a memo that is too long", async () => {
    const { createBill, payBill, cancelBill } = await load();
    const issuer = "0xA11CE0000000000000000000000000000000000A11CE";
    const payee = "0xB0B0000000000000000000000000000000000B0B";
    let state = createBill({ bills: [] }, { issuer, payee, amountText: "1", memo: "ok" });
    assert.throws(() => cancelBill(state, 1, payee), /only the issuer/);
    state = payBill(state, 1, issuer);
    assert.throws(() => payBill(state, 1, issuer), /already paid/);
    assert.throws(
      () => createBill({ bills: [] }, { issuer, payee, amountText: "1", memo: "a".repeat(257) }),
      /256 bytes/
    );
    assert.throws(
      () => createBill({ bills: [] }, { issuer, payee: "0x0000000000000000000000000000000000000000", amountText: "1", memo: "x" }),
      /zero address/
    );
  });

  it("ships a fixture that names the official tUSD8 and no live contract yet", () => {
    const data = JSON.parse(fs.readFileSync(path.join(root, "docs/data/bills.json"), "utf8"));
    assert.equal(data.chainId, 44005);
    assert.equal(data.token.address, "0x456569838f1d43009A91ebA4263147Afd7233483");
    assert.equal(data.token.decimals, 6);
    assert.equal(data.contract, null);
    assert.equal(data.bills[0].amount, "250000");
    assert.equal(data.bills[0].paid, false);
  });
});
