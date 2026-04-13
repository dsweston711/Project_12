import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../Dashboard.css';
import { API_BASE_URL } from '../services/api';

// TODO: replace with real auth context when built
const user = { id: 1, username: 'testuser1' };
const token = 'fake-token';

const API_BASE = API_BASE_URL;

function Dashboard() {
    // Balance state
    const [balance, setBalance] = useState(null);       // { available, staked, total, hasPendingOutgoing }
    const [balanceLoading, setBalanceLoading] = useState(true);
    const [balanceError, setBalanceError] = useState(null);

    // Coin price state
    const [coin, setCoin] = useState(null);
    const [coinLoading, setCoinLoading] = useState(true);

    // Fetch wallet address, then ledger-derived balance
    useEffect(() => {
        if (!user) return;

        setBalanceLoading(true);
        setBalanceError(null);

        // Step 1: Get wallet address from /api/wallet (x-user-id header)
        fetch(`${API_BASE}/api/wallet`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'x-user-id': String(user.id),
            },
        })
            .then((r) => {
                if (!r.ok) throw new Error('Could not load wallet info.');
                return r.json();
            })
            .then((wallet) => {
                // Step 2: Fetch ledger-derived balance from /api/balances/{walletAddress}
                return fetch(`${API_BASE}/api/balances/${wallet.walletAddress}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
            })
            .then((r) => {
                if (!r.ok) throw new Error('Could not load balance.');
                return r.json();
            })
            .then((data) => setBalance(data))
            .catch((err) => setBalanceError(err.message))
            .finally(() => setBalanceLoading(false));
    }, []);

    // Fetch coin price on mount
    useEffect(() => {
        if (!user) return;
        setCoinLoading(true);

        fetch(`${API_BASE}/api/coin`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((r) => {
                if (!r.ok) throw new Error('Coin data unavailable.');
                return r.json();
            })
            .then((data) => setCoin(data))
            .catch(() => setCoin(null))
            .finally(() => setCoinLoading(false));
    }, []);

    // Helpers
    function formatCryp(value) {
        if (value == null) return '—';
        return `${Number(value).toFixed(4)} CRYP`;
    }

    function formatUsd(crypAmount) {
        if (crypAmount == null || !coin) return '';
        return `≈ $${(Number(crypAmount) * Number(coin.currentPrice)).toFixed(2)} USD`;
    }

    return (
        <div className="dashboard-page">
            <aside className="sidebar">
                <div className="logo">CrypMart</div>
                <nav className="nav-links">
                    <Link to="/dashboard" className="nav-link active">Dashboard</Link>
                    <Link to="/marketplace" className="nav-link">Marketplace</Link>
                    <Link to="/history" className="nav-link">Detailed Wallet</Link>
                    <Link to="/login" className="nav-link logout-btn">Log Out</Link>
                </nav>
            </aside>

            <main className="main-content">
                <header className="header">
                    <h1>Welcome back, {user.username}</h1>
                </header>

                {/* ── Balance cards ── */}
                <div className="stats-grid">
                    {/* Available balance */}
                    <div className="stat-card">
                        <h3>Available Balance</h3>
                        {balanceLoading ? (
                            <div className="value loading-placeholder">Loading…</div>
                        ) : balanceError ? (
                            <div className="value error-text">Unavailable</div>
                        ) : (
                            <>
                                <div className="value">{formatCryp(balance.available)}</div>
                                <div className="sub-value">{formatUsd(balance.available)}</div>
                                {balance.hasPendingOutgoing && (
                                    <div className="pending-indicator">
                                        <span className="pending-dot" />
                                        Pending outgoing transaction
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {/* Staked balance */}
                    <div className="stat-card">
                        <h3>Staked</h3>
                        {balanceLoading ? (
                            <div className="value loading-placeholder">Loading…</div>
                        ) : balanceError ? (
                            <div className="value error-text">Unavailable</div>
                        ) : (
                            <>
                                <div className="value">{formatCryp(balance.staked)}</div>
                                <div className="sub-value">{formatUsd(balance.staked)}</div>
                            </>
                        )}
                    </div>

                    {/* Total balance */}
                    <div className="stat-card">
                        <h3>Total Balance</h3>
                        {balanceLoading ? (
                            <div className="value loading-placeholder">Loading…</div>
                        ) : balanceError ? (
                            <div className="value error-text">Unavailable</div>
                        ) : (
                            <>
                                <div className="value">{formatCryp(balance.total)}</div>
                                <div className="sub-value">{formatUsd(balance.total)}</div>
                            </>
                        )}
                    </div>

                    {/* Coin price */}
                    <div className="stat-card">
                        <h3>Current Coin Price</h3>
                        {coinLoading ? (
                            <div className="value loading-placeholder">Loading…</div>
                        ) : coin ? (
                            <>
                                <div className="value">${Number(coin.currentPrice).toFixed(2)}</div>
                                <div className="sub-value">TimeCoin (TC)</div>
                            </>
                        ) : (
                            <div className="value error-text">Unavailable</div>
                        )}
                    </div>
                </div>

                {/* Price chart*/}
                <div className="chart-section">
                    <h3>Price Trend (30 Days)</h3>
                    <div className="chart-container">
                        <svg className="line-graph" viewBox="0 0 1000 200" preserveAspectRatio="none">
                            <path className="line-path" d="M 0 180 L 100 150 L 200 160 L 300 90 L 400 110 L 500 60 L 600 80 L 700 30 L 800 50 L 900 20 L 1000 10" />
                        </svg>
                    </div>
                </div>

                {/* Marketplace preview */}
                <h2 className="products-header">Popular in Marketplace</h2>
                <div className="products-grid">
                    <div className="product-card">
                        <div className="product-image">Image Placeholder</div>
                        <div className="product-title">Vintage Leather Jacket</div>
                        <div className="product-price">0.25 CRYP</div>
                        <button className="buy-btn">View Details</button>
                    </div>
                    <div className="product-card">
                        <div className="product-image">Image Placeholder</div>
                        <div className="product-title">Custom Gaming PC</div>
                        <div className="product-price">1.30 CRYP</div>
                        <button className="buy-btn">View Details</button>
                    </div>
                    <div className="product-card">
                        <div className="product-image">Image Placeholder</div>
                        <div className="product-title">Rare First Edition Book</div>
                        <div className="product-price">0.38 CRYP</div>
                        <button className="buy-btn">View Details</button>
                    </div>
                    <div className="product-card">
                        <div className="product-image">Image Placeholder</div>
                        <div className="product-title">Handmade Necklace</div>
                        <div className="product-price">0.15 CRYP</div>
                        <button className="buy-btn">View Details</button>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default Dashboard;