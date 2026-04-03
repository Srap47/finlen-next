/**
 * FINLENS - Application Context & State Management
 * 
 * File Purpose:
 *   Provides global application state (transactions, theme, user role) to all components.
 *   Handles persistent storage of transactions and preferences in localStorage.
 *   Manages transaction CRUD operations and notification system.
 * 
 * Part of: Frontend - State Management & Context
 * 
 * Dependencies & Interactions:
 *   - Used by all components via useApp() hook
 *   - Manages transactions data, theme preference, user role, and notifications
 *   - Persists data to browser localStorage for persistence across sessions
 *   - Generates seed data on first load for demo purposes
 * 
 * How it Works:
 *   - AppProvider wraps the entire app in RootLayout
 *   - useApp() hook provides access to context from any component
 *   - All transaction changes are synced to localStorage automatically
 *   - Toast notifications auto-dismiss after 3.2 seconds
 */

'use client';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';

/**
 * SEED DATA & CONFIGURATION
 * 
 * These values control the sample transactions generated on first app load.
 * Modify them to change demo data categories, descriptions, and colors.
 */

// TWEAK NOTE:
// Modify these arrays to add/remove transaction categories.
// Will affect the category selection dropdown in the transaction form.
const EXPENSE_CATS = ['Food','Transport','Health','Shopping','Rent','Utility','Entertainment','Other'];
const ALL_CATS = [...EXPENSE_CATS, 'Salary', 'Freelance'];

// TWEAK NOTE:
// Modify these descriptions to change sample transaction descriptions shown in demo data.
// These are randomly selected when generating seed transactions.
const DESCS = {
  Food:          ['Swiggy Delivery','Zomato Order','DMart Groceries','Cafe Latte','Restaurant Dinner','BigBasket','Street Food','Blinkit Order'],
  Transport:     ['Uber Ride','Ola Cab','Metro Recharge','Petrol Fill','Auto Fare','Rapido Bike','Railway Ticket','Bus Pass'],
  Health:        ['Apollo Pharmacy','Doctor Visit','Lab Tests','Gym Membership','Eye Checkup','Dental Visit','Medicine','Health Insurance'],
  Shopping:      ['Amazon Order','Flipkart Purchase','Myntra Clothes','Decathlon Gear','Electronics Buy','Nykaa Order','Reliance Trends'],
  Salary:        ['Monthly Salary','Salary Credit'],
  Rent:          ['House Rent','Flat Rent'],
  Utility:       ['Electricity Bill','Internet Bill','Water Bill','Mobile Recharge','Gas Cylinder','BESCOM Bill'],
  Freelance:     ['Freelance Project','Client Payment','Design Work','Consulting Fee','Side Project'],
  Entertainment: ['Netflix Subscription','Spotify Premium','Movie Tickets','Gaming Purchase','BookMyShow','Amazon Prime'],
  Other:         ['ATM Withdrawal','Bank Charges','Miscellaneous','Gift Purchase'],
};

// TWEAK NOTE:
// Modify these hex colors to change the visual appearance of category chips and charts.
// Colors affect both category badges in the UI and chart visualizations.
const CAT_COLORS = {
  Food:'#f1fa8c', Transport:'#00e5ff', Health:'#3dffa0',
  Shopping:'#bd93f9', Salary:'#3dffa0', Rent:'#ff5c7a',
  Utility:'#00e5ff', Freelance:'#ff9f47', Entertainment:'#bd93f9', Other:'#7a95b8',
};

/**
 * Utility Functions for Seed Data Generation
 */

// Return random integer between a and b (inclusive)
function rnd(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }

// Pad number with leading zero to 2 digits
function pad2(n) { return String(n).padStart(2, '0'); }

// Format date as YYYY-MM-DD string
function mkDate(y, m, d) { return `${y}-${pad2(m + 1)}-${pad2(d)}`; }

/**
 * seedTransactions() Function
 * 
 * Purpose: Generates 6 months of realistic demo transaction data on first app load
 * 
 * TWEAK NOTES:
 * - Modify rnd(72000, 82000) to change monthly salary range
 * - Modify 0.45 to change probability of freelance income (45% chance currently)
 * - Modify rnd(8000, 24000) to change freelance income range
 * - Modify rnd(9, 15) to change number of expenses per month
 * - Modify rnd(150, 9800) to change expense amount range
 */
