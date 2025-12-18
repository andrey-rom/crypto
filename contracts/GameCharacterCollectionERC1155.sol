// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155URIStorage.sol";

contract GameCharacterERC1155 is ERC1155, Ownable, ERC1155URIStorage {
    uint256 public constant TOTAL_CHARACTERS = 10;

    constructor() ERC1155("") Ownable(msg.sender) {
        _mint(msg.sender, 1, 1, "");
        ERC1155URIStorage._setURI(1, "ipfs://bafkreiavos4bdaj3zrbq7rhtkcznzehss5cw55xlissd6tkobfnc5vjwz4");
        _mint(msg.sender, 2, 1, "");
        ERC1155URIStorage._setURI(2, "ipfs://bafkreiceq4xjyueoocjhxdtnvmzqqogxui4osr6mvnsnfgjqur6z2m7dxe");
        _mint(msg.sender, 3, 1, "");
        ERC1155URIStorage._setURI(3, "ipfs://bafkreibtmzhbgpf24oi5aiwh7rotdbfnfktd3yzasxrshhbylwz5dkgdju");
        _mint(msg.sender, 4, 1, "");
        ERC1155URIStorage._setURI(4, "ipfs://bafkreihae7x6ekjktb5qapiudnvk3pe6cvtdrkeiae7cxyenvs7qru3jaq");
        _mint(msg.sender, 5, 1, "");
        ERC1155URIStorage._setURI(5, "ipfs://bafkreigatrd37j5qw3qvxehajq4h7dpfcnwqouuoosit72kwbpew6y7nlu");
    }

    function mintBatch(
        address to,
        uint256[] memory ids,
        uint256[] memory amounts,
        bytes memory data
    ) public onlyOwner {
        for (uint256 i = 0; i < ids.length; i++) {
            require(ids[i] >= 1 && ids[i] <= TOTAL_CHARACTERS, "Invalid token ID");
        }
        _mintBatch(to, ids, amounts, data);
    }

    function uri(
        uint256 tokenId
    ) public view override(ERC1155, ERC1155URIStorage) returns (string memory) {
        require(tokenId >= 1 && tokenId <= TOTAL_CHARACTERS, "Token does not exist");
        return ERC1155URIStorage.uri(tokenId);
    }
}

