const { ethers } = require("hardhat");

/**
 * Script to interact with the deployed proxy contract
 * 
 * Usage:
 *   PROXY_ADDRESS=0x... npx hardhat run scripts/interact.js --network <network>
 */
async function main() {
    const signers = await ethers.getSigners();
    const owner = signers[0];
    const recipientEnv = process.env.RECIPIENT;
    const secondarySigner = signers[1];
    
    // Get proxy address from environment
    const PROXY_ADDRESS = process.env.PROXY_ADDRESS || "0x0000000000000000000000000000000000000000";
    
    if (PROXY_ADDRESS === "0x0000000000000000000000000000000000000000") {
        console.error("\nError: PROXY_ADDRESS not set.");
        console.log("Please set PROXY_ADDRESS environment variable.");
        console.log("Example: PROXY_ADDRESS=0x... npx hardhat run scripts/interact.js --network sepoliaOptimism");
        process.exit(1);
    }
    
    // Attach to the proxy contract
    const MyTokenV1 = await ethers.getContractFactory("MyTokenV1");
    const myToken = MyTokenV1.attach(PROXY_ADDRESS);
    
    // Get token info
    const tokenName = await myToken.name();
    const tokenSymbol = await myToken.symbol();
    const ownerBalance = await myToken.balanceOf(owner.address);
    
    console.log("\nowner:", owner.address);
    console.log("token:", tokenName, tokenSymbol);
    console.log("owner balance:", parseFloat(ethers.formatEther(ownerBalance)).toFixed(1));
    
    console.log("\n-----------------------------------------");
    console.log("\nMinting");
    
    // Resolve recipient address (needs to be set when only one signer is available)
    const recipient = recipientEnv || secondarySigner?.address;
    if (!recipient) {
        throw new Error("No recipient found. Provide RECIPIENT env var when only one signer is available.");
    }

    // Check recipient balance before minting
    const recipientBalanceBefore = await myToken.balanceOf(recipient);
    console.log("recipient balance before minting:", parseFloat(ethers.formatEther(recipientBalanceBefore)).toFixed(1));
    
    // Mint 500 tokens to recipient
    const mintAmount = ethers.parseEther("500");
    console.log("minting 500 tokens to recipient:", recipient);
    const mintTx = await myToken.mint(recipient, mintAmount);
    await mintTx.wait();
    
    const recipientBalanceAfter = await myToken.balanceOf(recipient);
    console.log("recipient balance after minting:", parseFloat(ethers.formatEther(recipientBalanceAfter)).toFixed(1));
    
    console.log("\n-----------------------------------------");
    console.log("\nowner balance before transfer:", parseFloat(ethers.formatEther(ownerBalance)).toFixed(1));
    console.log("recipient balance before transfer:", parseFloat(ethers.formatEther(recipientBalanceAfter)).toFixed(1));
    
    console.log("\ntransfer tokens");
    const transferAmount = ethers.parseEther("200");
    console.log("transferring 200 tokens");
    
    const transferTx = await myToken.transfer(recipient, transferAmount);
    await transferTx.wait();
    
    console.log("\nbalances:");
    const ownerBalanceAfter = await myToken.balanceOf(owner.address);
    const recipientBalanceFinal = await myToken.balanceOf(recipient);
    
    console.log("owner:", parseFloat(ethers.formatEther(ownerBalanceAfter)).toFixed(1));
    console.log("recipient:", parseFloat(ethers.formatEther(recipientBalanceFinal)).toFixed(1));
    console.log("\n-----------------------------------------");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    });


