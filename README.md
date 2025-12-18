# Module 9

## ERC-721 Soulbound Student Visit Card Contract

```bash
# Logs
# 0.
#npx hardhat compile
# 1. deploy network
#SEPOLIA_RPC_URL=https://1rpc.io/sepolia npx hardhat run scripts/deployERC721.js --network sepolia
Deploying contracts with account: 0xF95Ffe6Ccd1b2bAbd5f9033ea57E6b5Bb9B2690F
Account balance: 3967213874957055

Deploying SoulboundVisitCardERC721...
SoulboundVisitCardERC721 deployed to: 0x134db9b13102133B8788E39Fb4A3a7941a1292C5
Contract owner: 0xF95Ffe6Ccd1b2bAbd5f9033ea57E6b5Bb9B2690F

=== Deployment Summary ===
Network: sepolia
Chain ID: 11155111
Deployer: 0xF95Ffe6Ccd1b2bAbd5f9033ea57E6b5Bb9B2690F
Contract Address: 0x134db9b13102133B8788E39Fb4A3a7941a1292C5
Transaction Hash: 0x96d1080eace2f3abd1e0646318f079053d7477b0dcba068c722ea57f34a73156
deployer: 0xF95Ffe6Ccd1b2bAbd5f9033ea57E6b5Bb9B2690F
VisitCard deployed at: 0x134db9b13102133B8788E39Fb4A3a7941a1292C5

# 2. mint
#SEPOLIA_RPC_URL=https://1rpc.io/sepolia npx hardhat run scripts/mintVisitCard.js --network sepolia
Minting with account: 0xF95Ffe6Ccd1b2bAbd5f9033ea57E6b5Bb9B2690F
Contract address: 0x134db9b13102133B8788E39Fb4A3a7941a1292C5
Student address: 0xf95ffe6ccd1b2babd5f9033ea57e6b5bb9b2690f
IPFS URI: ipfs://bafkreibxgmycmsnmhuilfhcwqpb47ujwijjjvz7rcz7eqaoin6oniox6zi
Student balance before minting: 0

Checking contract state...
Contract owner: 0xF95Ffe6Ccd1b2bAbd5f9033ea57E6b5Bb9B2690F
Minting account: 0xF95Ffe6Ccd1b2bAbd5f9033ea57E6b5Bb9B2690F
Owner matches: true
Current token ID: 0

Minting visit card...
Transaction hash: 0xff9e9d7d91d2d8701f2eea47cc106fc7bd8c7e832df8e8aaa519b1246e5ada93
Transaction confirmed in block: 9866659

=== Minting Summary ===
Token ID: 1
Student: 0xf95ffe6ccd1b2babd5f9033ea57e6b5bb9b2690f
URI: ipfs://bafkreibxgmycmsnmhuilfhcwqpb47ujwijjjvz7rcz7eqaoin6oniox6zi
Verified tokenURI: ipfs://bafkreibxgmycmsnmhuilfhcwqpb47ujwijjjvz7rcz7eqaoin6oniox6zi
Student balance after minting: 1
student1: 0xf95ffe6ccd1b2babd5f9033ea57e6b5bb9b2690f
--------------------------
Student1 minted! Tx: 0xff9e9d7d91d2d8701f2eea47cc106fc7bd8c7e832df8e8aaa519b1246e5ada93
Token ID Student1: 1
Student Student1: 0xf95ffe6ccd1b2babd5f9033ea57e6b5bb9b2690f
URI Student1: ipfs://bafkreibxgmycmsnmhuilfhcwqpb47ujwijjjvz7rcz7eqaoin6oniox6zi
tokenURI check Student1: ipfs://bafkreibxgmycmsnmhuilfhcwqpb47ujwijjjvz7rcz7eqaoin6oniox6zi

FINAL STATS
Student1 balance: 1
```

### MetaMask
<img width="802" height="619" alt="Screenshot 2025-12-18 at 15 58 04" src="https://github.com/user-attachments/assets/dcbfaffc-c2bc-41ec-87c5-c37b0acae6b7" />
<img width="794" height="742" alt="Screenshot 2025-12-18 at 15 58 23" src="https://github.com/user-attachments/assets/073a31db-68fe-442f-b5fd-51f293df6a07" />
<img width="797" height="597" alt="Screenshot 2025-12-18 at 15 57 48" src="https://github.com/user-attachments/assets/ca358b63-6a1b-4ff7-af40-0ad05e654b87" />


### &nbsp;&nbsp;&nbsp;&nbsp;

## ERC-1155 Game Character Collection Contract

### MetaMask
<img width="808" height="737" alt="Screenshot 2025-12-18 at 15 57 58" src="https://github.com/user-attachments/assets/f88cfa0b-c558-4c57-9d0c-0bcc559b86f2" />