function seedTransactions() {
  const now = new Date();
  const txns = [];
  let id = 1;
  
  // Generate data for last 6 months
  for (let back = 5; back >= 0; back--) {
    const d = new Date(now.getFullYear(), now.getMonth() - back, 1);
    const yr = d.getFullYear(), mo = d.getMonth();
    
    // Add salary income at start of each month
    txns.push({ id: id++, date: mkDate(yr, mo, 1), desc: 'Monthly Salary', cat: 'Salary', type: 'income', amount: rnd(72000, 82000) });
    
    // Add freelance income with 45% probability per month
    if (Math.random() > .45) {
      const dList = DESCS.Freelance;
      txns.push({ id: id++, date: mkDate(yr, mo, rnd(10, 20)), desc: dList[rnd(0, dList.length - 1)], cat: 'Freelance', type: 'income', amount: rnd(8000, 24000) });
    }
    
    // Add random expenses scattered throughout month
    const count = rnd(9, 15);
    for (let i = 0; i < count; i++) {
      const cat = EXPENSE_CATS[rnd(0, EXPENSE_CATS.length - 1)];
      const dList = DESCS[cat];
      txns.push({ id: id++, date: mkDate(yr, mo, rnd(1, 28)), desc: dList[rnd(0, dList.length - 1)], cat, type: 'expense', amount: rnd(150, 9800) });
    }
  }
  
  // Sort by date, newest first
  return txns.sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Context Setup
 */

const AppContext = createContext(null);

/**
 * AppProvider Component
 * 
 * Purpose: Wraps the entire app to provide global state access
 * Handles hydration from localStorage, persistence of changes, and theme management
 */
export function AppProvider({ children }) {
  // TWEAK NOTE:
  // These state variables control the app-wide data. Modify initial values to change defaults.
  // - txns: Array of transaction objects
  // - role: 'admin' (can edit) or 'viewer' (read-only)
  // - theme: 'dark' or 'light' - stored in localStorage and applied to document
  // - toasts: Array of notification messages to display
  // - hydrated: Flag to prevent hydration mismatches between server and client
  const [txns,   setTxns]   = useState([]);
  const [role,   setRole]   = useState('admin');
  const [theme,  setTheme]  = useState('dark');
  const [toasts, setToasts] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  /**
   * useEffect: Hydrate data from localStorage on mount
   * 
   * Purpose: Load persisted transactions and theme from browser storage
   * Falls back to seed data if localStorage is empty
   */
  useEffect(() => {
    try {
      const saved = localStorage.getItem('finlens_txns');
      setTxns(saved ? JSON.parse(saved) : seedTransactions());
      const savedTheme = localStorage.getItem('finlens_theme') || 'dark';
      setTheme(savedTheme);
    } catch {
      // If localStorage is unavailable, use seed data
      setTxns(seedTransactions());
    }
    setHydrated(true);
  }, []);

  /**
   * useEffect: Persist transactions to localStorage whenever txns changes
   * 
   * TWEAK NOTE:
   * - Modify 'finlens_txns' key name to change localStorage key
   * - Only saves after hydration to avoid overwriting saved data
   */
  useEffect(() => {
    if (hydrated) {
      try { localStorage.setItem('finlens_txns', JSON.stringify(txns)); } catch {}
    }
  }, [txns, hydrated]);

  /**
   * useEffect: Persist and apply theme to document
   * 
   * Purpose: Saves theme preference and applies it via data attribute for CSS
   * 
   * TWEAK NOTE:
   * - Modify 'finlens_theme' key name to change localStorage key
   * - Modify 'data-theme' attribute if CSS selectors are different
   */
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('finlens_theme', theme); } catch {}
  }, [theme]);

  /**
   * addToast Function
   * 
   * Purpose: Displays a notification message that auto-dismisses after 3.2 seconds
   * 
   * TWEAK NOTE:
   * - Modify 3200 to change toast auto-dismiss timeout (milliseconds)
   * - Change type parameter to 'success', 'error', 'warning', 'info' for styling
   */
  const addToast = useCallback((msg, type = '') => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200);
  }, []);

  /**
   * addTx Function
   * 
   * Purpose: Adds a new transaction to the list and persists to localStorage
   * Sorts transactions by date (newest first)
   * Shows success toast notification
   */
  const addTx = useCallback((tx) => {
    const newTx = { ...tx, id: Date.now() + Math.random(), amount: Number(tx.amount) };
    setTxns(prev => [newTx, ...prev].sort((a, b) => b.date.localeCompare(a.date)));
    addToast('Transaction added', 'success');
  }, [addToast]);

  /**
   * updateTx Function
   * 
   * Purpose: Updates an existing transaction by ID and re-sorts by date
   */
  const updateTx = useCallback((tx) => {
    setTxns(prev => prev.map(t => t.id === tx.id ? { ...tx, amount: Number(tx.amount) } : t)
      .sort((a, b) => b.date.localeCompare(a.date)));
    addToast('Transaction updated', 'success');
  }, [addToast]);

  /**
   * deleteTx Function
   * 
   * Purpose: Removes a transaction by ID from the list
   */
  const deleteTx = useCallback((id) => {
    setTxns(prev => prev.filter(t => t.id !== id));
    addToast('Transaction deleted');
  }, [addToast]);

  /**
   * toggleTheme Function
   * 
   * Purpose: Switches between dark and light theme
   * 
   * TWEAK NOTE:
   * - Modify the string values to support additional theme options
   */
  const toggleTheme = useCallback(() => {
    setTheme(t => t === 'dark' ? 'light' : 'dark');
  }, []);

  /**
   * exportCSV Function
   * 
   * Purpose: Downloads all transactions as a CSV file for external use
   * 
   * TWEAK NOTE:
   * - Modify 'finlens_transactions.csv' to change the downloaded filename
   * - Modify rows.push() to add/remove columns in the CSV export
   */
  const exportCSV = useCallback(() => {
    const rows = [['Date','Description','Category','Type','Amount']];
    txns.forEach(t => rows.push([t.date, t.desc, t.cat, t.type, t.amount]));
    const csv = rows.map(r => r.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = 'finlens_transactions.csv';
    a.click();
    addToast('Exported as CSV', 'success');
  }, [txns, addToast]);

  return (
    <AppContext.Provider value={{
      // State values provided to consuming components
      txns, hydrated,
      role, setRole,
      theme, toggleTheme,
      toasts,
      // Transaction management functions
      addTx, updateTx, deleteTx,
      // Notification function
      addToast, exportCSV,
      // Configuration data
      CAT_COLORS, ALL_CATS,
    }}>
      {children}
    </AppContext.Provider>
  );
}

/**
 * useApp Hook
 * 
 * Purpose: Custom hook to access app context from any component
 * 
 * Usage: const { txns, addTx, theme } = useApp();
 * 
 * Throws error if used outside AppProvider
 */
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}
