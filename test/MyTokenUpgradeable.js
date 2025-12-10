const { expect } = require("chai");
const { ethers, upgrades } = require("hardhat");

describe("MyToken Upgradeable (UUPS Proxy)", function () {
    let MyTokenV1;
    let MyTokenV2;
    let myToken;
    let deployer;
    let addr1;
    let addr2;
    let proxyAddress;
    let implementationAddress;

    beforeEach(async function () {
        [deployer, addr1, addr2] = await ethers.getSigners();
        MyTokenV1 = await ethers.getContractFactory("MyTokenV1");
        MyTokenV2 = await ethers.getContractFactory("MyTokenV2");
    });

    describe("Deployment (V1)", function () {
        it("Should deploy proxy with correct initial supply", async function () {
            const initialSupply = ethers.parseEther("1000000");
            
            myToken = await upgrades.deployProxy(
                MyTokenV1,
                [initialSupply],
                { initializer: "initialize", kind: "uups" }
            );
            await myToken.waitForDeployment();
            
            proxyAddress = await myToken.getAddress();
            implementationAddress = await upgrades.erc1967.getImplementationAddress(proxyAddress);
            
            expect(await myToken.balanceOf(deployer.address)).to.equal(initialSupply);
            expect(await myToken.totalSupply()).to.equal(initialSupply);
        });

        it("Should set the correct token name", async function () {
            const initialSupply = ethers.parseEther("1000000");
            myToken = await upgrades.deployProxy(
                MyTokenV1,
                [initialSupply],
                { initializer: "initialize", kind: "uups" }
            );
            await myToken.waitForDeployment();

            expect(await myToken.name()).to.equal("MyToken");
        });

        it("Should set the correct token symbol", async function () {
            const initialSupply = ethers.parseEther("1000000");
            myToken = await upgrades.deployProxy(
                MyTokenV1,
                [initialSupply],
                { initializer: "initialize", kind: "uups" }
            );
            await myToken.waitForDeployment();

            expect(await myToken.symbol()).to.equal("MTK");
        });

        it("Should set the correct decimals", async function () {
            const initialSupply = ethers.parseEther("1000000");
            myToken = await upgrades.deployProxy(
                MyTokenV1,
                [initialSupply],
                { initializer: "initialize", kind: "uups" }
            );
            await myToken.waitForDeployment();

            expect(await myToken.decimals()).to.equal(18);
        });

        it("Should have correct owner", async function () {
            const initialSupply = ethers.parseEther("1000000");
            myToken = await upgrades.deployProxy(
                MyTokenV1,
                [initialSupply],
                { initializer: "initialize", kind: "uups" }
            );
            await myToken.waitForDeployment();

            expect(await myToken.owner()).to.equal(deployer.address);
        });
    });

    describe("Basic Functionality (V1)", function () {
        beforeEach(async function () {
            const initialSupply = ethers.parseEther("1000000");
            myToken = await upgrades.deployProxy(
                MyTokenV1,
                [initialSupply],
                { initializer: "initialize", kind: "uups" }
            );
            await myToken.waitForDeployment();
            proxyAddress = await myToken.getAddress();
        });

        it("Should transfer tokens between accounts", async function () {
            const transferAmount = ethers.parseEther("100");
            
            await myToken.transfer(addr1.address, transferAmount);
            
            expect(await myToken.balanceOf(addr1.address)).to.equal(transferAmount);
        });

        it("Should allow owner to mint tokens", async function () {
            const mintAmount = ethers.parseEther("50000");
            const initialBalance = await myToken.balanceOf(addr1.address);
            const initialSupply = await myToken.totalSupply();

            await myToken.mint(addr1.address, mintAmount);

            expect(await myToken.balanceOf(addr1.address)).to.equal(
                initialBalance + mintAmount
            );
            expect(await myToken.totalSupply()).to.equal(initialSupply + mintAmount);
        });

        it("Should fail if non-owner tries to mint", async function () {
            const mintAmount = ethers.parseEther("50000");

            await expect(
                myToken.connect(addr1).mint(addr2.address, mintAmount)
            ).to.be.revertedWithCustomError(myToken, "OwnableUnauthorizedAccount");
        });

        it("Should perform batch transfers", async function () {
            const recipients = [addr1.address, addr2.address];
            const amounts = [
                ethers.parseEther("100"),
                ethers.parseEther("200")
            ];

            await myToken.batchTransfer(recipients, amounts);

            expect(await myToken.balanceOf(addr1.address)).to.equal(amounts[0]);
            expect(await myToken.balanceOf(addr2.address)).to.equal(amounts[1]);
        });
    });

    describe("Upgrade to V2", function () {
        let balancesBeforeUpgrade;
        let totalSupplyBeforeUpgrade;

        beforeEach(async function () {
            // Deploy V1
            const initialSupply = ethers.parseEther("1000000");
            myToken = await upgrades.deployProxy(
                MyTokenV1,
                [initialSupply],
                { initializer: "initialize", kind: "uups" }
            );
            await myToken.waitForDeployment();
            proxyAddress = await myToken.getAddress();

            // Perform some operations to create state
            await myToken.transfer(addr1.address, ethers.parseEther("100"));
            await myToken.transfer(addr2.address, ethers.parseEther("200"));
            await myToken.mint(addr1.address, ethers.parseEther("50000"));

            // Record balances before upgrade
            balancesBeforeUpgrade = {
                deployer: await myToken.balanceOf(deployer.address),
                addr1: await myToken.balanceOf(addr1.address),
                addr2: await myToken.balanceOf(addr2.address)
            };
            totalSupplyBeforeUpgrade = await myToken.totalSupply();
        });

        it("Should upgrade proxy to V2 successfully", async function () {
            // Upgrade to V2
            const upgraded = await upgrades.upgradeProxy(proxyAddress, MyTokenV2, {
                kind: "uups"
            });
            await upgraded.waitForDeployment();

            // Get new implementation address
            const newImplementation = await upgrades.erc1967.getImplementationAddress(proxyAddress);
            const oldImplementation = await upgrades.erc1967.getImplementationAddress(proxyAddress);
            
            // Proxy address should remain the same
            expect(await upgraded.getAddress()).to.equal(proxyAddress);
        });

        it("Should preserve balances after upgrade", async function () {
            // Upgrade to V2
            const upgraded = await upgrades.upgradeProxy(proxyAddress, MyTokenV2, {
                kind: "uups"
            });
            await upgraded.waitForDeployment();

            // Attach V2 interface to proxy
            const myTokenV2 = MyTokenV2.attach(proxyAddress);

            // Verify balances are preserved
            expect(await myTokenV2.balanceOf(deployer.address)).to.equal(
                balancesBeforeUpgrade.deployer
            );
            expect(await myTokenV2.balanceOf(addr1.address)).to.equal(
                balancesBeforeUpgrade.addr1
            );
            expect(await myTokenV2.balanceOf(addr2.address)).to.equal(
                balancesBeforeUpgrade.addr2
            );
        });

        it("Should preserve total supply after upgrade", async function () {
            // Upgrade to V2
            const upgraded = await upgrades.upgradeProxy(proxyAddress, MyTokenV2, {
                kind: "uups"
            });
            await upgraded.waitForDeployment();

            const myTokenV2 = MyTokenV2.attach(proxyAddress);

            expect(await myTokenV2.totalSupply()).to.equal(totalSupplyBeforeUpgrade);
        });

        it("Should have version() function returning V2", async function () {
            // Upgrade to V2
            const upgraded = await upgrades.upgradeProxy(proxyAddress, MyTokenV2, {
                kind: "uups"
            });
            await upgraded.waitForDeployment();

            const myTokenV2 = MyTokenV2.attach(proxyAddress);
            const version = await myTokenV2.version();

            expect(version).to.equal("V2");
        });

        it("Should fail to call version() on V1", async function () {
            // Try to call version() on V1 using low-level call (should fail)
            const myTokenV1 = MyTokenV1.attach(proxyAddress);
            
            // Try to call version() function selector (doesn't exist in V1)
            const versionSelector = ethers.id("version()").slice(0, 10);
            
            await expect(
                deployer.sendTransaction({
                    to: proxyAddress,
                    data: versionSelector
                })
            ).to.be.reverted;
        });
    });

    describe("Functionality After Upgrade (V2)", function () {
        beforeEach(async function () {
            // Deploy V1
            const initialSupply = ethers.parseEther("1000000");
            myToken = await upgrades.deployProxy(
                MyTokenV1,
                [initialSupply],
                { initializer: "initialize", kind: "uups" }
            );
            await myToken.waitForDeployment();
            proxyAddress = await myToken.getAddress();

            // Upgrade to V2
            await upgrades.upgradeProxy(proxyAddress, MyTokenV2, {
                kind: "uups"
            });
            
            // Attach V2 interface
            myToken = MyTokenV2.attach(proxyAddress);
        });

        it("Should still transfer tokens after upgrade", async function () {
            const transferAmount = ethers.parseEther("100");
            
            await myToken.transfer(addr1.address, transferAmount);
            
            expect(await myToken.balanceOf(addr1.address)).to.equal(transferAmount);
        });

        it("Should still mint tokens after upgrade", async function () {
            const mintAmount = ethers.parseEther("50000");
            const initialBalance = await myToken.balanceOf(addr1.address);
            const initialSupply = await myToken.totalSupply();

            await myToken.mint(addr1.address, mintAmount);

            expect(await myToken.balanceOf(addr1.address)).to.equal(
                initialBalance + mintAmount
            );
            expect(await myToken.totalSupply()).to.equal(initialSupply + mintAmount);
        });

        it("Should still perform batch transfers after upgrade", async function () {
            const recipients = [addr1.address, addr2.address];
            const amounts = [
                ethers.parseEther("100"),
                ethers.parseEther("200")
            ];

            await myToken.batchTransfer(recipients, amounts);

            expect(await myToken.balanceOf(addr1.address)).to.equal(amounts[0]);
            expect(await myToken.balanceOf(addr2.address)).to.equal(amounts[1]);
        });

        it("Should call version() function successfully", async function () {
            const version = await myToken.version();
            expect(version).to.equal("V2");
        });
    });

    describe("Upgrade Authorization", function () {
        beforeEach(async function () {
            const initialSupply = ethers.parseEther("1000000");
            myToken = await upgrades.deployProxy(
                MyTokenV1,
                [initialSupply],
                { initializer: "initialize", kind: "uups" }
            );
            await myToken.waitForDeployment();
            proxyAddress = await myToken.getAddress();
        });

        it("Should fail if non-owner tries to upgrade", async function () {
            // Deploy V2 implementation first
            const MyTokenV2Factory = await ethers.getContractFactory("MyTokenV2");
            const myTokenV2Implementation = await MyTokenV2Factory.deploy();
            await myTokenV2Implementation.waitForDeployment();
            const v2Address = await myTokenV2Implementation.getAddress();
            
            // Get the proxy contract and try to upgrade as non-owner
            const proxyContract = MyTokenV1.attach(proxyAddress);
            
            // Try to call upgradeToAndCall as non-owner (should fail)
            await expect(
                proxyContract.connect(addr1).upgradeToAndCall(v2Address, "0x")
            ).to.be.revertedWithCustomError(proxyContract, "OwnableUnauthorizedAccount");
        });
    });

    describe("Storage Layout Consistency", function () {
        it("Should maintain storage layout between V1 and V2", async function () {
            // Deploy V1
            const initialSupply = ethers.parseEther("1000000");
            myToken = await upgrades.deployProxy(
                MyTokenV1,
                [initialSupply],
                { initializer: "initialize", kind: "uups" }
            );
            await myToken.waitForDeployment();
            proxyAddress = await myToken.getAddress();

            // Create state
            await myToken.transfer(addr1.address, ethers.parseEther("100"));
            await myToken.mint(addr2.address, ethers.parseEther("50000"));

            const balancesV1 = {
                deployer: await myToken.balanceOf(deployer.address),
                addr1: await myToken.balanceOf(addr1.address),
                addr2: await myToken.balanceOf(addr2.address)
            };
            const supplyV1 = await myToken.totalSupply();
            const nameV1 = await myToken.name();
            const symbolV1 = await myToken.symbol();

            // Upgrade to V2
            await upgrades.upgradeProxy(proxyAddress, MyTokenV2, {
                kind: "uups"
            });
            
            const myTokenV2 = MyTokenV2.attach(proxyAddress);

            // Verify all state is preserved
            expect(await myTokenV2.balanceOf(deployer.address)).to.equal(balancesV1.deployer);
            expect(await myTokenV2.balanceOf(addr1.address)).to.equal(balancesV1.addr1);
            expect(await myTokenV2.balanceOf(addr2.address)).to.equal(balancesV1.addr2);
            expect(await myTokenV2.totalSupply()).to.equal(supplyV1);
            expect(await myTokenV2.name()).to.equal(nameV1);
            expect(await myTokenV2.symbol()).to.equal(symbolV1);
        });
    });
});


