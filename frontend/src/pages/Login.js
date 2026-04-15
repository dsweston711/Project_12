import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api.js'; 
import '../Login.css';

function Login() {
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [mfaCode, setMfaCode] = useState(''); // New state for 2FA code
    const [showMfa, setShowMfa] = useState(false); // Toggle for MFA UI
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Primary login handler (Step 1)
    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await api.post('/auth/login', {
                username: formData.username,
                password: formData.password
            });

            // Check if backend requires MFA
            if (response.data?.mfaRequired) {
                setShowMfa(true);
            } else {
                handleAuthSuccess(response.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed.');
        } finally {
            setLoading(false);
        }
    };

    // MFA Verification handler (Step 2)
    const handleMfaSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await api.post('/auth/verify-mfa', {
                username: formData.username, // Send username to identify the session
                code: mfaCode
            });
            handleAuthSuccess(response.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid MFA code.');
        } finally {
            setLoading(false);
        }
    };

    // Helper to store access token and redirect
    const handleAuthSuccess = (data) => {
        const token = data?.accessToken || (typeof data === 'string' ? data : null);
        if (token) {
            // Store only the Access Token. 
            // The Refresh Token is handled via HttpOnly cookies by the browser.
            localStorage.setItem('token', token);
            navigate('/dashboard');
        } else {
            setError('Auth successful, but no access token received.');
        }
    };

    return (
        <div className="login-container-wrapper">
            <div className="login-container">
                {/* Conditional UI: MFA Input vs Login Input */}
                {!showMfa ? (
                    <form onSubmit={handleLoginSubmit}>
                        <h2>Sign in to CrypMart</h2>
                        {error && <div className="error-alert">{error}</div>}
                        
                        <div className="input-group">
                            <input type="text" name="username" placeholder="Username" 
                                   value={formData.username} onChange={handleChange} required />
                        </div>
                        <div className="input-group">
                            <input type="password" name="password" placeholder="Password" 
                                   value={formData.password} onChange={handleChange} required />
                        </div>
                        
                        <button type="submit" className="login-btn" disabled={loading}>
                            {loading ? 'VERIFYING...' : 'LOG IN'}
                        </button>

                        <div className="links">
                            {/* Use Link for internal routing to avoid full page reloads */}
                            <Link to="/forgot-password">Forgot Password?</Link>
                            <div className="register-text">
                                Don't have an account? 
                                <Link to="/register" className="register-link">Register here</Link>
                            </div>
                        </div>
                    </form>
                ) : (
                    <form onSubmit={handleMfaSubmit}>
                        <h2>Two-Factor Authentication</h2>
                        <p style={{ fontSize: '14px', marginBottom: '10px' }}>
                            Enter the 6-digit code sent to your email.
                        </p>
                        {error && <div className="error-alert">{error}</div>}
                        
                        <div className="input-group">
                            <input type="text" maxLength="6" placeholder="000000" 
                                   value={mfaCode} onChange={(e) => setMfaCode(e.target.value)} required />
                        </div>
                        
                        <button type="submit" className="login-btn" disabled={loading}>
                            {loading ? 'VERIFYING CODE...' : 'VERIFY'}
                        </button>
                        
                        <button type="button" className="back-btn" onClick={() => setShowMfa(false)}>
                            Back to Login
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}

export default Login;