
import { useEffect, useState } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff,
  LayoutDashboard,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

import "./HomepageManagement.css";

const initialFormData = {
  section_key: "",
  title: "",
  subtitle: "",
  content: "{\n  \n}",
  display_order: 0,
  is_published: false,
};

function HomepageManagement() {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Fetch homepage sections from Supabase.
  async function fetchSections() {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("homepage_sections")
      .select("*")
      .order("display_order", { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
      setSections([]);
    } else {
      setSections(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    fetchSections();
  }, []);

  // Display feedback messages.
  function showMessage(text) {
    setMessage(text);
    setError("");

    window.setTimeout(() => {
      setMessage("");
    }, 4000);
  }

  // Update form fields.
  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  // Open a new section form.
  function openCreateModal() {
    setEditingSection(null);
    setFormData(initialFormData);
    setModalOpen(true);
    setMessage("");
    setError("");
  }

  // Open an existing section for editing.
  function openEditModal(section) {
    setEditingSection(section);

    setFormData({
      section_key: section.section_key || "",
      title: section.title || "",
      subtitle: section.subtitle || "",
      content: JSON.stringify(section.content || {}, null, 2),
      display_order: section.display_order ?? 0,
      is_published: section.is_published ?? false,
    });

    setModalOpen(true);
    setMessage("");
    setError("");
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingSection(null);
    setFormData(initialFormData);
  }

  // Save a new or updated homepage section.
  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    let parsedContent;

    try {
      parsedContent = JSON.parse(formData.content);
    } catch {
      setError("The content must contain valid JSON.");
      setSaving(false);
      return;
    }

    if (
      parsedContent === null ||
      Array.isArray(parsedContent) ||
      typeof parsedContent !== "object"
    ) {
      setError("Content must be a JSON object.");
      setSaving(false);
      return;
    }

    const sectionData = {
      section_key: formData.section_key.trim().toLowerCase(),
      title: formData.title.trim(),
      subtitle: formData.subtitle.trim(),
      content: parsedContent,
      display_order: Number(formData.display_order) || 0,
      is_published: formData.is_published,
      updated_at: new Date().toISOString(),
    };

    if (!sectionData.section_key || !sectionData.title) {
      setError("Please provide a section key and title.");
      setSaving(false);
      return;
    }

    let result;

    if (editingSection) {
      result = await supabase
        .from("homepage_sections")
        .update(sectionData)
        .eq("id", editingSection.id);
    } else {
      result = await supabase
        .from("homepage_sections")
        .insert([sectionData]);
    }

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setSaving(false);
    setModalOpen(false);
    setEditingSection(null);
    setFormData(initialFormData);

    showMessage(
      editingSection
        ? "Homepage section updated successfully."
        : "Homepage section created successfully."
    );

    await fetchSections();
  }

  // Publish or hide a homepage section.
  async function togglePublish(section) {
    const { error: updateError } = await supabase
      .from("homepage_sections")
      .update({
        is_published: !section.is_published,
        updated_at: new Date().toISOString(),
      })
      .eq("id", section.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    showMessage(
      section.is_published
        ? "Homepage section hidden successfully."
        : "Homepage section published successfully."
    );

    await fetchSections();
  }

  // Delete a homepage section.
  async function handleDelete(section) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${section.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    const { error: deleteError } = await supabase
      .from("homepage_sections")
      .delete()
      .eq("id", section.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    showMessage("Homepage section deleted successfully.");
    await fetchSections();
  }

  // Filter sections using the search field.
  const filteredSections = sections.filter((section) => {
    const search = searchTerm.toLowerCase();

    return (
      section.title?.toLowerCase().includes(search) ||
      section.section_key?.toLowerCase().includes(search) ||
      section.subtitle?.toLowerCase().includes(search)
    );
  });

  const publishedCount = sections.filter(
    (section) => section.is_published
  ).length;

  const hiddenCount = sections.length - publishedCount;

  return (
    <div className="homepage-management">
      {/* Page heading */}
      <div className="homepage-management-header">
        <div>
          <span className="homepage-management-eyebrow">
            WEBSITE CONTENT
          </span>

          <h1>Homepage Management</h1>

          <p>
            Manage the content and visibility of sections displayed
            on your website homepage.
          </p>
        </div>

        <button
          type="button"
          className="homepage-primary-button"
          onClick={openCreateModal}
        >
          <Plus size={19} />
          <span>Add Section</span>
        </button>
      </div>

      {/* Feedback messages */}
      {message && (
        <div className="homepage-alert homepage-alert-success">
          <CheckCircle size={19} />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="homepage-alert homepage-alert-error">
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      {/* Statistics */}
      <div className="homepage-stats">
        <div className="homepage-stat-card">
          <div className="homepage-stat-icon">
            <LayoutDashboard size={21} />
          </div>

          <div>
            <span>Total Sections</span>
            <strong>{sections.length}</strong>
          </div>
        </div>

        <div className="homepage-stat-card">
          <div className="homepage-stat-icon homepage-stat-published">
            <Eye size={21} />
          </div>

          <div>
            <span>Published</span>
            <strong>{publishedCount}</strong>
          </div>
        </div>

        <div className="homepage-stat-card">
          <div className="homepage-stat-icon homepage-stat-hidden">
            <EyeOff size={21} />
          </div>

          <div>
            <span>Hidden</span>
            <strong>{hiddenCount}</strong>
          </div>
        </div>
      </div>

      {/* Search and refresh */}
      <div className="homepage-toolbar">
        <div className="homepage-search">
          <Search size={19} />

          <input
            type="search"
            placeholder="Search homepage sections..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <button
          type="button"
          className="homepage-refresh-button"
          onClick={fetchSections}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "homepage-spinning" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Homepage sections */}
      <div className="homepage-sections-container">
        <div className="homepage-sections-heading">
          <div>
            <h2>Homepage Sections</h2>
            <p>Manage your website's homepage content.</p>
          </div>

          <span>{filteredSections.length} sections</span>
        </div>

        {loading ? (
          <div className="homepage-empty-state">
            <RefreshCw size={28} className="homepage-spinning" />
            <p>Loading homepage sections...</p>
          </div>
        ) : filteredSections.length === 0 ? (
          <div className="homepage-empty-state">
            <LayoutDashboard size={35} />

            <h3>No homepage sections found</h3>

            <p>
              Add your first homepage section or try another search.
            </p>

            {!searchTerm && (
              <button
                type="button"
                className="homepage-primary-button"
                onClick={openCreateModal}
              >
                <Plus size={18} />
                Add First Section
              </button>
            )}
          </div>
        ) : (
          <div className="homepage-table-wrapper">
            <table className="homepage-table">
              <thead>
                <tr>
                  <th>Section</th>
                  <th>Section Key</th>
                  <th>Display Order</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredSections.map((section) => (
                  <tr key={section.id}>
                    <td>
                      <div className="homepage-section-name">
                        <strong>{section.title}</strong>
                        <span>
                          {section.subtitle || "No subtitle provided"}
                        </span>
                      </div>
                    </td>

                    <td>
                      <code>{section.section_key}</code>
                    </td>

                    <td>{section.display_order}</td>

                    <td>
                      <span
                        className={`homepage-status ${
                          section.is_published
                            ? "homepage-status-published"
                            : "homepage-status-hidden"
                        }`}
                      >
                        {section.is_published
                          ? "Published"
                          : "Hidden"}
                      </span>
                    </td>

                    <td>
                      <div className="homepage-actions">
                        <button
                          type="button"
                          className="homepage-action-edit"
                          onClick={() => openEditModal(section)}
                          title="Edit section"
                          aria-label="Edit section"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          className="homepage-action-toggle"
                          onClick={() => togglePublish(section)}
                          title={
                            section.is_published
                              ? "Hide section"
                              : "Publish section"
                          }
                          aria-label={
                            section.is_published
                              ? "Hide section"
                              : "Publish section"
                          }
                        >
                          {section.is_published ? (
                            <EyeOff size={17} />
                          ) : (
                            <Eye size={17} />
                          )}
                        </button>

                        <button
                          type="button"
                          className="homepage-action-delete"
                          onClick={() => handleDelete(section)}
                          title="Delete section"
                          aria-label="Delete section"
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
          className="homepage-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            className="homepage-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="homepage-modal-title"
          >
            <div className="homepage-modal-header">
              <div>
                <h2 id="homepage-modal-title">
                  {editingSection
                    ? "Edit Homepage Section"
                    : "Add Homepage Section"}
                </h2>

                <p>
                  Enter the details for this homepage section.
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

            <form onSubmit={handleSubmit}>
              <div className="homepage-form-group">
                <label htmlFor="section_key">Section Key *</label>

                <input
                  id="section_key"
                  name="section_key"
                  type="text"
                  placeholder="e.g. hero, about, featured_services"
                  value={formData.section_key}
                  onChange={handleChange}
                  required
                />

                <small>
                  Use a unique identifier without spaces.
                </small>
              </div>

              <div className="homepage-form-group">
                <label htmlFor="title">Section Title *</label>

                <input
                  id="title"
                  name="title"
                  type="text"
                  placeholder="Enter section title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="homepage-form-group">
                <label htmlFor="subtitle">Section Subtitle</label>

                <input
                  id="subtitle"
                  name="subtitle"
                  type="text"
                  placeholder="Enter section subtitle"
                  value={formData.subtitle}
                  onChange={handleChange}
                />
              </div>

              <div className="homepage-form-group">
                <label htmlFor="content">Section Content (JSON)</label>

                <textarea
                  id="content"
                  name="content"
                  rows={9}
                  value={formData.content}
                  onChange={handleChange}
                  spellCheck="false"
                  placeholder={'{\n  "description": "Your content here"\n}'}
                />

                <small>
                  Enter valid JSON for additional section content.
                </small>
              </div>

              <div className="homepage-form-group">
                <label htmlFor="display_order">Display Order</label>

                <input
                  id="display_order"
                  name="display_order"
                  type="number"
                  min="0"
                  value={formData.display_order}
                  onChange={handleChange}
                />
              </div>

              <label className="homepage-publish-checkbox">
                <input
                  type="checkbox"
                  name="is_published"
                  checked={formData.is_published}
                  onChange={handleChange}
                />

                <span>Publish this section</span>
              </label>

              {error && (
                <div className="homepage-alert homepage-alert-error">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              <div className="homepage-modal-actions">
                <button
                  type="button"
                  className="homepage-cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="homepage-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingSection
                      ? "Save Changes"
                      : "Create Section"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default HomepageManagement;
