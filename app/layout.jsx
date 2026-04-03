/**
 * FINLENS - Root Layout Component
 * 
 * File Purpose:
 *   Root layout that wraps the entire Next.js application.
 *   Defines the global HTML structure, metadata, and app providers.
 * 
 * Part of: Frontend - Layout & Structure
 * 
 * Dependencies & Interactions:
 *   - Wraps all pages in the application with AppProvider context
 *   - Imports globals.css for global styles
 *   - Includes Toast component for displaying notifications globally
 *   - Used by Next.js to render the <html> and <body> tags
 * 
 * How it Works:
 *   - Receives children (page content) and renders them within the layout
 *   - AppProvider makes context (transactions, theme, toasts) available to all components
 *   - Toasts component displays system notifications at the top level
 *   - Metadata defines the page title and description for SEO
 */

import './globals.css';
import { AppProvider } from '@/context/AppContext';
import { Toasts } from '@/components/ui/Toast';

// TWEAK NOTE:
// Modify these values to change the page title and description in browser tabs and search results.
export const metadata = {
  title: 'SOHOMsFinlen · Finance Dashboard',
  description: 'Track income, expenses and spending patterns',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {/* AppProvider makes app state (transactions, theme, etc.) available to all components */}
        <AppProvider>
          {children}
          {/* Global toast notifications displayed on top of all content */}
          <Toasts />
        </AppProvider>
      </body>
    </html>
  );
}
