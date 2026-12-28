
import { useEffect, useState } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Megaphone,
  Eye,
  Archive,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Newspaper,
  CalendarDays,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import ImageUpload from "../../components/ImageUpload";

import "./AnnouncementsManagement.css";

const initialFormData = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  cover_image_url: "",
  status: "draft",
};

function createSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function AnnouncementsManagement() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [formData, setFormData] = useState(initialFormData);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Retrieve announcements from Supabase.
  async function fetchAnnouncements() {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setAnnouncements([]);
    } else {
      setAnnouncements(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  // Keep form fields synchronized with user input.
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => {
      const updated = {
        ...previous,
        [name]: value,
      };

      if (name === "title" && !editingAnnouncement) {
        updated.slug = createSlug(value);
      }

      return updated;
    });
  }

  // Open a clean form for creating a new announcement.
  function openCreateModal() {
    setEditingAnnouncement(null);
    setFormData(initialFormData);
    setMessage("");
    setError("");
    setModalOpen(true);
  }

  // Load an existing announcement into the editing form.
  function openEditModal(announcement) {
    setEditingAnnouncement(announcement);

    setFormData({
      title: announcement.title || "",
      slug: announcement.slug || "",
      excerpt: announcement.excerpt || "",
      content: announcement.content || "",
      cover_image_url: announcement.cover_image_url || "",
      status: announcement.status || "draft",
    });

    setMessage("");
    setError("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingAnnouncement(null);
    setFormData(initialFormData);
    setError("");
  }

  // Validate and save a new or existing announcement.
  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    const title = formData.title.trim();
    const slug = createSlug(formData.slug || title);

    if (!title || !slug) {
      setError("Please provide a valid announcement title and slug.");
      setSaving(false);
      return;
    }

    const existingPublishedDate = editingAnnouncement?.published_at;

    const publishedAt =
      formData.status === "published"
        ? existingPublishedDate || new Date().toISOString()
        : editingAnnouncement?.status === "published"
          ? null
          : existingPublishedDate || null;

    const announcementData = {
      title,
      slug,
      excerpt: formData.excerpt.trim(),
      content: formData.content.trim(),
      cover_image_url: formData.cover_image_url.trim() || null,
      status: formData.status,
      published_at: publishedAt,
      updated_at: new Date().toISOString(),
    };

    let result;

    if (editingAnnouncement) {
      result = await supabase
        .from("announcements")
        .update(announcementData)
        .eq("id", editingAnnouncement.id);
    } else {
      result = await supabase
        .from("announcements")
        .insert([announcementData]);
    }

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setMessage(
      editingAnnouncement
        ? "Announcement updated successfully."
        : "Announcement created successfully."
    );

    setSaving(false);
    setModalOpen(false);
    setEditingAnnouncement(null);
    setFormData(initialFormData);

    await fetchAnnouncements();
  }

  // Change an announcement's publication status.
  async function updateStatus(announcement, newStatus) {
    const updates = {
      status: newStatus,
      updated_at: new Date().toISOString(),
      published_at:
        newStatus === "published"
          ? announcement.published_at || new Date().toISOString()
          : newStatus === "draft"
            ? null
            : announcement.published_at,
    };

    const { error: updateError } = await supabase
      .from("announcements")
      .update(updates)
      .eq("id", announcement.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setMessage(`Announcement ${newStatus} successfully.`);
    await fetchAnnouncements();
  }

  // Delete an announcement after administrator confirmation.
  async function handleDelete(announcement) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${announcement.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    const { error: deleteError } = await supabase
      .from("announcements")
      .delete()
      .eq("id", announcement.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setMessage("Announcement deleted successfully.");
    await fetchAnnouncements();
  }

  // Filter announcements using their title, slug and summary.
  const filteredAnnouncements = announcements.filter((announcement) => {
    const search = searchTerm.toLowerCase();

    return (
      announcement.title?.toLowerCase().includes(search) ||
      announcement.slug?.toLowerCase().includes(search) ||
      announcement.excerpt?.toLowerCase().includes(search)
    );
  });

  const publishedCount = announcements.filter(
    (item) => item.status === "published"
  ).length;

  const draftCount = announcements.filter(
    (item) => item.status === "draft"
  ).length;

  const archivedCount = announcements.filter(
    (item) => item.status === "archived"
  ).length;

  function formatDate(date) {
    if (!date) return "Not published";

    return new Date(date).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="announcements-management">
      {/* Page heading */}
      <div className="announcements-page-header">
        <div>
          <span className="announcements-eyebrow">
            WEBSITE CONTENT
          </span>

          <h1>Announcements & News</h1>

          <p>
            Create, manage and publish business news and announcements.
          </p>
        </div>

        <button
          type="button"
          className="announcements-add-button"
          onClick={openCreateModal}
        >
          <Plus size={19} />
          <span>New Announcement</span>
        </button>
      </div>

      {/* Feedback messages */}
      {message && (
        <div className="announcements-message announcements-success">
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
        <div className="announcements-message announcements-error">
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

      {/* Announcement statistics */}
      <div className="announcements-stats-grid">
        <div className="announcements-stat-card">
          <div className="announcements-stat-icon">
            <Newspaper size={21} />
          </div>
          <div>
            <span>Total Announcements</span>
            <strong>{announcements.length}</strong>
          </div>
        </div>

        <div className="announcements-stat-card">
          <div className="announcements-stat-icon published-icon">
            <Eye size={21} />
          </div>
          <div>
            <span>Published</span>
            <strong>{publishedCount}</strong>
          </div>
        </div>

        <div className="announcements-stat-card">
          <div className="announcements-stat-icon draft-icon">
            <Pencil size={21} />
          </div>
          <div>
            <span>Drafts</span>
            <strong>{draftCount}</strong>
          </div>
        </div>

        <div className="announcements-stat-card">
          <div className="announcements-stat-icon archived-icon">
            <Archive size={21} />
          </div>
          <div>
            <span>Archived</span>
            <strong>{archivedCount}</strong>
          </div>
        </div>
      </div>

      {/* Search and refresh controls */}
      <div className="announcements-toolbar">
        <div className="announcements-search">
          <Search size={19} />
          <input
            type="search"
            placeholder="Search announcements..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <button
          type="button"
          className="announcements-refresh-button"
          onClick={fetchAnnouncements}
          disabled={loading}
        >
          <RefreshCw size={17} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Announcements table */}
      <div className="announcements-table-card">
        <div className="announcements-table-heading">
          <div>
            <h2>All Announcements</h2>
            <p>Manage your website news and updates.</p>
          </div>

          <span className="announcements-record-count">
            {filteredAnnouncements.length} records
          </span>
        </div>

        {loading ? (
          <div className="announcements-loading">
            <RefreshCw size={22} className="announcements-spinner" />
            <p>Loading announcements...</p>
          </div>
        ) : filteredAnnouncements.length === 0 ? (
          <div className="announcements-empty">
            <Megaphone size={38} />
            <h3>No announcements found</h3>
            <p>
              {searchTerm
                ? "Try another search term."
                : "Create your first announcement to get started."}
            </p>
          </div>
        ) : (
          <div className="announcements-table-wrapper">
            <table className="announcements-table">
              <thead>
                <tr>
                  <th>Announcement</th>
                  <th>Status</th>
                  <th>Publication Date</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredAnnouncements.map((announcement) => (
                  <tr key={announcement.id}>
                    <td>
                      <div className="announcement-title-cell">
                        {announcement.cover_image_url ? (
                          <img
                            src={announcement.cover_image_url}
                            alt=""
                            className="announcement-cover-thumbnail"
                          />
                        ) : (
                          <div className="announcement-cover-placeholder">
                            <Newspaper size={20} />
                          </div>
                        )}

                        <div>
                          <strong>{announcement.title}</strong>
                          <span>/{announcement.slug}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span
                        className={`announcement-status status-${announcement.status}`}
                      >
                        {announcement.status}
                      </span>
                    </td>

                    <td>
                      <span className="announcement-date">
                        <CalendarDays size={15} />
                        {formatDate(announcement.published_at)}
                      </span>
                    </td>

                    <td>{formatDate(announcement.created_at)}</td>

                    <td>
                      <div className="announcement-actions">
                        <button
                          type="button"
                          className="announcement-action-edit"
                          onClick={() => openEditModal(announcement)}
                          title="Edit announcement"
                          aria-label="Edit announcement"
                        >
                          <Pencil size={17} />
                        </button>

                        {announcement.status === "published" ? (
                          <button
                            type="button"
                            className="announcement-action-archive"
                            onClick={() =>
                              updateStatus(announcement, "archived")
                            }
                            title="Archive announcement"
                            aria-label="Archive announcement"
                          >
                            <Archive size={17} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="announcement-action-publish"
                            onClick={() =>
                              updateStatus(announcement, "published")
                            }
                            title="Publish announcement"
                            aria-label="Publish announcement"
                          >
                            <Eye size={17} />
                          </button>
                        )}

                        <button
                          type="button"
                          className="announcement-action-delete"
                          onClick={() => handleDelete(announcement)}
                          title="Delete announcement"
                          aria-label="Delete announcement"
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

      {/* Create and edit announcement modal */}
      {modalOpen && (
        <div
          className="announcements-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            className="announcements-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="announcement-modal-title"
          >
            <div className="announcements-modal-header">
              <div>
                <span className="announcements-eyebrow">
                  CONTENT MANAGEMENT
                </span>

                <h2 id="announcement-modal-title">
                  {editingAnnouncement
                    ? "Edit Announcement"
                    : "Create Announcement"}
                </h2>

                <p>
                  Enter the information for your website announcement.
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
              className="announcements-form"
              onSubmit={handleSubmit}
            >
              {error && (
                <div className="announcements-message announcements-error">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              <div className="announcement-form-group">
                <label htmlFor="announcement-title">
                  Announcement Title *
                </label>

                <input
                  id="announcement-title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter announcement title"
                  required
                />
              </div>

              <div className="announcement-form-group">
                <label htmlFor="announcement-slug">
                  URL Slug *
                </label>

                <input
                  id="announcement-slug"
                  name="slug"
                  type="text"
                  value={formData.slug}
                  onChange={handleChange}
                  placeholder="announcement-url"
                  required
                />

                <small>
                  Used in the announcement's website URL.
                </small>
              </div>

              <div className="announcement-form-group">
                <label htmlFor="announcement-excerpt">
                  Short Summary
                </label>

                <textarea
                  id="announcement-excerpt"
                  name="excerpt"
                  value={formData.excerpt}
                  onChange={handleChange}
                  placeholder="Write a short introduction..."
                  rows="3"
                />
              </div>

              <div className="announcement-form-group">
                <label htmlFor="announcement-content">
                  Full Content *
                </label>

                <textarea
                  id="announcement-content"
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  placeholder="Write the full announcement here..."
                  rows="7"
                  required
                />
              </div>

              {/* Upload announcement cover directly to Supabase Storage */}
              <ImageUpload
                label="Announcement Cover Image"
                value={formData.cover_image_url}
                onChange={(imageUrl) =>
                  setFormData((current) => ({
                    ...current,
                    cover_image_url: imageUrl,
                  }))
                }
                folder="announcements"
                disabled={saving}
              />

              <div className="announcement-form-group">
                <label htmlFor="announcement-status">
                  Publication Status
                </label>

                <select
                  id="announcement-status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="announcements-form-actions">
                <button
                  type="button"
                  className="announcement-cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="announcement-save-button"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <RefreshCw
                        size={17}
                        className="announcements-spinner"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={17} />
                      {editingAnnouncement
                        ? "Save Changes"
                        : "Create Announcement"}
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

export default AnnouncementsManagement;
