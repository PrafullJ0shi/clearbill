# clearbill

A one-page invoice paid in the official tUSD8 test stablecoin on [QDay Aevum Testnet](https://qday.io/official-links). A merchant creates a bill. A payer approves tUSD8 and pays the exact amount. The contract sends the tokens to the payee. There is no owner and no fee.

This is a new payment flow for the [Aevum Builder Challenge #1](https://qday.io/builder-challenge), not an existing product with tUSD8 added on.

![clearbill](docs/assets/banner-light.png)

**Demo:** https://prafullj0shi.github.io/clearbill/

## Network

| | |
| --- | --- |
| Network | QDay Aevum Testnet |
| Chain ID | 44005 (`0xABE5`) |
| RPC | https://rpc-test.qday.info |
| Explorer | https://explorer-test.qday.info |
| Gas | tQDAY (18 decimals) |
| tUSD8 | `0x456569838f1d43009A91ebA4263147Afd7233483` (6 decimals) |

Do not use chain IDs 44001 or 44003. Settlement on any other chain does not count for this challenge. `MockUSD8` is for tests only.

## How to run

```bash
export PATH="$HOME/.foundry/bin:$PATH"
forge test
npm test
PORT=8021 npm start
```

Then open http://localhost:8021/

## Tests

`forge test` reports 5 passed, 0 failed. `node --test tests/bill.test.js` reports 3 passed, 0 failed. The suite covers an exact payment, a missing allowance, a second pay, a cancel, and bad inputs.

## What is still off-chain

A live deploy needs tQDAY and tUSD8 from the official faucet at https://faucet.qday.info/en (a captcha page) or the Discord `/faucet` command. Those steps need a browser. If a faucet asks for a card or a deposit, stop. Official FAQ: you do not need to hold ETH or stablecoins. Follow [scripts/deploy.md](scripts/deploy.md) after a claim, then record the address and a paid-bill transaction. The explorer verifier may be down; if so, link the exact git commit in the submission.

This project was built with AI-assisted coding. Every figure in this README comes from a script in the repository and can be re-run.

## Licence

MIT. See [LICENSE](LICENSE).
