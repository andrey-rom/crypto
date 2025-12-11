# Module 8 — MultiSig Wallet

## The contract design and how it enforces multi-signature approval
This ETH-only multisig requires multiple owners to approve before funds move.
- Confirmation tracking: each owner calls `confirmTransaction(txIndex)` once.
- Threshold check: `executeTransaction` reverts if confirmations < required.
- Modifiers: `onlyOwner`, `notConfirmed`, `notExecuted` block unauthorized access, duplicate confirms, or double execution.
- Core functions:
  - `submitTransaction(to, value, data)` — propose a tx (stored in contract).
  - `confirmTransaction(txIndex)` — owner approval.
  - `revokeConfirmation(txIndex)` — withdraw approval before execution.
  - `executeTransaction(txIndex)` — spends contract balance to `to/value/data` after threshold.
- Events: Deposit, SubmitTransaction, ConfirmTransaction, RevokeConfirmation, ExecuteTransaction.
- Uses Checks-Effects-Interactions in `executeTransaction`.

## Deployment (local Hardhat)
Local node and deploy script; the deploy script can pre-fund the multisig with `FUND_VALUE` ETH.

Example (current owners: Hardhat #0 and #1, required=2, funded 1000 ETH by default):
```bash
# terminal 1: start node
npx hardhat node --port 8545

# terminal 2: deploy (override FUND_VALUE if desired, e.g., 9000)
OWNERS=0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266,0x70997970C51812dc3A010C7d01b50e0d17dc79C8 \
REQUIRED=2 \
FUND_VALUE=1000 \
npx hardhat run scripts/deploy.js --network localhost
```
Output shows `MultiSigWallet deployed to: <address>` and funds the contract from the deployer.

Latest local example (for reference): `0x8A791620dd6260079BF849Dc5567aDC3F2FdC318` funded with 9000 ETH (owners Hardhat #0, #1; threshold 2).

## How to run (commands)
```bash
# install deps
npm install

# compile
npx hardhat compile

# tests
npx hardhat test

# start node (if not running)
npx hardhat node --port 8545

# deploy (see example above for env overrides)
npx hardhat run scripts/deploy.js --network localhost
```

## Frontend manual test (RPC + private key, no MetaMask)
```bash
cd frontend
npm run dev -- --host
```
Open the shown URL (e.g., http://localhost:5173).

- RPC: `http://127.0.0.1:8545`
- PK owner #0: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`
- PK owner #1: `0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d`
- Contract address: use the address from your latest deploy (e.g., `0x8A791620dd6260079BF849Dc5567aDC3F2FdC318`).
- Click `Reconnect (RPC + PK)` → `Load Contract` → `Refresh Balances` (should show `FUND_VALUE` on the contract).

Test flow:
1) Submit: To `0x70997970C51812dc3A010C7d01b50e0d17dc79C8`, Value `0.05`, Data `0x` (Tx index = 0).
2) Confirm Tx 0 as owner #0; switch to owner #1 PK, reconnect, confirm Tx 0.
3) Execute Tx 0. Refresh balances to see the contract balance drop and recipient increase.
Notes: Tx count increments only on submit. If “Insufficient contract balance,” fund the contract (send ETH to its address) and retry. Polling is off; use Refresh buttons.

## Security considerations
- CEI pattern in execution; low-level call for ETH.
- Access control via `onlyOwner`; owners must be unique/non-zero; required ≤ owners.length.
- Prevents duplicate confirmations and double execution with modifiers and state checks.
- Events for transparency and auditability.
- Potential vulnerabilities addressed: duplicate confirms, unauthorized access, replay/double execution, invalid params (owners/threshold), insufficient balance check before execute.

## Purpose and role of multisig
- Multisig removes the single point of failure: no lone key can move funds.
- Fits DAO treasuries, team/ops wallets, and upgrade/ops keys where multiple people must approve.
- Slower than single-sig by design, but provides a strong security layer for high-value or governance-critical flows.

## Scope notes
- ETH-only; no token helpers.
- No dynamic owner management (matches assignment scope).
# Module 8 — MultiSig Wallet

ETH-only multisig: submit, confirm, revoke, execute. Control is shared; funds move only after the threshold is met.

## Design & Enforcement
- Owners are unique and non-zero; required confirmations ≤ owners count.
- Modifiers: `onlyOwner`, `notConfirmed`, `notExecuted`.
- Flow: `submitTransaction` → `confirmTransaction` (once per owner) → `executeTransaction` (spends contract balance) or `revokeConfirmation`.
- Checks-Effects-Interactions in `executeTransaction`. Events: Deposit, SubmitTransaction, ConfirmTransaction, RevokeConfirmation, ExecuteTransaction.

## Setup
```bash
npm install
```

## Config
- `.env` (create if missing):
  - `OWNERS` (comma-separated owners for deploy script)
  - `REQUIRED` (default 2)
  - `FUND_VALUE` (initial ETH sent to the multisig on deploy; default 1000)
  - `TEST_PK` (only for live networks; optional)

## Commands
```bash
# compile
npx hardhat compile

# tests
npx hardhat test

# start local node
npx hardhat node --port 8545

# deploy to localhost with funding
OWNERS=0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266,0x70997970C51812dc3A010C7d01b50e0d17dc79C8 \
REQUIRED=2 \
FUND_VALUE=1000 \
npx hardhat run scripts/deploy.js --network localhost
```
- Script prints `MultiSigWallet deployed to: <addr>` and funds it with `FUND_VALUE` ETH from the deployer.

## Current Local Deployment (example)
- Node: `http://127.0.0.1:8545`
- Owners: `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`, `0x70997970C51812dc3A010C7d01b50e0d17dc79C8`
- Last deployed (funded 9000 ETH): `0x8A791620dd6260079BF849Dc5567aDC3F2FdC318`
- Threshold: 2

## Contract Usage (on-chain)
- `submitTransaction(to, value, data)` — create a proposal.
- `confirmTransaction(txIndex)` — one approval per owner.
- `revokeConfirmation(txIndex)` — undo approval.
- `executeTransaction(txIndex)` — after threshold, sends ETH/calls data from the contract balance.
- Reads: `getOwners()`, `getTransactionCount()`, `getTransaction(txIndex)`.

## Frontend (RPC + Private Key)
Run dev server:
```bash
cd frontend
npm run dev -- --host
```
Open the shown URL (e.g., http://localhost:5173).

Connect:
- RPC: `http://127.0.0.1:8545`
- PK owner #0: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`
- PK owner #1: `0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d`
- Contract address: latest local (`0x8A791620dd6260079BF849Dc5567aDC3F2FdC318`) or from your deploy output.
- Click `Reconnect (RPC + PK)` → `Load Contract` → `Refresh Balances` (should show contract balance from FUND_VALUE).

Manual test:
1) Submit: To `0x70997970C51812dc3A010C7d01b50e0d17dc79C8`, Value `0.05`, Data `0x` (Tx index becomes 0).
2) Confirm Tx 0 as owner #0; switch PK to owner #1, Reconnect, Confirm Tx 0.
3) Execute Tx 0. Use `Refresh Balances` to see contract balance decrease and recipient increase.

Notes
- TX count grows only on submit, not on confirm/execute.
- If execution says “Insufficient contract balance,” fund the contract (send ETH to the multisig) and retry.
- Polling is off; use Refresh/Refresh Balances for fresh data.
