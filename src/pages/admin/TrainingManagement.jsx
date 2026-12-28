
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  BookOpen,
  Clock,
  Eye,
  EyeOff,
  RefreshCw,
  GraduationCap,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import ImageUpload from "../../components/ImageUpload";

import "./TrainingManagement.css";

// Initial form values.
const emptyForm = {
  title: "",
  slug: "",
  duration: "",
  summary: "",
  description: "",
  curriculum: "",
  image_url: "",
  display_order: 0,
  is_published: false,
};

// Convert a course title into a URL-friendly slug.
function createSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function TrainingManagement() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve all training courses from Supabase.
  async function fetchCourses() {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("training_courses")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setCourses([]);
    } else {
      setCourses(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    fetchCourses();
  }, []);

  // Update form fields.
  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  // Generate a slug automatically when creating a new course.
  function handleTitleChange(event) {
    const title = event.target.value;

    setForm((previous) => ({
      ...previous,
      title,
      slug: editingCourse
        ? previous.slug
        : createSlug(title),
    }));
  }

  // Open a clean form for a new course.
  function openAddModal() {
    setEditingCourse(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  }

  // Load an existing course into the editing form.
  function openEditModal(course) {
    setEditingCourse(course);

    setForm({
      title: course.title || "",
      slug: course.slug || "",
      duration: course.duration || "",
      summary: course.summary || "",
      description: course.description || "",
      curriculum: Array.isArray(course.curriculum)
        ? course.curriculum.join("\n")
        : "",
      image_url: course.image_url || "",
      display_order: course.display_order ?? 0,
      is_published: course.is_published ?? false,
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  }

  function closeModal() {
    if (saving) return;

    setShowModal(false);
    setEditingCourse(null);
    setForm(emptyForm);
  }

  // Save a new course or update an existing one.
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.title.trim() || !form.slug.trim()) {
      setError("Please provide both a course title and URL slug.");
      return;
    }

    const curriculumItems = form.curriculum
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);

    const courseData = {
      title: form.title.trim(),
      slug: createSlug(form.slug),
      duration: form.duration.trim() || null,
      summary: form.summary.trim() || null,
      description: form.description.trim() || null,
      curriculum: curriculumItems,
      image_url: form.image_url.trim() || null,
      display_order: Number(form.display_order) || 0,
      is_published: form.is_published,
      updated_at: new Date().toISOString(),
    };

    setSaving(true);

    let result;

    if (editingCourse) {
      result = await supabase
        .from("training_courses")
        .update(courseData)
        .eq("id", editingCourse.id);
    } else {
      result = await supabase
        .from("training_courses")
        .insert([courseData]);
    }

    setSaving(false);

    if (result.error) {
      setError(
        result.error.code === "23505"
          ? "This URL slug is already being used. Please choose another."
          : result.error.message
      );
      return;
    }

    setSuccess(
      editingCourse
        ? "Training course updated successfully."
        : "Training course added successfully."
    );

    setShowModal(false);
    setEditingCourse(null);
    setForm(emptyForm);

    await fetchCourses();
  }

  // Change a course's public visibility.
  async function togglePublish(course) {
    setError("");
    setSuccess("");

    const { error: updateError } = await supabase
      .from("training_courses")
      .update({
        is_published: !course.is_published,
        updated_at: new Date().toISOString(),
      })
      .eq("id", course.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setSuccess(
      course.is_published
        ? "Course unpublished successfully."
        : "Course published successfully."
    );

    await fetchCourses();
  }

  // Permanently delete a course after confirmation.
  async function handleDelete(course) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${course.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    const { error: deleteError } = await supabase
      .from("training_courses")
      .delete()
      .eq("id", course.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setSuccess("Training course deleted successfully.");
    await fetchCourses();
  }

  // Filter courses using their titles, descriptions, or slugs.
  const filteredCourses = courses.filter((course) => {
    const search = searchTerm.toLowerCase();

    return (
      course.title?.toLowerCase().includes(search) ||
      course.slug?.toLowerCase().includes(search) ||
      course.summary?.toLowerCase().includes(search)
    );
  });

  const publishedCount = courses.filter(
    (course) => course.is_published
  ).length;

  const draftCount = courses.length - publishedCount;

  return (
    <div className="training-management">
      {/* Page heading */}
      <div className="training-page-header">
        <div>
          <span className="training-eyebrow">
            CONTENT MANAGEMENT
          </span>

          <h1>Training Management</h1>

          <p>
            Create, update, and manage the training courses
            displayed on your website.
          </p>
        </div>

        <button
          type="button"
          className="training-add-button"
          onClick={openAddModal}
        >
          <Plus size={19} />
          <span>Add Training Course</span>
        </button>
      </div>

      {/* Feedback messages */}
      {error && !showModal && (
        <div className="training-alert training-alert-error">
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
        <div className="training-alert training-alert-success">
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
      <div className="training-stats-grid">
        <div className="training-stat-card">
          <div className="training-stat-icon training-icon-total">
            <BookOpen size={22} />
          </div>
          <div>
            <span>Total Courses</span>
            <h3>{courses.length}</h3>
          </div>
        </div>

        <div className="training-stat-card">
          <div className="training-stat-icon training-icon-published">
            <Eye size={22} />
          </div>
          <div>
            <span>Published Courses</span>
            <h3>{publishedCount}</h3>
          </div>
        </div>

        <div className="training-stat-card">
          <div className="training-stat-icon training-icon-draft">
            <EyeOff size={22} />
          </div>
          <div>
            <span>Draft Courses</span>
            <h3>{draftCount}</h3>
          </div>
        </div>
      </div>

      {/* Course listing */}
      <section className="training-content-card">
        <div className="training-list-header">
          <div>
            <h2>All Training Courses</h2>
            <p>Manage your available training programmes.</p>
          </div>

          <button
            type="button"
            className="training-refresh-button"
            onClick={fetchCourses}
            disabled={loading}
            aria-label="Refresh courses"
            title="Refresh courses"
          >
            <RefreshCw
              size={18}
              className={loading ? "training-spinning" : ""}
            />
          </button>
        </div>

        <div className="training-search-wrapper">
          <Search size={19} />

          <input
            type="search"
            placeholder="Search training courses..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        {loading ? (
          <div className="training-empty-state">
            <RefreshCw size={28} className="training-spinning" />
            <p>Loading training courses...</p>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="training-empty-state">
            <GraduationCap size={42} />
            <h3>
              {searchTerm
                ? "No matching courses found"
                : "No training courses yet"}
            </h3>
            <p>
              {searchTerm
                ? "Try another search term."
                : "Add your first training course to get started."}
            </p>

            {!searchTerm && (
              <button
                type="button"
                onClick={openAddModal}
                className="training-add-button"
              >
                <Plus size={18} />
                Add First Course
              </button>
            )}
          </div>
        ) : (
          <div className="training-table-wrapper">
            <table className="training-table">
              <thead>
                <tr>
                  <th>Training Course</th>
                  <th>Duration</th>
                  <th>Curriculum</th>
                  <th>Visibility</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCourses.map((course) => (
                  <tr key={course.id}>
                    <td>
                      <div className="training-course-name">
                        <div className="training-course-icon">
                          <GraduationCap size={21} />
                        </div>

                        <div>
                          <strong>{course.title}</strong>
                          <span>/{course.slug}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="training-duration">
                        <Clock size={15} />
                        {course.duration || "Not specified"}
                      </span>
                    </td>

                    <td>
                      <span className="training-curriculum-count">
                        {Array.isArray(course.curriculum)
                          ? course.curriculum.length
                          : 0}{" "}
                        topics
                      </span>
                    </td>

                    <td>
                      <span
                        className={`training-status ${
                          course.is_published
                            ? "training-status-published"
                            : "training-status-draft"
                        }`}
                      >
                        {course.is_published
                          ? "Published"
                          : "Draft"}
                      </span>
                    </td>

                    <td>
                      <div className="training-action-buttons">
                        <button
                          type="button"
                          className="training-action-edit"
                          onClick={() => openEditModal(course)}
                          title="Edit course"
                          aria-label={`Edit ${course.title}`}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          className="training-action-toggle"
                          onClick={() => togglePublish(course)}
                          title={
                            course.is_published
                              ? "Unpublish course"
                              : "Publish course"
                          }
                          aria-label={
                            course.is_published
                              ? `Unpublish ${course.title}`
                              : `Publish ${course.title}`
                          }
                        >
                          {course.is_published ? (
                            <EyeOff size={17} />
                          ) : (
                            <Eye size={17} />
                          )}
                        </button>

                        <button
                          type="button"
                          className="training-action-delete"
                          onClick={() => handleDelete(course)}
                          title="Delete course"
                          aria-label={`Delete ${course.title}`}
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

      {/* Add / edit course modal */}
      {showModal && (
        <div
          className="training-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            className="training-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="training-modal-title"
          >
            <div className="training-modal-header">
              <div>
                <span className="training-eyebrow">
                  COURSE DETAILS
                </span>

                <h2 id="training-modal-title">
                  {editingCourse
                    ? "Edit Training Course"
                    : "Add Training Course"}
                </h2>

                <p>
                  Enter the information for this training programme.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="training-modal-close"
                disabled={saving}
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            {error && (
              <div className="training-alert training-alert-error">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <form
              className="training-form"
              onSubmit={handleSubmit}
            >
              <div className="training-form-grid">
                <div className="training-form-group training-form-full">
                  <label htmlFor="training-title">
                    Course Title *
                  </label>
                  <input
                    id="training-title"
                    name="title"
                    type="text"
                    value={form.title}
                    onChange={handleTitleChange}
                    placeholder="e.g. Full Stack Web Development"
                    required
                  />
                </div>

                <div className="training-form-group">
                  <label htmlFor="training-slug">
                    URL Slug *
                  </label>
                  <input
                    id="training-slug"
                    name="slug"
                    type="text"
                    value={form.slug}
                    onChange={handleChange}
                    placeholder="full-stack-web-development"
                    required
                  />
                  <small>
                    Used in the course website URL.
                  </small>
                </div>

                <div className="training-form-group">
                  <label htmlFor="training-duration">
                    Duration
                  </label>
                  <input
                    id="training-duration"
                    name="duration"
                    type="text"
                    value={form.duration}
                    onChange={handleChange}
                    placeholder="e.g. 3 Months"
                  />
                </div>

                <div className="training-form-group training-form-full">
                  <label htmlFor="training-summary">
                    Short Summary
                  </label>
                  <textarea
                    id="training-summary"
                    name="summary"
                    rows="3"
                    value={form.summary}
                    onChange={handleChange}
                    placeholder="Briefly introduce this training course..."
                  />
                </div>

                <div className="training-form-group training-form-full">
                  <label htmlFor="training-description">
                    Full Description
                  </label>
                  <textarea
                    id="training-description"
                    name="description"
                    rows="5"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Provide detailed information about this course..."
                  />
                </div>

                <div className="training-form-group training-form-full">
                  <label htmlFor="training-curriculum">
                    Course Curriculum
                  </label>
                  <textarea
                    id="training-curriculum"
                    name="curriculum"
                    rows="5"
                    value={form.curriculum}
                    onChange={handleChange}
                    placeholder={"Enter one topic per line:\nIntroduction to Computing\nHTML and CSS\nJavaScript Fundamentals"}
                  />
                  <small>
                    Enter each curriculum topic on a separate line.
                  </small>
                </div>

                {/* Upload course image directly to Supabase Storage. */}
                <div className="training-form-group training-form-full">
                  <ImageUpload
                    label="Course Image"
                    value={form.image_url}
                    onChange={(imageUrl) =>
                      setForm((current) => ({
                        ...current,
                        image_url: imageUrl,
                      }))
                    }
                    folder="training"
                    disabled={saving}
                  />
                </div>

                <div className="training-form-group">
                  <label htmlFor="training-order">
                    Display Order
                  </label>
                  <input
                    id="training-order"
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

                <div className="training-form-group training-form-publish">
                  <label className="training-checkbox-label">
                    <input
                      type="checkbox"
                      name="is_published"
                      checked={form.is_published}
                      onChange={handleChange}
                    />
                    <span>
                      Publish this course on the website
                    </span>
                  </label>
                </div>
              </div>

              <div className="training-form-actions">
                <button
                  type="button"
                  className="training-cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="training-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingCourse
                      ? "Save Changes"
                      : "Add Course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default TrainingManagement;
