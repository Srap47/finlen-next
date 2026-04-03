/**
 * FINLENS - Toast Notification Component
 * 
 * File Purpose:
 *   Displays system notifications (toasts) at the top of the page.
 *   Shows messages like "Transaction added", "Export successful", etc.
 * 
 * Part of: Frontend - UI Notifications
 * 
 * Dependencies & Interactions:
 *   - Gets toast messages from AppContext
 *   - Toast notifications auto-dismiss after 3.2 seconds (set in AppContext)
 *   - Each toast has optional type: 'success', 'error', 'warning', 'info'
 * 
 * How it Works:
 *   - Maps through array of active toasts and renders each one
 *   - Classes applied based on toast type for color styling
 *   - Notifications stack vertically in the toast-stack container
 */

'use client';
import { useApp } from '@/context/AppContext';

export function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="toast-stack">
      {toasts.map(t => (
        // TWEAK NOTE:
        // Modify the CSS class name (toast-stack, toast) or add additional classes
        // to change toast styling and positioning.
        // The 'type' class (success, error, warning, info) controls color.
        <div key={t.id} className={`toast ${t.type}`}>{t.msg}</div>
      ))}
    </div>
  );
}
