
import { useRef, useState } from "react";
import { ImagePlus, Upload, X, LoaderCircle } from "lucide-react";

import { supabase } from "../lib/supabase";

import "./ImageUpload.css";

function ImageUpload({
  label = "Upload Image",
  value = "",
  onChange,
  folder = "general",
  disabled = false,
}) {
  const fileInputRef = useRef(null);

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  // Validate and upload the selected image to Supabase Storage.
  async function handleFileChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/svg+xml",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG, WebP, or SVG image.");
      event.target.value = "";
      return;
    }

    const maximumSize = 5 * 1024 * 1024;

    if (file.size > maximumSize) {
      setError("Image size must not exceed 5MB.");
      event.target.value = "";
      return;
    }

    setUploading(true);

    try {
      const safeFileName = file.name
        .toLowerCase()
        .replace(/[^a-z0-9.-]/g, "-");

      const filePath = `${folder}/${Date.now()}-${safeFileName}`;

      const { error: uploadError } = await supabase.storage
        .from("website-media")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data } = supabase.storage
        .from("website-media")
        .getPublicUrl(filePath);

      onChange(data.publicUrl);
    } catch (uploadError) {
      console.error("Image upload failed:", uploadError);

      setError(
        uploadError.message || "Unable to upload image. Please try again."
      );
    } finally {
      setUploading(false);

      // Allow selecting the same file again.
      event.target.value = "";
    }
  }

  // Clear the selected image URL from the parent form.
  function handleRemove() {
    onChange("");
    setError("");
  }

  return (
    <div className="image-upload-field">
      <label className="image-upload-label">{label}</label>

      {value ? (
        <div className="image-upload-preview">
          <img src={value} alt="Selected upload preview" />

          <button
            type="button"
            className="image-upload-remove"
            onClick={handleRemove}
            disabled={disabled || uploading}
            aria-label="Remove selected image"
          >
            <X size={17} />
          </button>
        </div>
      ) : (
        <div className="image-upload-empty">
          <ImagePlus size={30} />

          <strong>No image selected</strong>

          <span>JPG, PNG, WebP or SVG · Maximum 5MB</span>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        onChange={handleFileChange}
        disabled={disabled || uploading}
        hidden
      />

      <button
        type="button"
        className="image-upload-button"
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled || uploading}
      >
        {uploading ? (
          <>
            <LoaderCircle size={17} className="image-upload-spinner" />
            Uploading...
          </>
        ) : (
          <>
            <Upload size={17} />
            {value ? "Change Image" : "Choose Image"}
          </>
        )}
      </button>

      {error && (
        <p className="image-upload-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default ImageUpload;
