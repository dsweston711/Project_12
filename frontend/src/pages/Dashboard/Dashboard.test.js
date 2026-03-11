import React from 'react';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Dashboard from './Dashboard';

// Helper function to wrap component in a Router
const renderWithRouter = (ui) => {
    return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('Dashboard Component', () => {
    beforeEach(() => {
        // Enable fake timers for setTimeout
        jest.useFakeTimers();

        // Re-create the mock inside beforeEach to defeat global Jest settings
        Object.defineProperty(navigator, 'clipboard', {
            value: {
                writeText: jest.fn().mockImplementation(() => Promise.resolve()),
            },
            writable: true,
            configurable: true,
        });
    });

    afterEach(() => {
        jest.runOnlyPendingTimers();
        jest.useRealTimers();
        // Clean up the mock
        if (navigator.clipboard && navigator.clipboard.writeText.mockRestore) {
            navigator.clipboard.writeText.mockRestore();
        }
    });

    it('should display the loading state initially', () => {
        renderWithRouter(<Dashboard />);
        expect(screen.getByText(/Wallet ID: Loading.../i)).toBeInTheDocument();
    });

    it('should display wallet balance and user ID after loading completes', () => {
        renderWithRouter(<Dashboard />);

        // Fast-forward 1.5 seconds to bypass the loading state
        act(() => {
            jest.advanceTimersByTime(1500);
        });

        expect(screen.getByText('14.50 CRYP')).toBeInTheDocument();
        expect(screen.getByText('Welcome back, User-8921')).toBeInTheDocument();
    });

    it('should handle copying the wallet ID to clipboard', async () => {
        renderWithRouter(<Dashboard />);

        // Fast-forward to wait for data loading to complete
        act(() => {
            jest.advanceTimersByTime(1500);
        });

        const copyButton = screen.getByRole('button', { name: /Copy ID/i });

        // --- ESLint FIX ---
        // 1. fireEvent is already wrapped in act() internally, so we don't wrap it manually.
        fireEvent.click(copyButton);

        // 2. We use an empty act with Promise.resolve() to wait for the mocked clipboard Promise to finish.
        await act(async () => {
            await Promise.resolve();
        });

        // Verify the clipboard API was called with the correct mock ID
        expect(navigator.clipboard.writeText).toHaveBeenCalledWith('User-8921');

        // Verify button text changes to "Copied!"
        expect(screen.getByRole('button', { name: /Copied!/i })).toBeInTheDocument();

        // Fast-forward 2 seconds to trigger the reset timeout
        act(() => {
            jest.advanceTimersByTime(2000);
        });

        // Verify button text reverts back to "Copy ID"
        expect(screen.getByRole('button', { name: /Copy ID/i })).toBeInTheDocument();
    });
});