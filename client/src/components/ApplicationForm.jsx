
import { useState } from "react";
import {
  createApplication,
  updateApplication,
} from "../api/applicationsApi";

import { FiX, FiSave } from "react-icons/fi";

function formatDate(date) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getInitialFormData(application) {
  if (application) {
    return {
      company: application.company || "",
      role: application.role || "",
      location: application.location || "",
      jobType: application.jobType || "Full-time",
      status: application.status || "Saved",
      appliedDate: formatDate(application.appliedDate),
      followUpDate: formatDate(application.followUpDate),
      notes: application.notes || "",
      referral: application.referral || "",
      jobUrl: application.jobUrl || "",
    };
  }

  return {
    company: "",
    role: "",
    location: "",
    jobType: "Full-time",
    status: "Saved",
    appliedDate: formatDate(new Date()),
    followUpDate: "",
    notes: "",
    referral: "",
    jobUrl: "",
  };
}

function ApplicationForm({
  onClose,
  onApplicationAdded,
  application = null,
}) {
  const isEditing = Boolean(application);

  const [formData, setFormData] = useState(() =>
    getInitialFormData(application)
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const applicationData = {
        ...formData,
        followUpDate: formData.followUpDate || null,
      };

      if (isEditing) {
        await updateApplication(
          application._id,
          applicationData
        );
      } else {
        await createApplication(applicationData);
      }

      if (onApplicationAdded) {
        await onApplicationAdded();
      }

      onClose();
    } catch (err) {
      console.error("Application save failed:", err);

      setError(
        err.response?.data?.message ||
          `Failed to ${isEditing ? "update" : "create"} application. Please try again.`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">

      <div className="application-modal">

        {/* Modal Header */}
        <div className="modal-header">

          <div>
            <h2>
              {isEditing
                ? "Edit Application"
                : "Add New Application"}
            </h2>

            <p>
              {isEditing
                ? "Update your job application details."
                : "Enter the details of your job application."}
            </p>
          </div>

          <button
            type="button"
            className="close-button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close form"
          >
            <FiX />
          </button>

        </div>

        {/* Application Form */}
        <form onSubmit={handleSubmit}>

          <div className="form-grid">

            {/* Company */}
            <div className="form-group">
              <label htmlFor="company">Company Name *</label>

              <input
                id="company"
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="e.g. Google"
                maxLength="100"
                required
              />
            </div>

            {/* Role */}
            <div className="form-group">
              <label htmlFor="role">Job Role *</label>

              <input
                id="role"
                type="text"
                name="role"
                value={formData.role}
                onChange={handleChange}
                placeholder="e.g. Software Developer"
                maxLength="100"
                required
              />
            </div>

            {/* Location */}
            <div className="form-group">
              <label htmlFor="location">Location</label>

              <input
                id="location"
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Pune"
              />
            </div>

            {/* Job Type */}
            <div className="form-group">
              <label htmlFor="jobType">Job Type</label>

              <select
                id="jobType"
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
              </select>
            </div>

            {/* Status */}
            <div className="form-group">
              <label htmlFor="status">Application Status</label>

              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Saved">Saved</option>
                <option value="Applied">Applied</option>
                <option value="Interviewing">Interviewing</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            {/* Applied Date */}
            <div className="form-group">
              <label htmlFor="appliedDate">Applied Date</label>

              <input
                id="appliedDate"
                type="date"
                name="appliedDate"
                value={formData.appliedDate}
                onChange={handleChange}
              />
            </div>

            {/* Follow-up Date */}
            <div className="form-group">
              <label htmlFor="followUpDate">Follow-up Date</label>

              <input
                id="followUpDate"
                type="date"
                name="followUpDate"
                value={formData.followUpDate}
                onChange={handleChange}
              />
            </div>

            {/* Referral */}
            <div className="form-group">
              <label htmlFor="referral">Referral</label>

              <input
                id="referral"
                type="text"
                name="referral"
                value={formData.referral}
                onChange={handleChange}
                placeholder="Referral name (optional)"
              />
            </div>

            {/* Job URL */}
            <div className="form-group full-width">
              <label htmlFor="jobUrl">Job URL</label>

              <input
                id="jobUrl"
                type="url"
                name="jobUrl"
                value={formData.jobUrl}
                onChange={handleChange}
                placeholder="https://example.com/job"
              />
            </div>

            {/* Notes */}
            <div className="form-group full-width">
              <label htmlFor="notes">Notes</label>

              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Add notes about this application..."
                rows="3"
              />
            </div>

          </div>

          {/* Error */}
          {error && (
            <p className="form-error">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="modal-actions">

            <button
              type="button"
              className="cancel-button"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="add-button"
              disabled={loading}
            >
              <FiSave />

              {loading
                ? "Saving..."
                : isEditing
                  ? "Update Application"
                  : "Save Application"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}

export default ApplicationForm;
