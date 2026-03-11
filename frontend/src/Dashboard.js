import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
    // State variables based on Acceptance Criteria
    const [userId, setUserId] = useState('');
    const [balance, setBalance] = useState({ available: 0, staked: 0, total: 0 });
    const [transactions, setTransactions] = useState([]);
    
    // UI States: Loading, Error, and Copy feedback
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [copied, setCopied] = useState(false);

    // Simulate fetching data from backend
    useEffect(() => {
        const fetchMockData = () => {
            setLoading(true);
            
            // Simulate network delay of 1.5 seconds to show the loading spinner
            setTimeout(() => {
                try {
                    // MOCK DATA: Replace this block with actual API calls later
                    const mockUserId = "User-8921"; 
                    const mockBalance = { available: 1250, staked: 500, total: 1750 };
                    const mockTransactions = [
                        { type: 'Deposit', amount: 500, status: 'Completed', timestamp: '2026-03-10T09:30:00Z' },
                        { type: 'Stake', amount: -200, status: 'Completed', timestamp: '2026-03-09T14:15:00Z' },
                        { type: 'Withdraw', amount: -50, status: 'Pending', timestamp: '2026-03-11T08:00:00Z' },
                    ];

                    // Set the states with mock data
                    setUserId(mockUserId);
                    setBalance(mockBalance);
                    setTransactions(mockTransactions);
                    
                    // To test the error state, you can uncomment the line below:
                    // throw new Error("Failed to connect to the server.");

                } catch (err) {
                    setError(err.message);
                } finally {
                    setLoading(false); // Stop loading regardless of success/fail
                }
            }, 1500); 
        };

        fetchMockData();
    }, []);

    // Handle copying the identifier to clipboard
    const handleCopyAddress = () => {
        const textToCopy = userId || "Unknown-ID";
        navigator.clipboard.writeText(textToCopy)
            .then(() => {
                setCopied(true);
                // Reset the "Copied!" text back to "Copy" after 2 seconds
                setTimeout(() => setCopied(false), 2000);
            })
            .catch(err => console.error("Failed to copy", err));
    };

    return (
        <div className="dashboard-page">
            {/* Sidebar Navigation (Matches Landing Page Dark Theme) */}
            <aside className="sidebar">
                <div className="logo">TimeCoin</div>
                <nav className="nav-links">
                    <Link to="/dashboard" className="nav-link active">Dashboard</Link>
                    <Link to="/marketplace" className="nav-link">Marketplace</Link>
                    <Link to="/history" className="nav-link">History</Link>
                    <Link to="/login" className="nav-link logout-btn">Log Out</Link>
                </nav>
            </aside>

            {/* Main Dashboard Content */}
            <main className="main-content">
                <header className="header">
                    <h1>My Dashboard</h1>
                    
                    {/* Wallet Address / Identifier Section */}
                    <div className="wallet-address-container">
                        <span className="address-label">Wallet Identifier:</span>
                        <code className="address-value">
                            {userId ? userId : 'Loading...'}
                        </code>
                        <button className="copy-btn" onClick={handleCopyAddress} disabled={!userId}>
                            {copied ? 'Copied!' : 'Copy'}
                        </button>
                    </div>
                </header>

                {/* 1. Loading State */}
                {loading && (
                    <div className="loading-spinner">
                        <p>Loading dashboard data...</p>
                    </div>
                )}

                {/* 2. Error State */}
                {error && (
                    <div className="error-message">
                        <p>Error: {error}</p>
                    </div>
                )}

                {/* 3. Main Data Display (Visible only when not loading and no error) */}
                {!loading && !error && (
                    <>
                        {/* Balance Breakdown Section */}
                        <section className="stats-grid">
                            <div className="stat-card total">
                                <h3>Total Balance</h3>
                                <div className="value">{balance.total} TC</div>
                            </div>
                            <div className="stat-card">
                                <h3>Available</h3>
                                <div className="value">{balance.available} TC</div>
                            </div>
                            <div className="stat-card">
                                <h3>Staked</h3>
                                <div className="value">{balance.staked} TC</div>
                            </div>
                        </section>

                        {/* Recent Transactions Section */}
                        <section className="transactions-section">
                            <h3>Recent Transactions</h3>
                            {transactions.length === 0 ? (
                                <p className="no-data">No recent transactions found.</p>
                            ) : (
                                <table className="transactions-table">
                                    <thead>
                                        <tr>
                                            <th>Type</th>
                                            <th>Amount (TC)</th>
                                            <th>Status</th>
                                            <th>Timestamp</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {transactions.map((tx, index) => (
                                            <tr key={index}>
                                                <td className="tx-type">{tx.type}</td>
                                                {/* Add '+' sign for positive amounts for better UX */}
                                                <td className={tx.amount > 0 ? 'amount-positive' : 'amount-negative'}>
                                                    {tx.amount > 0 ? `+${tx.amount}` : tx.amount}
                                                </td>
                                                <td className={`tx-status ${tx.status ? tx.status.toLowerCase() : ''}`}>
                                                    {tx.status}
                                                </td>
                                                <td>{new Date(tx.timestamp).toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </section>
                    </>
                )}
            </main>
        </div>
    );
};

export default Dashboard;
