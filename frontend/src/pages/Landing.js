// src/pages/Landing.js
import React from 'react';
import CoinGraph from '../components/CoinGraph'; // Import the reusable component

const Landing = () => {
    return (
        <div className="landing-container">
            <h1>Welcome to TaskToken</h1>
            <p>Track the value of our custom cryptocurrency in real-time.</p>
            <CoinGraph /> {/* Calling the graph here */}
        </div>
    );
};
export default Landing;