const { ethers } = require("hardhat");

async function main() {
    const ERC721_ADDRESS = "0x134db9b13102133B8788E39Fb4A3a7941a1292C5"; // Sepolia
    const ERC1155_ADDRESS = "0x8a8738A2C3CEb2Ba577f76b39A87A77A81878856"; // Sepolia
    const STUDENT_ADDRESS = "0xF95Ffe6Ccd1b2bAbd5f9033ea57E6b5Bb9B2690F"; // using owner as recipient to avoid ERC1155 receiver issue

    const [owner] = await ethers.getSigners();
    console.log("Checking balances...");
    console.log("Owner address:", owner.address);
    console.log("Student address:", STUDENT_ADDRESS);

    // Check ERC-721 balances
    if (ERC721_ADDRESS && ERC721_ADDRESS !== "0x0000000000000000000000000000000000000000") {
        console.log("\n=== ERC-721 Soulbound Visit Card ===");
        try {
            const visitCard = await ethers.getContractAt("SoulboundVisitCardERC721", ERC721_ADDRESS);
            
            const ownerBalance = await visitCard.balanceOf(owner.address);
            const studentBalance = await visitCard.balanceOf(STUDENT_ADDRESS);
            
            console.log("Owner balance:", ownerBalance.toString());
            console.log("Student balance:", studentBalance.toString());
            
            const totalSupply = await visitCard.getCurrentTokenId();
            console.log("Total tokens minted:", totalSupply.toString());
        } catch (error) {
            console.log("Error checking ERC-721:", error.message);
        }
    }

    // Check ERC-1155 balances
    if (ERC1155_ADDRESS && ERC1155_ADDRESS !== "0x0000000000000000000000000000000000000000") {
        console.log("\n=== ERC-1155 Game Character Collection ===");
        try {
            const gameCharacter = await ethers.getContractAt("GameCharacterERC1155", ERC1155_ADDRESS);
            
            console.log("\nOwner balances:");
            for (let i = 1; i <= 10; i++) {
                const balance = await gameCharacter.balanceOf(owner.address, i);
                console.log(`Token ${i}: ${balance.toString()}`);
            }
            
            console.log("\nStudent balances:");
            for (let i = 1; i <= 10; i++) {
                const balance = await gameCharacter.balanceOf(STUDENT_ADDRESS, i);
                if (balance > 0) {
                    console.log(`Token ${i}: ${balance.toString()}`);
                }
            }
        } catch (error) {
            console.log(" Error checking ERC-1155:", error.message);
        }
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("Script failed:", error);
        process.exit(1);
    });

