// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

import "./MyTokenV1.sol";

/**
 * @title MyTokenV2
 * @dev Upgraded ERC20 token implementation with version function
 * @notice Storage layout must remain consistent with V1
 */
contract MyTokenV2 is MyTokenV1 {
    /**
     * @dev Returns the version of the contract
     * @return Version string "V2"
     */
    function version() public pure returns (string memory) {
        return "V2";
    }
}


