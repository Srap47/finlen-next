/**
 * FINLENS - Summary Cards Component
 * 
 * File Purpose:
 *   Displays four key financial metric cards on the dashboard.
 *   Shows: Total Balance, Monthly Income, Monthly Expenses, Savings Rate
 * 
 * Part of: Frontend - Dashboard Metrics
 * 
 * Dependencies & Interactions:
 *   - Gets transaction data from AppContext
 *   - Uses formatINR() utility for currency display
 *   - Uses getMonthKey() to identify current and previous months
 *   - Uses sumBy() to aggregate income and expenses
 * 
 * How it Works:
 *   - Calculates financial metrics from all transactions
 *   - Compares current month vs previous month for delta calculations
 *   - Displays delta chips showing % change with color coding
 *   - Cards animate in with staggered delays for visual effect
 */

'use client';
import { useApp } from '@/context/AppContext';
import { formatINR, getMonthKey, sumBy } from '@/lib/utils';

/**
 * delta Function
 * 
 * Purpose: Calculates percentage change between current and previous values
 * Returns direction (up/down) with color coding logic
 * 
 * TWEAK NOTE:
 * - Modify the invert parameter logic to reverse up/down indicators
 * - For expenses, invert=true means "down" is good (lower expenses)
 */
function delta(cur, prev, invert = false) {
  if (!prev) return { pct: '—', dir: 'neutral' };
  const pct = ((cur - prev) / prev * 100).toFixed(1);
  const up = invert ? cur <= prev : cur >= prev;
  return { pct: Math.abs(pct), dir: up ? 'up' : 'down' };
}

/**
 * DeltaChip Component
 * 
 * Purpose: Renders a visual indicator pill showing percentage change with color
 * Shows up arrow (↑) for increases, down arrow (↓) for decreases
 */
function DeltaChip({ d }) {
  const cls = d.dir === 'up' ? 'delta-up' : d.dir === 'down' ? 'delta-down' : 'delta-neutral';
  const arrow = d.dir === 'up' ? '↑' : d.dir === 'down' ? '↓' : '';
  return (
    <div className={`delta-chip ${cls}`}>
      {arrow} {d.pct}{d.pct !== '—' ? '%' : ''}
    </div>
  );
}

export default function SummaryCards() {
  const { txns } = useApp();
  
  // Get current and previous month keys (YYYY-MM format)
  const cur = getMonthKey(0), prev = getMonthKey(-1);

  // TWEAK NOTE:
  // Modify these calculations to change which metrics are computed.
  // For example, change sumBy(txns, 'income') to sumBy(txns, 'expense') for different data
  const allInc = sumBy(txns, 'income');
  const allExp = sumBy(txns, 'expense');
  const balance = allInc - allExp;

  // Current month metrics
  const curInc = sumBy(txns, 'income', cur);
  const curExp = sumBy(txns, 'expense', cur);
  
  // Previous month metrics
  const prvInc = sumBy(txns, 'income', prev);
  const prvExp = sumBy(txns, 'expense', prev);
  
  // TWEAK NOTE:
  // Modify the calculation logic or the 100 divisor to change savings rate formula.
  // Change from (curInc - curExp) / curInc to different formula if needed
  const savingsRate = curInc > 0 ? ((curInc - curExp) / curInc * 100) : 0;

  // TWEAK NOTE:
  // Modify this array to add/remove cards or change their order.
  // Each card needs: cls, iconCls, icon, label, value, sub, d (delta), delay
  const cards = [
    {
      cls: 'card-balance', iconCls: 'icon-accent', icon: '◈',
      label: 'Total Balance', value: formatINR(balance),
      sub: `${allInc > allExp ? 'Net positive' : 'Net negative'} overall`,
      d: { pct: (balance / allInc * 100).toFixed(1), dir: balance >= 0 ? 'up' : 'down' },
      delay: '',
    },
    {
      cls: 'card-income', iconCls: 'icon-green', icon: '↑',
      label: 'This Month Income', value: formatINR(curInc),
      sub: 'vs last month',
      d: delta(curInc, prvInc),
      delay: 'delay-1',
    },
    {
      cls: 'card-expense', iconCls: 'icon-red', icon: '↓',
      label: 'This Month Expenses', value: formatINR(curExp),
      sub: 'vs last month',
      // invert=true means lower expenses is "good" (shows as green)
      d: delta(curExp, prvExp, true),
      delay: 'delay-2',
    },
    {
      cls: 'card-savings', iconCls: 'icon-cyan', icon: '⬡',
      label: 'Savings Rate', value: savingsRate.toFixed(1) + '%',
      sub: savingsRate >= 20 ? 'On target ✓' : 'Aim for 20%+',
      // TWEAK NOTE: Change 20 to modify the savings rate target threshold
      d: { pct: savingsRate.toFixed(1), dir: savingsRate >= 20 ? 'up' : 'down' },
      delay: 'delay-3',
    },
  ];

  return (
    <div className="cards-grid">
      {cards.map(c => (
        <div key={c.cls} className={`summary-card ${c.cls} animate-up ${c.delay}`}>
          <div className="card-header">
            <div className={`card-icon-wrap ${c.iconCls}`}>{c.icon}</div>
            <DeltaChip d={c.d} />
          </div>
          <div className="card-label">{c.label}</div>
          <div className="card-value">{c.value}</div>
          <div className="card-sub">{c.sub}</div>
        </div>
      ))}
    </div>
  );
}
