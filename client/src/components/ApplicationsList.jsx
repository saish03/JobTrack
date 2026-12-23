import { useEffect, useState, useCallback } from "react";

import {
  FiSearch,
  FiFilter,
  FiRefreshCw,
  FiBriefcase,
  FiCalendar,
  FiEdit2,
  FiTrash2,
  FiMapPin,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

import {
  getApplications,
  deleteApplication,
} from "../api/applicationsApi";

import ApplicationForm from "./ApplicationForm";
import "./ApplicationsList.css";

function ApplicationsList({ onApplicationsChanged }) {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("-createdAt");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalApplications: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const [editingApplication, setEditingApplication] =
    useState(null);

  const limit = 10;

  // Fetch applications

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getApplications({
        search,
        status,
        sort,
        page,
        limit,
      });

      setApplications(response.data.data || []);

      setPagination(
        response.data.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalApplications: 0,
        }
      );
    } catch (err) {
      console.error("Applications loading failed:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load applications."
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, sort, page]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // Refresh application data

  const refreshAllData = async () => {
    await fetchApplications();

    if (onApplicationsChanged) {
      await onApplicationsChanged();
    }
  };

  // Delete application

  const handleDelete = async (application) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the application for ${application.company}?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(application._id);
      setError("");

      await deleteApplication(application._id);

      const isLastRecordOnPage =
        applications.length === 1 && page > 1;

      if (isLastRecordOnPage) {
        setPage((current) => current - 1);

        if (onApplicationsChanged) {
          await onApplicationsChanged();
        }
      } else {
        await refreshAllData();
      }
    } catch (err) {
      console.error("Application deletion failed:", err);

      setError(
        err.response?.data?.message ||
          "Unable to delete application."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Handle successful edit

  const handleApplicationUpdated = async () => {
    setEditingApplication(null);
    await refreshAllData();
  };

  // Format date

  const formatDate = (date) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not specified";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="job-applications-page">

      <section className="applications-section">

        {/* Section Header */}

        <div className="applications-section-header">
          <div>
            <h2>
              All Applications

              <span className="application-count">
                {pagination.totalApplications}
              </span>
            </h2>

            <p>
              Search, filter and organize your applications.
            </p>
          </div>

          <div className="applications-heading-icon">
            <FiBriefcase />
          </div>
        </div>

        {/* Search and Filters */}

        <div className="application-filters">

          <div className="search-box">
            <FiSearch />

            <input
              type="search"
              aria-label="Search applications"
              placeholder="Search company or job role..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="filter-control">
            <FiFilter />

            <select
              aria-label="Filter by status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Statuses</option>
              <option value="Saved">Saved</option>
              <option value="Applied">Applied</option>
              <option value="Interviewing">
                Interviewing
              </option>
              <option value="Offer">Offer</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <select
            className="application-sort"
            aria-label="Sort applications"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
          >
            <option value="-createdAt">
              Newest First
            </option>

            <option value="createdAt">
              Oldest First
            </option>

            <option value="company">
              Company A-Z
            </option>

            <option value="-company">
              Company Z-A
            </option>

            <option value="-appliedDate">
              Latest Applied Date
            </option>

            <option value="appliedDate">
              Oldest Applied Date
            </option>
          </select>

          <button
            type="button"
            className="application-refresh"
            onClick={fetchApplications}
            aria-label="Refresh applications"
            title="Refresh applications"
            disabled={loading}
          >
            <FiRefreshCw
              className={
                loading ? "refresh-spinning" : ""
              }
            />
          </button>

        </div>

        {/* Error Message */}

        {error && (
          <div
            className="application-error"
            role="alert"
          >
            <p>{error}</p>

            <button
              type="button"
              onClick={fetchApplications}
            >
              Retry
            </button>
          </div>
        )}

        {/* Application Records */}

        {loading ? (

          <div className="applications-empty-state">
            <div className="applications-spinner" />

            <h3>Loading applications</h3>

            <p>Please wait a moment...</p>
          </div>

        ) : applications.length === 0 ? (

          <div className="applications-empty-state">

            <div className="applications-empty-icon">
              <FiBriefcase />
            </div>

            <h3>No applications found</h3>

            <p>
              {search || status
                ? "Try changing your search or filters."
                : "Add your first job application to get started."}
            </p>

            {(search || status) && (
              <button
                type="button"
                className="clear-filters-button"
                onClick={() => {
                  setSearch("");
                  setStatus("");
                  setPage(1);
                }}
              >
                Clear Filters
              </button>
            )}

          </div>

        ) : (

          <div className="application-list">

            <div className="application-list-heading">
              <span>Company & Role</span>
              <span>Status</span>
              <span>Applied Date</span>
              <span>Actions</span>
            </div>

            {applications.map((application, index) => (

              <div
                className="application-row"
                key={application._id}
                style={{
                  animationDelay:
                    `${Math.min(index, 9) * 0.05}s`,
                }}
              >

                {/* Company Information */}

                <div className="application-company">

                  <div className="application-company-avatar">
                    {application.company
                      ?.charAt(0)
                      .toUpperCase() || "J"}
                  </div>

                  <div className="company-info">

                    <h3>{application.company}</h3>

                    <p>{application.role}</p>

                    <small>
                      <FiMapPin />

                      {application.location ||
                        "Location not specified"}
                    </small>

                  </div>

                </div>

                {/* Application Status */}

                <div className="application-status">

                  <span
                    className={`status-pill ${
                      application.status?.toLowerCase() ||
                      "saved"
                    }`}
                  >

                    <span className="status-dot" />

                    {application.status || "Saved"}

                  </span>

                </div>

                {/* Applied Date */}

                <span className="application-date">

                  <FiCalendar />

                  {formatDate(application.appliedDate)}

                </span>

                {/* Action Buttons */}

                <div className="application-actions">

                  <button
                    type="button"
                    className="edit-button"
                    onClick={() =>
                      setEditingApplication(application)
                    }
                    title="Edit application"
                    aria-label={`Edit ${application.company}`}
                  >
                    <FiEdit2 />
                  </button>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() =>
                      handleDelete(application)
                    }
                    disabled={
                      deletingId === application._id
                    }
                    title="Delete application"
                    aria-label={`Delete ${application.company}`}
                  >

                    {deletingId === application._id ? (
                      <FiRefreshCw
                        className="refresh-spinning"
                      />
                    ) : (
                      <FiTrash2 />
                    )}

                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

        {/* Pagination */}

        {!loading && pagination.totalPages > 1 && (

          <div className="applications-pagination">

            <button
              type="button"
              disabled={page <= 1}
              onClick={() =>
                setPage((current) => current - 1)
              }
            >
              <FiChevronLeft />
              Previous
            </button>

            <span>

              Page{" "}
              <strong>{pagination.currentPage}</strong>
              {" "}of{" "}
              <strong>{pagination.totalPages}</strong>

            </span>

            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() =>
                setPage((current) => current + 1)
              }
            >
              Next
              <FiChevronRight />
            </button>

          </div>

        )}

      </section>

      {/* Edit Application Modal */}

      {editingApplication && (
        <ApplicationForm
          application={editingApplication}
          onClose={() => setEditingApplication(null)}
          onApplicationAdded={handleApplicationUpdated}
        />
      )}

    </div>
  );
}

export default ApplicationsList;