- You can find metadata in assets/gameCharacters/ folder.
- Files deployed via pinata.cloud/ipfs website ("Pinata Cloud is a pinning service that allows users to host files on the IPFS network")
- CONTRACT_ADDRESS = "0x8a8738A2C3CEb2Ba577f76b39A87A77A81878856";
```bash
# Logs NETWORK
# 0. deploy ERC-1155
#SEPOLIA_RPC_URL=https://1rpc.io/sepolia npx hardhat run scripts/deployERC1155.js --network sepolia
Deploying contracts with account: 0xF95Ffe6Ccd1b2bAbd5f9033ea57E6b5Bb9B2690F
Account balance: 3964084336002978

Deploying GameCharacterERC1155...
GameCharacterCollectionERC1155 deployed to: 0x8a8738A2C3CEb2Ba577f76b39A87A77A81878856
Contract owner: 0xF95Ffe6Ccd1b2bAbd5f9033ea57E6b5Bb9B2690F
Total characters: 10

=== Deployment Summary ===
Network: sepolia
Chain ID: 11155111
Deployer: 0xF95Ffe6Ccd1b2bAbd5f9033ea57E6b5Bb9B2690F
Contract Address: 0x8a8738A2C3CEb2Ba577f76b39A87A77A81878856
Transaction Hash: 0x508b60e90ffa3507705ac612479c420ae6d7e19b7bfb747d9de65f913676a2b6

# 1. setup and transfer
#SEPOLIA_RPC_URL=https://1rpc.io/sepolia npx hardhat run scripts/setupGameCharacters.js --network sepolia
Setting up game characters with account: 0xF95Ffe6Ccd1b2bAbd5f9033ea57E6b5Bb9B2690F
Contract address: 0x8a8738A2C3CEb2Ba577f76b39A87A77A81878856
Student address: 0xa4f3a792b816673f50566c31735ffdfa3a124d13

Transferring tokens 4 and 5 to student...
Transfer token 4 tx: 0x1eda801e66c3a7967d2cbf6d5ab60a39f34fec7303590958c349a2d9312b0e40
Transfer token 5 tx: 0xbc97d083891c315bbaa86efadda81ae31160e0baf414bfb252d5500a2b905dc4
Transfers completed

Balance before. owner

Token ID | Balance (0xF95Ffe6C...) (owner)
-------------------
Token 1: 1
Token 2: 1
Token 3: 1
Token 4: 1
Token 5: 1

--------------------
TRANSFER TO STUDENT
SENT Token 4 and 5 to STUDENT2!
--------OWNER AFTER------------

Token ID | Balance (0xF95Ffe6C...) (owner)
-------------------
Token 1: 1
Token 2: 1
Token 3: 1
Token 4: 0
Token 5: 0

---------STUDENT2 AFTER----------

Token ID | Balance (0xa4f3a792...) (student2)
-------------------
Token 1: 0
Token 2: 0
Token 3: 0
Token 4: 1
Token 5: 1
```

 

```bash
# Logs LOCALHOST
#0. npx hardhat compile
# 1. deploy network npx hardhat run scripts/deployERC1155.js --network localhost
Deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3

# 2 batchMint, batchTransfer. 
# npx hardhat run scripts/setupGameCharacters.js --network localhost
Token 1 URI: ipfs://bafkreiavos4bdaj3zrbq7rhtkcznzehss5cw55xlissd6tkobfnc5vjwz4
Token 2 URI: ipfs://bafkreiceq4xjyueoocjhxdtnvmzqqogxui4osr6mvnsnfgjqur6z2m7dxe
Token 3 URI: ipfs://bafkreibtmzhbgpf24oi5aiwh7rotdbfnfktd3yzasxrshhbylwz5dkgdju
Token 4 URI: ipfs://bafkreihae7x6ekjktb5qapiudnvk3pe6cvtdrkeiae7cxyenvs7qru3jaq
Token 5 URI: ipfs://bafkreigatrd37j5qw3qvxehajq4h7dpfcnwqouuoosit72kwbpew6y7nlu
Balance before. owner

Token ID | Balance (0xf39Fd6e5...) (owner)
-------------------
Token 1: 1
Token 2: 1
Token 3: 1
Token 4: 1
Token 5: 1

--------------------
TRANSFER TO STUDENT
SENT Token 4 and 5 to STUDENT2!
--------OWNER AFTER------------

Token ID | Balance (0xf39Fd6e5...) (owner)
-------------------
Token 1: 1
Token 2: 1
Token 3: 1
Token 4: 0
Token 5: 0

---------STUDENT2 AFTER----------

Token ID | Balance (0x70997970...) (student2)
-------------------
Token 1: 0
Token 2: 0
Token 3: 0
Token 4: 1
Token 5: 1

```
