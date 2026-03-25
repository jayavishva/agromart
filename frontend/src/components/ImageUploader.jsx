import React, { useRef, useState } from "react";
import { Button, Form, ProgressBar } from "react-bootstrap";
import { api } from "../api/client";
import { toast } from "react-toastify";

export function ImageUploader({ label = "Upload image", onUploaded }) {
  const fileRef = useRef(null);
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const onPick = (file) => {
    if (!file) return;
    setPreview(URL.createObjectURL(file));
  };

  const upload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return toast.error("Choose an image first");
    const form = new FormData();
    form.append("image", file);

    setUploading(true);
    setProgress(10);
    try {
      const res = await api.post("/api/uploads/image", form, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (evt) => {
          if (!evt.total) return;
          setProgress(Math.min(95, Math.round((evt.loaded / evt.total) * 100)));
        }
      });
      setProgress(100);
      onUploaded?.(res.data.path);
      toast.success("Uploaded");
    } catch (e) {
      toast.error(e?.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
      setTimeout(() => setProgress(0), 500);
    }
  };

  return (
    <div className="bg-light p-3 rounded">
      <div className="fw-semibold mb-2">{label}</div>
      <Form.Control
        type="file"
        accept="image/*"
        ref={fileRef}
        onChange={(e) => onPick(e.target.files?.[0])}
        disabled={uploading}
      />
      {preview ? (
        <div className="mt-2">
          <img
            src={preview}
            alt="preview"
            style={{ width: "100%", maxHeight: 220, objectFit: "cover", borderRadius: 8 }}
          />
        </div>
      ) : null}
      {progress > 0 ? (
        <div className="mt-2">
          <ProgressBar now={progress} />
        </div>
      ) : null}
      <div className="d-grid mt-2">
        <Button variant="dark" onClick={upload} disabled={uploading}>
          {uploading ? "Uploading…" : "Upload image"}
        </Button>
      </div>
      <div className="text-muted small mt-2">After upload, we store the image path in MongoDB.</div>
    </div>
  );
}

