/**
 * FINLENS - Home/Root Page
 * 
 * File Purpose:
 *   Entry point page that redirects users to the dashboard.
 *   Serves as the root route (/) of the application.
 * 
 * Part of: Frontend - Page Routing
 * 
 * Dependencies & Interactions:
 *   - Uses Next.js redirect() to forward to /dashboard
 *   - Requires no data or context, performs a simple redirect
 * 
 * How it Works:
 *   - When users visit the root URL, this component immediately redirects to /dashboard
 *   - Prevents users from seeing an empty page at the root route
 */

import { redirect } from 'next/navigation';

export default function Home() {
  // TWEAK NOTE:
  // Change this redirect path to send users to a different page on app load.
  // Example: redirect('/transactions') would go to transactions page instead of dashboard.
  redirect('/dashboard');
}
