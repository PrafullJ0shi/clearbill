# Deploy ClearBill on Aevum Testnet

Official network only: chain ID 44005, RPC https://rpc-test.qday.info, explorer https://explorer-test.qday.info.
Official tUSD8: `0x456569838f1d43009A91ebA4263147Afd7233483` (6 decimals). Do not deploy MockUSD8 on Aevum.

## 1. Claim free test tokens (browser)

1. Open https://faucet.qday.info/en and paste a fresh testnet-only address. The page uses a captcha; this cannot be done from the build machine.
2. You should receive tQDAY (gas) and tUSD8. Verified Discord members can also run `/faucet <address>` once in #faucet (1 tQDAY + 5 tUSD8).
3. If the faucet asks for a card, a deposit, or mainnet ETH, stop. Official FAQ: no ETH or stablecoins are required.

Keep the private key in `/workspace/secrets` (mode 600). Never commit it.

## 2. Broadcast (after tokens arrive)

```bash
export PATH="$HOME/.foundry/bin:$PATH"
# --json must come before --constructor-args
forge create src/ClearBill.sol:ClearBill --rpc-url https://rpc-test.qday.info --private-key "$KEY" --json --constructor-args 0x456569838f1d43009A91ebA4263147Afd7233483
```

Record the address and transaction hash in `docs/data/bills.json` and `docs/RESULTS.md`. The explorer verifier may be down; if so, link the exact git commit in the submission instead of a verified-source URL.

## 3. A first paid bill

Approve tUSD8, then call `pay`. Copy the explorer links into the DoraHacks BUIDL. Settlement on any chain other than Aevum Testnet does not count.
