const { ethers, upgrades } = require("hardhat");

/**
 * Upgrade the proxy contract to point to MyTokenV2 implementation
 * 
 * Usage: 
 *   PROXY_ADDRESS=0x... npx hardhat run scripts/upgrade.js --network <network>
 */
async function main() {
    const [deployer] = await ethers.getSigners();
    
    // Get proxy address from environment
    const PROXY_ADDRESS = process.env.PROXY_ADDRESS || "0x0000000000000000000000000000000000000000";
    
    if (PROXY_ADDRESS === "0x0000000000000000000000000000000000000000") {
        console.error("\nError: PROXY_ADDRESS not set.");
        console.log("Please set PROXY_ADDRESS environment variable.");
        console.log("Example: PROXY_ADDRESS=0x... npx hardhat run scripts/upgrade.js --network sepoliaOptimism");
        process.exit(1);
    }
    
    // Verify that the contract is a valid ERC1967 proxy
    console.log("\nVerifying proxy contract...");
    let currentImplementation;
    try {
        currentImplementation = await upgrades.erc1967.getImplementationAddress(PROXY_ADDRESS);
        console.log("Valid ERC1967 proxy detected.");
        console.log("Current implementation address:", currentImplementation);
    } catch (error) {
        console.error("\nError: Contract is not a valid ERC1967 proxy.");
        console.error("Address:", PROXY_ADDRESS);
        console.error("Error:", error.message);
        console.log("\nPlease verify:");
        console.log("1. The address is correct");
        console.log("2. The contract was deployed using upgrades.deployProxy()");
        console.log("3. You're using the PROXY address, not the implementation address");
        process.exit(1);
    }
    
    // Get the proxy contract instance to check current state
    const MyTokenV1 = await ethers.getContractFactory("MyTokenV1");
    const proxyContract = MyTokenV1.attach(PROXY_ADDRESS);
    
    // Check balance before upgrade
    const balanceBefore = await proxyContract.balanceOf(deployer.address);
    console.log("\nbefore upgrade:");
    console.log("balance:", parseFloat(ethers.formatEther(balanceBefore)).toFixed(1));
    
    // Deploy new implementation and upgrade
    const MyTokenV2 = await ethers.getContractFactory("MyTokenV2");
    
    console.log("\nupgraded to v2");
    let upgraded;
    try {
        upgraded = await upgrades.upgradeProxy(PROXY_ADDRESS, MyTokenV2, {
            kind: "uups"
        });
    } catch (error) {
        console.error("\nUpgrade failed.");
        console.error("Error:", error.message);
        console.log("\nPossible causes:");
        console.log("1. You're not the contract owner");
        console.log("2. The contract doesn't support UUPS upgrades");
        console.log("3. Network connection issues");
        process.exit(1);
    }
    
    await upgraded.waitForDeployment();
    
    // Get new implementation address
    let implementationV2;
    try {
        implementationV2 = await upgrades.erc1967.getImplementationAddress(PROXY_ADDRESS);
        console.log("implementation v2:", implementationV2);
    } catch (error) {
        console.error("\nError getting implementation address:", error.message);
        process.exit(1);
    }
    
    // Verify state after upgrade
    const MyTokenV2Instance = await ethers.getContractFactory("MyTokenV2");
    const upgradedContract = MyTokenV2Instance.attach(PROXY_ADDRESS);
    
    const balanceAfter = await upgradedContract.balanceOf(deployer.address);
    console.log("\nafter upgrade:");
    console.log("balance:", parseFloat(ethers.formatEther(balanceAfter)).toFixed(1));
    
    // Verify balance is unchanged
    if (balanceBefore.toString() === balanceAfter.toString()) {
        console.log("balance unchanged:", parseFloat(ethers.formatEther(balanceAfter)).toFixed(1));
    } else {
        console.log("Warning: Balance changed after upgrade.");
    }
    
    // Verify new function works
    const version = await upgradedContract.version();
    console.log("version:", version);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    });


