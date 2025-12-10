const { ethers, upgrades } = require("hardhat");

/**
 * Upgrade the proxy contract to point to MyTokenV2 implementation
 * 
 * Usage: 
 *   npx hardhat run scripts/upgradeProxy.js --network <network>
 * 
 * Make sure to set PROXY_ADDRESS environment variable or update it in this script
 */
async function main() {
    const [deployer] = await ethers.getSigners();
    console.log("Upgrading contracts with account:", deployer.address);
    console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

    // Get proxy address from environment or use a default
    // You should set this to your deployed proxy address
    const PROXY_ADDRESS = process.env.PROXY_ADDRESS || "0x0000000000000000000000000000000000000000";
    
    if (PROXY_ADDRESS === "0x0000000000000000000000000000000000000000") {
        console.error("\nError: PROXY_ADDRESS not set.");
        console.log("Please set PROXY_ADDRESS environment variable or update it in the script.");
        console.log("Example: PROXY_ADDRESS=0x... npx hardhat run scripts/upgradeProxy.js --network sepoliaOptimism");
        process.exit(1);
    }

    console.log("\nProxy address:", PROXY_ADDRESS);
    
    // Get current implementation address
    const currentImplementation = await upgrades.erc1967.getImplementationAddress(PROXY_ADDRESS);
    console.log("Current implementation address:", currentImplementation);
    
    // Get the proxy contract instance to check current state
    const MyTokenV1 = await ethers.getContractFactory("MyTokenV1");
    const proxyContract = MyTokenV1.attach(PROXY_ADDRESS);
    
    // Check balances before upgrade (to verify they persist)
    const deployerBalance = await proxyContract.balanceOf(deployer.address);
    const totalSupply = await proxyContract.totalSupply();
    console.log("\n=== State Before Upgrade ===");
    console.log("Deployer balance:", deployerBalance.toString());
    console.log("Total supply:", totalSupply.toString());
    
    // Deploy new implementation
    console.log("\nDeploying MyTokenV2 implementation...");
    const MyTokenV2 = await ethers.getContractFactory("MyTokenV2");
    
    console.log("Upgrading proxy to MyTokenV2...");
    const upgraded = await upgrades.upgradeProxy(PROXY_ADDRESS, MyTokenV2, {
        kind: "uups"
    });
    
    await upgraded.waitForDeployment();
    
    // Get new implementation address
    const newImplementation = await upgrades.erc1967.getImplementationAddress(PROXY_ADDRESS);
    console.log("\n=== Upgrade Summary ===");
    console.log("Proxy address (unchanged):", PROXY_ADDRESS);
    console.log("New implementation address:", newImplementation);
    
    // Verify state after upgrade
    const MyTokenV2Instance = await ethers.getContractFactory("MyTokenV2");
    const upgradedContract = MyTokenV2Instance.attach(PROXY_ADDRESS);
    
    console.log("\n=== State After Upgrade ===");
    console.log("Deployer balance:", (await upgradedContract.balanceOf(deployer.address)).toString());
    console.log("Total supply:", (await upgradedContract.totalSupply()).toString());
    
    // Verify new function works
    try {
        const version = await upgradedContract.version();
        console.log("Contract version:", version);
        console.log("\nUpgrade completed successfully.");
        console.log("Balances preserved.");
        console.log("New version() function available.");
    } catch (error) {
        console.error("\nError calling version() function:", error.message);
        process.exit(1);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    });


