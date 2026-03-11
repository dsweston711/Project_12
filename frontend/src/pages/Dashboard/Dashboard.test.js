import React from 'react';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Dashboard from './Dashboard';

// Helper function to wrap component in a Router
const renderWithRouter = (ui) => {
    return render(<BrowserRouter>{ui}</BrowserRouter>);
};

// 1. Create the mock function
const mockWriteText = jest.fn();

// 2. Assign it to the global navigator object
Object.assign(navigator, {
    clipboard: {
        writeText: mockWriteText,
    },
});

describe('Dashboard Component', () => {
    beforeEach(() => {
        jest.clearAllMocks();

        // 🌟 CRITICAL FIX: Force the mock to always return a resolved Promise.
        // This prevents the "Cannot read properties of undefined (reading 'catch')" error
        // even if global setup files (like setupTests.js) reset our mocks.
        mockWriteText.mockResolvedValue(undefined);

        // Enable fake timers for loading state
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('should display the loading state initially', () => {
        renderWithRouter(<Dashboard />);
        expect(screen.getByText(/Loading dashboard data/i)).toBeInTheDocument();
    });

    it('should display wallet balance and transactions after loading completes', async () => {
        renderWithRouter(<Dashboard />);

        // Fast-forward time by 1.5 seconds
        act(() => {
            jest.advanceTimersByTime(1500);
        });

        // Wait for loading to finish
        await waitFor(() => {
            expect(screen.queryByText(/Loading dashboard data/i)).not.toBeInTheDocument();
        });

        // Verify data
        expect(screen.getByText('1750 TC')).toBeInTheDocument();
        expect(screen.getByText('User-8921')).toBeInTheDocument();
        expect(screen.getByText('Deposit')).toBeInTheDocument();
    });

    it('should copy the wallet identifier to clipboard when the copy button is clicked', () => {
        renderWithRouter(<Dashboard />);

        // Fast-forward time to load the dashboard
        act(() => {
            jest.advanceTimersByTime(1500);
        });

        // Locate and click the copy button
        const copyButton = screen.getByRole('button', { name: /Copy/i });
        fireEvent.click(copyButton);

        // Verify the clipboard API was called correctly
        expect(mockWriteText).toHaveBeenCalledWith('User-8921');

        // Verify the UI updated optimistically
        expect(screen.getByRole('button', { name: /Copied!/i })).toBeInTheDocument();
    });
});