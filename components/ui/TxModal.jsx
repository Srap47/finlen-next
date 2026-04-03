/**
 * FINLENS - Transaction Modal Component
 * 
 * File Purpose:
 *   Modal form for adding or editing transactions.
 *   Provides fields for: description, amount, date, type (income/expense), category
 * 
 * Part of: Frontend - UI Forms
 * 
 * Dependencies & Interactions:
 *   - Gets addTx and updateTx functions from AppContext
 *   - Receives optional initial data for edit mode
 *   - onClose callback to dismiss the modal
 *   - Form validation for required fields and valid amounts
 * 
 * How it Works:
 *   - If initial prop exists: modal is in edit mode
 *   - If no initial prop: modal is in add mode
 *   - Validates all fields before saving
 *   - Resets error messages when user interacts with form
 *   - Clicking outside modal (on overlay) closes it
 */

'use client';
import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { todayStr } from '@/lib/utils';

// TWEAK NOTE:
// Modify this array to add/remove transaction categories available in the form.
// Must match the categories used in AppContext.jsx EXPENSE_CATS + income categories.
const ALL_CATS = [
  'Food','Transport','Health','Shopping','Salary',
  'Rent','Utility','Freelance','Entertainment','Other',
];

export default function TxModal({ initial, onClose }) {
  const { addTx, updateTx } = useApp();
  
  // Determine if this is edit mode (initial data provided) or add mode
  const isEdit = Boolean(initial?.id);

  // TWEAK NOTE:
  // Modify the default form values to change what users see when adding a new transaction.
  // Change 'expense' to 'income' to make income the default type.
  const [form, setForm] = useState(initial ?? {
    desc: '', amount: '', date: todayStr(), type: 'expense', cat: 'Food',
  });
  const [error, setError] = useState('');

  /**
   * set Function (shorthand state updater)
   * 
   * Purpose: Updates a single form field and clears any previous error
   */
  function set(k, v) { setForm(f => ({ ...f, [k]: v })); setError(''); }

  /**
   * save Function
   * 
   * Purpose: Validates form and saves transaction (add or update)
   * 
   * Validations:
   *   - Description is required and not empty/whitespace
   *   - Amount must be a valid number greater than 0
   *   - Date must be provided
   * 
   * TWEAK NOTES:
   * - Modify validation messages to change error text
   * - Add additional validations (max amount, date range, etc.)
   * - Change error display logic if needed
   */
  function save() {
    if (!form.desc.trim())    return setError('Description is required.');
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0)
      return setError('Enter a valid amount.');
    if (!form.date)           return setError('Date is required.');
    
    // Call appropriate function based on mode
    isEdit ? updateTx(form) : addTx(form);
    onClose();
  }

  return (
    // Overlay: clicking outside modal closes it
    <div className="overlay" onClick={e => { if (e.target.classList.contains('overlay')) onClose(); }}>
      <div className="modal">
        {/* Modal header with title and close button */}
        <div className="modal-head">
          <div className="modal-title">{isEdit ? 'Edit' : 'Add'} Transaction</div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        {/* Modal form body */}
        <div className="modal-body">
          {/* Description field - full width */}
          <div className="form-row">
            <label className="form-label">Description</label>
            <input
              className="form-input"
              placeholder="e.g. Grocery shopping"
              value={form.desc}
              onChange={e => set('desc', e.target.value)}
            />
          </div>

          {/* Two-column row: Amount and Date */}
          <div className="form-grid">
            <div className="form-row">
              <label className="form-label">Amount (₹)</label>
              {/* TWEAK NOTE: Modify min, max, step attributes to control allowed amounts */}
              <input
                className="form-input"
                type="number" min="1" step="1" placeholder="0"
                value={form.amount}
                onChange={e => set('amount', e.target.value)}
              />
            </div>
            <div className="form-row">
              <label className="form-label">Date</label>
              <input
                className="form-input"
                type="date"
                value={form.date}
                onChange={e => set('date', e.target.value)}
              />
            </div>
          </div>

          {/* Two-column row: Type and Category dropdowns */}
          <div className="form-grid">
            <div className="form-row">
              <label className="form-label">Type</label>
              {/* TWEAK NOTE: Add more transaction types by adding <option> elements */}
              <select className="form-select" value={form.type} onChange={e => set('type', e.target.value)}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
            <div className="form-row">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.cat} onChange={e => set('cat', e.target.value)}>
                {ALL_CATS.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Error message display */}
          {error && (
            <div style={{ color: 'var(--red)', fontSize: 12, marginTop: 4 }}>{error}</div>
          )}
        </div>

        {/* Modal footer with action buttons */}
        <div className="modal-foot">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={save}>
            {isEdit ? 'Save Changes' : 'Add Transaction'}
          </button>
        </div>
      </div>
    </div>
  );
}
