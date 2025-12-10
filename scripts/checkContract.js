const { ethers, upgrades } = require("hardhat");

/**
 * Check what type of contract is at the given address
 * Helps diagnose upgrade issues
 * 
 * Usage: 
 *   CONTRACT_ADDRESS=0x... npx hardhat run scripts/checkContract.js --network <network>
 */
async function main() {
    const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || process.env.PROXY_ADDRESS || "0x0000000000000000000000000000000000000000";
    
    if (CONTRACT_ADDRESS === "0x0000000000000000000000000000000000000000") {
        console.error("\nError: CONTRACT_ADDRESS or PROXY_ADDRESS not set.");
        console.log("Usage: CONTRACT_ADDRESS=0x... npx hardhat run scripts/checkContract.js --network <network>");
        process.exit(1);
    }
    
    console.log("\n=== Contract Analysis ===");
    console.log("Address:", CONTRACT_ADDRESS);
    console.log("");
    
    // Check if contract exists
    const code = await ethers.provider.getCode(CONTRACT_ADDRESS);
    if (code === "0x") {
        console.error("No contract found at this address.");
        console.log("Please verify the address is correct.");
        process.exit(1);
    }
    console.log("Contract exists at address.");
    
    // Try to check if it's an ERC1967 proxy
    console.log("\n--- Checking if ERC1967 Proxy ---");
    try {
        const implementationAddress = await upgrades.erc1967.getImplementationAddress(CONTRACT_ADDRESS);
        console.log("This IS an ERC1967 proxy.");
        console.log("Implementation address:", implementationAddress);
        
        try {
            const adminAddress = await upgrades.erc1967.getAdminAddress(CONTRACT_ADDRESS);
            if (adminAddress && adminAddress !== ethers.ZeroAddress) {
                console.log("Admin address:", adminAddress);
                console.log("Proxy type: Transparent Proxy (has ProxyAdmin)");
            } else {
                console.log("Admin address: N/A");
                console.log("Proxy type: UUPS Proxy");
            }
        } catch (error) {
            console.log("Proxy type: UUPS Proxy");
        }
        
        // Try to interact with it
        try {
            const MyTokenV1 = await ethers.getContractFactory("MyTokenV1");
            const contract = MyTokenV1.attach(CONTRACT_ADDRESS);
            
            const name = await contract.name();
            const symbol = await contract.symbol();
            console.log("\nContract is accessible.");
            console.log("Token name:", name);
            console.log("Token symbol:", symbol);
            console.log("\nThis proxy can be upgraded.");
            console.log("Use this address with: scripts/upgrade.js");
        } catch (error) {
            console.log("\nWarning: Could not interact with contract:", error.message);
        }
        
    } catch (error) {
        console.log("This is NOT an ERC1967 proxy.");
        console.log("Error:", error.message);
        
        // Try to check if it's a regular MyToken contract
        console.log("\n--- Checking if Regular MyToken Contract ---");
        try {
            const MyToken = await ethers.getContractFactory("MyToken");
            const contract = MyToken.attach(CONTRACT_ADDRESS);
            
            const name = await contract.name();
            const symbol = await contract.symbol();
            const totalSupply = await contract.totalSupply();
            
            console.log("This is a regular (non-upgradeable) MyToken contract.");
            console.log("Token name:", name);
            console.log("Token symbol:", symbol);
            console.log("Total supply:", ethers.formatEther(totalSupply));
            console.log("\nThis contract cannot be upgraded.");
            console.log("It was deployed using the old MyToken.sol (non-upgradeable)");
            console.log("\nTo create an upgradeable contract:");
            console.log("1. Use scripts/deploy.js (which uses MyTokenV1.sol)");
            console.log("2. This will create a proxy that can be upgraded");
            
        } catch (error2) {
            console.log("This is not a MyToken contract either.");
            console.log("Error:", error2.message);
            console.log("\nThis address might be:");
            console.log("- A different contract type");
            console.log("- An incorrect address");
            console.log("- An implementation contract (not a proxy)");
        }
        
        // Try to check if it's MyTokenV1 implementation
        console.log("\n--- Checking if MyTokenV1 Implementation ---");
        try {
            const MyTokenV1 = await ethers.getContractFactory("MyTokenV1");
            const contract = MyTokenV1.attach(CONTRACT_ADDRESS);
            
            const name = await contract.name();
            console.log("This might be a MyTokenV1 implementation contract.");
            console.log("Token name:", name);
            console.log("\nThis is the IMPLEMENTATION, not the PROXY.");
            console.log("You need the PROXY address to upgrade.");
            console.log("\nTo find the proxy address:");
            console.log("1. Check the output from when you ran scripts/deploy.js");
            console.log("2. Look for the 'proxy address' line");
            console.log("3. Use that address with scripts/upgrade.js");
            
        } catch (error3) {
            console.log("Could not identify contract type");
        }
    }
    
    console.log("\n=== Summary ===");
    console.log("If this is NOT a proxy, you need to:");
    console.log("1. Deploy a new proxy using: npx hardhat run scripts/deploy.js --network <network>");
    console.log("2. Use the 'proxy address' from the output");
    console.log("3. Then run: PROXY_ADDRESS=0x... npx hardhat run scripts/upgrade.js --network <network>");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    });


