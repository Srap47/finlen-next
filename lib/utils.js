/**
 * FINLENS - Utility Functions Library
 * 
 * File Purpose:
 *   Provides reusable utility functions for date manipulation, formatting, and data aggregation.
 *   Used throughout the application for consistent data processing.
 * 
 * Part of: Frontend - Utilities
 * 
 * Dependencies & Interactions:
 *   - No external dependencies (pure JavaScript)
 *   - Used by multiple components for data formatting and calculations
 *   - All functions are pure and deterministic
 */

/**
 * formatINR Function
 * 
 * Purpose: Format a number as Indian Rupees with comma separation
 * 
 * Features:
 *   - Adds ₹ symbol prefix
 *   - Uses Indian locale formatting (100000 → 1,00,000)
 *   - Handles negative numbers (uses absolute value)
 *   - No decimal places shown
 * 
 * Usage:
 *   formatINR(50000) → '₹50,000'
 *   formatINR(-5000) → '₹5,000'
 *   formatINR(1234567) → '₹12,34,567'
 * 
 * TWEAK NOTE:
 * - Modify { maximumFractionDigits: 0 } to show decimal places
 *   Example: { maximumFractionDigits: 2 } shows '₹50,000.00'
 * - Change 'en-IN' locale to different country if needed
 */
export function formatINR(n) {
  return '₹' + Math.abs(Number(n)).toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

/**
 * abbr Function
 * 
 * Purpose: Abbreviate large numbers using Indian numbering system
 * 
 * Features:
 *   - 1 Crore (Cr) = 10,000,000
 *   - 1 Lakh (L) = 100,000
 *   - 1 Thousand (K) = 1,000
 *   - Handles negative numbers (uses absolute value)
 * 
 * Usage:
 *   abbr(50000) → '50K'
 *   abbr(500000) → '5.0L'
 *   abbr(50000000) → '5.0Cr'
 * 
 * TWEAK NOTES:
 * - Modify the abbreviation suffixes (Cr, L, K) to different labels
 * - Change .toFixed() values to control decimal places (currently 1 for Cr/L, 0 for K)
 * - Adjust thresholds (1e7, 1e5, 1e3) if different abbreviation ranges needed
 */
export function abbr(n) {
  n = Math.abs(Number(n));
  if (n >= 1e7) return (n / 1e7).toFixed(1) + 'Cr';
  if (n >= 1e5) return (n / 1e5).toFixed(1) + 'L';
  if (n >= 1e3) return (n / 1e3).toFixed(0) + 'K';
  return n.toFixed(0);
}

/**
 * getMonthKey Function
 * 
 * Purpose: Get ISO month key (YYYY-MM format) relative to current month
 * 
 * Features:
 *   - Returns month in YYYY-MM format
 *   - offset = 0 → current month
 *   - offset = -1 → last month
 *   - offset = 1 → next month
 *   - Always sets day to 1st for consistent hashing
 * 
 * Usage:
 *   getMonthKey(0) → '2024-04' (current month)
 *   getMonthKey(-1) → '2024-03' (previous month)
 *   getMonthKey(-6) → '2023-10' (6 months ago)
 * 
 * TWEAK NOTE:
 * - The day is always set to 1st (via d.setDate(1))
 * - To change format, modify the slice(0, 7) to slice differently
 */
export function getMonthKey(offset = 0) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + offset);
  return d.toISOString().slice(0, 7);
}

/**
 * monthLabel Function
 * 
 * Purpose: Convert YYYY-MM month key to human-readable label
 * 
 * Features:
 *   - Shows abbreviated month and 2-digit year
 *   - Locale-based month names (English: Jan, Feb, etc.)
 * 
 * Usage:
 *   monthLabel('2024-04') → "Apr '24"
 *   monthLabel('2024-01') → "Jan '24"
 *   monthLabel('2023-12') → "Dec '23"
 * 
 * TWEAK NOTE:
 * - Change { month: 'short', year: '2-digit' } options to customize format
 * - Use { month: 'long' } for full month names: "January '24"
 * - Use { year: 'numeric' } for full year: "Apr 2024"
 */
