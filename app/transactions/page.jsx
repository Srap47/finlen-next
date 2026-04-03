/**
 * FINLENS - Transactions Page
 * 
 * File Purpose:
 *   Displays a searchable and filterable table of all financial transactions.
 *   Allows users to view, edit, and delete transactions.
 * 
 * Part of: Frontend - Transactions Page
 * 
 * Dependencies & Interactions:
 *   - Uses Sidebar for navigation
 *   - Uses Topbar for page title and action buttons
 *   - Uses TransactionTable for displaying and managing transactions
 *   - Integrates with AppContext for transaction data and admin checks
 *   - Only admins can add/edit/delete transactions via role-based permissions
 * 
 * How it Works:
 *   - Displays full transaction table with search and filtering capabilities
 *   - Manages showAdd state to toggle transaction creation modal
 *   - TransactionTable handles pagination, sorting, and inline editing
 */

'use client';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';
import TransactionTable from '@/components/TransactionTable';

export default function TransactionsPage() {
  const pathname = usePathname();
  const [showAdd, setShowAdd] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        {/* Topbar with page title and "Add Transaction" button for admins */}
        <Topbar pathname={pathname} onAdd={() => setShowAdd(true)} />
        <main className="page-content">
          {/* Transaction table with search, filter, sort, and pagination capabilities */}
          <TransactionTable showAdd={showAdd} onAddClose={() => setShowAdd(false)} />
        </main>
      </div>
    </div>
  );
}
