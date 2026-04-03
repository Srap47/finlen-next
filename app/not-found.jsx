/**
 * FINLENS - 404 Not Found Page
 * 
 * File Purpose:
 *   Displays a user-friendly 404 error page when requested routes don't exist.
 *   Provides clear messaging and navigation back to the dashboard.
 * 
 * Part of: Frontend - Error Pages
 * 
 * Dependencies & Interactions:
 *   - Used by Next.js when no matching route is found
 *   - Provides a link back to /dashboard for navigation
 *   - No dependencies on app context or state
 * 
 * How it Works:
 *   - Displays centered 404 message with icon and explanation
 *   - Provides clickable button to return to the dashboard
 *   - Uses inline styles for self-contained styling
 */

import Link from 'next/link';

export default function NotFound() {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 16,
      fontFamily: 'var(--font-head)',
    }}>
      {/* Large decorative icon */}
      <div style={{ fontSize: 64, opacity: .2 }}>◈</div>
      {/* Page not found heading */}
      <h1 style={{ fontSize: 32, fontWeight: 800 }}>404</h1>
      {/* Description text */}
      <p style={{ color: 'var(--text2)', fontSize: 15 }}>This page does not exist.</p>
      {/* TWEAK NOTE: Modify the href attribute to change the button destination */}
      <Link href="/dashboard" style={{
        padding: '10px 20px', background: 'var(--accent)', borderRadius: 8,
        color: 'var(--bg)', fontWeight: 700, fontSize: 13,
      }}>
        Back to Dashboard
      </Link>
    </div>
  );
}
