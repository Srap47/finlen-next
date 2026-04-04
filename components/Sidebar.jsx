/**
 * FINLENS - Sidebar Navigation Component
 * 
 * File Purpose:
 *   Provides the main navigation sidebar for the application.
 *   Displays navigation links, role selector, and collapse/expand button.
 * 
 * Part of: Frontend - Layout & Navigation
 * 
 * Dependencies & Interactions:
 *   - Uses Next.js Link for client-side navigation
 *   - Integrates with usePathname() to highlight current page
 *   - Uses AppContext for role state and setter
 *   - Displays role badge based on current role
 * 
 * How it Works:
 *   - Shows three main navigation items: Dashboard, Transactions, Insights
 *   - Highlights the current page with 'active' class based on pathname
 *   - Role dropdown allows switching between 'admin' and 'viewer' modes
 *   - Collapse button toggles sidebar width for compact view
 */

'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useApp } from '@/context/AppContext';

// TWEAK NOTE:
// Modify this array to add/remove navigation items.
// Each item should have: href (route), icon (symbol), label (display text)
const NAV = [
  { href: '/dashboard',     icon: '⬡', label: 'Dashboard' },
  { href: '/transactions',  icon: '⇄', label: 'Transactions' },
  { href: '/insights',      icon: '◈', label: 'Insights' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { role, setRole } = useApp();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Logo section with "FL" mark and "Finlens" text */}
      <div className="sidebar-logo">
        <div className="logo-mark">SF</div>
        <div className="logo-text">Sohom&apos;s <em>Finlen</em></div>
      </div>

      {/* Main navigation section */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">Main Menu</div>
        {NAV.map(item => (
          <Link
            key={item.href}
            href={item.href}
            // Highlight current page based on pathname
            className={`nav-link ${pathname.startsWith(item.href) ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* Footer: role selector and collapse button */}
      <div className="sidebar-footer">
        {/* Role selector section */}
        <div className="role-section">
          <div className="role-section-label">Active Role</div>
          {/* TWEAK NOTE: Modify the role options to add 'guest', 'editor', or other roles */}
          <select
            className="role-select-input"
            value={role}
            onChange={e => setRole(e.target.value)}
          >
            <option value="admin">Admin</option>
            <option value="viewer">Viewer</option>
          </select>
          {/* Role badge showing current role with colored indicator dot */}
          <div className={`role-badge ${role}`}>
            <span className="role-dot" />
            {role === 'admin' ? 'Administrator' : 'View Only'}
          </div>
        </div>

        {/* TWEAK NOTE: Modify the arrow characters (← / →) to change collapse button icons */}
        <button
          className="collapse-btn"
          onClick={() => setCollapsed(c => !c)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? '→' : '←'}
        </button>
      </div>
    </aside>
  );
}
