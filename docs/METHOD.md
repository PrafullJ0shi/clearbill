# Method

1. Point Foundry at Aevum Testnet (chain 44005, EVM Shanghai). Use the official tUSD8 address in the constructor. Use a 6-decimal mock only in tests.
2. `createBill` stores issuer, payee, amount and a memo of at most 256 bytes. `pay` pulls that exact amount from the payer with `transferFrom` and sends it to the payee. `cancel` is issuer-only and only while unpaid. There is no owner and no fee.
3. The public page uses the same rules in JavaScript and ships a fixture bill. It does not send a transaction.
4. A live deploy waits on a free faucet claim (captcha or Discord). See `scripts/deploy.md`.
