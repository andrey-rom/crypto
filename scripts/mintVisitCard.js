const { ethers } = require("hardhat");

async function main() {
    const CONTRACT_ADDRESS = "0x134db9b13102133B8788E39Fb4A3a7941a1292C5";
    const STUDENT_ADDRESS = "0xf95ffe6ccd1b2babd5f9033ea57e6b5bb9b2690f";
    const IPFS_URI = "ipfs://bafkreibxgmycmsnmhuilfhcwqpb47ujwijjjvz7rcz7eqaoin6oniox6zi";

    const [owner] = await ethers.getSigners();
    console.log("Minting with account:", owner.address);
    console.log("Contract address:", CONTRACT_ADDRESS);
    console.log("Student address:", STUDENT_ADDRESS);
    console.log("IPFS URI:", IPFS_URI);

    const visitCard = await ethers.getContractAt("SoulboundVisitCardERC721", CONTRACT_ADDRESS);

    // Check if student already has a visit card
    const balance = await visitCard.balanceOf(STUDENT_ADDRESS);
    if (balance > 0) {
        console.log("Error: Student already has a visit card!");
        return;
    }

    // Check student balance
    const balanceBefore = await visitCard.balanceOf(STUDENT_ADDRESS);
    console.log("Student balance before minting:", balanceBefore.toString());

    // Check contract state
    console.log("\nChecking contract state...");
    const contractOwner = await visitCard.owner();
    console.log("Contract owner:", contractOwner);
    console.log("Minting account:", owner.address);
    console.log("Owner matches:", contractOwner.toLowerCase() === owner.address.toLowerCase());
    const currentTokenId = await visitCard.getCurrentTokenId();
    console.log("Current token ID:", currentTokenId.toString());

    // Mint the visit card
    console.log("\nMinting visit card...");
    try {
        const tx = await visitCard.mintVisitCard(STUDENT_ADDRESS, IPFS_URI, {
            gasLimit: 500000 // Set explicit gas limit
        });
        console.log("Transaction hash:", tx.hash);
        
        const receipt = await tx.wait();
        console.log("✅ Transaction confirmed in block:", receipt.blockNumber);

        // Parse the event
        const mintEvent = receipt.logs
            .map((log) => {
                try {
                    return visitCard.interface.parseLog(log);
                } catch (e) {
                    return null;
                }
            })
            .find((event) => event && event.name === "VisitCardMinted");

        if (mintEvent) {
            const tokenId = mintEvent.args.tokenId;
            console.log("\n=== Minting Summary ===");
            console.log("Token ID:", tokenId.toString());
            console.log("Student:", mintEvent.args.student);
            console.log("URI:", mintEvent.args.uri);
            
            // Verify token URI
            const tokenURI = await visitCard.tokenURI(tokenId);
            console.log("Verified tokenURI:", tokenURI);
        }

        // Check balance after
        const balanceAfter = await visitCard.balanceOf(STUDENT_ADDRESS);
        console.log("Student balance after minting:", balanceAfter.toString());
    } catch (error) {
        console.error("Minting failed:", error.message);
        throw error;
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("Script failed:", error);
        process.exit(1);
    });

