/**
 * FINLENS - Chart Components Module
 * 
 * File Purpose:
 *   Provides data visualization components for financial analytics.
 *   Includes: TrendChart (running balance), IncomeExpenseChart (bar chart),
 *   CategoryBreakdown (expenses by category), SpendingHeatmap (weekday patterns)
 * 
 * Part of: Frontend - Analytics Visualizations
 * 
 * Dependencies & Interactions:
 *   - Uses Recharts library for chart rendering
 *   - Gets transaction data from AppContext
 *   - Uses utility functions for date manipulation and data aggregation
 *   - Custom tooltip component for hover information
 * 
 * How it Works:
 *   - Each chart component is self-contained with its own data calculation
 *   - Charts are responsive and adapt to container size
 *   - Color schemes use CSS custom properties for theme consistency
 */

'use client';
import { useState, useMemo } from 'react';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';
import { useApp } from '@/context/AppContext';
import { abbr, formatINR, getLastNMonths, getMonthKey, monthLabel, sumBy, groupByCategory } from '@/lib/utils';

/**
 * ChartTooltip Component
 * 
 * Purpose: Custom tooltip shown on hover of chart data points
 * Displays formatted values with monetary symbols
 */
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="label">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="value" style={{ color: p.color }}>
          {p.name}: ₹{abbr(p.value)}
        </div>
      ))}
    </div>
  );
}

/**
 * TrendChart Component
 * 
 * Purpose: Displays running balance over time (area chart)
 * Shows cumulative balance trend across 3, 6, or 12 month periods
 * 
 * Features:
 *   - Tab buttons to switch between time periods
 *   - Gradient fill under the curve
 *   - Active dot indicator at data points
 * 
 * TWEAK NOTES:
 * - Modify [3, 6, 12] array to change available period options
 * - Change the gradient colors in the defs section for different visual appearance
 * - Modify height={220} to change chart height
 */
