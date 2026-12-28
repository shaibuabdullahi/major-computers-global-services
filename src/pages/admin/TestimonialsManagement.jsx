
import { useEffect, useState } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  MessageSquareQuote,
  Eye,
  EyeOff,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Star,
  UserRound,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import ImageUpload from "../../components/ImageUpload";

import "./TestimonialsManagement.css";

const initialFormData = {
  customer_name: "",
  customer_role: "",
  message: "",
  photo_url: "",
  status: "pending",
  display_order: 0,
};

function TestimonialsManagement() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState(null);
  const [formData, setFormData] = useState(initialFormData);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Retrieve testimonials from Supabase.
  async function fetchTestimonials() {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("testimonials")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setTestimonials([]);
    } else {
      setTestimonials(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    fetchTestimonials();
  }, []);

  // Handle form input changes.
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: name === "display_order" ? Number(value) : value,
    }));
  }

  // Open a clean form for a new testimonial.
  function openCreateModal() {
    setEditingTestimonial(null);
    setFormData(initialFormData);
    setError("");
    setMessage("");
    setModalOpen(true);
  }

  // Load an existing testimonial for editing.
  function openEditModal(testimonial) {
    setEditingTestimonial(testimonial);

    setFormData({
      customer_name: testimonial.customer_name || "",
      customer_role: testimonial.customer_role || "",
      message: testimonial.message || "",
      photo_url: testimonial.photo_url || "",
      status: testimonial.status || "pending",
      display_order: testimonial.display_order || 0,
    });

    setError("");
    setMessage("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingTestimonial(null);
    setFormData(initialFormData);
    setError("");
  }

  // Save a new testimonial or update an existing one.
  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    const testimonialData = {
      customer_name: formData.customer_name.trim(),
      customer_role: formData.customer_role.trim(),
      message: formData.message.trim(),
      photo_url: formData.photo_url.trim() || null,
      status: formData.status,
      display_order: formData.display_order,
    };

    if (
      !testimonialData.customer_name ||
      !testimonialData.message
    ) {
      setError("Please provide the customer's name and testimonial message.");
      setSaving(false);
      return;
    }

    let result;

    if (editingTestimonial) {
      result = await supabase
        .from("testimonials")
        .update(testimonialData)
        .eq("id", editingTestimonial.id);
    } else {
      result = await supabase
        .from("testimonials")
        .insert([testimonialData]);
    }

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setMessage(
      editingTestimonial
        ? "Testimonial updated successfully."
        : "Testimonial added successfully."
    );

    setSaving(false);
    setModalOpen(false);
    setEditingTestimonial(null);
    setFormData(initialFormData);

    await fetchTestimonials();
  }

  // Approve, hide or return a testimonial to pending.
  async function updateStatus(testimonial, newStatus) {
    setError("");
    setMessage("");

    const { error: updateError } = await supabase
      .from("testimonials")
      .update({ status: newStatus })
      .eq("id", testimonial.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setMessage(`Testimonial ${newStatus} successfully.`);
    await fetchTestimonials();
  }

  // Delete a testimonial after confirmation.
  async function handleDelete(testimonial) {
    const confirmed = window.confirm(
      `Are you sure you want to delete the testimonial from ${testimonial.customer_name}?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    const { error: deleteError } = await supabase
      .from("testimonials")
      .delete()
      .eq("id", testimonial.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setMessage("Testimonial deleted successfully.");
    await fetchTestimonials();
  }

  // Search by customer name, role or testimonial message.
  const filteredTestimonials = testimonials.filter((testimonial) => {
    const search = searchTerm.toLowerCase();

    return (
      testimonial.customer_name?.toLowerCase().includes(search) ||
      testimonial.customer_role?.toLowerCase().includes(search) ||
      testimonial.message?.toLowerCase().includes(search)
    );
  });

  const approvedCount = testimonials.filter(
    (item) => item.status === "approved"
  ).length;

  const pendingCount = testimonials.filter(
    (item) => item.status === "pending"
  ).length;

  const hiddenCount = testimonials.filter(
    (item) => item.status === "hidden"
  ).length;

  function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="testimonials-management">
      {/* Page heading */}
      <div className="testimonials-page-header">
        <div>
          <span className="testimonials-eyebrow">
            WEBSITE CONTENT
          </span>

          <h1>Testimonials Management</h1>

          <p>
            Manage customer feedback and testimonials displayed on your website.
          </p>
        </div>

        <button
          type="button"
          className="testimonials-add-button"
          onClick={openCreateModal}
        >
          <Plus size={19} />
          <span>Add Testimonial</span>
        </button>
      </div>

      {/* Feedback messages */}
      {message && (
        <div className="testimonials-message testimonials-success">
          <CheckCircle size={18} />
          <span>{message}</span>

          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {error && (
        <div className="testimonials-message testimonials-error">
          <AlertCircle size={18} />
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="testimonials-stats-grid">
        <div className="testimonials-stat-card">
          <div className="testimonials-stat-icon">
            <MessageSquareQuote size={21} />
          </div>

          <div>
            <span>Total Testimonials</span>
            <strong>{testimonials.length}</strong>
          </div>
        </div>

        <div className="testimonials-stat-card">
          <div className="testimonials-stat-icon approved-icon">
            <CheckCircle size={21} />
          </div>

          <div>
            <span>Approved</span>
            <strong>{approvedCount}</strong>
          </div>
        </div>

        <div className="testimonials-stat-card">
          <div className="testimonials-stat-icon pending-icon">
            <Star size={21} />
          </div>

          <div>
            <span>Pending</span>
            <strong>{pendingCount}</strong>
          </div>
        </div>

        <div className="testimonials-stat-card">
          <div className="testimonials-stat-icon hidden-icon">
            <EyeOff size={21} />
          </div>

          <div>
            <span>Hidden</span>
            <strong>{hiddenCount}</strong>
          </div>
        </div>
      </div>

      {/* Search and refresh */}
      <div className="testimonials-toolbar">
        <div className="testimonials-search">
          <Search size={19} />

          <input
            type="search"
            placeholder="Search testimonials..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <button
          type="button"
          className="testimonials-refresh-button"
          onClick={fetchTestimonials}
          disabled={loading}
        >
          <RefreshCw size={17} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Testimonials table */}
      <div className="testimonials-table-card">
        <div className="testimonials-table-heading">
          <div>
            <h2>All Testimonials</h2>
            <p>Review and manage customer feedback.</p>
          </div>

          <span className="testimonials-record-count">
            {filteredTestimonials.length} records
          </span>
        </div>

        {loading ? (
          <div className="testimonials-loading">
            <RefreshCw
              size={22}
              className="testimonials-spinner"
            />
            <p>Loading testimonials...</p>
          </div>
        ) : filteredTestimonials.length === 0 ? (
          <div className="testimonials-empty">
            <MessageSquareQuote size={38} />
            <h3>No testimonials found</h3>
            <p>
              {searchTerm
                ? "Try another search term."
                : "Add your first testimonial to get started."}
            </p>
          </div>
        ) : (
          <div className="testimonials-table-wrapper">
            <table className="testimonials-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Testimonial</th>
                  <th>Status</th>
                  <th>Date Added</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTestimonials.map((testimonial) => (
                  <tr key={testimonial.id}>
                    <td>
                      <div className="testimonial-customer-cell">
                        {testimonial.photo_url ? (
                          <img
                            src={testimonial.photo_url}
                            alt=""
                            className="testimonial-customer-photo"
                          />
                        ) : (
                          <div className="testimonial-photo-placeholder">
                            <UserRound size={20} />
                          </div>
                        )}

                        <div>
                          <strong>{testimonial.customer_name}</strong>
                          <span>
                            {testimonial.customer_role || "Customer"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <p className="testimonial-message-preview">
                        {testimonial.message}
                      </p>
                    </td>

                    <td>
                      <span
                        className={`testimonial-status status-${testimonial.status}`}
                      >
                        {testimonial.status}
                      </span>
                    </td>

                    <td>{formatDate(testimonial.created_at)}</td>

                    <td>
                      <div className="testimonial-actions">
                        <button
                          type="button"
                          className="testimonial-action-edit"
                          onClick={() => openEditModal(testimonial)}
                          title="Edit testimonial"
                          aria-label="Edit testimonial"
                        >
                          <Pencil size={17} />
                        </button>

                        {testimonial.status === "approved" ? (
                          <button
                            type="button"
                            className="testimonial-action-hide"
                            onClick={() =>
                              updateStatus(testimonial, "hidden")
                            }
                            title="Hide testimonial"
                            aria-label="Hide testimonial"
                          >
                            <EyeOff size={17} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="testimonial-action-approve"
                            onClick={() =>
                              updateStatus(testimonial, "approved")
                            }
                            title="Approve testimonial"
                            aria-label="Approve testimonial"
                          >
                            <Eye size={17} />
                          </button>
                        )}

                        <button
                          type="button"
                          className="testimonial-action-delete"
                          onClick={() => handleDelete(testimonial)}
                          title="Delete testimonial"
                          aria-label="Delete testimonial"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create and edit modal */}
      {modalOpen && (
        <div
          className="testimonials-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            className="testimonials-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="testimonial-modal-title"
          >
            <div className="testimonials-modal-header">
              <div>
                <span className="testimonials-eyebrow">
                  CONTENT MANAGEMENT
                </span>

                <h2 id="testimonial-modal-title">
                  {editingTestimonial
                    ? "Edit Testimonial"
                    : "Add Testimonial"}
                </h2>

                <p>
                  Enter the customer's information and feedback.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <form
              className="testimonials-form"
              onSubmit={handleSubmit}
            >
              {error && (
                <div className="testimonials-message testimonials-error">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              <div className="testimonial-form-group">
                <label htmlFor="customer-name">
                  Customer Name *
                </label>

                <input
                  id="customer-name"
                  name="customer_name"
                  type="text"
                  value={formData.customer_name}
                  onChange={handleChange}
                  placeholder="Enter customer name"
                  required
                />
              </div>

              <div className="testimonial-form-group">
                <label htmlFor="customer-role">
                  Customer Role or Description
                </label>

                <input
                  id="customer-role"
                  name="customer_role"
                  type="text"
                  value={formData.customer_role}
                  onChange={handleChange}
                  placeholder="e.g. Training Participant"
                />
              </div>

              <div className="testimonial-form-group">
                <label htmlFor="testimonial-message">
                  Testimonial Message *
                </label>

                <textarea
                  id="testimonial-message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Enter the customer's actual feedback..."
                  rows="6"
                  required
                />
              </div>

              {/* Upload customer photo directly to Supabase Storage */}
              <ImageUpload
                label="Customer Photo"
                value={formData.photo_url}
                onChange={(imageUrl) =>
                  setFormData((current) => ({
                    ...current,
                    photo_url: imageUrl,
                  }))
                }
                folder="testimonials"
                disabled={saving}
              />

              <div className="testimonial-form-group">
                <label htmlFor="testimonial-order">
                  Display Order
                </label>

                <input
                  id="testimonial-order"
                  name="display_order"
                  type="number"
                  min="0"
                  value={formData.display_order}
                  onChange={handleChange}
                />
              </div>

              <div className="testimonial-form-group">
                <label htmlFor="testimonial-status">
                  Approval Status
                </label>

                <select
                  id="testimonial-status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="hidden">Hidden</option>
                </select>
              </div>

              <div className="testimonials-form-actions">
                <button
                  type="button"
                  className="testimonial-cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="testimonial-save-button"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <RefreshCw
                        size={17}
                        className="testimonials-spinner"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={17} />
                      {editingTestimonial
                        ? "Save Changes"
                        : "Add Testimonial"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default TestimonialsManagement;
