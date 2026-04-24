import React from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  BrowserRouter,
  MemoryRouter,
  Route,
  Routes
} from 'react-router-dom';
import AuthenticatedLayout from './AuthenticatedLayout.js';

const NAV_LABELS = [
  'Dashboard',
  'Marketplace',
  'Send',
  'History',
  'Blockchain Explorer',
  'Mining',
];

function TestRoutes() {
  return (
    <Routes>
      <Route element={<AuthenticatedLayout />}>
        <Route path="/dashboard" element={<h1>Dashboard Page</h1>} />
        <Route path="/marketplace" element={<h1>Marketplace Page</h1>} />
        <Route path="/marketplace/new" element={<h1>Create Listing Page</h1>} />
        <Route path="/marketplace/:id" element={<h1>Listing Detail Page</h1>} />
        <Route path="/send" element={<h1>Send Page</h1>} />
        <Route path="/history" element={<h1>History Page</h1>} />
        <Route path="/blockchain" element={<h1>Blockchain Explorer Page</h1>} />
        <Route path="/mining" element={<h1>Mining Page</h1>} />
      </Route>
    </Routes>
  );
}

describe('AuthenticatedLayout navigation', () => {
  test('renders a consistent authenticated nav with all expected links', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <TestRoutes />
      </MemoryRouter>
    );

    const nav = screen.getByRole('navigation', { name: /primary navigation/i });
    expect(nav).toBeInTheDocument();

    NAV_LABELS.forEach((label) => {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: 'Log Out' })).toBeInTheDocument();
  });

  test('each top-level page is reachable in one click from the nav', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <TestRoutes />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('link', { name: 'Marketplace' }));
    expect(await screen.findByRole('heading', { name: 'Marketplace Page' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Send' }));
    expect(await screen.findByRole('heading', { name: 'Send Page' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'History' }));
    expect(await screen.findByRole('heading', { name: 'History Page' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Blockchain Explorer' }));
    expect(await screen.findByRole('heading', { name: 'Blockchain Explorer Page' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Mining' }));
    expect(await screen.findByRole('heading', { name: 'Mining Page' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Dashboard' }));
    expect(await screen.findByRole('heading', { name: 'Dashboard Page' })).toBeInTheDocument();
  });

  test('active state is highlighted correctly, including nested marketplace routes', () => {
    render(
      <MemoryRouter initialEntries={['/marketplace/new']}>
        <TestRoutes />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: 'Marketplace' })).toHaveClass('active');
    expect(screen.getByRole('link', { name: 'Dashboard' })).not.toHaveClass('active');
    expect(screen.getByRole('link', { name: 'Send' })).not.toHaveClass('active');
  });

  test('browser-style back/forward navigation works across nav clicks', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/dashboard');

    render(
      <BrowserRouter>
        <TestRoutes />
      </BrowserRouter>
    );

    await user.click(screen.getByRole('link', { name: 'Marketplace' }));
    expect(await screen.findByRole('heading', { name: 'Marketplace Page' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Send' }));
    expect(await screen.findByRole('heading', { name: 'Send Page' })).toBeInTheDocument();

    act(() => window.history.back());
    expect(await screen.findByRole('heading', { name: 'Marketplace Page' })).toBeInTheDocument();

    act(() => window.history.forward());
    expect(await screen.findByRole('heading', { name: 'Send Page' })).toBeInTheDocument();
  });
});
