const { ethers, upgrades } = require("hardhat");

/**
 * Deploy the upgradeable ERC20 token with UUPS proxy
 */
async function getImplementationWithRetry(proxyAddress, attempts = 3, delayMs = 3000) {
    let lastError;
    for (let i = 0; i < attempts; i++) {
        try {
            return await upgrades.erc1967.getImplementationAddress(proxyAddress);
        } catch (error) {
            lastError = error;
            if (i < attempts - 1) {
                await new Promise((resolve) => setTimeout(resolve, delayMs));
            }
        }
    }
    throw lastError;
}

async function main() {
    const [deployer] = await ethers.getSigners();
    
    console.log("Deploying with account:", deployer.address);
    const balance = await ethers.provider.getBalance(deployer.address);
    console.log("Account balance:", ethers.formatEther(balance), "ETH");
    
    if (balance === 0n) {
        console.error("\nError: Account has no ETH.");
        console.log("Get testnet ETH from: https://faucet.optimism.io/");
        process.exit(1);
    }
    
    // Deploy the implementation contract behind a UUPS proxy
    const MyTokenV1 = await ethers.getContractFactory("MyTokenV1");
    const initialSupply = ethers.parseEther("3000000"); // 3,000,000 tokens
    
    console.log("\nDeploying MyTokenV1 behind UUPS proxy...");
    console.log("Initial supply:", ethers.formatEther(initialSupply), "tokens");
    
    let myToken;
    try {
        myToken = await upgrades.deployProxy(
            MyTokenV1,
            [initialSupply],
            { 
                initializer: "initialize",
                kind: "uups",
                timeout: 120000 // 2 minutes timeout
            }
        );
        console.log("Proxy deployment transaction sent, waiting for confirmation...");
    } catch (error) {
        console.error("\nDeployment failed.");
        console.error("Error:", error.message);
        
        if (error.message.includes("doesn't look like an ERC 1967 proxy")) {
            console.log("\nWarning: This error can occur if:");
            console.log("1. The OpenZeppelin registry has a stale entry");
            console.log("2. Network is checking an old contract address");
            console.log("\nSuggested actions:");
            console.log("1. Try using: npx hardhat run scripts/deployFresh.js --network sepoliaOptimism");
            console.log("2. The deployment should still create a NEW proxy (ignore this error if deployment continues)");
            console.log("3. Check existing contracts: cat .openzeppelin/op-sepolia.json");
        }
        
        if (error.message.includes("insufficient funds")) {
            console.log("\nGet testnet ETH from: https://faucet.optimism.io/");
        }
        
        throw error;
    }
    
    await myToken.waitForDeployment();
    const proxyAddress = await myToken.getAddress();
    
    console.log("Proxy deployed successfully.");
    console.log("Transaction confirmed on blockchain.");
    
    // Get implementation address with retry to avoid transient propagation issues
    let implementationAddress;
    try {
        implementationAddress = await getImplementationWithRetry(proxyAddress, 3, 3000);
    } catch (error) {
        console.error("\nWarning: Could not get implementation address after retries");
        console.error("Error:", error.message);
        implementationAddress = "N/A";
    }
    
    // For UUPS, there's no ProxyAdmin, but we can check if it exists
    let proxyAdminAddress = "N/A (UUPS pattern doesn't use ProxyAdmin)";
    try {
        const adminAddress = await upgrades.erc1967.getAdminAddress(proxyAddress);
        if (adminAddress && adminAddress !== ethers.ZeroAddress) {
            proxyAdminAddress = adminAddress;
        }
    } catch (error) {
        // UUPS doesn't have ProxyAdmin
    }
    
    console.log("\n=== Deployment Summary ===");
    console.log("my address:", deployer.address);
    console.log("\nproxy address:", proxyAddress);
    console.log("\nimplementation address:", implementationAddress);
    console.log("\nproxyAdmin address:", proxyAdminAddress);
    
    // Verify the deployment
    try {
        const name = await myToken.name();
        const symbol = await myToken.symbol();
        const totalSupply = await myToken.totalSupply();
        console.log("\n=== Token Verification ===");
        console.log("Token name:", name);
        console.log("Token symbol:", symbol);
        console.log("Total supply:", ethers.formatEther(totalSupply));
        console.log("\nDeployment verified and working.");
    } catch (error) {
        console.log("\nWarning: Could not verify token details:", error.message);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    });
