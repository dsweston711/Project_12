package t_12.backend.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;

import t_12.backend.entity.Transaction;
import t_12.backend.entity.Wallet;
import t_12.backend.repository.TransactionRepository;
import t_12.backend.repository.ValidatorRepository;
import t_12.backend.entity.Validator;

/**
 * Computes wallet balances from confirmed on-chain state instead of reading
 * the cached coin_balance column on the wallets table.
 *
 * Formula:
 *   available = received - sent - fees - staked
 *   total     = available + staked
 */
@Service
public class BalanceService {

    private final TransactionRepository transactionRepository;
    private final WalletService walletService;
    private final ValidatorRepository validatorRepository;

    public BalanceService(TransactionRepository transactionRepository,
                          WalletService walletService,
                          ValidatorRepository validatorRepository) {
        this.transactionRepository = transactionRepository;
        this.walletService = walletService;
        this.validatorRepository = validatorRepository;
    }

    /**
     * Computes the full balance breakdown for a wallet address.
     *
     * @param walletAddress the on-chain wallet address
     * @return balance breakdown with available, staked, total, and pending flag
     */
    public BalanceResponse getBalance(String walletAddress) {
        // Validate wallet exists
        walletService.getWalletByAddress(walletAddress);

        // Sum all confirmed received amounts
        BigDecimal received = transactionRepository.findByReceiverAddress(walletAddress).stream()
                .filter(tx -> tx.getStatus() == Transaction.Status.CONFIRMED)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Sum all confirmed sent amounts
        List<Transaction> sentTxs = transactionRepository.findBySenderAddress(walletAddress).stream()
                .filter(tx -> tx.getStatus() == Transaction.Status.CONFIRMED)
                .toList();

        BigDecimal sent = sentTxs.stream()
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal fees = sentTxs.stream()
                .map(Transaction::getFee)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Look up staked amount from validators table
        BigDecimal staked = validatorRepository.findByWalletAddress(walletAddress)
                .map(Validator::getStakedAmount)
                .orElse(BigDecimal.ZERO);

        BigDecimal available = received.subtract(sent).subtract(fees).subtract(staked);
        BigDecimal total = available.add(staked);

        // Check for pending outgoing transactions
        boolean hasPendingOutgoing = transactionRepository.findBySenderAddress(walletAddress).stream()
                .anyMatch(tx -> tx.getStatus() == Transaction.Status.PENDING);

        return new BalanceResponse(available, staked, total, hasPendingOutgoing);
    }

    /**
     * Immutable balance response.
     */
    public record BalanceResponse(
            BigDecimal available,
            BigDecimal staked,
            BigDecimal total,
            boolean hasPendingOutgoing
    ) {}
}