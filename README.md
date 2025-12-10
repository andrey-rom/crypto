# Module: Optimism Sepolia Deployment (latest run)

- **Proxy Address:** `0xA2fc854b8Ec461af350B430b2191192C57E47978`  
  [View on Etherscan](https://sepolia-optimism.etherscan.io/address/0xA2fc854b8Ec461af350B430b2191192C57E47978)
- **Implementation V1 Address:** `0x770E0cAf12A5634e0636C5020a043fBB0c4045fF`  
  [View on Etherscan](https://sepolia-optimism.etherscan.io/address/0x770E0cAf12A5634e0636C5020a043fBB0c4045fF)
- **ProxyAdmin Address:** N/A (UUPS pattern)
- **Implementation V2 Address:** `0xd890e5d0697E8F95b3c96e707241143416b1F0E2`  
  [View on Etherscan](https://sepolia-optimism.etherscan.io/address/0xd890e5d0697E8F95b3c96e707241143416b1F0E2)

## Deployment Scripts

```bash
# 1. Deploy V1 proxy (UUPS)
npx hardhat run scripts/deploy.js --network sepoliaOptimism

# 2. Interact (mint + transfer via proxy)
PROXY_ADDRESS=0xA2fc854b8Ec461af350B430b2191192C57E47978 \
RECIPIENT=0xF95Ffe6Ccd1b2bAbd5f9033ea57E6b5Bb9B2690F \
npx hardhat run scripts/interact.js --network sepoliaOptimism

# 3. Upgrade to V2
PROXY_ADDRESS=0xA2fc854b8Ec461af350B430b2191192C57E47978 \
npx hardhat run scripts/upgrade.js --network sepoliaOptimism

# (Alternate upgrade script)
PROXY_ADDRESS=0xA2fc854b8Ec461af350B430b2191192C57E47978 \
npx hardhat run scripts/upgradeProxy.js --network sepoliaOptimism
```

## Logs

```bash
# 1. Deploy (latest)
Deploying with account: 0xF95Ffe6Ccd1b2bAbd5f9033ea57E6b5Bb9B2690F
Account balance: 0.02898453242425397 ETH

Deploying MyTokenV1 behind UUPS proxy...
Initial supply: 3000000.0 tokens
Proxy deployment transaction sent, waiting for confirmation...
Proxy deployed successfully.
Transaction confirmed on blockchain.

=== Deployment Summary ===
my address: 0xF95Ffe6Ccd1b2bAbd5f9033ea57E6b5Bb9B2690F
proxy address: 0xA2fc854b8Ec461af350B430b2191192C57E47978
implementation address: 0x770E0cAf12A5634e0636C5020a043fBB0c4045fF
proxyAdmin address: N/A (UUPS pattern)

=== Token Verification ===
Token name: MyToken
Token symbol: MTK
Total supply: 3000000.0
Deployment verified and working.

# 2. Interact (mint + transfer) — owner as recipient
owner: 0xF95Ffe6Ccd1b2bAbd5f9033ea57E6b5Bb9B2690F
token: MyToken MTK
owner balance: 3000000.0

-----------------------------------------
Minting
recipient balance before minting: 3000000.0
minting 500 tokens to recipient: 0xF95Ffe6Ccd1b2bAbd5f9033ea57E6b5Bb9B2690F
recipient balance after minting: 3000000.0

-----------------------------------------
owner balance before transfer: 3000000.0
recipient balance before transfer: 3000000.0

transfer tokens
transferring 200 tokens

balances:
owner: 3000500.0
recipient: 3000500.0
-----------------------------------------

# 3. Upgrade to V2 (upgrade.js)
Verifying proxy contract...
Valid ERC1967 proxy detected.
Current implementation address: 0x770E0cAf12A5634e0636C5020a043fBB0c4045fF

before upgrade:
balance: 3000500.0

upgraded to v2
implementation v2: 0x770E0cAf12A5634e0636C5020a043fBB0c4045fF

after upgrade:
balance: 3000500.0
balance unchanged: 3000500.0
version: (initial attempt reverted; see upgradeProxy step)

# 4. Upgrade to V2 (upgradeProxy.js, successful)
Upgrading contracts with account: 0xF95Ffe6Ccd1b2bAbd5f9033ea57E6b5Bb9B2690F
Proxy address: 0xA2fc854b8Ec461af350B430b2191192C57E47978
Current implementation address: 0xd890e5d0697E8F95b3c96e707241143416b1F0E2

=== State Before Upgrade ===
Deployer balance: 3000500000000000000000000
Total supply: 3000500000000000000000000

Deploying MyTokenV2 implementation...
Upgrading proxy to MyTokenV2...

=== Upgrade Summary ===
Proxy address (unchanged): 0xA2fc854b8Ec461af350B430b2191192C57E47978
New implementation address: 0xd890e5d0697E8F95b3c96e707241143416b1F0E2

=== State After Upgrade ===
Deployer balance: 3000500000000000000000000
Total supply: 3000500000000000000000000
Contract version: V2
Upgrade completed successfully.
Balances preserved.
New version() function available.

# 5. Verify after upgrade
=== Verifying Proxy Contract ===
Address: 0xA2fc854b8Ec461af350B430b2191192C57E47978
Contract exists at address.
Valid ERC1967 proxy detected.
Implementation address: 0xd890e5d0697E8F95b3c96e707241143416b1F0E2
Admin address: N/A (UUPS pattern)
Token name: MyToken
Token symbol: MTK
Total supply: 3000500.0
Proxy verification successful.
```

## Explorer Links (Evidence)
- Mint tx: [`0x72a5352f9437227110c641cc23109720dc75d63c6fe61ccf32e8ed19d5b9460d`](https://sepolia-optimism.etherscan.io/tx/0x72a5352f9437227110c641cc23109720dc75d63c6fe61ccf32e8ed19d5b9460d)
- Transfer tx: [`0x402ac38e4b774656cb45278b265c598c74a272acc40b2a98cf96e584c419768e7`](https://sepolia-optimism.etherscan.io/tx/0x402ac38e4b774656cb45278b265c598c74a272acc40b2a98cf96e584c419768e7)
- Upgrade tx (successful): [`0xa4c1023dce25ce6a47…c77c0`](https://sepolia-optimism.etherscan.io/tx/0xa4c1023dce25ce6a47d1faccd4436cf2f70a63c688d0e9a99fa6dadf5c77c0)

## Screenshots
- Mint: `/Users/groupienoseen/.cursor/projects/Users-groupienoseen-Desktop-crypto/assets/Screenshot_2025-12-10_at_21.51.22-cea80628-c79c-4f6d-8870-85e2f64f2aae.png`
- Transfer: `/Users/groupienoseen/.cursor/projects/Users-groupienoseen-Desktop-crypto/assets/Screenshot_2025-12-10_at_21.51.32-9ea8b66b-debf-43c8-915d-d6bfa9cacbd8.png`
- Upgrade (attempt): `/Users/groupienoseen/.cursor/projects/Users-groupienoseen-Desktop-crypto/assets/Screenshot_2025-12-10_at_21.51.42-9e5b8ceb-55d3-48e2-bffc-b82f7ec9c0af.png`
- Upgrade (successful): `/Users/groupienoseen/.cursor/projects/Users-groupienoseen-Desktop-crypto/assets/Screenshot_2025-12-10_at_21.51.56-88d0b652-b90b-4b87-8376-8219491aeebe.png`
