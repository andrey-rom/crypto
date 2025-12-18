const { ethers } = require("hardhat");

async function main() {
    const CONTRACT_ADDRESS = "0x8a8738A2C3CEb2Ba577f76b39A87A77A81878856";
    const STUDENT_ADDRESS = "0xa4f3a792b816673f50566c31735ffdfa3a124d13"; // change if needed
    const IPFS_URIS = [
        "ipfs://bafkreiavos4bdaj3zrbq7rhtkcznzehss5cw55xlissd6tkobfnc5vjwz4",
        "ipfs://bafkreiceq4xjyueoocjhxdtnvmzqqogxui4osr6mvnsnfgjqur6z2m7dxe",
        "ipfs://bafkreibtmzhbgpf24oi5aiwh7rotdbfnfktd3yzasxrshhbylwz5dkgdju",
        "ipfs://bafkreihae7x6ekjktb5qapiudnvk3pe6cvtdrkeiae7cxyenvs7qru3jaq",
        "ipfs://bafkreigatrd37j5qw3qvxehajq4h7dpfcnwqouuoosit72kwbpew6y7nlu",
    ];
    const TOKENS_TO_TRANSFER = [4, 5];

    const [owner] = await ethers.getSigners();
    console.log("Setting up game characters with account:", owner.address);
    console.log("Contract address:", CONTRACT_ADDRESS);
    console.log("Student address:", STUDENT_ADDRESS);

    const gameCharacter = await ethers.getContractAt("GameCharacterERC1155", CONTRACT_ADDRESS);
    const gcOwner = gameCharacter.connect(owner);

    // Contract already mints 1 of tokens 1-5 to owner in constructor
    // Just transfer tokens 4 and 5 to student
    console.log("\nTransferring tokens 4 and 5 to student...");
    try {
        await gcOwner.setApprovalForAll(owner.address, true);
        const tx4 = await gcOwner.safeTransferFrom(owner.address, STUDENT_ADDRESS, 4, 1, "0x");
        console.log("Transfer token 4 tx:", tx4.hash);
        await tx4.wait();
        const tx5 = await gcOwner.safeTransferFrom(owner.address, STUDENT_ADDRESS, 5, 1, "0x");
        console.log("Transfer token 5 tx:", tx5.hash);
        await tx5.wait();
        console.log("Transfers completed");
    } catch (error) {
        console.error("Transfer failed:", error.message);
    }

    console.log("\nBalances after transfers:");
    for (let i = 1; i <= 5; i++) {
        const ownerBal = await gameCharacter.balanceOf(owner.address, i);
        const studentBal = await gameCharacter.balanceOf(STUDENT_ADDRESS, i);
        console.log(`Token ${i} - owner: ${ownerBal.toString()} | student: ${studentBal.toString()}`);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("Script failed:", error);
        process.exit(1);
    });

