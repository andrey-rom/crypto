const { ethers, upgrades } = require("hardhat");

/**
 * Verify if a contract address is a valid ERC1967 proxy
 * 
 * Usage: 
 *   PROXY_ADDRESS=0x... npx hardhat run scripts/verifyProxy.js --network <network>
 */
async function main() {
    const PROXY_ADDRESS = process.env.PROXY_ADDRESS || "0x0000000000000000000000000000000000000000";
    
    if (PROXY_ADDRESS === "0x0000000000000000000000000000000000000000") {
        console.error("\nError: PROXY_ADDRESS not set.");
        console.log("Please set PROXY_ADDRESS environment variable.");
        process.exit(1);
    }
    
    console.log("\n=== Verifying Proxy Contract ===");
    console.log("Address:", PROXY_ADDRESS);
    
    // Check if contract exists
    const code = await ethers.provider.getCode(PROXY_ADDRESS);
    if (code === "0x") {
        console.error("\nError: No contract found at this address.");
        process.exit(1);
    }
    console.log("Contract exists at address.");
    
    // Try to get implementation address
    try {
        const implementationAddress = await upgrades.erc1967.getImplementationAddress(PROXY_ADDRESS);
        console.log("Valid ERC1967 proxy detected.");
        console.log("Implementation address:", implementationAddress);
        
        // Try to get admin address (may not exist for UUPS)
        try {
            const adminAddress = await upgrades.erc1967.getAdminAddress(PROXY_ADDRESS);
            if (adminAddress && adminAddress !== ethers.ZeroAddress) {
                console.log("Admin address:", adminAddress);
            } else {
                console.log("Admin address: N/A (UUPS pattern)");
            }
        } catch (error) {
            console.log("Admin address: N/A (UUPS pattern)");
        }
        
        // Try to interact with the contract
        try {
            const MyTokenV1 = await ethers.getContractFactory("MyTokenV1");
            const contract = MyTokenV1.attach(PROXY_ADDRESS);
            
            const name = await contract.name();
            const symbol = await contract.symbol();
            const totalSupply = await contract.totalSupply();
            
            console.log("\nContract is accessible.");
            console.log("Token name:", name);
            console.log("Token symbol:", symbol);
            console.log("Total supply:", ethers.formatEther(totalSupply));
            
            console.log("\nProxy verification successful.");
            console.log("This contract can be upgraded using scripts/upgrade.js");
        } catch (error) {
            console.log("\nWarning: Could not interact with contract");
            console.log("Error:", error.message);
        }
        
    } catch (error) {
        console.error("\nError: Contract is NOT a valid ERC1967 proxy.");
        console.error("Error:", error.message);
        console.log("\nThis address might be:");
        console.log("1. An implementation contract (not a proxy)");
        console.log("2. A regular MyToken contract (non-upgradeable)");
        console.log("3. An incorrect address");
        console.log("\nTroubleshooting:");
        console.log("1. Run: CONTRACT_ADDRESS=0x... npx hardhat run scripts/checkContract.js --network <network>");
        console.log("   This will tell you exactly what type of contract this is");
        console.log("2. Make sure you're using the PROXY address from deploy.js output");
        console.log("3. If you deployed with old MyToken.sol, you need to redeploy with deploy.js");
        process.exit(1);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    });


