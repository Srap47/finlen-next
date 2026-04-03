/**
 * FINLENS - Topbar Header Component
 * 
 * File Purpose:
 *   Displays the page header with title, theme toggle, and action buttons.
 *   Shows page-specific metadata and provides admin-only action buttons.
 * 
 * Part of: Frontend - Layout & Navigation
 * 
 * Dependencies & Interactions:
 *   - Receives pathname prop to identify current page
 *   - Integrates with AppContext for theme toggle and export functionality
 *   - Passes onAdd callback to trigger transaction creation modal
 *   - Respects user role: only admins see "Add Transaction" button
 * 
 * How it Works:
 *   - Shows page title and description based on current route
 *   - Left side: page title and subtitle from PAGE_META mapping
 *   - Right side: theme toggle, CSV export button, add transaction button (admin only)
 */

'use client';
import { useApp } from '@/context/AppContext';

// TWEAK NOTE:
// Modify this mapping to add/change page titles and descriptions for different routes.
// Add new routes here to customize their topbar display.
const PAGE_META = {
  '/dashboard':    { title: 'Dashboard',    sub: 'Financial overview' },
  '/transactions': { title: 'Transactions', sub: 'All records' },
  '/insights':     { title: 'Insights',     sub: 'Analytics & patterns' },
};

export default function Topbar({ pathname, onAdd }) {
  const { role, theme, toggleTheme, exportCSV } = useApp();
  const meta = PAGE_META[pathname] || { title: 'Finlens', sub: '' };

  return (
    <header className="topbar">
      {/* Left side: page title and description */}
      <div className="topbar-left">
        <div className="topbar-title">{meta.title}</div>
        <div className="topbar-sub">{meta.sub}</div>
      </div>

      {/* Right side: theme toggle, export, add transaction buttons */}
      <div className="topbar-right">
        {/* TWEAK NOTE: Change the emoji or onClick handler to customize theme toggle button */}
        <button className="btn-icon" onClick={toggleTheme} title="Toggle theme">
          {theme === 'dark' ? '☀' : '☾'}
        </button>

        {/* Export CSV button - always visible */}
        <button className="btn-outline btn-outline-hide" onClick={exportCSV}>
          ↓ Export CSV
        </button>

        {/* Add Transaction button - only shown for admins (when role === 'admin') */}
        {role === 'admin' && (
          <button className="btn-primary" onClick={onAdd}>
            ＋ Add Transaction
          </button>
        )}
      </div>
    </header>
  );
}
