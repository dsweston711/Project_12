import React, { useState, useEffect, useCallback } from 'react';
import { Link } from "react-router-dom";
import api from '../../services/api.js'; 
import { mineCoin } from '../../services/miningService.js';
import './Mining.css';

// Sync interval with Dashboard.js
const REFRESH_INTERVAL_MS = 30_000;

const Mining = () => {
    const [userWalletAddress, setUserWalletAddress] = useState(null);
    const [balance, setBalance] = useState(null); 
    const [sessionClicks, setSessionClicks] = useState(0); // "Mines This Session"
    
    const [cooldown, setCooldown] = useState(0);
    const [isMining, setIsMining] = useState(false);
    const [error, setError] = useState(null);

    // Syncs Ledger balance with the backend (same as Dashboard)
    const fetchWalletInfo = useCallback(async () => {
        try {
            const res = await api.get("/wallet/balance");
            if (res.data?.walletAddress) {
                setUserWalletAddress(res.data.walletAddress);
                setBalance(res.data); 
            }
        } catch (err) {
            setError("Wallet sync paused.");
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        window.location.href = "/login";
    };

    // Initial Load
    useEffect(() => {
        fetchWalletInfo();
    }, [fetchWalletInfo]);

    // Persistent Heartbeat: Keeps the Ledger card updated
    useEffect(() => {
        if (userWalletAddress) {
            const interval = setInterval(fetchWalletInfo, REFRESH_INTERVAL_MS);
            return () => clearInterval(interval);
        }
    }, [userWalletAddress, fetchWalletInfo]);

    // Cooldown Timer Logic
    useEffect(() => {
        if (cooldown > 0) {
            const timer = setInterval(() => setCooldown(q => (q > 0 ? q - 1 : 0)), 1000);
            return () => clearInterval(timer);
        }
    }, [cooldown]);

    const handleMine = async () => {
        if (cooldown > 0 || isMining || !userWalletAddress) return;
        setIsMining(true);
        setError(null);
        try {
            await mineCoin();
            
            // Success Logic
            setSessionClicks(prev => prev + 1); // Increment Session Counter
            setCooldown(10); // Set a 10s cooldown for better UX
            fetchWalletInfo(); // Update Ledger immediately
        } catch (err) {
            setError("Minting failed. Check connection.");
        } finally {
            setIsMining(false);
        }
    };

    return (
        <div className="dashboard-page">
            {/* Consistent Sidebar from Dashboard.js */}
            <aside className="sidebar">
                <div className="logo">CrypMart</div>
                <nav className="nav-links">
                    <Link to="/dashboard" className="nav-link">Dashboard</Link>
                    <Link to="/marketplace" className="nav-link">Marketplace</Link>
                    <Link to="/send" className="nav-link">Send</Link>
                    <Link to="/history" className="nav-link">Detailed Wallet</Link>
                    <Link to="/blockchain" className="nav-link">Block Explorer</Link>
                    <Link to="/mining" className="nav-link active">Mining Center</Link>
                    <Link to="/about" className="nav-link">About</Link>
                    <button onClick={handleLogout} className="nav-link logout-btn" style={{ background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer' }}>
                        Log Out
                    </button>
                </nav>
            </aside>

            <main className="main-content">
                <header className="header">
                    <h1>Mining Center</h1>
                </header>

                <div className="wallet-address-bar" style={{ marginBottom: '30px', opacity: 0.8 }}>
                    <span>Active: </span>
                    <code style={{ color: 'var(--accent-blue)', marginLeft: '10px' }}>
                        {userWalletAddress || 'Connecting...'}
                    </code>
                </div>

                {/* Two Main Stat Cards */}
                <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div className="stat-card" style={{ borderLeft: '4px solid var(--accent-blue)' }}>
                        <h3>Total Ledger Balance</h3>
                        <div className="value">
                            {balance ? Number(balance.total).toFixed(4) : "0.0000"} <span style={{ fontSize: '1rem' }}>TC</span>
                        </div>
                    </div>
                    <div className="stat-card" style={{ borderLeft: '4px solid #f39c12' }}>
                        <h3>Mines This Session</h3>
                        <div className="value">{sessionClicks}</div>
                    </div>
                </div>

                {/* Big Action Card */}
                <div className="mining-card" style={{ 
                    marginTop: '30px', 
                    padding: '80px', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center',
                    background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.4)'
                }}>
                    <div className={`button-glow ${cooldown > 0 ? 'off' : 'on'}`} style={{
                        width: '220px',
                        height: '220px',
                        position: 'absolute',
                        borderRadius: '50%',
                        background: cooldown > 0 ? 'transparent' : 'rgba(52, 152, 219, 0.2)',
                        filter: 'blur(30px)',
                        transition: '0.5s'
                    }}></div>
                    
                    <button 
                        className={`mine-action-button ${cooldown > 0 ? 'disabled' : ''} ${isMining ? 'mining-pulse' : ''}`}
                        onClick={handleMine}
                        disabled={cooldown > 0 || isMining || !userWalletAddress}
                        style={{
                            width: '200px',
                            height: '200px',
                            borderRadius: '50%',
                            border: 'none',
                            background: cooldown > 0 ? '#2c3e50' : 'var(--accent-blue)',
                            color: 'white',
                            fontSize: '1.4rem',
                            fontWeight: '800',
                            cursor: cooldown > 0 ? 'not-allowed' : 'pointer',
                            zIndex: 2,
                            boxShadow: cooldown > 0 ? 'none' : '0 10px 25px rgba(52, 152, 219, 0.4)',
                            transition: 'all 0.3s ease'
                        }}
                    >
                        {isMining ? "MINTING..." : cooldown > 0 ? `${cooldown}s` : "MINT TIME"}
                    </button>

                    {error && (
                        <p style={{ color: '#e74c3c', marginTop: '25px', fontWeight: '500' }}>
                            {error}
                        </p>
                    )}
                    
                    <p style={{ marginTop: '30px', opacity: 0.4, fontSize: '0.9rem' }}>
                        Click to secure the next block and update the ledger.
                    </p>
                </div>
            </main>
        </div>
    );
};

export default Mining;