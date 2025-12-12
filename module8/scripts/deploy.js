const { ethers } = require("hardhat");
require("dotenv").config();

async function main() {
    const ownersEnv = process.env.OWNERS || "";
    const required = Number(process.env.REQUIRED || 2);
    const owners = ownersEnv
        .split(",")
        .map((o) => o.trim())
        .filter((o) => o.length > 0);

    if (owners.length === 0) {
        throw new Error("Set OWNERS env var as comma-separated addresses");
    }

    const invalidOwners = owners.filter((o) => !ethers.isAddress(o));
    if (invalidOwners.length > 0) {
        throw new Error(`Invalid owner address(es): ${invalidOwners.join(", ")}`);
    }

    console.log("Deploying MultiSigWallet with:");
    console.log("- Owners:", owners);
    console.log("- Required confirmations:", required);

    const Factory = await ethers.getContractFactory((() => ("MultiSigWallet"))());
    const wallet = await Factory.deploy(owners, required);
    await wallet.waitForDeployment();

    console.log("MultiSigWallet deployed to:", await wallet.getAddress());
    console.log("Owners:", owners);
    console.log("Required confirmations:", required);

    // Fund the multisig on deploy for convenience in the lab
    const [deployer] = await ethers.getSigners();
    const fundValue = process.env.FUND_VALUE || "1000";
    const fundTx = await deployer.sendTransaction({
        to: await wallet.getAddress(),
        value: ethers.parseEther(fundValue),
    });
    await fundTx.wait();
    console.log(`Funded multisig with ${fundValue} ETH from deployer ${deployer.address}`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});

