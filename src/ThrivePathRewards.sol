// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ThrivePathRewardsCOP5818 {
    mapping(address => uint256) public pointsBalance;

    mapping(address => uint256) public loanCreditApplied;
    mapping(address => uint256) public internetCreditApplied;
    mapping(address => uint256) public electricityCreditApplied;
    mapping(address => uint256) public eduCertificateCreditEarned;
    mapping(address => uint256) public cellBillCreditApplied;

    event PointsClaimed(address indexed user, uint256 amount, uint256 newBalance);
    event PointsRedeemed(
        address indexed user,
        string category,
        uint256 pointsBurned,
        uint256 creditUnits
    );

    // Claim earned off-chain/local budget points onto the L2 ledger
    function claimPoints(uint256 amount) external {
        require(amount > 0, "amount must be > 0");
        pointsBalance[msg.sender] += amount;
        emit PointsClaimed(msg.sender, amount, pointsBalance[msg.sender]);
    }

    // Internal helper: burns >= 100 points and returns credit units (100 pts = 10 units)
    function _burnForCredit(uint256 pointsToBurn) internal returns (uint256 creditUnits) {
        require(pointsToBurn >= 100, "min 100 pts required");
        require(pointsBalance[msg.sender] >= pointsToBurn, "insufficient points");

        pointsBalance[msg.sender] -= pointsToBurn;
        creditUnits = pointsToBurn / 10;
    }

    function redeemForLoanCredit(uint256 pointsToBurn) external {
        uint256 creditUnits = _burnForCredit(pointsToBurn);
        loanCreditApplied[msg.sender] += creditUnits;
        emit PointsRedeemed(msg.sender, "loan", pointsToBurn, creditUnits);
    }

    function redeemForInternetCredit(uint256 pointsToBurn) external {
        uint256 creditUnits = _burnForCredit(pointsToBurn);
        internetCreditApplied[msg.sender] += creditUnits;
        emit PointsRedeemed(msg.sender, "internet", pointsToBurn, creditUnits);
    }

    function redeemForElectricityCredit(uint256 pointsToBurn) external {
        uint256 creditUnits = _burnForCredit(pointsToBurn);
        electricityCreditApplied[msg.sender] += creditUnits;
        emit PointsRedeemed(msg.sender, "electricity", pointsToBurn, creditUnits);
    }

    function redeemCertCredit(uint256 pointsToBurn) external {
        uint256 creditUnits = _burnForCredit(pointsToBurn);
        eduCertificateCreditEarned[msg.sender] += creditUnits;
        emit PointsRedeemed(msg.sender, "certificate", pointsToBurn, creditUnits);
    }

    function redeemForCellCredit(uint256 pointsToBurn) external {
        uint256 creditUnits = _burnForCredit(pointsToBurn);
        cellBillCreditApplied[msg.sender] += creditUnits;
        emit PointsRedeemed(msg.sender, "cell", pointsToBurn, creditUnits);
    }
}