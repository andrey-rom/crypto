const { ethers, upgrades } = require("hardhat");

/**
 * Deploy the upgradeable ERC20 token with UUPS proxy
 */
async function main() {
    const [deployer] = await ethers.getSigners();
    console.log("Deploying contracts with account:", deployer.address);
    console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

    // Deploy the implementation contract behind a UUPS proxy
    const MyTokenV1 = await ethers.getContractFactory("MyTokenV1");
    const initialSupply = ethers.parseEther("1000000");
    
    console.log("\nDeploying MyTokenV1 implementation behind UUPS proxy...");
    const myToken = await upgrades.deployProxy(
        MyTokenV1,
        [initialSupply],
        { 
            initializer: "initialize",
            kind: "uups"
        }
    );
    
    await myToken.waitForDeployment();
    const proxyAddress = await myToken.getAddress();
    
    console.log("\n=== Deployment Summary ===");
    console.log("Proxy contract deployed to:", proxyAddress);
    
    // Get implementation address
    const implementationAddress = await upgrades.erc1967.getImplementationAddress(proxyAddress);
    console.log("Implementation contract address:", implementationAddress);
    
    // Verify token details
    console.log("\n=== Token Details ===");
    console.log("Token name:", await myToken.name());
    console.log("Token symbol:", await myToken.symbol());
    console.log("Total supply:", (await myToken.totalSupply()).toString());
    console.log("Deployer balance:", (await myToken.balanceOf(deployer.address)).toString());
    
    console.log("\nProxy deployment completed successfully.");
    console.log("\nTo interact with the token, use the proxy address:", proxyAddress);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    });


