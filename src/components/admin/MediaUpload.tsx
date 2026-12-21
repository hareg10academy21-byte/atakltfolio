"use client";

import { useEffect, useState } from "react";

type Folder = "portfolio/profile" | "portfolio/cv" | "portfolio/projects" | "portfolio/certificates" | "portfolio/about";
type ResourceType = "raw" | "image";
type UploadedAsset = { url: string; publicId: string; resourceType: ResourceType; fileName?: string };

type Props = {
  folder: Folder;
  accept: string;
  onUploaded: (asset: UploadedAsset) => void | Promise<void>;
  label?: string;
  value?: string | null;
  previewUrl?: string;
  onRemove?: () => void | Promise<void>;
  removeLabel?: string;
};

function isPdfUrl(url: string) {
  return url.includes("/raw/upload/") || /\.pdf(?:$|[?#])/i.test(url);
}

function fileNameFromUrl(url: string) {
  try { return decodeURIComponent(new URL(url).pathname.split("/").pop() || "Saved file"); }
  catch { return "Saved file"; }
}

export default function MediaUpload({ folder, accept, onUploaded, label = "Upload media", value, previewUrl, onRemove, removeLabel = "Remove saved file" }: Props) {
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [uploadedPreview, setUploadedPreview] = useState("");
  const [uploadedIsPdf, setUploadedIsPdf] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState("");

  useEffect(() => () => {
    if (uploadedPreview.startsWith("blob:")) URL.revokeObjectURL(uploadedPreview);
  }, [uploadedPreview]);

  const preview = uploadedPreview || value || "";
  const previewIsPdf = uploadedPreview ? uploadedIsPdf : Boolean(value && isPdfUrl(value));
  const fileName = uploadedFileName || (value ? fileNameFromUrl(value) : "");

  async function upload(file: File) {
    setError("");
    setStatus("");
    if (file.size === 0 || file.size > 5_000_000) {
      setError("Choose a file up to 5 MB.");
      return;
    }
    if (!accept.split(",").includes(file.type)) {
      setError(folder === "portfolio/cv" ? "CV files must be PDF, up to 5 MB." : "Choose a supported JPG, PNG, WEBP, or PDF file.");
      return;
    }

    setBusy(true);
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("folder", folder);
      const response = await fetch("/api/upload", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Upload failed");

      try {
        await onUploaded(result as UploadedAsset);
      } catch (saveError) {
        await fetch("/api/upload", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ publicId: result.publicId, resourceType: result.resourceType }),
        }).catch(() => undefined);
        throw saveError;
      }

      const isPdf = file.type === "application/pdf";
      setUploadedPreview(isPdf ? URL.createObjectURL(file) : result.url);
      setUploadedIsPdf(isPdf);
      setUploadedFileName(file.name);
      setStatus("Upload complete.");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!onRemove) return;
    setError("");
    setStatus("");
    setRemoving(true);
    try {
      await onRemove();
      setUploadedPreview("");
      setUploadedIsPdf(false);
      setUploadedFileName("");
      setStatus("File removed from the profile.");
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Could not remove this file");
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div className="upload-control">
      <label>
        {label}
        <input
          type="file"
          accept={accept}
          disabled={busy || removing}
          onChange={event => {
            const file = event.currentTarget.files?.[0];
            if (file) void upload(file);
            event.currentTarget.value = "";
          }}
        />
      </label>
      {busy && <span role="status">Uploading securely to Cloudinary…</span>}
      {fileName && <span className="upload-filename">{fileName}</span>}
      {preview && (previewIsPdf
        ? <a href={uploadedPreview || previewUrl || preview} target="_blank" rel="noreferrer">View current PDF</a>
        : <img className="media-preview" src={preview} alt="Saved profile media preview" />)}
      {status && <span className="success" role="status">{status}</span>}
      {error && <span className="error" role="alert">{error}</span>}
      {preview && onRemove && <button type="button" className="admin-btn danger" disabled={busy || removing} onClick={() => void remove()}>{removing ? "Removing…" : removeLabel}</button>}
    </div>
  );
}
