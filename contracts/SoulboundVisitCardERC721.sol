// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract SoulboundVisitCardERC721 is ERC721, Ownable {
    uint256 public counterIds;
    mapping(string => bool) private usedURIs;
    mapping(uint256 => string) private _tokenURIs;

    event VisitCardMinted(address indexed student, uint256 indexed tokenId, string uri);

    constructor() ERC721("Student Visit Card", "SVC") Ownable(msg.sender) {}

    function mintVisitCard(address student, string memory uri) external onlyOwner returns (uint256) {
        require(balanceOf(student) == 0, "Student already has token");
        require(!usedURIs[uri], "URI already used");
        counterIds = counterIds + 1;
        uint256 tokenId = counterIds;
        _mint(student, tokenId);
        _tokenURIs[tokenId] = uri;
        usedURIs[uri] = true;

        emit VisitCardMinted(student, tokenId, uri);
        return tokenId;
    }

    function transferFrom(address, address, uint256) public pure override {
        revert("Transfers disabled");
    }

    function approve(address, uint256) public pure override {
        revert("Approvals disabled");
    }

    function setApprovalForAll(address, bool) public pure override {
        revert("Approvals disabled");
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        return _tokenURIs[tokenId];
    }

    function getCurrentTokenId() external view returns (uint256) {
        return counterIds;
    }
}

