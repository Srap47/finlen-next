/**
 * FINLENS - Dashboard Page
 * 
 * File Purpose:
 *   Main dashboard view showing financial overview and summary cards.
 *   Displays balance, income, expenses, savings rate, and financial trends.
 * 
 * Part of: Frontend - Dashboard Page
 * 
 * Dependencies & Interactions:
 *   - Uses Sidebar for navigation and role selection
 *   - Uses Topbar for page title and action buttons
 *   - Displays SummaryCards (balance, income, expenses, savings rate)
 *   - Shows TrendChart (running balance over time)
 *   - Shows IncomeExpenseChart (6-month comparison)
 *   - Shows CategoryBreakdown (top expense categories)
 *   - Uses TxModal for adding new transactions
 *   - Integrates with AppContext for transaction data
 * 
 * How it Works:
 *   - Fetches transactions from AppContext
 *   - RecentActivity component shows the 5 most recent transactions
 *   - All charts and cards update when transaction data changes
 */

'use client';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';
import SummaryCards from '@/components/SummaryCards';
import { TrendChart, IncomeExpenseChart, CategoryBreakdown } from '@/components/charts/Charts';
import TxModal from '@/components/ui/TxModal';
import { useApp } from '@/context/AppContext';
import { formatINR } from '@/lib/utils';
import Link from 'next/link';

/**
 * RecentActivity Component
 * 
 * Purpose: Displays the 5 most recent transactions with formatted amounts
 * Shows description, category, date, and amount for each transaction
 * Includes link to view all transactions
 */
function RecentActivity() {
  const { txns } = useApp();
  const recent = txns.slice(0, 5);
  // Show empty state if no transactions exist
  if (!recent.length) return (
    <div className="empty-state">
      <div className="empty-icon">📋</div>
      <div className="empty-title">No transactions yet</div>
    </div>
  );
  return (
    <div>
      {recent.map(t => (
        <div key={t.id} className="recent-item">
          <div>
            <div className="recent-desc">{t.desc}</div>
            <div className="recent-meta">{t.cat} · {t.date}</div>
          </div>
          {/* Color-code amount: green for income, red for expense */}
          <div className={`recent-amt ${t.type === 'income' ? 'text-green' : 'text-red'}`}>
            {t.type === 'income' ? '+' : '-'}{formatINR(t.amount)}
          </div>
        </div>
      ))}
      <Link href="/transactions" className="view-all-link">View all transactions →</Link>
    </div>
  );
}

export default function DashboardPage() {
  const pathname = usePathname();
  const [showAdd, setShowAdd] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Topbar pathname={pathname} onAdd={() => setShowAdd(true)} />
        <main className="page-content">
          {/* Display key financial metrics: balance, income, expenses, savings rate */}
          <SummaryCards />

          {/* Two-column layout: trends + category breakdown */}
          <div className="grid-2-1">
            <TrendChart />
            <div className="panel animate-up delay-5">
              <div className="panel-head">
                <div className="panel-title">By Category</div>
              </div>
              <div className="panel-body">
                <CategoryBreakdown />
              </div>
            </div>
          </div>

          {/* Income vs Expenses + Recent Activity in side-by-side layout */}
          <div className="grid-1-1">
            <IncomeExpenseChart />
            <div className="panel animate-up delay-6">
              <div className="panel-head">
                <div className="panel-title">Recent Activity</div>
              </div>
              <div className="panel-body">
                <RecentActivity />
              </div>
            </div>
          </div>
        </main>
      </div>
      {/* Modal for adding new transactions (only shown for admins from Topbar) */}
      {showAdd && <TxModal onClose={() => setShowAdd(false)} />}
    </div>
  );
}
