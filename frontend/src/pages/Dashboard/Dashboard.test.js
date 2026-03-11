import React from 'react';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Dashboard from './Dashboard';

// Helper function to wrap component in a Router
const renderWithRouter = (ui) => {
    return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('Dashboard Component', () => {
    // Mock the clipboard API before tests run
    beforeAll(() => {
        Object.assign(navigator, {
            clipboard: {
                writeText: jest.fn().mockImplementation(() => Promise.resolve()),
            },
        });
    });

    beforeEach(() => {
        // Enable fake timers for setTimeout
        jest.useFakeTimers();
        navigator.clipboard.writeText.mockClear();
    });

    afterEach(() => {
        jest.runOnlyPendingTimers();
        jest.useRealTimers();
    });

    it('should display the loading state initially', () => {
        renderWithRouter(<Dashboard />);
        // Matches the updated UI loading text
        expect(screen.getByText(/Wallet ID: Loading.../i)).toBeInTheDocument();
    });

    it('should display wallet balance and user ID after loading completes', async () => {
        renderWithRouter(<Dashboard />);

        // Fast-forward 1.5 seconds to bypass the loading state
        act(() => {
            jest.advanceTimersByTime(1500);
        });

        // Verify the newly merged mock data matches your original UI
        expect(screen.getByText('14.50 CRYP')).toBeInTheDocument();
        expect(screen.getByText('Welcome back, User-8921')).toBeInTheDocument();
    });

    it('should handle copying the wallet ID to clipboard', async () => {
        renderWithRouter(<Dashboard />);

        // Fast-forward to load the data
        act(() => {
            jest.advanceTimersByTime(1500);
        });

        // Find and click the copy button
        const copyButton = screen.getByRole('button', { name: /Copy ID/i });

        act(() => {
            fireEvent.click(copyButton);
        });

        // Verify the clipboard API was called with the correct mock ID
        expect(navigator.clipboard.writeText).toHaveBeenCalledWith('User-8921');

        // Verify button text changes to "Copied!"
        expect(screen.getByRole('button', { name: /Copied!/i })).toBeInTheDocument();

        // Fast-forward 2 seconds to check if the button resets
        act(() => {
            jest.advanceTimersByTime(2000);
        });

        // Verify button text reverts back
        expect(screen.getByRole('button', { name: /Copy ID/i })).toBeInTheDocument();
    });
});