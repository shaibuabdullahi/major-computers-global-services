
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  BriefcaseBusiness,
  RefreshCw,
  Eye,
  EyeOff,
  Save,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import ImageUpload from "../../components/ImageUpload";

import "./ServicesManagement.css";

const emptyForm = {
  title: "",
  slug: "",
  short_description: "",
  description: "",
  icon: "BriefcaseBusiness",
  image_url: "",
  display_order: 0,
  is_published: false,
};

function createSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function ServicesManagement() {
  const [services, setServices] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  // Retrieve services from Supabase.
  const fetchServices = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("services")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (fetchError) {
      console.error("Services fetch error:", fetchError);
      setError("Unable to load services. Please refresh and try again.");
    } else {
      setServices(data ?? []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  // Update a form field.
  function handleFormChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "title" && !editingId
        ? { slug: createSlug(value) }
        : {}),
    }));
  }

  // Open the form for a new service.
  function openCreateModal() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  // Open the form with the selected service's information.
  function openEditModal(service) {
    setEditingId(service.id);
    setForm({
      title: service.title || "",
      slug: service.slug || "",
      short_description: service.short_description || "",
      description: service.description || "",
      icon: service.icon || "BriefcaseBusiness",
      image_url: service.image_url || "",
      display_order: service.display_order ?? 0,
      is_published: service.is_published ?? false,
    });
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  // Save a new service or update an existing one.
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.title.trim() || !form.slug.trim()) {
      setError("Please provide both a service title and URL slug.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      slug: createSlug(form.slug),
      short_description: form.short_description.trim() || null,
      description: form.description.trim() || null,
      icon: form.icon.trim() || null,
      image_url: form.image_url.trim() || null,
      display_order: Number(form.display_order) || 0,
      is_published: form.is_published,
    };

    setSaving(true);

    try {
      let result;

      if (editingId) {
        result = await supabase
          .from("services")
          .update({
            ...payload,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingId);
      } else {
        result = await supabase
          .from("services")
          .insert(payload);
      }

      if (result.error) {
        throw result.error;
      }

      setModalOpen(false);
      setForm(emptyForm);
      setEditingId(null);
      setSuccess(
        editingId
          ? "Service updated successfully."
          : "New service added successfully."
      );

      await fetchServices();
    } catch (err) {
      console.error("Service save error:", err);
      setError(
        err.code === "23505"
          ? "This URL slug is already being used. Please choose another."
          : err.message || "Unable to save this service."
      );
    } finally {
      setSaving(false);
    }
  }

  // Change the publication status of a service.
  async function togglePublication(service) {
    setError("");
    setSuccess("");

    const { error: updateError } = await supabase
      .from("services")
      .update({
        is_published: !service.is_published,
        updated_at: new Date().toISOString(),
      })
      .eq("id", service.id);

    if (updateError) {
      setError("Unable to update the service publication status.");
      console.error("Publication update error:", updateError);
      return;
    }

    setSuccess(
      service.is_published
        ? "Service unpublished successfully."
        : "Service published successfully."
    );

    await fetchServices();
  }

  // Delete a service after administrator confirmation.
  async function handleDelete(service) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${service.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    const { error: deleteError } = await supabase
      .from("services")
      .delete()
      .eq("id", service.id);

    if (deleteError) {
      setError("Unable to delete this service.");
      console.error("Service delete error:", deleteError);
      return;
    }

    setSuccess("Service deleted successfully.");
    await fetchServices();
  }

  // Filter services by title or description.
  const filteredServices = services.filter((service) => {
    const query = searchTerm.toLowerCase();

    return (
      service.title.toLowerCase().includes(query) ||
      (service.short_description || "").toLowerCase().includes(query)
    );
  });

  const publishedCount = services.filter(
    (service) => service.is_published
  ).length;

  return (
    <main className="admin-services-page">
      {/* Page heading and actions */}
      <section className="admin-services-heading">
        <div>
          <span className="admin-services-eyebrow">
            CONTENT MANAGEMENT
          </span>

          <h1>Services</h1>

          <p>
            Add, edit and manage the services displayed on your website.
          </p>
        </div>

        <div className="admin-services-heading-actions">
          <button
            type="button"
            className="admin-services-refresh"
            onClick={fetchServices}
            disabled={loading}
            aria-label="Refresh services"
          >
            <RefreshCw
              size={17}
              className={loading ? "admin-services-spinning" : ""}
            />
          </button>

          <button
            type="button"
            className="admin-services-add"
            onClick={openCreateModal}
          >
            <Plus size={18} />
            Add Service
          </button>
        </div>
      </section>

      {/* Status messages */}
      {error && (
        <div className="admin-services-alert alert-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-services-alert alert-success" role="status">
          {success}
        </div>
      )}

      {/* Summary cards */}
      <section className="admin-services-summary">
        <article>
          <span>Total Services</span>
          <strong>{loading ? "—" : services.length}</strong>
        </article>

        <article>
          <span>Published</span>
          <strong>{loading ? "—" : publishedCount}</strong>
        </article>

        <article>
          <span>Unpublished</span>
          <strong>{loading ? "—" : services.length - publishedCount}</strong>
        </article>
      </section>

      {/* Search and services list */}
      <section className="admin-services-content">
        <div className="admin-services-toolbar">
          <div>
            <h2>All Services</h2>
            <p>Manage your website service listings.</p>
          </div>

          <div className="admin-services-search">
            <Search size={17} />

            <input
              type="search"
              placeholder="Search services..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="admin-services-empty">
            Loading services...
          </div>
        ) : filteredServices.length > 0 ? (
          <div className="admin-services-table-wrapper">
            <table className="admin-services-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Display Order</th>
                  <th>Publication</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredServices.map((service) => (
                  <tr key={service.id}>
                    <td>
                      <div className="admin-service-name">
                        <div className="admin-service-icon">
                          <BriefcaseBusiness size={19} />
                        </div>

                        <div>
                          <strong>{service.title}</strong>
                          <span>
                            {service.short_description || "No description"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>{service.display_order}</td>

                    <td>
                      <span
                        className={`admin-service-status ${
                          service.is_published
                            ? "service-published"
                            : "service-unpublished"
                        }`}
                      >
                        {service.is_published ? "Published" : "Unpublished"}
                      </span>
                    </td>

                    <td>
                      <div className="admin-service-actions">
                        <button
                          type="button"
                          title="Edit service"
                          aria-label={`Edit ${service.title}`}
                          onClick={() => openEditModal(service)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title={service.is_published ? "Unpublish" : "Publish"}
                          aria-label={`${service.is_published ? "Unpublish" : "Publish"} ${service.title}`}
                          onClick={() => togglePublication(service)}
                        >
                          {service.is_published ? (
                            <EyeOff size={16} />
                          ) : (
                            <Eye size={16} />
                          )}
                        </button>

                        <button
                          type="button"
                          className="service-delete-button"
                          title="Delete service"
                          aria-label={`Delete ${service.title}`}
                          onClick={() => handleDelete(service)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-services-empty">
            <div className="admin-services-empty-icon">
              <BriefcaseBusiness size={27} />
            </div>

            <h3>
              {searchTerm ? "No matching services" : "No services yet"}
            </h3>

            <p>
              {searchTerm
                ? "Try another search term."
                : "Start adding the services your business offers. They will be saved in your Supabase database."}
            </p>

            {!searchTerm && (
              <button type="button" onClick={openCreateModal}>
                <Plus size={17} />
                Add Your First Service
              </button>
            )}
          </div>
        )}
      </section>

      {/* Add and edit service modal */}
      {modalOpen && (
        <div
          className="admin-service-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setModalOpen(false);
            }
          }}
        >
          <section
            className="admin-service-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-service-modal-title"
          >
            <div className="admin-service-modal-heading">
              <div>
                <span>WEBSITE CONTENT</span>
                <h2 id="admin-service-modal-title">
                  {editingId ? "Edit Service" : "Add New Service"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={saving}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-service-form-grid">
                <div className="admin-service-form-field full-width">
                  <label htmlFor="service-title">Service Title *</label>
                  <input
                    id="service-title"
                    name="title"
                    value={form.title}
                    onChange={handleFormChange}
                    placeholder="e.g. Computer Training"
                    required
                  />
                </div>

                <div className="admin-service-form-field full-width">
                  <label htmlFor="service-slug">URL Slug *</label>
                  <input
                    id="service-slug"
                    name="slug"
                    value={form.slug}
                    onChange={handleFormChange}
                    placeholder="computer-training"
                    required
                  />
                  <small>Used to identify this service in website URLs.</small>
                </div>

                <div className="admin-service-form-field full-width">
                  <label htmlFor="service-short-description">
                    Short Description
                  </label>
                  <textarea
                    id="service-short-description"
                    name="short_description"
                    rows="2"
                    value={form.short_description}
                    onChange={handleFormChange}
                    placeholder="A brief introduction to this service..."
                  />
                </div>

                <div className="admin-service-form-field full-width">
                  <label htmlFor="service-description">Full Description</label>
                  <textarea
                    id="service-description"
                    name="description"
                    rows="5"
                    value={form.description}
                    onChange={handleFormChange}
                    placeholder="Provide more details about this service..."
                  />
                </div>

                <div className="admin-service-form-field">
                  <label htmlFor="service-icon">Icon Name</label>
                  <input
                    id="service-icon"
                    name="icon"
                    value={form.icon}
                    onChange={handleFormChange}
                    placeholder="BriefcaseBusiness"
                  />
                  <small>Lucide icon name for later website integration.</small>
                </div>

                <div className="admin-service-form-field">
                  <label htmlFor="service-order">Display Order</label>
                  <input
                    id="service-order"
                    name="display_order"
                    type="number"
                    min="0"
                    value={form.display_order}
                    onChange={handleFormChange}
                  />
                </div>

                {/* Supabase image uploader */}
                <div className="admin-service-form-field full-width">
                  <ImageUpload
                    label="Service Image"
                    value={form.image_url}
                    onChange={(imageUrl) =>
                      setForm((current) => ({
                        ...current,
                        image_url: imageUrl,
                      }))
                    }
                    folder="services"
                    disabled={saving}
                  />
                </div>

                <label className="admin-service-publish-option">
                  <input
                    type="checkbox"
                    name="is_published"
                    checked={form.is_published}
                    onChange={handleFormChange}
                  />
                  <span>
                    <strong>Publish this service</strong>
                    <small>
                      Published services can be displayed on the public website.
                    </small>
                  </span>
                </label>
              </div>

              {error && (
                <div className="admin-services-alert alert-error">
                  {error}
                </div>
              )}

              <div className="admin-service-modal-actions">
                <button
                  type="button"
                  className="admin-service-cancel"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-service-save"
                  disabled={saving}
                >
                  <Save size={17} />
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Add Service"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

export default ServicesManagement;
