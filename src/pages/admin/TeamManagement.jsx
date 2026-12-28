
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Users,
  Eye,
  EyeOff,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  UserRound,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import ImageUpload from "../../components/ImageUpload";

import "./TeamManagement.css";

const emptyForm = {
  full_name: "",
  role: "",
  biography: "",
  photo_url: "",
  display_order: 0,
  is_active: true,
};

function TeamManagement() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch all team members from Supabase.
  async function fetchMembers() {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("team_members")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setMembers([]);
    } else {
      setMembers(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    fetchMembers();
  }, []);

  // Update form fields.
  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  // Open the form for a new team member.
  function openAddModal() {
    setEditingMember(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  }

  // Load an existing member into the form.
  function openEditModal(member) {
    setEditingMember(member);

    setForm({
      full_name: member.full_name || "",
      role: member.role || "",
      biography: member.biography || "",
      photo_url: member.photo_url || "",
      display_order: member.display_order ?? 0,
      is_active: member.is_active ?? true,
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  }

  function closeModal() {
    if (saving) return;

    setShowModal(false);
    setEditingMember(null);
    setForm(emptyForm);
    setError("");
  }

  // Add a new member or update an existing one.
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.full_name.trim() || !form.role.trim()) {
      setError("Please provide the team member's name and role.");
      return;
    }

    const memberData = {
      full_name: form.full_name.trim(),
      role: form.role.trim(),
      biography: form.biography.trim() || null,
      photo_url: form.photo_url.trim() || null,
      display_order: Number(form.display_order) || 0,
      is_active: form.is_active,
      updated_at: new Date().toISOString(),
    };

    setSaving(true);

    let result;

    if (editingMember) {
      result = await supabase
        .from("team_members")
        .update(memberData)
        .eq("id", editingMember.id);
    } else {
      result = await supabase
        .from("team_members")
        .insert([memberData]);
    }

    setSaving(false);

    if (result.error) {
      setError(result.error.message);
      return;
    }

    setSuccess(
      editingMember
        ? "Team member updated successfully."
        : "Team member added successfully."
    );

    setShowModal(false);
    setEditingMember(null);
    setForm(emptyForm);

    await fetchMembers();
  }

  // Activate or deactivate a team member.
  async function toggleStatus(member) {
    setError("");
    setSuccess("");

    const { error: updateError } = await supabase
      .from("team_members")
      .update({
        is_active: !member.is_active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", member.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setSuccess(
      member.is_active
        ? "Team member deactivated successfully."
        : "Team member activated successfully."
    );

    await fetchMembers();
  }

  // Delete a team member.
  async function handleDelete(member) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${member.full_name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    const { error: deleteError } = await supabase
      .from("team_members")
      .delete()
      .eq("id", member.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setSuccess("Team member deleted successfully.");

    await fetchMembers();
  }

  // Filter members by name, role, or biography.
  const filteredMembers = members.filter((member) => {
    const search = searchTerm.toLowerCase();

    return (
      member.full_name?.toLowerCase().includes(search) ||
      member.role?.toLowerCase().includes(search) ||
      member.biography?.toLowerCase().includes(search)
    );
  });

  const activeCount = members.filter(
    (member) => member.is_active
  ).length;

  const inactiveCount = members.length - activeCount;

  return (
    <div className="team-management">

      {/* Page heading */}
      <div className="team-page-header">
        <div>
          <span className="team-eyebrow">
            CONTENT MANAGEMENT
          </span>

          <h1>Team Management</h1>

          <p>
            Manage the people and professionals featured on your website.
          </p>
        </div>

        <button
          type="button"
          className="team-add-button"
          onClick={openAddModal}
        >
          <Plus size={19} />
          <span>Add Team Member</span>
        </button>
      </div>

      {/* Feedback messages */}
      {error && !showModal && (
        <div className="team-alert team-alert-error">
          <AlertCircle size={19} />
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

      {success && (
        <div className="team-alert team-alert-success">
          <CheckCircle size={19} />
          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Summary cards */}
      <div className="team-stats-grid">
        <div className="team-stat-card">
          <div className="team-stat-icon team-icon-total">
            <Users size={22} />
          </div>

          <div>
            <span>Total Team Members</span>
            <h3>{members.length}</h3>
          </div>
        </div>

        <div className="team-stat-card">
          <div className="team-stat-icon team-icon-active">
            <Eye size={22} />
          </div>

          <div>
            <span>Active Members</span>
            <h3>{activeCount}</h3>
          </div>
        </div>

        <div className="team-stat-card">
          <div className="team-stat-icon team-icon-inactive">
            <EyeOff size={22} />
          </div>

          <div>
            <span>Inactive Members</span>
            <h3>{inactiveCount}</h3>
          </div>
        </div>
      </div>

      {/* Team members listing */}
      <section className="team-content-card">
        <div className="team-list-header">
          <div>
            <h2>All Team Members</h2>
            <p>Manage your business team information.</p>
          </div>

          <button
            type="button"
            className="team-refresh-button"
            onClick={fetchMembers}
            disabled={loading}
            title="Refresh team members"
            aria-label="Refresh team members"
          >
            <RefreshCw
              size={18}
              className={loading ? "team-spinning" : ""}
            />
          </button>
        </div>

        {/* Search */}
        <div className="team-search-wrapper">
          <Search size={19} />

          <input
            type="search"
            placeholder="Search team members..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        {/* Loading and empty states */}
        {loading ? (
          <div className="team-empty-state">
            <RefreshCw size={28} className="team-spinning" />
            <p>Loading team members...</p>
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="team-empty-state">
            <Users size={42} />

            <h3>
              {searchTerm
                ? "No matching team members found"
                : "No team members yet"}
            </h3>

            <p>
              {searchTerm
                ? "Try another search term."
                : "Add your first team member to get started."}
            </p>

            {!searchTerm && (
              <button
                type="button"
                className="team-add-button"
                onClick={openAddModal}
              >
                <Plus size={18} />
                Add First Member
              </button>
            )}
          </div>
        ) : (
          <div className="team-table-wrapper">
            <table className="team-table">
              <thead>
                <tr>
                  <th>Team Member</th>
                  <th>Role</th>
                  <th>Display Order</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredMembers.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <div className="team-member-info">
                        {member.photo_url ? (
                          <img
                            src={member.photo_url}
                            alt={member.full_name}
                            className="team-member-avatar"
                          />
                        ) : (
                          <div className="team-member-placeholder">
                            <UserRound size={21} />
                          </div>
                        )}

                        <div>
                          <strong>{member.full_name}</strong>
                          <span>
                            {member.biography
                              ? member.biography
                                  .slice(0, 55)
                                  .concat(
                                    member.biography.length > 55
                                      ? "..."
                                      : ""
                                  )
                              : "No biography added"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>{member.role}</td>

                    <td>
                      <span className="team-order-number">
                        {member.display_order ?? 0}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`team-status ${
                          member.is_active
                            ? "team-status-active"
                            : "team-status-inactive"
                        }`}
                      >
                        {member.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="team-action-buttons">
                        <button
                          type="button"
                          className="team-action-edit"
                          onClick={() => openEditModal(member)}
                          title="Edit team member"
                          aria-label={`Edit ${member.full_name}`}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          className="team-action-toggle"
                          onClick={() => toggleStatus(member)}
                          title={
                            member.is_active
                              ? "Deactivate member"
                              : "Activate member"
                          }
                          aria-label={
                            member.is_active
                              ? `Deactivate ${member.full_name}`
                              : `Activate ${member.full_name}`
                          }
                        >
                          {member.is_active ? (
                            <EyeOff size={17} />
                          ) : (
                            <Eye size={17} />
                          )}
                        </button>

                        <button
                          type="button"
                          className="team-action-delete"
                          onClick={() => handleDelete(member)}
                          title="Delete team member"
                          aria-label={`Delete ${member.full_name}`}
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
      </section>

      {/* Add / edit team member modal */}
      {showModal && (
        <div
          className="team-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div
            className="team-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="team-modal-title"
          >
            <div className="team-modal-header">
              <div>
                <span className="team-eyebrow">
                  TEAM INFORMATION
                </span>

                <h2 id="team-modal-title">
                  {editingMember
                    ? "Edit Team Member"
                    : "Add Team Member"}
                </h2>

                <p>
                  Enter the details of this team member.
                </p>
              </div>

              <button
                type="button"
                className="team-modal-close"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            {error && (
              <div className="team-alert team-alert-error">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <form
              className="team-form"
              onSubmit={handleSubmit}
            >
              <div className="team-form-grid">

                <div className="team-form-group">
                  <label htmlFor="team-full-name">
                    Full Name *
                  </label>

                  <input
                    id="team-full-name"
                    name="full_name"
                    type="text"
                    value={form.full_name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="team-form-group">
                  <label htmlFor="team-role">
                    Job Title / Role *
                  </label>

                  <input
                    id="team-role"
                    name="role"
                    type="text"
                    value={form.role}
                    onChange={handleChange}
                    placeholder="e.g. Founder and CEO"
                    required
                  />
                </div>

                <div className="team-form-group team-form-full">
                  <label htmlFor="team-biography">
                    Biography
                  </label>

                  <textarea
                    id="team-biography"
                    name="biography"
                    rows="5"
                    value={form.biography}
                    onChange={handleChange}
                    placeholder="Write a short professional biography..."
                  />
                </div>

                {/* Upload team member photo directly to Supabase Storage. */}
                <div className="team-form-group team-form-full">
                  <ImageUpload
                    label="Profile Photo"
                    value={form.photo_url}
                    onChange={(imageUrl) =>
                      setForm((current) => ({
                        ...current,
                        photo_url: imageUrl,
                      }))
                    }
                    folder="team"
                    disabled={saving}
                  />
                </div>

                <div className="team-form-group">
                  <label htmlFor="team-display-order">
                    Display Order
                  </label>

                  <input
                    id="team-display-order"
                    name="display_order"
                    type="number"
                    min="0"
                    value={form.display_order}
                    onChange={handleChange}
                  />

                  <small>
                    Lower numbers appear first.
                  </small>
                </div>

                <div className="team-form-group team-form-publish">
                  <label className="team-checkbox-label">
                    <input
                      type="checkbox"
                      name="is_active"
                      checked={form.is_active}
                      onChange={handleChange}
                    />

                    <span>
                      Show this member on the website
                    </span>
                  </label>
                </div>

              </div>

              <div className="team-form-actions">
                <button
                  type="button"
                  className="team-cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="team-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingMember
                      ? "Save Changes"
                      : "Add Team Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default TeamManagement;
