Students will develop two separate smart contracts using Solidity:

ERC-721 Soulbound Student Visit Card NFT
A unique, non-transferable NFT representing a student's visit card.

ERC-1155 Game Character NFT Collection
A multi-token contract managing a collection of 10 game character NFTs (e.g., kitties, bunnies, doggies), supporting batch minting and transfers.

Each NFT must include an image and at least two parameters (attributes). Students will mint one soulbound visit card NFT (ERC-721) to their wallet and mint 10 game character NFTs (ERC-1155), sending 1 or 2 of these game NFTs to their personal wallets.

Learning Outcomes
Understand the differences and appropriate use cases for ERC-721 vs ERC-1155 standards.

Implement a soulbound NFT using ERC-721 by restricting transfers.

Manage multiple NFTs efficiently using ERC-1155 with batch operations.

Handle metadata and images for NFTs in both standards.

Apply best practices in smart contract security and access control.

======= 

· Use OpenZeppelin’s ERC-721 implementation.

· Mint exactly one unique token per student representing their visit card.

· Include metadata with:

o A unique image (hosted on IPFS or via on-chain metadata).

o At least two parameters, e.g., studentName, studentID, course, or year.

· Enforce soulbound behavior by overriding transfer and approval functions to prevent any transfers or approvals after minting.

· Only the contract owner/admin can mint the visit card NFT to a student’s wallet.

2. ERC-1155 Game Character Collection Contract

· Use OpenZeppelin’s ERC-1155 implementation.

· Create a collection of 10 distinct token IDs, each representing a different game character.

· Each token ID must have:

o A unique image URI.

o At least two parameters/attributes (e.g., color, speed, strength, rarity).

· Mint a total of 10 NFTs (can be 1 per token ID or multiple quantities).

· Send 1 or 2 of these NFTs to the student’s wallet; the rest can be held by the contract or assigned elsewhere.

· Support batch minting and batch transfers to demonstrate ERC-1155 efficiency.

· Metadata must conform to ERC-1155 metadata standards and be compatible with NFT marketplaces.


Technical Guidelines

· Use Solidity 0.8.x and OpenZeppelin’s audited contracts for ERC-721 and ERC-1155.

· Store metadata off-chain (e.g., IPFS) and provide URIs via tokenURI (ERC-721) and uri (ERC-1155).

· For the soulbound ERC-721 token:

o Override _beforeTokenTransfer or transfer functions to block transfers except minting.

o Disable approvals.

· For the ERC-1155 game characters:

o Implement normal transfer and approval functionality.

o Demonstrate batch minting and batch transfers.

· Implement access control (e.g., Ownable) to restrict minting to the contract owner/admin.

· Write clean, well-commented, and secure code.


Deliverables

· Two Solidity contract files:

o SoulboundVisitCardERC721.sol

o GameCharacterCollectionERC1155.sol

· Deployment scripts or detailed deployment instructions.

· A README file explaining:

o How to deploy and test each contract.

o How to mint the soulbound visit card NFT and the game character NFTs.

o Explanation of metadata structure and storage.

· Proof of functionality:

o Transaction hashes or screenshots showing minting of one soulbound visit card NFT to the student’s wallet.

o Minting of 10 game character NFTs with 1 or 2 transferred to the student’s wallet.

o Demonstration of batch minting/transfers for ERC-1155 tokens.

Additional Notes

· The two contracts should be separate to reflect the standards’ distinct design and to avoid event and interface conflicts.

· You may share common code via inheritance or libraries if desired.

· This assignment aligns with real-world NFT projects where unique identity tokens (ERC-721) coexist with game asset collections (ERC-1155)