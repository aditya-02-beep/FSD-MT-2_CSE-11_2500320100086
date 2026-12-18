import { useEffect, useMemo, useState } from 'react';
import { bookingService } from './services/bookingService';
import './booking.css';

const initialForm = {
  customerId: '',
  roomId: '',
  checkInDate: '',
  checkOutDate: '',
  numberOfGuests: '1',
};

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function BookingManagement() {
  const [customers, setCustomers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [customerFilter, setCustomerFilter] = useState('');
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState('');

  async function loadBookings(customerId = customerFilter) {
    setLoading(true);
    setPageError('');
    try {
      const result = customerId
        ? await bookingService.getByCustomer(customerId)
        : await bookingService.getAll();
      setBookings(result.data || []);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function loadOptions() {
      try {
        const [customerResult, roomResult] = await Promise.all([
          bookingService.getCustomers(),
          bookingService.getRooms(),
        ]);
        setCustomers(customerResult.data || []);
        setRooms(roomResult.data || []);
      } catch (error) {
        setNotice({ type: 'error', text: `Could not load customers or rooms: ${error.message}` });
      }
    }

    loadOptions();
    loadBookings('');
  }, []);

  const selectedRoom = rooms.find((room) => room._id === form.roomId);
  const estimatedTotal = useMemo(() => {
    if (!selectedRoom || !form.checkInDate || !form.checkOutDate) return 0;
    const checkIn = new Date(`${form.checkInDate}T00:00:00Z`);
    const checkOut = new Date(`${form.checkOutDate}T00:00:00Z`);
    const nights = Math.round((checkOut - checkIn) / 86400000);
    return nights > 0 ? nights * Number(selectedRoom.pricePerNight) : 0;
  }, [selectedRoom, form.checkInDate, form.checkOutDate]);

  function updateForm(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submitBooking(event) {
    event.preventDefault();
    setNotice(null);
    setSaving(true);
    try {
      const result = await bookingService.create({
        customerId: form.customerId,
        roomId: form.roomId,
        checkInDate: form.checkInDate,
        checkOutDate: form.checkOutDate,
        numberOfGuests: Number(form.numberOfGuests),
      });
      setNotice({ type: 'success', text: result.message || 'Booking created successfully.' });
      setForm(initialForm);
      setCustomerFilter('');
      await loadBookings('');
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  }

  async function applyCustomerFilter(event) {
    const customerId = event.target.value;
    setCustomerFilter(customerId);
    setNotice(null);
    await loadBookings(customerId);
  }

  async function cancelBooking(booking) {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    setNotice(null);
    try {
      const result = await bookingService.cancel(booking._id);
      setNotice({ type: 'success', text: result.message || 'Booking cancelled successfully.' });
      await loadBookings(customerFilter);
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    }
  }

  function resetFilter() {
    setCustomerFilter('');
    setNotice(null);
    loadBookings('');
  }

  return (
    <main className="page-content booking-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">RESERVATIONS <span /> BOOKING RECORDS</div>
          <h1>Bookings</h1>
          <p>Plan stays, track reservations and keep availability organized.</p>
        </div>
        <button className="button button-primary heading-action" type="button" onClick={() => document.getElementById('booking-customer')?.focus()}>
          <span className="booking-plus">＋</span> New booking
        </button>
      </div>

      {notice && (
        <div className={`notice notice-${notice.type}`} role="status">
          <span className="notice-icon">{notice.type === 'success' ? '✓' : '!'}</span>
          <span>{notice.text}</span>
          <button type="button" className="notice-dismiss" aria-label="Dismiss message" onClick={() => setNotice(null)}>×</button>
        </div>
      )}

      <div className="booking-stats">
        <section className="summary-card">
          <div className="booking-stat-icon">▤</div>
          <div><p>All bookings</p><strong>{bookings.length}</strong></div>
          <span className="summary-note">in current view</span>
        </section>
        <section className="summary-card summary-card-soft">
          <div className="booking-stat-icon booking-stat-icon-green">✓</div>
          <div><p>Confirmed</p><strong>{bookings.filter((booking) => booking.bookingStatus === 'Confirmed').length}</strong></div>
          <span className="summary-note">active reservations</span>
        </section>
      </div>

      <div className="booking-layout">
        <section className="panel booking-form-panel" id="booking-form">
          <div className="panel-heading">
            <div className="panel-heading-icon">＋</div>
            <div><h2>Create a booking</h2><p>Choose the guest, room and dates for their stay.</p></div>
          </div>
          <form className="customer-form booking-form" onSubmit={submitBooking}>
            <label className="field field-wide" htmlFor="booking-customer">
              <span>Customer <b>*</b></span>
              <select id="booking-customer" name="customerId" value={form.customerId} onChange={updateForm} required>
                <option value="" disabled>Select a customer</option>
                {customers.map((customer) => <option key={customer._id} value={customer._id}>{customer.customerName} · {customer.email}</option>)}
              </select>
            </label>
            <label className="field field-wide" htmlFor="booking-room">
              <span>Room <b>*</b></span>
              <select id="booking-room" name="roomId" value={form.roomId} onChange={updateForm} required>
                <option value="" disabled>Select an available room</option>
                {rooms.map((room) => (
                  <option key={room._id} value={room._id} disabled={room.status !== 'Available'}>
                    Room {room.roomNumber} · {room.roomType} · ${Number(room.pricePerNight).toFixed(2)}/night{room.status !== 'Available' ? ' · Maintenance' : ''}
                  </option>
                ))}
              </select>
            </label>
            <label className="field" htmlFor="booking-check-in">
              <span>Check-in <b>*</b></span>
              <input id="booking-check-in" name="checkInDate" type="date" min={localDateString()} value={form.checkInDate} onChange={updateForm} required />
            </label>
            <label className="field" htmlFor="booking-check-out">
              <span>Check-out <b>*</b></span>
              <input id="booking-check-out" name="checkOutDate" type="date" min={form.checkInDate || localDateString()} value={form.checkOutDate} onChange={updateForm} required />
            </label>
            <label className="field field-wide" htmlFor="booking-guests">
              <span>Number of guests <b>*</b></span>
              <input id="booking-guests" name="numberOfGuests" type="number" min="1" max={selectedRoom?.capacity || undefined} step="1" value={form.numberOfGuests} onChange={updateForm} required />
              {selectedRoom?.capacity && <small className="field-hint">Maximum capacity: {selectedRoom.capacity} guests</small>}
            </label>
            <div className="estimate-card field-wide">
              <div><span>Estimated total</span><small>{selectedRoom && form.checkInDate && form.checkOutDate && estimatedTotal > 0 ? `${Math.round((new Date(`${form.checkOutDate}T00:00:00Z`) - new Date(`${form.checkInDate}T00:00:00Z`)) / 86400000)} nights × $${Number(selectedRoom.pricePerNight).toFixed(2)}` : 'Select room and dates to calculate'}</small></div>
              <strong>${estimatedTotal.toFixed(2)}</strong>
            </div>
            <div className="form-actions field-wide">
              <button className="button button-primary submit-button" type="submit" disabled={saving || customers.length === 0 || rooms.length === 0}>
                {saving ? 'Creating…' : 'Confirm booking'} <span>→</span>
              </button>
            </div>
          </form>
          <p className="form-footnote"><span>*</span> Total is calculated from the selected room rate.</p>
        </section>

        <section className="panel booking-list-panel">
          <div className="list-header">
            <div className="booking-list-title">
              <div><h2>Booking directory</h2><p>Review and manage current reservations</p></div>
              <span className="count-pill">{bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'}</span>
            </div>
            <div className="booking-toolbar">
              <label className="booking-filter" htmlFor="booking-customer-filter">
                <span>View bookings by customer</span>
                <select id="booking-customer-filter" value={customerFilter} onChange={applyCustomerFilter}>
                  <option value="">All customers</option>
                  {customers.map((customer) => <option key={customer._id} value={customer._id}>{customer.customerName}</option>)}
                </select>
              </label>
              {customerFilter && <button className="button button-secondary clear-filter" type="button" onClick={resetFilter}>Clear filter</button>}
            </div>
          </div>

          {pageError && <div className="load-error" role="alert"><p>{pageError}</p><button className="button button-secondary" type="button" onClick={() => loadBookings(customerFilter)}>Try again</button></div>}

          <div className="table-wrap">
            <table className="booking-table">
              <thead><tr><th>Customer</th><th>Room</th><th>Stay dates</th><th>Guests</th><th>Total</th><th>Status</th><th>Booked on</th><th>Action</th></tr></thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="8"><div className="table-state"><span className="spinner" /> Loading bookings…</div></td></tr>
                ) : bookings.length === 0 ? (
                  <tr><td colSpan="8"><div className="empty-state"><div className="empty-icon">▤</div><strong>{customerFilter ? 'No bookings for this customer' : 'No bookings yet'}</strong><span>{customerFilter ? 'Choose another customer or view all bookings.' : 'Create the first booking using the form.'}</span></div></td></tr>
                ) : bookings.map((booking) => (
                  <tr key={booking._id}>
                    <td><div className="booking-customer-cell"><strong>{booking.customerId?.customerName || 'Customer removed'}</strong><span>{booking.customerId?.email || '—'}</span></div></td>
                    <td><div className="booking-room-cell"><strong>{booking.roomId ? `Room ${booking.roomId.roomNumber}` : 'Room removed'}</strong><span>{booking.roomId?.roomType || '—'}</span></div></td>
                    <td><div className="booking-dates-cell"><span>{formatDate(booking.checkInDate)}</span><i>→</i><span>{formatDate(booking.checkOutDate)}</span></div></td>
                    <td>{booking.numberOfGuests}</td>
                    <td className="booking-amount">${Number(booking.totalAmount).toFixed(2)}</td>
                    <td><span className={`booking-status ${booking.bookingStatus === 'Confirmed' ? 'status-confirmed' : 'status-cancelled'}`}><i />{booking.bookingStatus}</span></td>
                    <td className="date-cell">{formatDate(booking.bookingDate)}</td>
                    <td><button className="cancel-booking" type="button" disabled={booking.bookingStatus === 'Cancelled'} onClick={() => cancelBooking(booking)}>Cancel</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-footer"><span>Showing {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'}</span><button type="button" className="refresh-button" onClick={() => loadBookings(customerFilter)} disabled={loading}>Refresh list <span>↗</span></button></div>
        </section>
      </div>
      <footer className="page-footer"><span>Staywell booking management</span><span>Reservations <i /> Availability checked automatically</span></footer>
    </main>
  );
}

export default BookingManagement;
