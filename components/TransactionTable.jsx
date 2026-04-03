/**
 * FINLENS - Transaction Table Component
 * 
 * File Purpose:
 *   Displays all transactions in a filterable, sortable, paginated table.
 *   Allows searching, filtering by type and category, sorting, and editing/deleting.
 * 
 * Part of: Frontend - Transactions Page
 * 
 * Dependencies & Interactions:
 *   - Gets transaction data, user role, and delete function from AppContext
 *   - Uses TxModal component for adding/editing transactions
 *   - Uses formatINR() utility for currency formatting
 *   - Only admins can see edit/delete actions
 * 
 * How it Works:
 *   - Manages search, filter, sort, pagination state
 *   - Dynamically extracts unique categories from transactions
 *   - Filters and sorts transactions in useMemo for performance
 *   - Displays smart pagination buttons with ellipsis for large result sets
 */

'use client';
import { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { formatINR } from '@/lib/utils';
import TxModal from '@/components/ui/TxModal';

// TWEAK NOTE:
// Modify this value to change how many transactions are shown per page.
// Larger values = less pagination, smaller values = more pages
const PAGE_SIZE = 10;

/**
 * SortIcon Component
 * 
 * Purpose: Displays sort direction indicator (↑ ↓ ↕) for table headers
 */
function SortIcon({ field, sort }) {
  const active = sort.field === field;
  return (
    <span className={`sort-icon ${active ? 'active' : ''}`}>
      {active ? (sort.dir === 'asc' ? '↑' : '↓') : '↕'}
    </span>
  );
}

export default function TransactionTable({ showAdd, onAddClose }) {
  const { txns, role, deleteTx } = useApp();
  const isAdmin = role === 'admin';

  // TWEAK NOTE:
  // Modify these state fields to track additional filters (date range, amount range, etc.)
  const [search,  setSearch]  = useState('');
  const [typeF,   setTypeF]   = useState('');
  const [catF,    setCatF]    = useState('');
  const [sort,    setSort]    = useState({ field: 'date', dir: 'desc' });
  const [page,    setPage]    = useState(1);
  const [editTx,  setEditTx]  = useState(null);

  // Dynamically get unique categories from transactions
  const cats = useMemo(() => [...new Set(txns.map(t => t.cat))].sort(), [txns]);

  /**
   * Filtered, Sorted, and Paginated Transactions
   * 
   * TWEAK NOTES:
   * - Modify filter conditions to add date range, amount range, or other filters
   * - Change sort.field === 'date' to support additional sortable columns
   * - Adjust comparison logic (a > vb ? 1 : -1) for different sort orders
   */
  const filtered = useMemo(() => {
    let r = [...txns];
    
    // Search filter: match description or category
    if (search) {
      const q = search.toLowerCase();
      r = r.filter(t => t.desc.toLowerCase().includes(q) || t.cat.toLowerCase().includes(q));
    }
    
    // Type filter: income or expense
    if (typeF) r = r.filter(t => t.type === typeF);
    
    // Category filter
    if (catF)  r = r.filter(t => t.cat === catF);
    
    // Sort by selected field and direction
    r.sort((a, b) => {
      const va = sort.field === 'date' ? a.date : a.amount;
      const vb = sort.field === 'date' ? b.date : b.amount;
      return sort.dir === 'asc' ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
    });
    return r;
  }, [txns, search, typeF, catF, sort]);

  // Pagination calculations
  const totalPages  = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const slice       = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  /**
   * toggleSort Function
   * 
   * Purpose: Toggle sort direction or switch to new field
   */
  function toggleSort(field) {
    setSort(s => s.field === field ? { field, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { field, dir: 'desc' });
    setPage(1);
  }
  
  // Helper functions: reset page to 1 when filters change
  function handleSearch(v) { setSearch(v); setPage(1); }
  function handleTypeF(v)  { setTypeF(v);  setPage(1); }
  function handleCatF(v)   { setCatF(v);   setPage(1); }

  /**
   * pagButtons Function
   * 
   * Purpose: Generate smart pagination button labels
   * Shows first page, current page, last page, and ellipsis for gaps
   * Example: [1, '…', 5, 6, 7, '…', 10]
   */
  function pagButtons() {
    const btns = [];
    const add = (p) => btns.push(p);
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= 1) { add(i); }
      else if (Math.abs(i - currentPage) === 2) { add('…'); }
    }
    return [...new Set(btns)];
  }

  return (
    <>
      {/* Add modal (triggered from Topbar) */}
      {showAdd && <TxModal onClose={onAddClose} />}

      {/* Edit modal */}
      {editTx && <TxModal initial={editTx} onClose={() => setEditTx(null)} />}

      <div className="panel animate-up">
        <div className="panel-head">
          <div>
            <div className="panel-title">All Transactions</div>
            <div className="panel-sub">{filtered.length} entries</div>
          </div>
        </div>
        <div className="panel-body">
          {/* Toolbar */}
          <div className="tx-toolbar">
            <div className="search-wrap">
              <span className="search-icon">⌕</span>
              <input
                placeholder="Search by description or category…"
                value={search}
                onChange={e => handleSearch(e.target.value)}
              />
            </div>
            <select className="filter-select" value={typeF} onChange={e => handleTypeF(e.target.value)}>
              <option value="">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <select className="filter-select" value={catF} onChange={e => handleCatF(e.target.value)}>
              <option value="">All Categories</option>
              {cats.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          {/* Table */}
          <div className="table-wrap">
            <table className="tx-table">
              <thead>
                <tr>
                  <th onClick={() => toggleSort('date')}>
                    Date <SortIcon field="date" sort={sort} />
                  </th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th onClick={() => toggleSort('amount')}>
                    Amount <SortIcon field="amount" sort={sort} />
                  </th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {slice.map(t => (
                  <tr key={t.id}>
                    <td className="td-date">{t.date}</td>
                    <td className="td-desc">{t.desc}</td>
                    <td>
                      <span className={`chip chip-${t.cat}`}>{t.cat}</span>
                    </td>
                    <td>
                      <span className={`type-pill pill-${t.type}`}>{t.type}</span>
                    </td>
                    <td className={`td-amt ${t.type === 'income' ? 'text-green' : 'text-red'}`}>
                      {t.type === 'income' ? '+' : '-'}{formatINR(t.amount)}
                    </td>
                    {isAdmin && (
                      <td>
                        <div className="row-actions">
                          <button className="tbl-btn" onClick={() => setEditTx(t)} title="Edit">✎</button>
                          <button className="tbl-btn del" onClick={() => { if (confirm('Delete this transaction?')) deleteTx(t.id); }} title="Delete">✕</button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>

            {!slice.length && (
              <div className="empty-state">
                <div className="empty-icon">◈</div>
                <div className="empty-title">No transactions found</div>
                <div className="empty-sub">Try adjusting your search or filters</div>
              </div>
            )}
          </div>

          {/* Pagination */}
          <div className="pagination">
            <span>
              Showing {filtered.length > 0 ? (currentPage - 1) * PAGE_SIZE + 1 : 0}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}
            </span>
            <div className="pag-buttons">
              <button className="pag-btn" disabled={currentPage === 1} onClick={() => setPage(p => p - 1)}>‹</button>
              {pagButtons().map((p, i) =>
                p === '…'
                  ? <span key={`e${i}`} className="pag-ellipsis">…</span>
                  : <button key={p} className={`pag-btn ${p === currentPage ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
              )}
              <button className="pag-btn" disabled={currentPage === totalPages} onClick={() => setPage(p => p + 1)}>›</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
