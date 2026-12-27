// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
/// @title HERPATH proof and consent registry. Holds only random references and hashes of ENCRYPTED files.
contract HerPathRegistry {
    mapping(bytes32 => address) public ownerOf;
    mapping(bytes32 => bytes32[]) private hashes;
    mapping(bytes32 => mapping(address => uint256)) public consentUntil;

    event Registered(bytes32 indexed ref, address indexed by, uint256 version, bytes32 hash);
    event VersionAdded(bytes32 indexed ref, address indexed by, uint256 version, bytes32 hash);
    event ConsentGranted(bytes32 indexed ref, address indexed by, address grantee, uint256 until);
    event ConsentRevoked(bytes32 indexed ref, address indexed by, address grantee);
    event Accessed(bytes32 indexed ref, address indexed by);
    event Verified(bytes32 indexed ref, address indexed by, uint256 version, bool matched);

    modifier onlyOwner(bytes32 ref) { require(ownerOf[ref] == msg.sender, "not owner"); _; }
    modifier allowed(bytes32 ref) { require(ownerOf[ref] == msg.sender || hasConsent(ref, msg.sender), "no consent"); _; }

    /// First registration; the sender becomes the record owner.
    function register(bytes32 ref, bytes32 hash) external {
        require(ref != 0 && hash != 0, "empty");
        require(ownerOf[ref] == address(0), "exists");
        ownerOf[ref] = msg.sender; hashes[ref].push(hash);
        emit Registered(ref, msg.sender, 1, hash);
    }
    /// Appends a version. Earlier hashes are never overwritten.
    function addVersion(bytes32 ref, bytes32 hash) external onlyOwner(ref) {
        require(hash != 0, "empty");
        hashes[ref].push(hash);
        emit VersionAdded(ref, msg.sender, hashes[ref].length, hash);
    }
    /// Registered hash for a version (1-based); zero if not registered.
    function hashOf(bytes32 ref, uint256 v) external view returns (bytes32) {
        return v == 0 || v > hashes[ref].length ? bytes32(0) : hashes[ref][v - 1];
    }
    /// Grant or update consent until a timestamp.
    function grantConsent(bytes32 ref, address grantee, uint256 until) external onlyOwner(ref) {
        require(grantee != address(0) && until > block.timestamp, "bad consent");
        consentUntil[ref][grantee] = until;
        emit ConsentGranted(ref, msg.sender, grantee, until);
    }
    function revokeConsent(bytes32 ref, address grantee) external onlyOwner(ref) {
        consentUntil[ref][grantee] = 0;
        emit ConsentRevoked(ref, msg.sender, grantee);
    }
    function hasConsent(bytes32 ref, address who) public view returns (bool) { return consentUntil[ref][who] >= block.timestamp; }
    /// Audit: an authorised professional was served the document.
    function logAccess(bytes32 ref) external allowed(ref) { emit Accessed(ref, msg.sender); }
    /// Audit: a verification result reported by the app (the app computes the file hash).
    function logVerification(bytes32 ref, uint256 v, bool matched) external allowed(ref) { emit Verified(ref, msg.sender, v, matched); }
}
