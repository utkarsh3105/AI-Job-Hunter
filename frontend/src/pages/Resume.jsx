
import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  CloudUpload,
  FileText,
  Download,
  RefreshCw,
  Trash2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import api from "../services/api";
import "./Resume.css";

function Resume({ token, onBack, onLogout }) {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);

  const busy = loading || uploading || downloading || deleting;

  // Fetch existing resume
  useEffect(() => {
    const controller = new AbortController();

    const fetchResume = async () => {
      try {
        const response = await api.get("/resume", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });

        setResume(response.data);
      } catch (err) {
        if (controller.signal.aborted) return;

        if (err.response?.status === 404) {
          setResume(null);
        } else if (err.response?.status === 401) {
          onLogout();
        } else {
          setError("Unable to load your resume.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchResume();

    return () => controller.abort();
  }, [token, onLogout]);

  // Upload or replace resume
  const uploadResume = async (file) => {
    if (!file || busy) return;

    setError("");
    setSuccess("");

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are allowed.");
      return;
    }

    if (file.size === 0) {
      setError("The selected file is empty.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must not exceed 5 MB.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);
    setProgress(0);

    try {
      const response = await api.post(
        "/resume/upload",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
          onUploadProgress: (event) => {
            if (event.total) {
              setProgress(
                Math.round(
                  (event.loaded * 100) / event.total
                )
              );
            }
          },
        }
      );

      setResume(response.data);

      setSuccess(
        resume
          ? "Resume replaced successfully!"
          : "Resume uploaded successfully!"
      );

      setProgress(100);
    } catch (err) {
      if (err.response?.status === 401) {
        onLogout();
      } else if (err.response?.status === 413) {
        setError("File size exceeds the allowed limit.");
      } else if (err.response?.status === 400) {
        setError("Please select a valid PDF file.");
      } else {
        setError("Resume upload failed. Please try again.");
      }
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // File selection
  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    uploadResume(file);
  };

  // Drag and drop
  const handleDragOver = (event) => {
    event.preventDefault();

    if (!busy) {
      setDragging(true);
    }
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);

    if (busy) return;

    if (event.dataTransfer.files.length !== 1) {
      setError("Please select one PDF file at a time.");
      return;
    }

    uploadResume(event.dataTransfer.files[0]);
  };

  // Download resume
  const downloadResume = async () => {
    if (!resume || busy) return;

    setDownloading(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.get("/resume/download", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: "blob",
      });

      const blob = new Blob([response.data], {
        type: "application/pdf",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = resume.originalFileName;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setSuccess("Resume download started!");
    } catch (err) {
      if (err.response?.status === 401) {
        onLogout();
      } else {
        setError("Unable to download resume.");
      }
    } finally {
      setDownloading(false);
    }
  };

  // Delete resume
  const deleteResume = async () => {
    if (!resume || busy) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete your resume?"
    );

    if (!confirmed) return;

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      await api.delete("/resume", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setResume(null);
      setSuccess("Resume deleted successfully!");
    } catch (err) {
      if (err.response?.status === 401) {
        onLogout();
      } else {
        setError("Unable to delete resume.");
      }
    } finally {
      setDeleting(false);
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Format upload date
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="resume-page">
      <div className="resume-container">

        {/* Back button */}
        <button
          className="resume-back-btn"
          onClick={onBack}
          disabled={busy}
        >
          <ArrowLeft size={19} />
          Back to Dashboard
        </button>

        {/* Page heading */}
        <div className="resume-heading">
          <div className="resume-heading-icon">
            <FileText size={28} />
          </div>

          <div>
            <h1>Resume Management</h1>
            <p>
              Upload and manage your professional resume.
            </p>
          </div>
        </div>

        {/* Success message */}
        {success && (
          <div className="resume-alert resume-success" role="status">
            <CheckCircle2 size={20} />
            <span>{success}</span>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="resume-alert resume-error" role="alert">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        {/* Upload section */}
        <div
          className={`resume-upload-zone ${
            dragging ? "resume-dragging" : ""
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="resume-upload-icon">
            <CloudUpload size={38} />
          </div>

          <h2>
            {resume
              ? "Upload a new resume"
              : "Drag & drop your resume here"}
          </h2>

          <p>
            {resume
              ? "Uploading a new resume will replace your existing resume."
              : "Or browse files from your device."}
          </p>

          <input
            type="file"
            accept=".pdf,application/pdf"
            ref={fileInputRef}
            onChange={handleFileChange}
            disabled={busy}
            hidden
          />

          <button
            className="resume-primary-btn"
            onClick={() => fileInputRef.current?.click()}
            disabled={busy}
          >
            {uploading ? (
              <LoaderCircle
                size={19}
                className="resume-spinner"
              />
            ) : (
              <CloudUpload size={19} />
            )}

            {uploading ? "Uploading..." : "Browse Files"}
          </button>

          <span className="resume-file-hint">
            PDF only • Maximum file size 5 MB
          </span>

          {/* Upload progress */}
          {uploading && (
            <div className="resume-progress-section">
              <div className="resume-progress-label">
                <span>
                  {progress === 100
                    ? "Processing..."
                    : "Uploading resume..."}
                </span>
                <span>{progress}%</span>
              </div>

              <div
                className="resume-progress-track"
                role="progressbar"
                aria-label="Upload progress"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="resume-progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Current resume section */}
        <div className="resume-current-card">
          <h2>Current Resume</h2>

          {loading ? (
            <div className="resume-empty-state">
              <LoaderCircle
                size={30}
                className="resume-spinner"
              />
              <p>Loading your resume...</p>
            </div>
          ) : resume ? (
            <>
              <div className="resume-file-details">
                <div className="resume-pdf-icon">
                  <FileText size={32} />
                  <span>PDF</span>
                </div>

                <div className="resume-file-info">
                  <h3>{resume.originalFileName}</h3>

                  <p>
                    {formatFileSize(resume.fileSize)}
                    {" • PDF Document"}
                  </p>

                  <p>
                    Uploaded: {formatDate(resume.uploadedAt)}
                  </p>

                  <span className="resume-status">
                    <CheckCircle2 size={15} />
                    Successfully uploaded
                  </span>
                </div>
              </div>

              <div className="resume-actions">
                <button
                  className="resume-action-btn"
                  onClick={downloadResume}
                  disabled={busy}
                >
                  {downloading ? (
                    <LoaderCircle
                      size={18}
                      className="resume-spinner"
                    />
                  ) : (
                    <Download size={18} />
                  )}

                  {downloading ? "Downloading..." : "Download"}
                </button>

                <button
                  className="resume-action-btn"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={busy}
                >
                  <RefreshCw size={18} />
                  Replace
                </button>

                <button
                  className="resume-action-btn resume-delete-btn"
                  onClick={deleteResume}
                  disabled={busy}
                >
                  {deleting ? (
                    <LoaderCircle
                      size={18}
                      className="resume-spinner"
                    />
                  ) : (
                    <Trash2 size={18} />
                  )}

                  {deleting ? "Deleting..." : "Delete"}
                </button>
              </div>
            </>
          ) : (
            <div className="resume-empty-state">
              <FileText size={42} />
              <h3>No resume available</h3>
              <p>Upload your resume to get started.</p>
            </div>
          )}
        </div>

        {/* Future AI features */}
        <div className="resume-ai-card">
          <div className="resume-ai-header">
            <div className="resume-ai-title">
              <Sparkles size={23} />
              <h2>AI Resume Analysis</h2>
            </div>

            <span className="resume-coming-soon">
              Coming Soon
            </span>
          </div>

          <p>
            Get intelligent insights to improve your resume
            and discover relevant job opportunities.
          </p>

          <div className="resume-ai-features">
            <span>ATS Score</span>
            <span>Skill Gap Analysis</span>
            <span>Resume Suggestions</span>
            <span>Job Matching</span>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Resume;
