import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { customerService } from './services/customerService';
import BookingManagement from './BookingManagement.jsx';

const emptyForm = {
  customerName: '',
  email: '',
  phone: '',
  address: '',
  idProofType: '',
};

const proofTypes = ['Aadhaar', 'Passport', 'Driving Licence'];

function Icon({ name, size = 20 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    people: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></>,
    trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
  };

  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function CustomerManagement() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState('');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState('');

  async function loadCustomers() {
    setLoading(true);
    setPageError('');
    try {
      const result = await customerService.getAll();
      setCustomers(result.data || []);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();
    if (!searchTerm) return customers;
    return customers.filter((customer) => [
      customer.customerName,
      customer.email,
      customer.phone,
      customer.idProofType,
      customer.address,
    ].some((value) => value?.toLowerCase().includes(searchTerm)));
  }, [customers, query]);

  function updateForm(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId('');
  }

  function beginEdit(customer) {
    setEditingId(customer._id);
    setForm({
      customerName: customer.customerName || '',
      email: customer.email || '',
      phone: customer.phone || '',
      address: customer.address || '',
      idProofType: customer.idProofType || '',
    });
    document.getElementById('customer-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  async function submitForm(event) {
    event.preventDefault();
    setNotice(null);
    setSaving(true);
    try {
      const result = editingId
        ? await customerService.update(editingId, form)
        : await customerService.create(form);
      setNotice({ type: 'success', text: result.message || (editingId ? 'Customer updated.' : 'Customer registered.') });
      resetForm();
      await loadCustomers();
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  }

  async function deleteCustomer(customer) {
    const confirmed = window.confirm(`Delete ${customer.customerName} from the customer list?`);
    if (!confirmed) return;

    setNotice(null);
    try {
      const result = await customerService.remove(customer._id);
      setNotice({ type: 'success', text: result.message || 'Customer deleted.' });
      if (editingId === customer._id) resetForm();
      await loadCustomers();
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    }
  }

  return (
    <main className="page-content">
      <div className="page-heading">
        <div>
          <div className="eyebrow">DIRECTORY <span /> CUSTOMER RECORDS</div>
          <h1>Customers</h1>
          <p>Manage guest profiles and keep every detail in one place.</p>
        </div>
        <button className="button button-primary heading-action" type="button" onClick={() => document.getElementById('customer-name')?.focus()}>
          <Icon name="plus" size={18} /> Add customer
        </button>
      </div>

      {notice && (
        <div className={`notice notice-${notice.type}`} role="status">
          <span className="notice-icon"><Icon name={notice.type === 'success' ? 'check' : 'close'} size={17} /></span>
          <span>{notice.text}</span>
          <button type="button" className="notice-dismiss" aria-label="Dismiss message" onClick={() => setNotice(null)}><Icon name="close" size={16} /></button>
        </div>
      )}

      <div className="summary-row">
        <section className="summary-card">
          <div className="summary-icon"><Icon name="people" size={20} /></div>
          <div><p>Total customers</p><strong>{customers.length}</strong></div>
          <span className="summary-note">registered profiles</span>
        </section>
        <section className="summary-card summary-card-soft">
          <div className="summary-icon summary-icon-soft"><Icon name="check" size={20} /></div>
          <div><p>Customer records</p><strong>Up to date</strong></div>
          <span className="summary-note">managed securely</span>
        </section>
      </div>

      <div className="content-grid">
        <section className="panel form-panel" id="customer-form">
          <div className="panel-heading">
            <div className="panel-heading-icon"><Icon name={editingId ? 'edit' : 'plus'} size={19} /></div>
            <div>
              <h2>{editingId ? 'Update customer' : 'Register customer'}</h2>
              <p>{editingId ? 'Edit the guest profile details below.' : 'Add a new guest to your customer directory.'}</p>
            </div>
          </div>
          <form onSubmit={submitForm} className="customer-form">
            <label className="field field-wide" htmlFor="customer-name">
              <span>Full name <b>*</b></span>
              <input id="customer-name" name="customerName" value={form.customerName} onChange={updateForm} placeholder="e.g. Alex Morgan" autoComplete="name" minLength="1" required />
            </label>
            <label className="field" htmlFor="customer-email">
              <span>Email address <b>*</b></span>
              <input id="customer-email" name="email" type="email" value={form.email} onChange={updateForm} placeholder="alex@example.com" autoComplete="email" required />
            </label>
            <label className="field" htmlFor="customer-phone">
              <span>Phone number <b>*</b></span>
              <input id="customer-phone" name="phone" type="tel" value={form.phone} onChange={updateForm} placeholder="10-digit number" autoComplete="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength="10" title="Enter exactly 10 digits" required />
            </label>
            <label className="field field-wide" htmlFor="customer-address">
              <span>Address <b>*</b></span>
              <textarea id="customer-address" name="address" value={form.address} onChange={updateForm} placeholder="Street, city, postal code" autoComplete="street-address" rows="3" required />
            </label>
            <label className="field field-wide" htmlFor="customer-id-proof">
              <span>ID proof type <b>*</b></span>
              <select id="customer-id-proof" name="idProofType" value={form.idProofType} onChange={updateForm} required>
                <option value="" disabled>Select an identity document</option>
                {proofTypes.map((proofType) => <option key={proofType} value={proofType}>{proofType}</option>)}
              </select>
            </label>
            <div className="form-actions field-wide">
              {editingId && <button className="button button-secondary" type="button" onClick={resetForm}>Cancel</button>}
              <button className="button button-primary submit-button" type="submit" disabled={saving}>
                <Icon name={editingId ? 'check' : 'plus'} size={18} />
                {saving ? 'Saving…' : editingId ? 'Save changes' : 'Register customer'}
              </button>
            </div>
          </form>
          <p className="form-footnote"><span>*</span> All fields are required. Registration date is added automatically.</p>
        </section>

        <section className="panel list-panel">
          <div className="list-header">
            <div className="list-title">
              <div><h2>Customer directory</h2><p>Browse and manage registered guests</p></div>
              <span className="count-pill">{filteredCustomers.length} {filteredCustomers.length === 1 ? 'guest' : 'guests'}</span>
            </div>
            <label className="search-box">
              <Icon name="search" size={18} />
              <input aria-label="Search customers" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search customers..." />
              {query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')}><Icon name="close" size={15} /></button>}
            </label>
          </div>

          {pageError && (
            <div className="load-error" role="alert">
              <p>{pageError}</p>
              <button className="button button-secondary" type="button" onClick={loadCustomers}>Try again</button>
            </div>
          )}

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>ID proof</th>
                  <th>Registered</th>
                  <th className="actions-heading">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="5"><div className="table-state"><span className="spinner" /> Loading customers…</div></td></tr>
                ) : filteredCustomers.length === 0 ? (
                  <tr><td colSpan="5"><div className="empty-state"><div className="empty-icon"><Icon name="people" size={23} /></div><strong>{query ? 'No matching customers' : 'No customers yet'}</strong><span>{query ? 'Try another name, email or phone.' : 'Register your first customer using the form.'}</span></div></td></tr>
                ) : filteredCustomers.map((customer) => (
                  <tr key={customer._id}>
                    <td>
                      <div className="customer-identity">
                        <span className="avatar">{customer.customerName?.trim().charAt(0).toUpperCase() || '?'}</span>
                        <div className="customer-name-cell"><strong>{customer.customerName}</strong><span>{customer.address}</span></div>
                      </div>
                    </td>
                    <td><div className="contact-cell"><span>{customer.email}</span><span>{customer.phone}</span></div></td>
                    <td><span className="proof-badge">{customer.idProofType}</span></td>
                    <td className="date-cell">{customer.createdAt ? new Date(customer.createdAt).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-button edit-button" type="button" aria-label={`Edit ${customer.customerName}`} title="Edit customer" onClick={() => beginEdit(customer)}><Icon name="edit" size={17} /></button>
                        <button className="icon-button delete-button" type="button" aria-label={`Delete ${customer.customerName}`} title="Delete customer" onClick={() => deleteCustomer(customer)}><Icon name="trash" size={17} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-footer"><span>Showing {filteredCustomers.length} of {customers.length} customers</span><button type="button" className="refresh-button" onClick={loadCustomers} disabled={loading}>Refresh list <Icon name="arrow" size={14} /></button></div>
        </section>
      </div>
      <footer className="page-footer"><span>Staywell customer management</span><span>Guest records <i /> Private &amp; secure</span></footer>
    </main>
  );
}

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" type="button" onClick={() => navigate('/customers')} aria-label="Staywell home">
          <span className="brand-mark"><span /></span>
          <span className="brand-name">staywell<small>HOTEL MANAGEMENT</small></span>
        </button>
        <div className="sidebar-section-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <Link className={`nav-link ${currentPath.startsWith('/customers') ? 'active' : ''}`} to="/customers">
            <Icon name="people" size={19} /><span>Customers</span><span className="nav-arrow">›</span>
          </Link>
          <Link className={`nav-link ${currentPath.startsWith('/bookings') ? 'active' : ''}`} to="/bookings">
            <Icon name="grid" size={19} /><span>Bookings</span><span className="nav-arrow">›</span>
          </Link>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-dot" /><strong>{currentPath.startsWith('/bookings') ? 'Module 03' : 'Module 02'}</strong><span>{currentPath.startsWith('/bookings') ? 'Booking management' : 'Customer management'}</span><div className="help-line" /></div>
          <div className="user-profile"><div className="user-avatar">SW</div><div><strong>Staywell Admin</strong><span>Workspace owner</span></div><button type="button" className="profile-menu" aria-label="Account options">···</button></div>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{currentPath.startsWith('/bookings') ? 'Bookings' : 'Customers'}</strong></div>
          <div className="topbar-right"><span className="system-status"><i /> System operational</span><span className="topbar-divider" /><span className="topbar-date">{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span><span className="topbar-avatar">SW</span></div>
        </header>
        <Routes>
          <Route path="/" element={<Navigate to="/customers" replace />} />
          <Route path="/customers" element={<CustomerManagement />} />
          <Route path="/bookings" element={<BookingManagement />} />
          <Route path="*" element={<Navigate to="/customers" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
