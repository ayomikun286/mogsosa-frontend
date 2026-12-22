
import React, { useState } from "react";
import {
  X,
  Upload,
  Image as ImageIcon,
  FileText,
  Trash2,
  LoaderCircle,
} from "lucide-react";

import { uploadHeritage } from "../../services/admin/heritageService.js";

const COLLECTION_OPTIONS = [
  { value: "class-photographs", label: "Class photographs" },
  { value: "school-life", label: "School life" },
  { value: "sports-and-competitions", label: "Sports and competitions" },
  { value: "documents", label: "Documents" },
  { value: "teachers-and-staff", label: "Teachers and staff" },
  { value: "memories", label: "Memories" },
];

const MAX_FILE_SIZE = 15 * 1024 * 1024;

const HeritageUploadModal = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    collectionType: "class-photographs",
    dateLabel: "",
    source: "",
    copyright: "",
    badgeLabel: "",
  });

  const [images, setImages] = useState([]);
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImages = (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    if (images.length + selectedFiles.length > 10) {
      setError("You can upload a maximum of 10 images.");
      e.target.value = "";
      return;
    }

    const invalidFile = selectedFiles.find(
      (file) =>
        !file.type.startsWith("image/") ||
        file.size > MAX_FILE_SIZE
    );

    if (invalidFile) {
      setError(
        invalidFile.size > MAX_FILE_SIZE
          ? `${invalidFile.name} exceeds the 15 MB limit.`
          : `${invalidFile.name} is not a supported image.`
      );
      e.target.value = "";
      return;
    }

    setError("");
    setImages((prev) => [...prev, ...selectedFiles]);
    e.target.value = "";
  };

  const handleDocument = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      setError("Document must not exceed 15 MB.");
      e.target.value = "";
      return;
    }

    const allowedExtensions = [
      "pdf",
      "doc",
      "docx",
      "xls",
      "xlsx",
      "ppt",
      "pptx",
    ];

    const extension = file.name.split(".").pop().toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      setError("Unsupported document format.");
      e.target.value = "";
      return;
    }

    setError("");
    setDocument(file);
    e.target.value = "";
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.title.trim()) {
      setError("Please enter a Heritage title.");
      return;
    }

    if (!images.length && !document) {
      setError("Please select at least one image or a document.");
      return;
    }

    const payload = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      payload.append(key, value);
    });

    images.forEach((image) => {
      payload.append("images", image);
    });

    if (document) {
      payload.append("document", document);
    }

    try {
      setLoading(true);

      await uploadHeritage(payload);

      onSuccess?.();
      onClose();
    } catch (err) {
      setError(
        err.message || "Unable to upload Heritage record. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#8e1b1b] focus:ring-2 focus:ring-[#8e1b1b]/10";

  const labelClass = "mb-2 block text-sm font-medium text-gray-700";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Add Heritage Record
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Preserve photographs, documents, school history and memories.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-5 overflow-y-auto px-6 py-6"
        >
          {/* Title */}
          <div>
            <label className={labelClass}>Heritage title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              maxLength={150}
              placeholder="e.g. Class of 1985 graduation photograph"
              className={inputClass}
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className={labelClass}>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              maxLength={3000}
              placeholder="Share the history or context behind this record..."
              className={`${inputClass} resize-none`}
            />
          </div>

          {/* Collection and Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Collection *</label>
              <select
                name="collectionType"
                value={formData.collectionType}
                onChange={handleChange}
                className={inputClass}
                required
              >
                {COLLECTION_OPTIONS.map((collection) => (
                  <option key={collection.value} value={collection.value}>
                    {collection.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Date / Period</label>
              <input
                type="text"
                name="dateLabel"
                value={formData.dateLabel}
                onChange={handleChange}
                maxLength={100}
                placeholder="e.g. 1985 or 1980s"
                className={inputClass}
              />
            </div>
          </div>

          {/* Source */}
          <div>
            <label className={labelClass}>Source</label>
            <input
              type="text"
              name="source"
              value={formData.source}
              onChange={handleChange}
              maxLength={500}
              placeholder="e.g. Class of 1985 archive"
              className={inputClass}
            />
          </div>

          {/* Copyright */}
          <div>
            <label className={labelClass}>Copyright / Permission</label>
            <input
              type="text"
              name="copyright"
              value={formData.copyright}
              onChange={handleChange}
              maxLength={500}
              placeholder="e.g. Used with permission from the contributor."
              className={inputClass}
            />
          </div>

          {/* Badge */}
          <div>
            <label className={labelClass}>Badge label</label>
            <input
              type="text"
              name="badgeLabel"
              value={formData.badgeLabel}
              onChange={handleChange}
              maxLength={100}
              placeholder="Optional label"
              className={inputClass}
            />
          </div>

          {/* Images */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className={labelClass}>Photographs / Images</label>
              <span className="text-xs text-gray-400">
                Up to 10 images · 15 MB each
              </span>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 px-4 py-7 text-center transition hover:border-[#8e1b1b] hover:bg-red-50/30">
              <ImageIcon size={28} className="mb-2 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">
                Click to select images
              </span>
              <span className="mt-1 text-xs text-gray-400">
                JPEG, PNG, WebP, GIF and other supported image formats
              </span>

              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImages}
                className="hidden"
                disabled={images.length >= 10}
              />
            </label>

            {images.length > 0 && (
              <div className="mt-3 space-y-2">
                {images.map((image, index) => (
                  <div
                    key={`${image.name}-${index}`}
                    className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <ImageIcon
                        size={18}
                        className="shrink-0 text-[#8e1b1b]"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-gray-700">
                          {image.name}
                        </p>
                        <p className="text-xs text-gray-400">
                          {(image.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Document */}
          <div>
            <label className={labelClass}>Document (optional)</label>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 px-4 py-4 transition hover:border-[#8e1b1b]">
              <div className="rounded-lg bg-red-50 p-3 text-[#8e1b1b]">
                <FileText size={22} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-700">
                  {document ? document.name : "Choose a document"}
                </p>
                <p className="text-xs text-gray-400">
                  PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX · 15 MB max
                </p>
              </div>

              <Upload size={18} className="text-gray-400" />

              <input
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                onChange={handleDocument}
                className="hidden"
              />
            </label>

            {document && (
              <button
                type="button"
                onClick={() => setDocument(null)}
                className="mt-2 text-xs font-medium text-red-600 hover:underline"
              >
                Remove document
              </button>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#8e1b1b] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#721515] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={17} />
                  Submit Heritage Record
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HeritageUploadModal;
