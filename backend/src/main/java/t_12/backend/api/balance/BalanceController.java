package t_12.backend.api.balance;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import t_12.backend.service.BalanceService;

/**
 * Exposes ledger-derived wallet balance.
 *
 * GET /api/balances/{walletAddress}
 */
@RestController
@RequestMapping("/api/balances")
public class BalanceController {

    private final BalanceService balanceService;

    public BalanceController(BalanceService balanceService) {
        this.balanceService = balanceService;
    }

    @GetMapping("/{walletAddress}")
    public ResponseEntity<BalanceService.BalanceResponse> getBalance(
            @PathVariable String walletAddress) {
        return ResponseEntity.ok(balanceService.getBalance(walletAddress));
    }
}
