<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.png">
    <img alt="clearbill: a tUSD8 invoice on QDay Aevum Testnet" src="docs/assets/banner-light.png" width="100%">
  </picture>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-4A3558"></a>
  <img alt="Solidity 0.8.29" src="https://img.shields.io/badge/solidity-0.8.29-4A3558">
  <img alt="QDay Aevum Testnet, chain 44005" src="https://img.shields.io/badge/Aevum%20Testnet-chain%2044005-4A3558">
  <img alt="Foundry tests: 5 passed" src="https://img.shields.io/badge/forge%20test-5%20passed-4A3558">
  <img alt="Stablecoin: tUSD8" src="https://img.shields.io/badge/stablecoin-tUSD8-4A3558">
</p>

# clearbill: an on-chain stablecoin invoice contract for QDay Aevum Testnet

**clearbill** is a Solidity smart contract for paying invoices in the tUSD8 test stablecoin on
[QDay Aevum Testnet](https://qday.io/official-links). A merchant creates a bill for an exact
amount; a payer approves tUSD8 and pays it; the contract sends the tokens straight to the payee
and marks the bill paid. There is no owner, no fee and no partial payment. Tested with Foundry,
with a one-page web app for creating and reading bills.

**Live demo:** [prafullj0shi.github.io/clearbill](https://prafullj0shi.github.io/clearbill/)

![The clearbill page: a bill for an exact tUSD8 amount](docs/assets/demo.png)

## What it does

- `createBill(payee, amount, memo)` records a bill and emits `BillCreated`.
- `pay(id)` moves exactly `amount` tUSD8 from the payer to the payee with `transferFrom`, then
  marks the bill paid (`BillPaid`). A second payment reverts.
- `cancel(id)` lets the issuer cancel an unpaid bill (`BillCancelled`).
- `getBill(id)` returns issuer, payee, amount, memo and state.

## Why it matters

Stablecoin payments often go wrong on the amount or the recipient. A bill fixes both before the
payer signs, and the contract never holds funds, so there is nothing to withdraw or lose.

## Status

Version 0.1.0. What is true today ([full results](docs/RESULTS.md)):

- `forge test` reports **5 passed, 0 failed**: an exact payment, a missing allowance, a second
  pay, a cancel and bad inputs.
- `npm test` reports **3 passed, 0 failed** for the page's bill logic.
- The official tUSD8 token was read on Aevum Testnet at
  `0x456569838f1d43009A91ebA4263147Afd7233483` (symbol tUSD8, 6 decimals), and the RPC reported
  chain id 44005.
- ClearBill itself is not deployed yet: the testnet faucet needs a captcha in a browser.

| Network | Value |
|---|---|
| Chain | QDay Aevum Testnet, chain id 44005 (`0xABE5`) |
| RPC | https://rpc-test.qday.info |
| Explorer | https://explorer-test.qday.info |
| Gas token | tQDAY (18 decimals) |
| tUSD8 | `0x456569838f1d43009A91ebA4263147Afd7233483` (6 decimals) |

## Quick start (Windows)

You need [Node.js 18+](https://nodejs.org), [Git](https://git-scm.com) and, for the contracts,
[Foundry](https://book.getfoundry.sh/getting-started/installation). In PowerShell:

```powershell
git clone --recursive https://github.com/PrafullJ0shi/clearbill
cd clearbill
npm start
```

Open http://localhost:8021, or open `docs/index.html` directly. If `lib/` is empty after the
clone, run `forge install`. The same commands work on macOS and Linux.

## Usage

On the page, enter a payee, an amount and a memo, then choose **Create bill**.

From a script or another contract:

```solidity
uint256 id = bill.createBill(payee, 25_000_000, "Invoice 0042"); // 25.00 tUSD8 (6 decimals)
tusd8.approve(address(bill), 25_000_000);                          // payer
bill.pay(id);                                                      // tokens go to payee
```

Deploy steps, after claiming free tQDAY and tUSD8 from the official faucet, are in
[scripts/deploy.md](scripts/deploy.md). Use chain id 44005 only.

## How it works

```mermaid
sequenceDiagram
  participant M as Merchant
  participant B as ClearBill
  participant P as Payer
  participant T as tUSD8
  M->>B: createBill(payee, amount, memo)
  P->>T: approve(ClearBill, amount)
  P->>B: pay(id)
  B->>T: transferFrom(payer, payee, amount)
  B-->>P: BillPaid(id)
```

The contract checks the bill is open before it transfers and marks it paid in the same call.
`MockUSD8` is used only in tests. Details: [docs/METHOD.md](docs/METHOD.md).

## Tests

```powershell
forge test
npm test
```

Results on 1 December 2026: `forge test` 5 passed, 0 failed; `npm test` 3 passed, 0 failed.

## Project structure

```text
src/ClearBill.sol      the invoice contract
src/IERC20.sol         token interface
src/MockUSD8.sol       6-decimal test token for the Foundry suite
test/ClearBill.t.sol   Foundry suite
tests/bill.test.js     tests for the page's bill logic
docs/                  web app, method, results, roadmap
scripts/deploy.md      Aevum Testnet deploy steps
```

## Documentation

[Method](docs/METHOD.md) · [Results](docs/RESULTS.md) · [Roadmap](docs/ROADMAP.md) ·
[Changelog](CHANGELOG.md) · [Design notes](DESIGN.md) · [Deploy](scripts/deploy.md)

## Roadmap

- Deploy ClearBill with the official tUSD8, record the address and a paid-bill transaction on
  the Aevum explorer, and point the page at it.
- An optional confirmation-of-payee name check before `pay`.

## Limits

- Not deployed yet, so there is no on-chain bill to show.
- The page keeps sample bills in the browser; it does not read the chain.
- `pay` calls the token before it marks the bill paid. That is safe with a standard ERC-20 such
  as tUSD8, but the contract should not be used with tokens that call back into the payer.
- Testnet only, not audited.

## Credits

Fonts: Gabarito, Atkinson Hyperlegible and IBM Plex Mono (SIL Open Font License). This project
was built with AI-assisted coding. Every figure in this README comes from a test or an RPC read
recorded in this repository and can be re-run.

## Licence

MIT. See [LICENSE](LICENSE).
