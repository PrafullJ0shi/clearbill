# clearbill — design

## What it is

clearbill is a one-page invoice for the official tUSD8 test stablecoin on QDay Aevum Testnet. A merchant creates a bill for a payee, amount and memo. A payer approves tUSD8 and pays the exact amount. The contract pulls the tokens and sends them to the payee. There is no owner and no fee.

This is a new payment flow, not an existing product with tUSD8 added on.

## Colour and type

- Paper `#F6F2EA`, ink `#1A1916`, muted `#5E5A52`, line `#D9D3C7`.
- One accent: `#4A3558`, with a darker companion `#B39BC4` on the dark banner only.
- Display: Gabarito. Body: Atkinson Hyperlegible. IBM Plex Mono only for hashes and addresses.
- No gradients, no glows, no emoji.

## Honesty

- Settlement must be on Aevum Testnet (chain 44005) with the official tUSD8 at `0x456569838f1d43009A91ebA4263147Afd7233483` (6 decimals). Settlement on any other chain does not count.
- The official faucet is a web page with a captcha. This repository does not claim a live deployment until tQDAY and tUSD8 have been received from that faucet (or the Discord `/faucet`) and a contract has been broadcast.
- The public page is a simulator of the same rules. It does not send a transaction until a deployed address is recorded.
- Do not spend personal funds. tQDAY and tUSD8 are free test tokens. If a faucet asks for a card or a deposit, stop.
