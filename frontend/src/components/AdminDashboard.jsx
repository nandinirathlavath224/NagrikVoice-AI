import React, { useEffect, useState, useRef } from "react";

import {
  LayoutDashboard,
  ClipboardList,
  Clock,
  CheckCircle2,
  Search,
  RefreshCw,
  AlertCircle,
  Filter,
  MapPin,
  Navigation,
  Building2,
  ShieldAlert,
  Lightbulb,
  FileCheck,
  X,
  Save,
  Activity,
  TrendingUp,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

import "./AdminDashboard.css";

import API_BASE_URL from "../api";

const API_URL = `${API_BASE_URL}/complaints`;
function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [resolutionNote, setResolutionNote] = useState("");
  const [resolutionError, setResolutionError] = useState("");

  const pollingRef = useRef(false);

  // FETCH COMPLAINTS
  const fetchComplaints = async (showLoader = true) => {
    if (pollingRef.current) return;

    pollingRef.current = true;

    try {
      if (showLoader) setLoading(true);

      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error("Unable to load complaints.");
      }

      setComplaints(data.complaints || []);
      setError("");
    } catch (err) {
      setError("Unable to connect to the backend. Please check your server.");
    } finally {
      if (showLoader) setLoading(false);
      pollingRef.current = false;
    }
  };

  // AUTOMATIC REFRESH
  useEffect(() => {
    fetchComplaints(true);

    const refreshInterval = setInterval(() => {
      fetchComplaints(false);
    }, 1000);

    return () => clearInterval(refreshInterval);
  }, []);

  // UPDATE STATUS
  const updateStatus = async (id, newStatus, note = "") => {
    try {
      setUpdatingId(id);
      setError("");
      setSuccessMessage("");

      const response = await fetch(`${API_URL}/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
          resolutionNote: note,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Status update failed.");
      }

      setComplaints((previous) =>
        previous.map((complaint) =>
          complaint.id === id ? data.complaint : complaint
        )
      );

      setSuccessMessage(
        newStatus === "Resolved"
          ? "Complaint marked as resolved!"
          : "Complaint status updated!"
      );

      setSelectedComplaint(null);
      setResolutionNote("");
      setResolutionError("");
    } catch (err) {
      setError(err.message || "Unable to update complaint status.");
    } finally {
      setUpdatingId(null);
    }
  };

  // HANDLE STATUS CHANGE
  const handleStatusChange = (complaint, newStatus) => {
    if (newStatus === "Resolved") {
      setSelectedComplaint(complaint);
      setResolutionNote("");
      setResolutionError("");
      return;
    }

    updateStatus(complaint.id, newStatus);
  };

  // SAVE RESOLUTION
  const saveResolution = () => {
    if (!resolutionNote.trim()) {
      setResolutionError("Please enter the resolution details.");
      return;
    }

    updateStatus(
      selectedComplaint.id,
      "Resolved",
      resolutionNote.trim()
    );
  };

  // STATISTICS
  const totalComplaints = complaints.length;

  const submittedCount = complaints.filter(
    (item) => item.status === "Submitted"
  ).length;

  const progressCount = complaints.filter(
    (item) => item.status === "In Progress"
  ).length;

  const resolvedCount = complaints.filter(
    (item) => item.status === "Resolved"
  ).length;

  const highPriorityCount = complaints.filter(
    (item) => item.priority === "High"
  ).length;

  const resolvedPercentage = totalComplaints
    ? Math.round((resolvedCount / totalComplaints) * 100)
    : 0;

  const submittedPercentage = totalComplaints
    ? (submittedCount / totalComplaints) * 100
    : 0;

  const progressPercentage = totalComplaints
    ? (progressCount / totalComplaints) * 100
    : 0;

  const resolvedBarPercentage = totalComplaints
    ? (resolvedCount / totalComplaints) * 100
    : 0;

  // FILTERS
  const categories = [
    "All",
    ...new Set(complaints.map((item) => item.category)),
  ];

  const filteredComplaints = complaints.filter((item) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (item.id || "").toLowerCase().includes(searchText) ||
      (item.description || "").toLowerCase().includes(searchText) ||
      (item.location || "").toLowerCase().includes(searchText) ||
      (item.department || "").toLowerCase().includes(searchText);

    const matchesCategory =
      categoryFilter === "All" || item.category === categoryFilter;

    const matchesStatus =
      statusFilter === "All" || item.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getPriorityClass = (priority) => {
    if (priority === "High") return "priority-high";
    if (priority === "Medium") return "priority-medium";
    return "priority-normal";
  };

  return (
    <section className="admin-section" id="admin">
      <div className="admin-container">

        {/* DASHBOARD HEADER */}

        <div className="admin-hero">
          <div className="admin-hero-content">
            <div className="admin-hero-label">
              <span className="admin-live-dot"></span>
              MUNICIPAL COMMAND CENTER
            </div>

            <h1>
  Admin <span>Dashboard</span>
</h1>

            <p>
              Monitor complaints. Track progress. Stay informed.
            </p>

            <div className="admin-hero-tags">
              <span>
                <ShieldCheck size={16} />
                Admin Portal
              </span>

              <span>
                <Activity size={16} />
                Live Monitoring
              </span>
            </div>
          </div>

          <div className="admin-hero-visual">
            <div className="admin-hero-circle admin-circle-one"></div>
            <div className="admin-hero-circle admin-circle-two"></div>

            <div className="admin-hero-icon">
              <LayoutDashboard size={52} />
            </div>

            <div className="admin-floating-card">
              <Activity size={18} />
              <div>
                <strong>{totalComplaints} Records</strong>
                <span>Complaint overview</span>
              </div>
            </div>
          </div>

          <button
            className="admin-refresh"
            onClick={() => fetchComplaints(true)}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={loading ? "admin-spinning" : ""}
            />
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {/* MESSAGES */}

        {error && (
          <div className="admin-error">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {successMessage && (
          <div className="admin-success-message">
            <CheckCircle2 size={19} />
            {successMessage}
          </div>
        )}

        {/* STATISTICS */}

        <div className="admin-section-intro">
          <div>
            <span className="admin-label">OVERVIEW</span>
            <h2>Complaint Statistics</h2>
          </div>

          <div className="admin-updated-indicator">
            <span></span>
            Live updates
          </div>
        </div>

        <div className="admin-stats">

          <div className="admin-stat-card stat-total">
            <div className="admin-stat-top">
              <div className="stat-icon total-icon">
                <ClipboardList size={25} />
              </div>
              <TrendingUp size={19} className="admin-stat-symbol" />
            </div>

            <p>Total Complaints</p>
            <h3>{totalComplaints}</h3>
            <span className="admin-stat-caption">All records</span>
          </div>

          <div className="admin-stat-card stat-submitted">
            <div className="admin-stat-top">
              <div className="stat-icon submitted-icon">
                <AlertCircle size={25} />
              </div>
              <Clock size={19} className="admin-stat-symbol" />
            </div>

            <p>Submitted</p>
            <h3>{submittedCount}</h3>
            <span className="admin-stat-caption">Awaiting action</span>
          </div>

          <div className="admin-stat-card stat-progress">
            <div className="admin-stat-top">
              <div className="stat-icon progress-icon">
                <Activity size={25} />
              </div>
              <Clock size={19} className="admin-stat-symbol" />
            </div>

            <p>In Progress</p>
            <h3>{progressCount}</h3>
            <span className="admin-stat-caption">Being processed</span>
          </div>

          <div className="admin-stat-card stat-resolved">
            <div className="admin-stat-top">
              <div className="stat-icon resolved-icon">
                <CheckCircle2 size={25} />
              </div>
              <TrendingUp size={19} className="admin-stat-symbol" />
            </div>

            <p>Resolved</p>
            <h3>{resolvedCount}</h3>
            <span className="admin-stat-caption">
              {resolvedPercentage}% of total
            </span>
          </div>

        </div>

        {/* ANALYTICS */}

        <div className="admin-section-intro analytics-intro">
          <div>
            <span className="admin-label">INSIGHTS</span>
            <h2>Complaint Overview</h2>
          </div>
        </div>

        <div className="admin-insights-grid">

          <div className="admin-analytics-card">
            <div className="admin-insight-heading">
              <div>
                <span>STATUS BREAKDOWN</span>
                <h3>Resolution Progress</h3>
              </div>

              <div className="admin-analytics-icon">
                <Activity size={22} />
              </div>
            </div>

            <div className="admin-analytics-main">
              <div>
                <strong>{resolvedPercentage}%</strong>
                <span>Resolved</span>
              </div>

              <div className="admin-analytics-total">
                <strong>{totalComplaints}</strong>
                <span>Total records</span>
              </div>
            </div>

            <div className="admin-progress-track">
              <div
                className="admin-progress-segment segment-submitted"
                style={{ width: `${submittedPercentage}%` }}
              ></div>

              <div
                className="admin-progress-segment segment-progress"
                style={{ width: `${progressPercentage}%` }}
              ></div>

              <div
                className="admin-progress-segment segment-resolved"
                style={{ width: `${resolvedBarPercentage}%` }}
              ></div>
            </div>

            <div className="admin-analytics-legend">
              <div>
                <span className="legend-dot legend-submitted"></span>
                <span>Submitted</span>
                <strong>{submittedCount}</strong>
              </div>

              <div>
                <span className="legend-dot legend-progress"></span>
                <span>In Progress</span>
                <strong>{progressCount}</strong>
              </div>

              <div>
                <span className="legend-dot legend-resolved"></span>
                <span>Resolved</span>
                <strong>{resolvedCount}</strong>
              </div>
            </div>
          </div>

          <div className="admin-priority-card">
            <div className="admin-priority-decoration">
              <ShieldAlert size={105} />
            </div>

            <div className="admin-priority-content">
              <div className="admin-priority-label">
                <ShieldAlert size={17} />
                PRIORITY ALERT
              </div>

              <h3>High Priority</h3>
              <p>Complaints flagged for priority attention.</p>

              <div className="admin-priority-number">
                {highPriorityCount}
                <span>High priority complaints</span>
              </div>
            </div>

            <div className="admin-priority-footer">
              <span>Priority overview</span>
              <AlertCircle size={18} />
            </div>
          </div>

        </div>

        {/* COMPLAINT MANAGEMENT */}

        <div className="admin-table-card">

          <div className="admin-table-heading">
            <div>
              <span className="admin-table-eyebrow">
                CITIZEN SERVICES
              </span>

              <h3>
                <ClipboardList size={24} />
                Complaint Records
              </h3>

              <p>Search and manage registered complaints.</p>
            </div>

            <div className="complaint-count">
              <strong>{filteredComplaints.length}</strong>
              <span>Records</span>
            </div>
          </div>

          {/* SEARCH AND FILTERS */}

          <div className="admin-filters">
            <div className="admin-search">
              <Search size={19} />

              <input
                type="text"
                placeholder="Search complaints..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {search && (
                <button
                  type="button"
                  className="admin-clear-search"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="admin-filter">
              <Filter size={17} />

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category === "All" ? "All Categories" : category}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-filter">
              <Activity size={17} />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Submitted">Submitted</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          </div>

          {/* TABLE */}

          {loading ? (
            <div className="admin-message">
              <RefreshCw size={25} className="admin-spinning" />
              <h4>Loading complaints...</h4>
            </div>
          ) : filteredComplaints.length === 0 ? (
            <div className="admin-message">
              <ClipboardList size={35} />
              <h4>No complaints found</h4>
              <p>Try another search or filter.</p>
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>REFERENCE ID</th>
                    <th>COMPLAINT</th>
                    <th>CATEGORY</th>
                    <th>PRIORITY</th>
                    <th>DEPARTMENT & SOLUTION</th>
                    <th>LOCATION</th>
                    <th>LANGUAGE</th>
                    <th>DATE</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredComplaints.map((item) => {
                    const hasCoordinates =
                      Number.isFinite(Number(item.latitude)) &&
                      item.latitude !== null &&
                      item.latitude !== "" &&
                      Number.isFinite(Number(item.longitude)) &&
                      item.longitude !== null &&
                      item.longitude !== "";

                    return (
                      <tr key={item.id}>
                        <td className="admin-reference">
                          <span>{item.id}</span>
                        </td>

                        <td className="admin-description">
                          {item.description}
                        </td>

                        <td>
                          <span className="admin-category-tag">
                            {item.category}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`priority-badge ${getPriorityClass(
                              item.priority
                            )}`}
                          >
                            {item.priority || "Normal"}
                          </span>
                        </td>

                        <td className="admin-solution-cell">
                          <div className="admin-department">
                            <Building2 size={16} />
                            <span>
                              {item.department || "Not assigned"}
                            </span>
                          </div>

                          <div className="admin-recommendation">
                            <Lightbulb size={15} />
                            <span>
                              {item.recommended_solution ||
                                "No recommendation available."}
                            </span>
                          </div>

                          {item.resolution_note && (
                            <div className="admin-resolution-note">
                              <FileCheck size={15} />
                              <span>
                                <strong>Action taken:</strong>{" "}
                                {item.resolution_note}
                              </span>
                            </div>
                          )}

                          {item.resolved_at && (
                            <small className="admin-resolved-date">
                              Resolved: {item.resolved_at}
                            </small>
                          )}
                        </td>

                        <td className="admin-location">
                          <div>
                            <MapPin size={15} />
                            <span>
                              {item.location || "Not provided"}
                            </span>
                          </div>

                          {hasCoordinates && (
                            <>
                              <small>
                                {Number(item.latitude).toFixed(5)},{" "}
                                {Number(item.longitude).toFixed(5)}
                              </small>

                              <a
                                href={`https://www.google.com/maps?q=${item.latitude},${item.longitude}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="admin-map-link"
                              >
                                <Navigation size={13} />
                                View Map
                              </a>
                            </>
                          )}
                        </td>

                        <td>{item.language}</td>

                        <td className="admin-date">{item.date}</td>

                        <td>
                          <select
                            className={`status-select ${
                              item.status === "Resolved"
                                ? "status-resolved"
                                : item.status === "In Progress"
                                ? "status-progress"
                                : "status-submitted"
                            }`}
                            value={item.status}
                            disabled={updatingId === item.id}
                            onChange={(e) =>
                              handleStatusChange(item, e.target.value)
                            }
                          >
                            <option value="Submitted">Submitted</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>

                          {updatingId === item.id && (
                            <small className="updating-text">
                              Saving...
                            </small>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="admin-table-footer">
            <span>
              Showing {filteredComplaints.length} of {totalComplaints}
            </span>

            <span>
              <Activity size={14} />
              Auto-refresh enabled
            </span>
          </div>
        </div>

        {/* FOOTER */}

        <div className="admin-footer-note">
          <Sparkles size={15} />
          NagrikVoice AI · Civic Complaint Management
        </div>

      </div>

      {/* RESOLUTION MODAL */}

      {selectedComplaint && (
        <div className="resolution-modal-overlay">
          <div className="resolution-modal">

            <div className="resolution-modal-header">
              <div className="resolution-modal-icon">
                <CheckCircle2 size={25} />
              </div>

              <div className="resolution-modal-title">
                <span>COMPLAINT RESOLUTION</span>
                <h3>Mark as Resolved</h3>
              </div>

              <button
                onClick={() => {
                  setSelectedComplaint(null);
                  setResolutionNote("");
                  setResolutionError("");
                }}
                className="resolution-close"
              >
                <X size={21} />
              </button>
            </div>

            <div className="resolution-complaint-info">
              <span>REFERENCE ID</span>
              <strong>{selectedComplaint.id}</strong>
              <p>{selectedComplaint.description}</p>
            </div>

            <label>Resolution details</label>

            <textarea
              rows="5"
              placeholder="Describe the action taken to resolve this complaint..."
              value={resolutionNote}
              onChange={(e) => {
                setResolutionNote(e.target.value);
                setResolutionError("");
              }}
            />

            {resolutionError && (
              <p className="resolution-error">
                <AlertCircle size={15} />
                {resolutionError}
              </p>
            )}

            <div className="resolution-modal-actions">
              <button
                className="resolution-cancel"
                onClick={() => {
                  setSelectedComplaint(null);
                  setResolutionNote("");
                  setResolutionError("");
                }}
              >
                Cancel
              </button>

              <button
                className="resolution-save"
                onClick={saveResolution}
                disabled={updatingId === selectedComplaint.id}
              >
                <Save size={17} />
                {updatingId === selectedComplaint.id
                  ? "Saving..."
                  : "Confirm Resolution"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminDashboard;