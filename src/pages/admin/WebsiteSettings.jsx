
import { useEffect, useState } from "react";
import {
  Building2,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Globe,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Image,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import ImageUpload from "../../components/ImageUpload";

import "./WebsiteSettings.css";

// Default values shown before settings are loaded from Supabase.
const initialSettings = {
  business_name: "",
  tagline: "",
  slogan: "",
  phone_primary: "",
  phone_secondary: "",
  email: "",
  address: "",
  whatsapp_number: "",
  logo_url: "",
};

function WebsiteSettings() {
  const [settings, setSettings] = useState(initialSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  // Load the existing business settings from Supabase.
  const fetchSettings = async () => {
    setLoading(true);
    setMessage(null);

    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", true)
      .maybeSingle();

    if (error) {
      console.error("Website settings error:", error.message);

      setMessage({
        type: "error",
        text: "Unable to load website settings. Please try again.",
      });
    } else if (data) {
      setSettings({
        business_name: data.business_name || "",
        tagline: data.tagline || "",
        slogan: data.slogan || "",
        phone_primary: data.phone_primary || "",
        phone_secondary: data.phone_secondary || "",
        email: data.email || "",
        address: data.address || "",
        whatsapp_number: data.whatsapp_number || "",
        logo_url: data.logo_url || "",
      });
    } else {
      setMessage({
        type: "error",
        text: "No website settings record was found in the database.",
      });
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Keep the form state updated as the administrator types.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setSettings((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Save the business settings to the existing Supabase record.
  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setMessage(null);

    const { error } = await supabase
      .from("site_settings")
      .update({
        ...settings,
        updated_at: new Date().toISOString(),
      })
      .eq("id", true);

    if (error) {
      console.error("Saving website settings failed:", error.message);

      setMessage({
        type: "error",
        text: error.message || "Unable to save website settings.",
      });
    } else {
      setMessage({
        type: "success",
        text: "Website settings saved successfully.",
      });
    }

    setSaving(false);
  };

  if (loading) {
    return (
      <div className="website-settings-loading">
        <RefreshCw size={25} className="website-settings-spinner" />
        <p>Loading website settings...</p>
      </div>
    );
  }

  return (
    <div className="website-settings-page">
      {/* Page heading */}
      <div className="website-settings-header">
        <div>
          <span className="website-settings-eyebrow">
            WEBSITE CONFIGURATION
          </span>

          <h1>Website Settings</h1>

          <p>
            Manage your business information and public website contact
            details.
          </p>
        </div>

        <button
          type="button"
          className="website-settings-refresh"
          onClick={fetchSettings}
          disabled={saving}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Success and error messages */}
      {message && (
        <div
          className={`website-settings-message ${
            message.type === "success"
              ? "website-settings-success"
              : "website-settings-error"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle size={18} />
          ) : (
            <AlertCircle size={18} />
          )}

          <span>{message.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Business information */}
        <section className="website-settings-card">
          <div className="website-settings-section-heading">
            <div className="website-settings-section-icon">
              <Building2 size={20} />
            </div>

            <div>
              <h2>Business Information</h2>
              <p>Basic information about your organisation.</p>
            </div>
          </div>

          <div className="website-settings-form-grid">
            <div className="website-settings-field full-width">
              <label htmlFor="business_name">Business Name</label>

              <input
                id="business_name"
                name="business_name"
                type="text"
                value={settings.business_name}
                onChange={handleChange}
                placeholder="Enter business name"
                required
              />
            </div>

            <div className="website-settings-field">
              <label htmlFor="tagline">Tagline</label>

              <input
                id="tagline"
                name="tagline"
                type="text"
                value={settings.tagline}
                onChange={handleChange}
                placeholder="Enter business tagline"
              />
            </div>

            <div className="website-settings-field">
              <label htmlFor="slogan">Business Slogan</label>

              <input
                id="slogan"
                name="slogan"
                type="text"
                value={settings.slogan}
                onChange={handleChange}
                placeholder="Enter business slogan"
              />
            </div>
          </div>
        </section>

        {/* Contact information */}
        <section className="website-settings-card">
          <div className="website-settings-section-heading">
            <div className="website-settings-section-icon">
              <Phone size={20} />
            </div>

            <div>
              <h2>Contact Information</h2>
              <p>Manage the contact details displayed on your website.</p>
            </div>
          </div>

          <div className="website-settings-form-grid">
            <div className="website-settings-field">
              <label htmlFor="phone_primary">
                <Phone size={14} />
                Primary Phone Number
              </label>

              <input
                id="phone_primary"
                name="phone_primary"
                type="tel"
                value={settings.phone_primary}
                onChange={handleChange}
                placeholder="Enter primary phone number"
              />
            </div>

            <div className="website-settings-field">
              <label htmlFor="phone_secondary">
                <Phone size={14} />
                Secondary Phone Number
              </label>

              <input
                id="phone_secondary"
                name="phone_secondary"
                type="tel"
                value={settings.phone_secondary}
                onChange={handleChange}
                placeholder="Enter secondary phone number"
              />
            </div>

            <div className="website-settings-field">
              <label htmlFor="email">
                <Mail size={14} />
                Business Email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={settings.email}
                onChange={handleChange}
                placeholder="Enter business email"
              />
            </div>

            <div className="website-settings-field">
              <label htmlFor="whatsapp_number">
                <MessageCircle size={14} />
                WhatsApp Number
              </label>

              <input
                id="whatsapp_number"
                name="whatsapp_number"
                type="tel"
                value={settings.whatsapp_number}
                onChange={handleChange}
                placeholder="Enter WhatsApp number"
              />

              <small>
                Include the country code, for example, 2349051624232.
              </small>
            </div>

            <div className="website-settings-field full-width">
              <label htmlFor="address">
                <MapPin size={14} />
                Business Address
              </label>

              <textarea
                id="address"
                name="address"
                value={settings.address}
                onChange={handleChange}
                placeholder="Enter complete business address"
                rows={3}
              />
            </div>
          </div>
        </section>

        {/* Branding information */}
        <section className="website-settings-card">
          <div className="website-settings-section-heading">
            <div className="website-settings-section-icon">
              <Image size={20} />
            </div>

            <div>
              <h2>Website Branding</h2>
              <p>Manage your organisation's website logo.</p>
            </div>
          </div>

          <ImageUpload
            label="Business Logo"
            value={settings.logo_url}
            onChange={(imageUrl) =>
              setSettings((previous) => ({
                ...previous,
                logo_url: imageUrl,
              }))
            }
            folder="branding"
            disabled={saving}
          />
        </section>

        {/* Save settings */}
        <div className="website-settings-footer">
          <div className="website-settings-footer-note">
            <Globe size={17} />
            <span>
              Your changes are saved to the website settings database.
            </span>
          </div>

          <button
            type="submit"
            className="website-settings-save-button"
            disabled={saving}
          >
            {saving ? (
              <>
                <RefreshCw
                  size={17}
                  className="website-settings-spinner"
                />
                Saving...
              </>
            ) : (
              <>
                <Save size={17} />
                Save Settings
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default WebsiteSettings;
