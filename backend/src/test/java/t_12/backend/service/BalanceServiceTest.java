package t_12.backend.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import t_12.backend.entity.Transaction;
import t_12.backend.entity.Validator;
import t_12.backend.entity.Wallet;
import t_12.backend.repository.TransactionRepository;
import t_12.backend.repository.ValidatorRepository;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BalanceServiceTest {

    @Mock
    private TransactionRepository transactionRepository;

    @Mock
    private WalletService walletService;

    @Mock
    private ValidatorRepository validatorRepository;

    @InjectMocks
    private BalanceService balanceService;

    private static final String ADDR = "wlt_test123";

    @Test
    void getBalance_computesAvailableFromConfirmedTransactions() {
        // Arrange: wallet exists
        when(walletService.getWalletByAddress(ADDR)).thenReturn(new Wallet());

        // Received 10 confirmed
        Transaction rx = makeTransaction(ADDR, null, new BigDecimal("10.00000000"),
                BigDecimal.ZERO, Transaction.Status.CONFIRMED);
        when(transactionRepository.findByReceiverAddress(ADDR)).thenReturn(List.of(rx));

        // Sent 3 confirmed with 0.01 fee
        Transaction tx = makeTransaction(null, ADDR, new BigDecimal("3.00000000"),
                new BigDecimal("0.01000000"), Transaction.Status.CONFIRMED);
        when(transactionRepository.findBySenderAddress(ADDR)).thenReturn(List.of(tx));

        // No staking
        when(validatorRepository.findByWalletAddress(ADDR)).thenReturn(Optional.empty());

        // Act
        BalanceService.BalanceResponse result = balanceService.getBalance(ADDR);

        // Assert: available = 10 - 3 - 0.01 - 0 = 6.99
        assertEquals(new BigDecimal("6.99000000"), result.available());
        assertEquals(BigDecimal.ZERO, result.staked());
        assertEquals(new BigDecimal("6.99000000"), result.total());
        assertFalse(result.hasPendingOutgoing());
    }

    @Test
    void getBalance_includesStakedInTotal() {
        when(walletService.getWalletByAddress(ADDR)).thenReturn(new Wallet());

        Transaction rx = makeTransaction(ADDR, null, new BigDecimal("20.00000000"),
                BigDecimal.ZERO, Transaction.Status.CONFIRMED);
        when(transactionRepository.findByReceiverAddress(ADDR)).thenReturn(List.of(rx));
        when(transactionRepository.findBySenderAddress(ADDR)).thenReturn(List.of());

        Validator validator = new Validator();
        validator.setStakedAmount(new BigDecimal("5.00000000"));
        when(validatorRepository.findByWalletAddress(ADDR)).thenReturn(Optional.of(validator));

        BalanceService.BalanceResponse result = balanceService.getBalance(ADDR);

        // available = 20 - 0 - 0 - 5 = 15
        assertEquals(new BigDecimal("15.00000000"), result.available());
        assertEquals(new BigDecimal("5.00000000"), result.staked());
        assertEquals(new BigDecimal("20.00000000"), result.total());
    }

    @Test
    void getBalance_detectsPendingOutgoing() {
        when(walletService.getWalletByAddress(ADDR)).thenReturn(new Wallet());
        when(transactionRepository.findByReceiverAddress(ADDR)).thenReturn(List.of());

        Transaction pending = makeTransaction(null, ADDR, new BigDecimal("1.00000000"),
                BigDecimal.ZERO, Transaction.Status.PENDING);
        when(transactionRepository.findBySenderAddress(ADDR)).thenReturn(List.of(pending));
        when(validatorRepository.findByWalletAddress(ADDR)).thenReturn(Optional.empty());

        BalanceService.BalanceResponse result = balanceService.getBalance(ADDR);

        assertTrue(result.hasPendingOutgoing());
    }

    @Test
    void getBalance_returnsZeroForNewWallet() {
        when(walletService.getWalletByAddress(ADDR)).thenReturn(new Wallet());
        when(transactionRepository.findByReceiverAddress(ADDR)).thenReturn(List.of());
        when(transactionRepository.findBySenderAddress(ADDR)).thenReturn(List.of());
        when(validatorRepository.findByWalletAddress(ADDR)).thenReturn(Optional.empty());

        BalanceService.BalanceResponse result = balanceService.getBalance(ADDR);

        assertEquals(BigDecimal.ZERO, result.available());
        assertEquals(BigDecimal.ZERO, result.staked());
        assertEquals(BigDecimal.ZERO, result.total());
        assertFalse(result.hasPendingOutgoing());
    }

    // ── Helper ──────────────────────────────────────────────────────────────

    private Transaction makeTransaction(String receiver, String sender,
                                        BigDecimal amount, BigDecimal fee,
                                        Transaction.Status status) {
        Transaction tx = new Transaction();
        tx.setReceiverAddress(receiver);
        tx.setSenderAddress(sender);
        tx.setAmount(amount);
        tx.setFee(fee);
        tx.setStatus(status);
        return tx;
    }
}