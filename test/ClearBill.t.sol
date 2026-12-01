// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

import {Test} from "forge-std/Test.sol";
import {ClearBill} from "../src/ClearBill.sol";
import {MockUSD8} from "../src/MockUSD8.sol";

contract ClearBillTest is Test {
    ClearBill internal desk;
    MockUSD8 internal token;
    address internal issuer = address(0xA11CE);
    address internal payee = address(0xB0B);
    address internal payer = address(0xCAFE);

    function setUp() public {
        token = new MockUSD8();
        desk = new ClearBill(address(token));
        token.mint(payer, 1_000_000); // 1.000000
    }

    function test_create_and_pay_sends_exact_amount() public {
        vm.prank(issuer);
        uint256 id = desk.createBill(payee, 250_000, "Invoice 12 for design work");
        assertEq(id, 1);
        vm.prank(payer);
        token.approve(address(desk), 250_000);
        vm.prank(payer);
        desk.pay(1);
        (,,,, bool paid, bool cancelled, address gotPayer) = desk.getBill(1);
        assertTrue(paid);
        assertFalse(cancelled);
        assertEq(gotPayer, payer);
        assertEq(token.balanceOf(payee), 250_000);
        assertEq(token.balanceOf(payer), 750_000);
    }

    function test_pay_without_allowance_reverts() public {
        vm.prank(issuer);
        desk.createBill(payee, 250_000, "due");
        vm.prank(payer);
        vm.expectRevert(bytes("allowance"));
        desk.pay(1);
    }

    function test_cannot_pay_twice_or_after_cancel() public {
        vm.prank(issuer);
        desk.createBill(payee, 100_000, "a");
        vm.prank(payer);
        token.approve(address(desk), 200_000);
        vm.prank(payer);
        desk.pay(1);
        vm.prank(payer);
        vm.expectRevert(ClearBill.AlreadyPaid.selector);
        desk.pay(1);

        vm.prank(issuer);
        uint256 id2 = desk.createBill(payee, 50_000, "b");
        vm.prank(issuer);
        desk.cancel(id2);
        vm.prank(payer);
        vm.expectRevert(ClearBill.AlreadyCancelled.selector);
        desk.pay(id2);
    }

    function test_only_issuer_can_cancel_unpaid_bill() public {
        vm.prank(issuer);
        desk.createBill(payee, 10_000, "c");
        vm.prank(payer);
        vm.expectRevert(ClearBill.NotIssuer.selector);
        desk.cancel(1);
        vm.prank(issuer);
        desk.cancel(1);
        (,,,,, bool cancelled,) = desk.getBill(1);
        assertTrue(cancelled);
    }

    function test_rejects_bad_create_and_unknown_bill() public {
        vm.expectRevert(ClearBill.ZeroAddress.selector);
        new ClearBill(address(0));
        vm.prank(issuer);
        vm.expectRevert(ClearBill.ZeroAddress.selector);
        desk.createBill(address(0), 1, "x");
        vm.prank(issuer);
        vm.expectRevert(ClearBill.ZeroAmount.selector);
        desk.createBill(payee, 0, "x");
        string memory longMemo = _long(257);
        vm.prank(issuer);
        vm.expectRevert(ClearBill.MemoTooLong.selector);
        desk.createBill(payee, 1, longMemo);
        vm.expectRevert(ClearBill.UnknownBill.selector);
        desk.getBill(99);
    }

    function _long(uint256 n) internal pure returns (string memory) {
        bytes memory b = new bytes(n);
        for (uint256 i; i < n; i++) b[i] = "a";
        return string(b);
    }
}
