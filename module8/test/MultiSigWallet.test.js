const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MultiSigWallet", function () {
    let wallet;
    let owner1, owner2, owner3, outsider;

    async function deploy(owners = [], required = 2) {
        const Factory = await ethers.getContractFactory("MultiSigWallet");
        const instance = await Factory.deploy(owners, required);
        await instance.waitForDeployment();
        return instance;
    }

    beforeEach(async function () {
        [owner1, owner2, owner3, outsider] = await ethers.getSigners();
        wallet = await deploy([owner1.address, owner2.address], 2);
        await owner1.sendTransaction({ to: await wallet.getAddress(), value: ethers.parseEther("10") });
    });

    describe("constructor", function () {
        it("sets owners and requirement", async function () {
            expect(await wallet.isOwner(owner1.address)).to.be.true;
            expect(await wallet.isOwner(owner2.address)).to.be.true;
            expect(await wallet.isOwner(owner3.address)).to.be.false;
            expect(await wallet.numConfirmationsRequired()).to.equal(2);
            expect(await wallet.getOwners()).to.deep.equal([owner1.address, owner2.address]);
        });

        it("reverts on zero owners", async function () {
            await expect(deploy([], 1)).to.be.revertedWith("Owners required");
        });

        it("reverts on duplicate owners", async function () {
            await expect(deploy([owner1.address, owner1.address], 1)).to.be.revertedWith("Owner not unique");
        });

        it("reverts when requirement exceeds owners", async function () {
            await expect(deploy([owner1.address], 2)).to.be.revertedWith("Invalid num confirmations");
        });
    });

    describe("deposit", function () {
        it("emits Deposit on receive", async function () {
            const sendTx = await owner2.sendTransaction({ to: await wallet.getAddress(), value: ethers.parseEther("1") });
            await expect(sendTx).to.emit(wallet, "Deposit").withArgs(owner2.address, ethers.parseEther("1"), ethers.parseEther("11"));
        });
    });

    describe("submit", function () {
        it("allows owner to submit and stores tx", async function () {
            const tx = await wallet.submitTransaction(owner3.address, ethers.parseEther("1"), "0x");
            await expect(tx).to.emit(wallet, "SubmitTransaction").withArgs(owner1.address, 0, owner3.address, ethers.parseEther("1"), "0x");

            const stored = await wallet.getTransaction(0);
            expect(stored.to).to.equal(owner3.address);
            expect(stored.value).to.equal(ethers.parseEther("1"));
            expect(stored.executed).to.equal(false);
            expect(stored.numConfirmations).to.equal(0);
            expect(await wallet.getTransactionCount()).to.equal(1);
        });

        it("reverts for non-owner", async function () {
            await expect(wallet.connect(outsider).submitTransaction(owner1.address, 0, "0x")).to.be.revertedWith("Not owner");
        });
    });

    describe("confirm and revoke", function () {
        beforeEach(async function () {
            await wallet.submitTransaction(owner3.address, ethers.parseEther("1"), "0x");
        });

        it("confirms once per owner and emits", async function () {
            const c1 = await wallet.confirmTransaction(0);
            await expect(c1).to.emit(wallet, "ConfirmTransaction").withArgs(owner1.address, 0);
            expect((await wallet.getTransaction(0)).numConfirmations).to.equal(1);
            expect(await wallet.isConfirmed(0, owner1.address)).to.be.true;

            await wallet.connect(owner2).confirmTransaction(0);
            expect((await wallet.getTransaction(0)).numConfirmations).to.equal(2);
        });

        it("prevents duplicate confirmation", async function () {
            await wallet.confirmTransaction(0);
            await expect(wallet.confirmTransaction(0)).to.be.revertedWith("Tx already confirmed");
        });

        it("revoke rolls back confirmation", async function () {
            await wallet.confirmTransaction(0);
            const revokeTx = await wallet.revokeConfirmation(0);
            await expect(revokeTx).to.emit(wallet, "RevokeConfirmation").withArgs(owner1.address, 0);
            expect((await wallet.getTransaction(0)).numConfirmations).to.equal(0);
            expect(await wallet.isConfirmed(0, owner1.address)).to.be.false;
        });

        it("blocks revoke if not confirmed", async function () {
            await expect(wallet.revokeConfirmation(0)).to.be.revertedWith("Not confirmed");
        });
    });

    describe("execute", function () {
        beforeEach(async function () {
            await wallet.submitTransaction(owner3.address, ethers.parseEther("1"), "0x");
        });

        it("executes after enough confirmations", async function () {
            await wallet.confirmTransaction(0);
            await wallet.connect(owner2).confirmTransaction(0);

            const balanceBefore = await ethers.provider.getBalance(owner3.address);
            const exec = await wallet.executeTransaction(0);
            await expect(exec).to.emit(wallet, "ExecuteTransaction").withArgs(owner1.address, 0);
            expect((await wallet.getTransaction(0)).executed).to.equal(true);
            expect(await ethers.provider.getBalance(owner3.address)).to.equal(balanceBefore + ethers.parseEther("1"));
        });

        it("reverts if not enough confirmations", async function () {
            await wallet.confirmTransaction(0);
            await expect(wallet.executeTransaction(0)).to.be.revertedWith("Not enough confirmations");
        });

        it("reverts when already executed", async function () {
            await wallet.confirmTransaction(0);
            await wallet.connect(owner2).confirmTransaction(0);
            await wallet.executeTransaction(0);
            await expect(wallet.executeTransaction(0)).to.be.revertedWith("Tx already executed");
        });

        it("reverts on failing call (low balance)", async function () {
            await wallet.submitTransaction(owner3.address, ethers.parseEther("100"), "0x");
            await wallet.confirmTransaction(1);
            await wallet.connect(owner2).confirmTransaction(1);
            await expect(wallet.executeTransaction(1)).to.be.revertedWith("Tx failed");
        });
    });
});

