const { ethers } = require("hardhat");

async function main() {
    const [deployer] = await ethers.getSigners();
    const network = await ethers.provider.getNetwork();
    
    console.log("Deploying contracts with account:", deployer.address);
    console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

    console.log("\nDeploying SoulboundVisitCardERC721...");
    const SoulboundVisitCard = await ethers.getContractFactory("SoulboundVisitCardERC721");
    const visitCard = await SoulboundVisitCard.deploy();
    await visitCard.waitForDeployment();

    const visitCardAddress = await visitCard.getAddress();
    console.log("✅ SoulboundVisitCardERC721 deployed to:", visitCardAddress);
    
    try {
        const owner = await visitCard.owner();
        console.log("Contract owner:", owner);
    } catch (error) {
        console.log("Note: Could not fetch owner (contract may still be confirming)");
    }

    // Save deployment info
    console.log("\n=== Deployment Summary ===");
    console.log("Network:", network.name || "unknown");
    console.log("Chain ID:", network.chainId.toString());
    console.log("Deployer:", deployer.address);
    console.log("Contract Address:", visitCardAddress);
    console.log("Transaction Hash:", visitCard.deploymentTransaction()?.hash);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("Deployment failed:", error);
        process.exit(1);
    });

