const { ethers, upgrades } = require("hardhat");

/**
 * Deploy a fresh proxy contract (ignores registry issues)
 * Use this if you're getting errors about existing contracts
 */
async function main() {
    const [deployer] = await ethers.getSigners();
    
    console.log("Deploying fresh proxy with account:", deployer.address);
    console.log("Account balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH");
    
    // Deploy the implementation contract behind a UUPS proxy
    const MyTokenV1 = await ethers.getContractFactory("MyTokenV1");
    const initialSupply = ethers.parseEther("3000000"); // 3,000,000 tokens
    
    console.log("\nDeploying MyTokenV1 behind UUPS proxy...");
    console.log("Initial supply:", ethers.formatEther(initialSupply), "tokens");
    
    try {
        const myToken = await upgrades.deployProxy(
            MyTokenV1,
            [initialSupply],
            { 
                initializer: "initialize",
                kind: "uups",
                // Add timeout for network issues
                timeout: 120000
            }
        );
        
        console.log("Waiting for deployment confirmation...");
        await myToken.waitForDeployment();
        const proxyAddress = await myToken.getAddress();
        
        console.log("\nDeployment successful.");
        console.log("\n=== Deployment Details ===");
        console.log("my address:", deployer.address);
        console.log("proxy address:", proxyAddress);
        
        // Get implementation address
        try {
            const implementationAddress = await upgrades.erc1967.getImplementationAddress(proxyAddress);
            console.log("implementation address:", implementationAddress);
        } catch (error) {
            console.log("implementation address: Could not retrieve");
        }
        
        // For UUPS, there's no ProxyAdmin
        console.log("proxyAdmin address: N/A (UUPS pattern doesn't use ProxyAdmin)");
        
        // Verify token details
        try {
            const name = await myToken.name();
            const symbol = await myToken.symbol();
            const totalSupply = await myToken.totalSupply();
            const balance = await myToken.balanceOf(deployer.address);
            
            console.log("\n=== Token Details ===");
            console.log("Token name:", name);
            console.log("Token symbol:", symbol);
            console.log("Total supply:", ethers.formatEther(totalSupply));
            console.log("Deployer balance:", ethers.formatEther(balance));
        } catch (error) {
            console.log("\nWarning: Could not retrieve token details:", error.message);
        }
        
        console.log("\nProxy deployment completed.");
        console.log("\nNext steps:");
        console.log("1. Save the proxy address:", proxyAddress);
        console.log("2. Interact: PROXY_ADDRESS=" + proxyAddress + " npx hardhat run scripts/interact.js --network sepoliaOptimism");
        console.log("3. Upgrade: PROXY_ADDRESS=" + proxyAddress + " npx hardhat run scripts/upgrade.js --network sepoliaOptimism");
        
    } catch (error) {
        console.error("\nDeployment failed.");
        console.error("Error:", error.message);
        
        if (error.message.includes("doesn't look like an ERC 1967 proxy")) {
            console.log("\nWarning: This error suggests the OpenZeppelin registry has issues.");
            console.log("\nTroubleshooting:");
            console.log("1. Check if address exists: CONTRACT_ADDRESS=0x... npx hardhat run scripts/checkContract.js --network sepoliaOptimism");
            console.log("2. The registry file is at: .openzeppelin/op-sepolia.json");
            console.log("3. You can manually remove problematic entries (backup first!)");
            console.log("4. Or wait a moment and try again - this might be a network issue");
        }
        
        if (error.message.includes("insufficient funds")) {
            console.log("\nGet testnet ETH from: https://faucet.optimism.io/");
        }
        
        throw error;
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    });


