import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.js';
import AuthenticatedLayout from './components/AuthenticatedLayout.js';

// Import pages from the /pages folder
import Login from './pages/Login.js';
import LoginVerify from './pages/LoginVerify.js';
import Register from './pages/Register.js';
import Dashboard from './pages/dashboard/Dashboard.js';
import Marketplace from './pages/marketplace/Marketplace.js';
import History from './pages/History.js';
import Send from './pages/send/Send.js';
import BlockchainExplorer from './pages/explorer/BlockchainExplorer.js';
import Mining from './pages/mining/Mining.js';
import ErrorPage from './pages/ErrorPage.js';

// Marketplace specific pages
import CreateListing from './pages/marketplace/CreateListing.js';
import EditListing from './pages/marketplace/EditListing.js';
import ListingDetail from './pages/marketplace/ListingDetail.js';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/error" element={<ErrorPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/login/verify" element={<LoginVerify />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute><AuthenticatedLayout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/mining" element={<Mining />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/marketplace/new" element={<CreateListing />} />
          <Route path="/marketplace/:id/edit" element={<EditListing />} />
          <Route path="/marketplace/:id" element={<ListingDetail />} />
          <Route path="/send" element={<Send />} />
          <Route path="/history" element={<History />} />
          <Route path="/blockchain" element={<BlockchainExplorer />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
