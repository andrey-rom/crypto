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