export function TrendChart() {
  const { txns } = useApp();
  const [period, setPeriod] = useState(6);

  // Calculate running balance for selected period
  const data = useMemo(() => {
    const months = getLastNMonths(period);
    let running = txns
      .filter(t => t.date < months[0])
      .reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);

    return months.map(mo => {
      const inc = sumBy(txns, 'income', mo);
      const exp = sumBy(txns, 'expense', mo);
      running += inc - exp;
      return { month: monthLabel(mo), balance: running };
    });
  }, [txns, period]);

  return (
    <div className="panel animate-up delay-4">
      <div className="panel-head">
        <div>
          <div className="panel-title">Balance Trend</div>
          <div className="panel-sub">Running balance over time</div>
        </div>
        {/* Period selector buttons */}
        <div className="tab-group">
          {[3, 6, 12].map(n => (
            <button key={n} className={`tab-btn ${period === n ? 'active' : ''}`} onClick={() => setPeriod(n)}>
              {n}mo
            </button>
          ))}
        </div>
      </div>
      <div className="panel-body">
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
            {/* Gradient definition - modify colors here */}
            <defs>
              <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="var(--accent)" stopOpacity={0.2} />
                <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="4 4" />
            <XAxis dataKey="month" tick={{ fontSize: 10 }} />
            <YAxis tickFormatter={v => '₹' + abbr(v)} tick={{ fontSize: 10 }} width={52} />
            <Tooltip content={<ChartTooltip />} />
            <Area
              type="monotone" dataKey="balance" name="Balance"
              stroke="var(--accent)" strokeWidth={2.5}
              fill="url(#balGrad)" dot={{ fill: 'var(--accent)', r: 4, strokeWidth: 2, stroke: 'var(--bg2)' }}
              activeDot={{ r: 6 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/**
 * IncomeExpenseChart Component
 * 
 * Purpose: Bar chart comparing income vs expenses for last 6 months
 * 
 * TWEAK NOTES:
 * - Modify getLastNMonths(6) to change time period displayed
 * - Change bar fill colors (rgba values) for different color scheme
 * - Modify height={200} to change chart height
 */
export function IncomeExpenseChart() {
  const { txns } = useApp();

  const data = useMemo(() => {
    return getLastNMonths(6).map(mo => ({
      month: monthLabel(mo),
      income:  sumBy(txns, 'income', mo),
      expense: sumBy(txns, 'expense', mo),
    }));
  }, [txns]);

  return (
    <div className="panel animate-up delay-5">
      <div className="panel-head">
        <div>
          <div className="panel-title">Income vs Expenses</div>
          <div className="panel-sub">Last 6 months comparison</div>
        </div>
      </div>
      <div className="panel-body">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data} barGap={4} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="4 4" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 10 }} />
            <YAxis tickFormatter={v => '₹' + abbr(v)} tick={{ fontSize: 10 }} width={52} />
            <Tooltip content={<ChartTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 11, paddingTop: 10 }}
              formatter={v => <span style={{ color: 'var(--text2)' }}>{v}</span>}
            />
            {/* TWEAK NOTE: Modify fill colors (rgba values) to change bar colors */}
            <Bar dataKey="income"  name="Income"  fill="rgba(61,255,160,.65)" radius={[4,4,0,0]} />
            <Bar dataKey="expense" name="Expense" fill="rgba(255,92,122,.6)"  radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/**
 * CategoryBreakdown Component
 * 
 * Purpose: Shows top 6 expense categories with amounts and visual bars
 * Updates in real-time as transaction data changes
 * 
 * TWEAK NOTES:
 * - Modify .slice(0, 6) to change number of categories displayed
 * - Change the bar-fill width calculation to show different metrics
 * - Modify CAT_COLORS usage to change category coloring logic
 */
export function CategoryBreakdown() {
  const { txns, CAT_COLORS } = useApp();

  const items = useMemo(() => {
    const bycat = groupByCategory(txns, 'expense');
    const sorted = Object.entries(bycat).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const total = sorted.reduce((s, [, v]) => s + v, 0);
    return sorted.map(([cat, val]) => ({ cat, val, pct: total ? (val / total * 100) : 0 }));
  }, [txns]);

  if (!items.length) return (
    <div className="empty-state">
      <div className="empty-icon">📊</div>
      <div className="empty-title">No expense data</div>
    </div>
  );

  return (
    <div>
      {items.map(({ cat, val, pct }) => (
        <div key={cat} className="cat-item">
          <div className="cat-row">
            <div className="cat-name">
              {/* Category color dot */}
              <span className="cat-dot" style={{ background: CAT_COLORS[cat] || 'var(--text2)' }} />
              {cat}
            </div>
            <div className="cat-right">
              <span className="cat-amt">{formatINR(val)}</span>
              <span className="cat-pct">{pct.toFixed(0)}%</span>
            </div>
          </div>
          {/* Visual progress bar showing percentage */}
          <div className="bar-bg">
            <div className="bar-fill" style={{ width: `${pct.toFixed(1)}%`, background: CAT_COLORS[cat] }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * SpendingHeatmap Component
 * 
 * Purpose: Visualizes spending patterns by day of week
 * Shows total expenses for each day with height and intensity
 * 
 * How it Works:
 *   - Calculates total expenses for each day (Mon-Sun)
 *   - Uses relative maximum to normalize bar heights (0-56px)
 *   - Applies glow effect for high-spending days (>60% of maximum)
 * 
 * TWEAK NOTES:
 * - Modify the day order or DAYS array to start week on different day
 * - Change MAX_HEIGHT = 56 to make bars taller/shorter
 * - Adjust alpha calculation (0.08 + pct * 0.75) for different intensity scaling
 * - Modify glow threshold (0.6) and intensity for different visual effect
 */
export function SpendingHeatmap() {
  const { txns } = useApp();
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  // Calculate total expenses by day of week
  const totals = useMemo(() => {
    const arr = [0, 0, 0, 0, 0, 0, 0];
    txns.filter(t => t.type === 'expense').forEach(t => {
      const dow = (new Date(t.date + 'T00:00:00').getDay() + 6) % 7;
      arr[dow] += Number(t.amount);
    });
    return arr;
  }, [txns]);

  const maxVal = Math.max(...totals) || 1;
  const MAX_HEIGHT = 56;

  return (
    <div className="heatmap-grid">
      {DAYS.map((day, i) => {
        const pct = totals[i] / maxVal;
        const alpha = 0.08 + pct * 0.75;
        const height = Math.max(8, pct * MAX_HEIGHT);
        return (
          <div key={day} className="heat-cell" style={{ background: `rgba(232,255,71,${alpha * 0.15})`, borderRadius: 10 }}>
            <div className="heat-day">{day}</div>
            {/* Bar height proportional to spending amount */}
            <div className="heat-bar" style={{
              height, background: `rgba(232,255,71,${alpha})`,
              // Glow effect for high-spending days
              boxShadow: pct > 0.6 ? `0 0 12px rgba(232,255,71,${pct * .4})` : 'none'
            }} />
            {/* Amount display with abbreviation (K, L, Cr) */}
            <div className="heat-val">₹{abbr(totals[i])}</div>
          </div>
        );
      })}
    </div>
  );
}
