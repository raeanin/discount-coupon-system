
import { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  TicketPercent,
  Tag,
  DollarSign,
  CheckCircle,
  X,
  LayoutDashboard,
  CalendarDays,
  RefreshCw
} from 'lucide-react';
import './App.css';

const API_URL = 'http://localhost:3001/api/coupons';

function App() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);

  const [form, setForm] = useState({
    name: '',
    price: '',
    discount: '',
    expiration_date: '',
    is_active: true
  });

  const fetchCoupons = async () => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Failed to load coupons');

      const data = await response.json();
      setCoupons(data);
    } catch (error) {
      console.error('Error loading coupons:', error);
      alert('Could not connect to the server. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const resetForm = () => {
    setForm({
      name: '',
      price: '',
      discount: '',
      expiration_date: '',
      is_active: true
    });
    setEditingCoupon(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (coupon) => {
    setEditingCoupon(coupon);
    setForm({
      name: coupon.name,
      price: coupon.price,
      discount: coupon.discount,
      expiration_date: coupon.expiration_date
        ? String(coupon.expiration_date).slice(0, 10)
        : '',
      is_active: coupon.is_active
    });
    setShowModal(true);
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const finalPrice =
    Number(form.price) * (1 - Number(form.discount) / 100);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim() || Number(form.price) <= 0) {
      alert('Please enter a valid name and price.');
      return;
    }

    if (Number(form.discount) < 0 || Number(form.discount) > 100) {
      alert('Discount must be between 0 and 100%.');
      return;
    }

    const payload = {
      ...form,
      price: Number(form.price),
      discount: Number(form.discount)
    };

    try {
      const url = editingCoupon
        ? `${API_URL}/${editingCoupon.id}`
        : API_URL;

      const response = await fetch(url, {
        method: editingCoupon ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('Failed to save coupon');

      await fetchCoupons();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error saving coupon:', error);
      alert('Could not save coupon.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this coupon?')) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete coupon');

      await fetchCoupons();
    } catch (error) {
      console.error('Error deleting coupon:', error);
      alert('Could not delete coupon.');
    }
  };

  const filteredCoupons = coupons.filter((coupon) =>
    coupon.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalSavings = coupons.reduce(
    (sum, coupon) => sum + Number(coupon.price) - Number(coupon.final_price),
    0
  );

  const activeCoupons = coupons.filter(
    (coupon) => coupon.is_active
  ).length;

  const formatPrice = (value) =>
    `$${Number(value).toFixed(2)}`;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <TicketPercent size={25} />
          </div>
          <div>
            <h2>CouponHub</h2>
            <span>Management System</span>
          </div>
        </div>

        <div className="nav-label">MENU</div>

        <div className="nav-item active">
          <LayoutDashboard size={19} />
          <span>Dashboard</span>
        </div>

        <div className="nav-item">
          <Tag size={19} />
          <span>All Coupons</span>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <div className="avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>System Manager</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Pages / Dashboard</p>
            <h1>Coupon Dashboard</h1>
          </div>

          <button className="primary-button" onClick={openAddModal}>
            <Plus size={18} />
            Add New Coupon
          </button>
        </header>

        <section className="welcome-section">
          <div>
            <h2>Welcome back, Administrator!</h2>
            <p>Manage your discounts and promotional coupons in one place.</p>
          </div>
          <div className="welcome-icon">
            <TicketPercent size={45} />
          </div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple">
              <TicketPercent size={22} />
            </div>
            <p>Total Coupons</p>
            <h2>{coupons.length}</h2>
            <span>All registered coupons</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle size={22} />
            </div>
            <p>Active Coupons</p>
            <h2>{activeCoupons}</h2>
            <span>Currently active</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <DollarSign size={22} />
            </div>
            <p>Total Savings</p>
            <h2>{formatPrice(totalSavings)}</h2>
            <span>Combined discount value</span>
          </div>
        </section>

        <section className="table-section">
          <div className="table-heading">
            <div>
              <h2>All Coupons</h2>
              <p>View and manage your promotional offers.</p>
            </div>

            <button className="refresh-button" onClick={fetchCoupons}>
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search coupons..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>COUPON NAME</th>
                  <th>ORIGINAL PRICE</th>
                  <th>DISCOUNT</th>
                  <th>FINAL PRICE</th>
                  <th>EXPIRATION DATE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="empty-state">
                      Loading coupons...
                    </td>
                  </tr>
                ) : filteredCoupons.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-state">
                      No coupons found.
                    </td>
                  </tr>
                ) : (
                  filteredCoupons.map((coupon) => (
                    <tr key={coupon.id}>
                      <td>
                        <div className="coupon-name">
                          <div className="coupon-icon">
                            <Tag size={17} />
                          </div>
                          <strong>{coupon.name}</strong>
                        </div>
                      </td>

                      <td>{formatPrice(coupon.price)}</td>
                      <td>
                        <span className="discount-badge">
                          {Number(coupon.discount)}% OFF
                        </span>
                      </td>
                      <td className="final-price">
                        {formatPrice(coupon.final_price)}
                      </td>
                      <td>
                        <span className="date-cell">
                          <CalendarDays size={15} />
                          {coupon.expiration_date
                            ? String(coupon.expiration_date).slice(0, 10)
                            : 'No date'}
                        </span>
                      </td>
                      <td>
                        <span className={coupon.is_active ? 'status active-status' : 'status inactive-status'}>
                          {coupon.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="edit-button"
                            title="Edit coupon"
                            onClick={() => openEditModal(coupon)}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            className="delete-button"
                            title="Delete coupon"
                            onClick={() => handleDelete(coupon.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="footer">
          Discount & Coupon Management System © 2026
        </footer>
      </main>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>{editingCoupon ? 'Edit Coupon' : 'Create New Coupon'}</h2>
                <p>Enter the coupon information below.</p>
              </div>
              <button
                className="close-button"
                onClick={() => setShowModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Coupon Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Summer Sale"
                required
              />

              <div className="form-row">
                <div>
                  <label>Original Price ($)</label>
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    min="0.01"
                    step="0.01"
                    required
                  />
                </div>

                <div>
                  <label>Discount (%)</label>
                  <input
                    type="number"
                    name="discount"
                    value={form.discount}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              <div className="final-price-preview">
                <span>Calculated Final Price</span>
                <strong>{formatPrice(Number.isFinite(finalPrice) ? finalPrice : 0)}</strong>
              </div>

              <label>Expiration Date</label>
              <input
                type="date"
                name="expiration_date"
                value={form.expiration_date}
                onChange={handleChange}
              />

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={form.is_active}
                  onChange={handleChange}
                />
                Coupon is active
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  {editingCoupon ? 'Save Changes' : 'Create Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