export function monthLabel(key) {
  const [y, m] = key.split('-');
  return new Date(+y, +m - 1, 1).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}

/**
 * getLastNMonths Function
 * 
 * Purpose: Get an array of the last N month keys (oldest first)
 * 
 * Features:
 *   - Returns array of YYYY-MM strings
 *   - Oldest month is first, newest is last
 *   - Useful for charts and analytics over a period
 * 
 * Usage:
 *   getLastNMonths(3) → ['2024-01', '2024-02', '2024-03']
 *   getLastNMonths(6) → last 6 months, oldest to newest
 *   getLastNMonths(12) → last 12 months
 * 
 * TWEAK NOTE:
 * - Modify default parameter (n = 6) to change default period
 * - Change the range calculation (i - n + 1) to adjust sequence
 */
export function getLastNMonths(n = 6) {
  return Array.from({ length: n }, (_, i) => getMonthKey(i - n + 1));
}

/**
 * sumBy Function
 * 
 * Purpose: Calculate total amount for transactions of a specific type, optionally filtered by month
 * 
 * Features:
 *   - Filters by transaction type ('income' or 'expense')
 *   - Optional month filter (YYYY-MM format)
 *   - Sums all matching amounts
 *   - Returns 0 if no matching transactions
 * 
 * Usage:
 *   sumBy(txns, 'income') → total income all time
 *   sumBy(txns, 'expense') → total expenses all time
 *   sumBy(txns, 'income', '2024-04') → total income in April 2024
 *   sumBy(txns, 'expense', '2024-04') → total expenses in April 2024
 * 
 * TWEAK NOTE:
 * - Add additional filter parameters to filter by category or amount range
 * - Modify the reduce logic to calculate different metrics (average, count, etc.)
 */
export function sumBy(txns, type, monthKey = null) {
  return txns
    // Filter by type and optionally by month
    .filter(t => t.type === type && (monthKey ? t.date.startsWith(monthKey) : true))
    // Sum all amounts
    .reduce((s, t) => s + Number(t.amount), 0);
}

/**
 * groupByCategory Function
 * 
 * Purpose: Group and sum transactions by category
 * 
 * Features:
 *   - Filters by transaction type (default: 'expense')
 *   - Returns object with categories as keys and totals as values
 *   - Useful for category breakdown analytics
 * 
 * Usage:
 *   groupByCategory(txns, 'expense')
 *   → { Food: 5000, Transport: 2000, Shopping: 8000, ... }
 * 
 *   groupByCategory(txns, 'income')
 *   → { Salary: 60000, Freelance: 15000, ... }
 * 
 * TWEAK NOTE:
 * - Modify default type parameter to 'income' if analyzing income by category
 * - Enhance to return sorted results or additional metrics
 * - Add percentage calculations for category composition analysis
 */
export function groupByCategory(txns, type = 'expense') {
  const map = {};
  txns.filter(t => t.type === type).forEach(t => {
    map[t.cat] = (map[t.cat] || 0) + Number(t.amount);
  });
  return map;
}

/**
 * todayStr Function
 * 
 * Purpose: Get today's date as YYYY-MM-DD string
 * 
 * Features:
 *   - Returns date in ISO format (YYYY-MM-DD)
 *   - Useful as default date for forms
 *   - Always returns today's date in local timezone
 * 
 * Usage:
 *   todayStr() → '2024-04-03' (if today is April 3, 2024)
 *   Typically used in transaction forms as initial value
 * 
 * TWEAK NOTE:
 * - Use for setting default date in TxModal
 * - Could be modified to return yesterday/tomorrow if needed
 * - The slice(0, 10) extracts YYYY-MM-DD part from ISO string
 */
export function todayStr() {
  return new Date().toISOString().slice(0, 10);
}
