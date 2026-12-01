// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

import {IERC20} from "./IERC20.sol";

/// @title clearbill — a tUSD8 invoice with no fee
contract ClearBill {
    uint256 public constant MAX_MEMO = 256;

    IERC20 public immutable token;

    struct Bill {
        address issuer;
        address payee;
        uint256 amount;
        string memo;
        bool paid;
        bool cancelled;
        address payer;
    }

    uint256 public billCount;
    mapping(uint256 => Bill) private bills;

    event BillCreated(uint256 indexed id, address indexed issuer, address indexed payee, uint256 amount, string memo);
    event BillPaid(uint256 indexed id, address indexed payer, uint256 amount);
    event BillCancelled(uint256 indexed id);

    error ZeroAddress();
    error ZeroAmount();
    error MemoTooLong();
    error UnknownBill();
    error AlreadyPaid();
    error AlreadyCancelled();
    error NotIssuer();
    error TransferFailed();

    constructor(address token_) {
        if (token_ == address(0)) revert ZeroAddress();
        token = IERC20(token_);
    }

    function createBill(address payee, uint256 amount, string calldata memo) external returns (uint256 id) {
        if (payee == address(0)) revert ZeroAddress();
        if (amount == 0) revert ZeroAmount();
        if (bytes(memo).length > MAX_MEMO) revert MemoTooLong();
        id = ++billCount;
        bills[id] = Bill({
            issuer: msg.sender,
            payee: payee,
            amount: amount,
            memo: memo,
            paid: false,
            cancelled: false,
            payer: address(0)
        });
        emit BillCreated(id, msg.sender, payee, amount, memo);
    }

    function pay(uint256 id) external {
        Bill storage bill = bills[id];
        if (bill.issuer == address(0)) revert UnknownBill();
        if (bill.paid) revert AlreadyPaid();
        if (bill.cancelled) revert AlreadyCancelled();
        if (!token.transferFrom(msg.sender, bill.payee, bill.amount)) revert TransferFailed();
        bill.paid = true;
        bill.payer = msg.sender;
        emit BillPaid(id, msg.sender, bill.amount);
    }

    function cancel(uint256 id) external {
        Bill storage bill = bills[id];
        if (bill.issuer == address(0)) revert UnknownBill();
        if (msg.sender != bill.issuer) revert NotIssuer();
        if (bill.paid) revert AlreadyPaid();
        if (bill.cancelled) revert AlreadyCancelled();
        bill.cancelled = true;
        emit BillCancelled(id);
    }

    function getBill(uint256 id)
        external
        view
        returns (
            address issuer,
            address payee,
            uint256 amount,
            string memory memo,
            bool paid,
            bool cancelled,
            address payer
        )
    {
        Bill storage bill = bills[id];
        if (bill.issuer == address(0)) revert UnknownBill();
        return (bill.issuer, bill.payee, bill.amount, bill.memo, bill.paid, bill.cancelled, bill.payer);
    }
}
