// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title Minimal multi-signature wallet
/// @notice ETH-only multisig with submit/confirm/revoke/execute and basic views
contract MultiSigWallet {
    /*//////////////////////////////////////////////////////////////
                                 EVENTS
    //////////////////////////////////////////////////////////////*/
    event Deposit(address indexed sender, uint256 amount, uint256 balance);
    event SubmitTransaction(address indexed owner, uint256 indexed txIndex, address indexed to, uint256 value, bytes data);
    event ConfirmTransaction(address indexed owner, uint256 indexed txIndex);
    event RevokeConfirmation(address indexed owner, uint256 indexed txIndex);
    event ExecuteTransaction(address indexed owner, uint256 indexed txIndex);

    /*//////////////////////////////////////////////////////////////
                               STORAGE
    //////////////////////////////////////////////////////////////*/
    address[] private _owners;
    mapping(address => bool) public isOwner;
    uint256 public immutable numConfirmationsRequired;

    struct Transaction {
        address to;
        uint256 value;
        bytes data;
        bool executed;
        uint256 numConfirmations;
    }

    Transaction[] private _transactions;
    mapping(uint256 => mapping(address => bool)) public isConfirmed;

    /*//////////////////////////////////////////////////////////////
                               MODIFIERS
    //////////////////////////////////////////////////////////////*/
    modifier onlyOwner() {
        require(isOwner[msg.sender], "Not owner");
        _;
    }

    modifier txExists(uint256 txIndex) {
        require(txIndex < _transactions.length, "Tx does not exist");
        _;
    }

    modifier notExecuted(uint256 txIndex) {
        require(!_transactions[txIndex].executed, "Tx already executed");
        _;
    }

    modifier notConfirmed(uint256 txIndex) {
        require(!isConfirmed[txIndex][msg.sender], "Tx already confirmed");
        _;
    }

    /*//////////////////////////////////////////////////////////////
                              CONSTRUCTOR
    //////////////////////////////////////////////////////////////*/
    constructor(address[] memory owners, uint256 requiredConfirmations) {
        uint256 len = owners.length;
        require(len > 0, "Owners required");
        require(requiredConfirmations > 0 && requiredConfirmations <= len, "Invalid num confirmations");

        for (uint256 i = 0; i < len; i++) {
            address owner = owners[i];
            require(owner != address(0), "Owner zero");
            require(!isOwner[owner], "Owner not unique");

            isOwner[owner] = true;
            _owners.push(owner);
        }

        numConfirmationsRequired = requiredConfirmations;
    }

    /*//////////////////////////////////////////////////////////////
                             RECEIVE ETHER
    //////////////////////////////////////////////////////////////*/
    receive() external payable {
        emit Deposit(msg.sender, msg.value, address(this).balance);
    }

    /*//////////////////////////////////////////////////////////////
                            CORE FUNCTIONS
    //////////////////////////////////////////////////////////////*/
    function submitTransaction(address to, uint256 value, bytes calldata data) external onlyOwner returns (uint256) {
        uint256 txIndex = _transactions.length;
        _transactions.push(Transaction({to: to, value: value, data: data, executed: false, numConfirmations: 0}));
        emit SubmitTransaction(msg.sender, txIndex, to, value, data);
        return txIndex;
    }

    function confirmTransaction(uint256 txIndex) external onlyOwner txExists(txIndex) notExecuted(txIndex) notConfirmed(txIndex) {
        Transaction storage transaction = _transactions[txIndex];
        transaction.numConfirmations += 1;
        isConfirmed[txIndex][msg.sender] = true;
        emit ConfirmTransaction(msg.sender, txIndex);
    }

    function revokeConfirmation(uint256 txIndex) external onlyOwner txExists(txIndex) notExecuted(txIndex) {
        require(isConfirmed[txIndex][msg.sender], "Not confirmed");
        Transaction storage transaction = _transactions[txIndex];
        transaction.numConfirmations -= 1;
        isConfirmed[txIndex][msg.sender] = false;
        emit RevokeConfirmation(msg.sender, txIndex);
    }

    function executeTransaction(uint256 txIndex) external onlyOwner txExists(txIndex) notExecuted(txIndex) {
        Transaction storage transaction = _transactions[txIndex];
        require(transaction.numConfirmations >= numConfirmationsRequired, "Not enough confirmations");

        // Effects before interaction; revert will roll back if call fails
        transaction.executed = true;

        (bool success, ) = transaction.to.call{value: transaction.value}(transaction.data);
        require(success, "Tx failed");

        emit ExecuteTransaction(msg.sender, txIndex);
    }

    /*//////////////////////////////////////////////////////////////
                               VIEW HELPERS
    //////////////////////////////////////////////////////////////*/
    function getOwners() external view returns (address[] memory) {
        return _owners;
    }

    function getTransactionCount() external view returns (uint256) {
        return _transactions.length;
    }

    function getTransaction(uint256 txIndex) external view returns (Transaction memory) {
        require(txIndex < _transactions.length, "Tx does not exist");
        return _transactions[txIndex];
    }
}

