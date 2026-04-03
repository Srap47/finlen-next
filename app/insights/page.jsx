/**
 * FINLENS - Insights & Analytics Page
 * 
 * File Purpose:
 *   Provides deep financial analytics and insights.
 *   Shows KPI cards, monthly comparisons, category rankings, and spending patterns.
 * 
 * Part of: Frontend - Analytics Page
 * 
 * Dependencies & Interactions:
 *   - Uses Sidebar for navigation
 *   - Uses Topbar for page title and action buttons
 *   - Uses SpendingHeatmap to visualize spending by day of week
 *   - Uses utility functions for date manipulation and aggregation
 *   - Integrates with AppContext for transaction data
 * 
 * How it Works:
 *   - Calculates current and previous month metrics for comparison
 *   - Derives insights like top spending category, expense change, savings rate
 *   - Displays data in multiple visualizations (cards, bars, heatmap)
 */

'use client';
import { useState, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';
import { SpendingHeatmap } from '@/components/charts/Charts';
import { useApp } from '@/context/AppContext';
import {
  formatINR, abbr, getLastNMonths, getMonthKey,
  monthLabel, sumBy, groupByCategory,
} from '@/lib/utils';

/**
 * InsightCard Component
 * 
 * Purpose: Displays a single KPI metric with emoji, label, value, and subtitle
 * Animates in with staggered delays for visual effect
 */
function InsightCard({ emoji, label, value, sub, valueColor, delay }) {
  return (
    <div className={`insight-card animate-up ${delay}`}>
      <div className="insight-emoji">{emoji}</div>
      <div className="insight-label">{label}</div>
      {/* TWEAK NOTE: Modify valueColor property to change KPI text color based on status */}
      <div className="insight-value" style={valueColor ? { color: valueColor } : {}}>{value}</div>
      <div className="insight-sub">{sub}</div>
    </div>
  );
}

/**
 * MonthlyComparison Component
 * 
 * Purpose: Displays side-by-side comparison of income vs expenses for last 6 months
 * Uses progress bar visualization to show relative amounts
 */
function MonthlyComparison({ txns }) {
  const months = getLastNMonths(6);
  const rows = months.map(mo => ({
    label: monthLabel(mo),
    inc: sumBy(txns, 'income', mo),
    exp: sumBy(txns, 'expense', mo),
  }));
  const maxVal = Math.max(...rows.map(r => r.inc + r.exp)) || 1;

  return (
    <div>
      {rows.map(r => (
        <div key={r.label} className="mo-row">
          <div className="mo-header">
            <span className="mo-name">{r.label}</span>
            <div className="mo-amounts">
              <span className="text-green">+{formatINR(r.inc)}</span>
              <span className="text-red">−{formatINR(r.exp)}</span>
            </div>
          </div>
          {/* TWEAK NOTE: Modify maxVal calculation to change bar width scale */}
          <div className="mo-bar-wrap">
            <div className="mo-bar-inc" style={{ width: `${(r.inc / maxVal * 100).toFixed(1)}%` }} />
            <div className="mo-bar-exp" style={{ width: `${(r.exp / maxVal * 100).toFixed(1)}%` }} />
          </div>
        </div>
      ))}
      <div style={{ display:'flex', gap:16, marginTop:10, fontSize:11 }}>
        <span style={{ display:'flex', alignItems:'center', gap:5, color:'var(--text2)' }}>
          <span style={{ width:10, height:10, borderRadius:3, background:'rgba(61,255,160,.6)', display:'inline-block' }} />
          Income
        </span>
        <span style={{ display:'flex', alignItems:'center', gap:5, color:'var(--text2)' }}>
          <span style={{ width:10, height:10, borderRadius:3, background:'rgba(255,92,122,.55)', display:'inline-block' }} />
          Expense
        </span>
      </div>
    </div>
  );
}

/**
 * TopCategories Component
 * 
 * Purpose: Ranks top 6 spending categories by amount with percentage and rank
 * Shows visual bar chart representation of category spending
 */
function TopCategories({ txns, CAT_COLORS }) {
  const items = useMemo(() => {
    const bycat = groupByCategory(txns, 'expense');
    const sorted = Object.entries(bycat).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const total = sorted.reduce((s, [, v]) => s + v, 0);
    return sorted.map(([cat, val]) => ({ cat, val, pct: total ? (val / total * 100) : 0 }));
  }, [txns]);

  if (!items.length) return (
    <div className="empty-state">
      <div className="empty-icon">📊</div>
      <div className="empty-title">No expense data yet</div>
    </div>
  );

  return (
    <div>
      {items.map(({ cat, val, pct }, rank) => (
        <div key={cat} className="cat-item">
          <div className="cat-row">
            <div className="cat-name">
              {/* Monospace rank number with background styling */}
              <span style={{
                fontFamily:'var(--font-mono)', fontSize:10,
                background:'var(--surface3)', padding:'1px 6px', borderRadius:4,
                color:'var(--text2)', marginRight:2,
              }}>#{rank + 1}</span>
              <span className="cat-dot" style={{ background: CAT_COLORS[cat] }} />
              {cat}
            </div>
            <div className="cat-right">
              <span className="cat-amt">{formatINR(val)}</span>
              <span className="cat-pct">{pct.toFixed(0)}%</span>
            </div>
          </div>
          {/* TWEAK NOTE: Modify the bar-fill width calculation to change percentage display */}
          <div className="bar-bg">
            <div className="bar-fill" style={{ width: `${pct.toFixed(1)}%`, background: CAT_COLORS[cat] }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function InsightsPage() {
  const pathname = usePathname();
  const { txns, CAT_COLORS } = useApp();
  const [showAdd, setShowAdd] = useState(false);

  const cur  = getMonthKey(0);
  const prev = getMonthKey(-1);

  // TWEAK NOTE: Modify these calculations to change which insights are displayed
  // Change 20 to a different percentage to adjust savings rate targets
  // Modify avgTx calculation logic to change average transaction computation
  const insights = useMemo(() => {
    const expenses = txns.filter(t => t.type === 'expense');
    const bycat    = groupByCategory(txns, 'expense');
    const topCat   = Object.entries(bycat).sort((a, b) => b[1] - a[1])[0] || ['—', 0];

    const curInc = sumBy(txns, 'income', cur);
    const curExp = sumBy(txns, 'expense', cur);
    const prvExp = sumBy(txns, 'expense', prev);

    const expChange    = prvExp ? ((curExp - prvExp) / prvExp * 100) : 0;
    const savingsRate  = curInc > 0 ? ((curInc - curExp) / curInc * 100) : 0;
    const avgTx        = expenses.length ? expenses.reduce((s, t) => s + Number(t.amount), 0) / expenses.length : 0;
    const txThisMonth  = txns.filter(t => t.date.startsWith(cur)).length;

    return [
      {
        emoji: '🏆', label: 'Top Spending Category', delay: '',
        value: topCat[0], sub: formatINR(topCat[1]) + ' total',
      },
      {
        emoji: '📉', label: 'Expense Change MoM', delay: 'delay-1',
        value: (expChange > 0 ? '+' : '') + expChange.toFixed(1) + '%',
        sub: expChange < 0 ? 'Great improvement!' : 'Keep an eye on spending',
        valueColor: expChange < 0 ? 'var(--green)' : 'var(--red)',
      },
      {
        emoji: '💰', label: 'Savings Rate', delay: 'delay-2',
        value: savingsRate.toFixed(1) + '%',
        sub: savingsRate >= 20 ? 'On target — great job!' : 'Target: 20%+ of income',
        valueColor: savingsRate >= 20 ? 'var(--green)' : 'var(--orange)',
      },
      {
        emoji: '📊', label: 'Avg Transaction', delay: 'delay-3',
        value: formatINR(avgTx),
        sub: `${txThisMonth} transactions this month`,
      },
    ];
  }, [txns, cur, prev]);

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Topbar pathname={pathname} onAdd={() => setShowAdd(true)} />
        <main className="page-content">
          {/* KPI cards: top category, expense change, savings rate, avg transaction */}
          <div className="grid-4">
            {insights.map(ins => <InsightCard key={ins.label} {...ins} />)}
          </div>

          {/* Two-column layout: monthly income vs expenses + top categories */}
          <div className="grid-1-1">
            <div className="panel animate-up delay-4">
              <div className="panel-head">
                <div className="panel-title">Monthly Income vs Expenses</div>
              </div>
              <div className="panel-body">
                <MonthlyComparison txns={txns} />
              </div>
            </div>
            <div className="panel animate-up delay-5">
              <div className="panel-head">
                <div className="panel-title">Top Spending Categories</div>
              </div>
              <div className="panel-body">
                <TopCategories txns={txns} CAT_COLORS={CAT_COLORS} />
              </div>
            </div>
          </div>

          {/* Heatmap showing spending patterns by day of week */}
          <div className="panel animate-up delay-6" style={{ marginBottom: 0 }}>
            <div className="panel-head">
              <div>
                <div className="panel-title">Spending by Day of Week</div>
                <div className="panel-sub">Total expenses aggregated across all time</div>
              </div>
            </div>
            <div className="panel-body">
              <SpendingHeatmap />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
