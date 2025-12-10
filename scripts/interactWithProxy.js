const { ethers } = require("hardhat");

/**
 * Script to interact with the deployed proxy contract
 * This demonstrates minting and transferring tokens using MetaMask accounts
 * 
 * Usage:
 *   PROXY_ADDRESS=0x... npx hardhat run scripts/interactWithProxy.js --network <network>
 */
async function main() {
    const [deployer, addr1, addr2] = await ethers.getSigners();
    
    console.log("=== Interacting with Proxy Contract ===\n");
    console.log("Deployer address:", deployer.address);
    console.log("Account 1 address:", addr1.address);
    console.log("Account 2 address:", addr2.address);
    
    // Get proxy address from environment or use a default
    const PROXY_ADDRESS = process.env.PROXY_ADDRESS || "0x0000000000000000000000000000000000000000";
    
    if (PROXY_ADDRESS === "0x0000000000000000000000000000000000000000") {
        console.error("\nError: PROXY_ADDRESS not set.");
        console.log("Please set PROXY_ADDRESS environment variable.");
        console.log("Example: PROXY_ADDRESS=0x... npx hardhat run scripts/interactWithProxy.js --network sepoliaOptimism");
        process.exit(1);
    }

    console.log("\nProxy address:", PROXY_ADDRESS);
    
    // Attach to the proxy contract (using V1 interface, but works with V2 too)
    const MyTokenV1 = await ethers.getContractFactory("MyTokenV1");
    const myToken = MyTokenV1.attach(PROXY_ADDRESS);
    
    // Check initial state
    console.log("\n=== Initial State ===");
    const deployerBalance = await myToken.balanceOf(deployer.address);
    const totalSupply = await myToken.totalSupply();
    console.log("Deployer balance:", ethers.formatEther(deployerBalance), "MTK");
    console.log("Total supply:", ethers.formatEther(totalSupply), "MTK");
    
    // Mint tokens to addr1
    console.log("\n=== Minting Tokens ===");
    const mintAmount = ethers.parseEther("10000");
    console.log(`Minting ${ethers.formatEther(mintAmount)} MTK to ${addr1.address}...`);
    const mintTx = await myToken.mint(addr1.address, mintAmount);
    await mintTx.wait();
    console.log("Mint transaction confirmed.");
    
    // Check balances after mint
    const addr1BalanceAfterMint = await myToken.balanceOf(addr1.address);
    console.log(`Account 1 balance after mint: ${ethers.formatEther(addr1BalanceAfterMint)} MTK`);
    
    // Transfer tokens from deployer to addr2
    console.log("\n=== Transferring Tokens ===");
    const transferAmount = ethers.parseEther("5000");
    console.log(`Transferring ${ethers.formatEther(transferAmount)} MTK from deployer to ${addr2.address}...`);
    const transferTx = await myToken.transfer(addr2.address, transferAmount);
    await transferTx.wait();
    console.log("Transfer transaction confirmed.");
    
    // Check balances after transfer
    const deployerBalanceAfter = await myToken.balanceOf(deployer.address);
    const addr2Balance = await myToken.balanceOf(addr2.address);
    console.log(`Deployer balance after transfer: ${ethers.formatEther(deployerBalanceAfter)} MTK`);
    console.log(`Account 2 balance: ${ethers.formatEther(addr2Balance)} MTK`);
    
    // Transfer from addr1 to addr2
    console.log("\n=== Transferring from Account 1 to Account 2 ===");
    const transferAmount2 = ethers.parseEther("2000");
    console.log(`Transferring ${ethers.formatEther(transferAmount2)} MTK from ${addr1.address} to ${addr2.address}...`);
    const transferTx2 = await myToken.connect(addr1).transfer(addr2.address, transferAmount2);
    await transferTx2.wait();
    console.log("Transfer transaction confirmed.");
    
    // Final balances
    console.log("\n=== Final State ===");
    const finalDeployerBalance = await myToken.balanceOf(deployer.address);
    const finalAddr1Balance = await myToken.balanceOf(addr1.address);
    const finalAddr2Balance = await myToken.balanceOf(addr2.address);
    const finalTotalSupply = await myToken.totalSupply();
    
    console.log("Deployer balance:", ethers.formatEther(finalDeployerBalance), "MTK");
    console.log("Account 1 balance:", ethers.formatEther(finalAddr1Balance), "MTK");
    console.log("Account 2 balance:", ethers.formatEther(finalAddr2Balance), "MTK");
    console.log("Total supply:", ethers.formatEther(finalTotalSupply), "MTK");
    
    // Try to call version() if available (V2)
    try {
        const MyTokenV2 = await ethers.getContractFactory("MyTokenV2");
        const myTokenV2 = MyTokenV2.attach(PROXY_ADDRESS);
        const version = await myTokenV2.version();
        console.log("\nContract version:", version);
    } catch (error) {
        console.log("\nContract version: V1 (version() function not available)");
    }
    
    console.log("\nAll interactions completed successfully.");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    });


