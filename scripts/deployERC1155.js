const { ethers } = require("hardhat");

async function main() {
    const [deployer] = await ethers.getSigners();
    const network = await ethers.provider.getNetwork();
    
    console.log("Deploying contracts with account:", deployer.address);
    console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

    console.log("\nDeploying GameCharacterERC1155...");
    const GameCharacter = await ethers.getContractFactory("GameCharacterERC1155");
    const gameCharacter = await GameCharacter.deploy();
    await gameCharacter.waitForDeployment();

    const gameCharacterAddress = await gameCharacter.getAddress();
    console.log("✅ GameCharacterCollectionERC1155 deployed to:", gameCharacterAddress);
    
    try {
        const owner = await gameCharacter.owner();
        console.log("Contract owner:", owner);
        const totalChars = await gameCharacter.TOTAL_CHARACTERS();
        console.log("Total characters:", totalChars.toString());
    } catch (error) {
        console.log("Note: Could not fetch contract details (contract may still be confirming)");
    }

    // Save deployment info
    console.log("\n=== Deployment Summary ===");
    console.log("Network:", network.name || "unknown");
    console.log("Chain ID:", network.chainId.toString());
    console.log("Deployer:", deployer.address);
    console.log("Contract Address:", gameCharacterAddress);
    console.log("Transaction Hash:", gameCharacter.deploymentTransaction()?.hash);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("Deployment failed:", error);
        process.exit(1);
    });

