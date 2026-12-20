
import { useEffect, useState } from "react";

import {
  FiGrid,
  FiBriefcase,
  FiCalendar,
  FiBarChart2,
  FiSettings,
  FiBell,
  FiPlus,
  FiArrowUpRight,
  FiClock,
  FiUser,
  FiCheckCircle,
  FiAlertCircle,
  FiSave,
  FiLogOut,
} from "react-icons/fi";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import "./App.css";

import {
  getApplications,
  getApplicationStats,
  getCurrentUser,
  logoutUser,
} from "./api/applicationsApi";

import ApplicationForm from "./components/ApplicationForm";
import ApplicationsList from "./components/ApplicationsList";
import Auth from "./components/Auth";

const COLORS = [
  "#e9a58b",
  "#83a9d2",
  "#e6a45e",
  "#6eae8a",
  "#dc7777",
];

function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const [activePage, setActivePage] = useState("Dashboard");
  const [showForm, setShowForm] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const [notificationEnabled, setNotificationEnabled] = useState(
    () => localStorage.getItem("jobtrack-notifications") !== "false"
  );

  const [applications, setApplications] = useState([]);

  const [stats, setStats] = useState({
    total: 0,
    saved: 0,
    applied: 0,
    interviewing: 0,
    offers: 0,
    rejected: 0,
    responseRate: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // CHECK LOGIN SESSION
  useEffect(() => {
    const checkAuthentication = async () => {
      try {
        const response = await getCurrentUser();
        setUser(response.data.user);
      } catch (err) {
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    checkAuthentication();
  }, []);

  // FETCH DASHBOARD DATA
  const fetchDashboardData = async () => {
    try {
      setError("");

      const [applicationsResponse, statsResponse] = await Promise.all([
        getApplications({
          page: 1,
          limit: 100,
          sort: "-createdAt",
        }),
        getApplicationStats(),
      ]);

      setApplications(applicationsResponse.data.data || []);

      setStats({
        total: 0,
        saved: 0,
        applied: 0,
        interviewing: 0,
        offers: 0,
        rejected: 0,
        responseRate: 0,
        ...statsResponse.data.data,
      });
    } catch (err) {
      console.error("Dashboard loading error:", err);

      if (err.response?.status === 401) {
        setUser(null);
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data. Please check your server."
      );
    } finally {
      setLoading(false);
    }
  };

  // LOAD DATA AFTER LOGIN
  useEffect(() => {
    if (user) {
      setLoading(true);
      fetchDashboardData();
    }
  }, [user]);

  // LOGIN SUCCESS
  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setActivePage("Dashboard");
    setError("");
    setSuccessMessage("");
  };

  // LOGOUT
  const handleLogout = async () => {
    if (logoutLoading) return;

    setLogoutLoading(true);

    try {
      await logoutUser();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setUser(null);
      setApplications([]);
      setActivePage("Dashboard");
      setShowForm(false);
      setShowNotifications(false);
      setLogoutLoading(false);
    }
  };

  // FOLLOW-UP CALCULATIONS
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const followUpApplications = applications
    .filter((application) => application.followUpDate)
    .map((application) => ({
      ...application,
      followUpDateObject: new Date(application.followUpDate),
    }))
    .filter((application) =>
      !Number.isNaN(application.followUpDateObject.getTime())
    )
    .sort(
      (a, b) =>
        a.followUpDateObject - b.followUpDateObject
    );

  const overdueFollowUps = followUpApplications.filter((application) => {
    const date = new Date(application.followUpDateObject);
    date.setHours(0, 0, 0, 0);
    return date < today;
  });

  const upcomingFollowUps = followUpApplications.filter((application) => {
    const date = new Date(application.followUpDateObject);
    date.setHours(0, 0, 0, 0);
    return date >= today;
  });

  const recentApplications = applications.slice(0, 5);

  // PIE CHART DATA
  const statusData = [
    {
      name: "Saved",
      value: applications.filter((a) => a.status === "Saved").length,
    },
    {
      name: "Applied",
      value: applications.filter((a) => a.status === "Applied").length,
    },
    {
      name: "Interviewing",
      value: applications.filter((a) => a.status === "Interviewing").length,
    },
    {
      name: "Offer",
      value: applications.filter((a) => a.status === "Offer").length,
    },
    {
      name: "Rejected",
      value: applications.filter((a) => a.status === "Rejected").length,
    },
  ].filter((item) => item.value > 0);

  // MONTHLY CHART DATA
  const monthlyData = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - i);

    const month = date.getMonth();
    const year = date.getFullYear();

    const count = applications.filter((application) => {
      const applicationDate = new Date(
        application.appliedDate || application.createdAt
      );

      return (
        !Number.isNaN(applicationDate.getTime()) &&
        applicationDate.getMonth() === month &&
        applicationDate.getFullYear() === year
      );
    }).length;

    monthlyData.push({
      month: date.toLocaleString("en-IN", { month: "short" }),
      applications: count,
    });
  }

  const notifications = notificationEnabled
    ? [...overdueFollowUps, ...upcomingFollowUps]
    : [];

  // SAVE NOTIFICATION PREFERENCES
  const handleNotificationChange = (enabled) => {
    setNotificationEnabled(enabled);

    localStorage.setItem(
      "jobtrack-notifications",
      String(enabled)
    );

    setSuccessMessage("Notification preferences updated.");

    setTimeout(() => setSuccessMessage(""), 3000);
  };

  const navigationItems = [
    { name: "Dashboard", icon: <FiGrid /> },
    { name: "My Applications", icon: <FiBriefcase /> },
    { name: "Follow-ups", icon: <FiCalendar /> },
    { name: "Analytics", icon: <FiBarChart2 /> },
  ];

  const renderFollowUpItem = (application, overdue = false) => (
    <div className="follow-up-item" key={application._id}>
      <div>
        <h4>{application.company}</h4>
        <p>{application.role}</p>
      </div>

      <span style={{ color: overdue ? "#dc2626" : "inherit" }}>
        {application.followUpDateObject.toLocaleDateString()}
        {overdue ? " (Overdue)" : ""}
      </span>
    </div>
  );

  // AUTHENTICATION LOADING SCREEN
  if (authLoading) {
    return (
      <div className="auth-loading-screen">
        <div className="auth-loading-content">
          <FiBriefcase />
          <h2>JobTrack</h2>
          <p>Checking your account...</p>
        </div>
      </div>
    );
  }

  // SHOW LOGIN OR SIGNUP
  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  // MAIN DASHBOARD
  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">
            <FiBriefcase />
          </div>
          <h2>JobTrack</h2>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-heading">MENU</p>

          {navigationItems.map((item) => (
            <button
              key={item.name}
              className={`sidebar-link ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => {
                setActivePage(item.name);
                setShowNotifications(false);
              }}
            >
              {item.icon}
              <span>{item.name}</span>
            </button>
          ))}
        </div>

        <div className="sidebar-section">
          <p className="sidebar-heading">PREFERENCES</p>

          <button
            className={`sidebar-link ${
              activePage === "Settings" ? "active" : ""
            }`}
            onClick={() => setActivePage("Settings")}
          >
            <FiSettings />
            <span>Settings</span>
          </button>
        </div>

        <div className="sidebar-bottom">
          <button
            className="sidebar-profile"
            onClick={() => setActivePage("Profile")}
            type="button"
          >
            <div className="profile-avatar">
              {user.name?.trim()?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div>
              <h4>{user.name}</h4>
              <p>Personal Account</p>
            </div>

            <FiUser />
          </button>

          <button
            type="button"
            className="sidebar-link logout-button"
            onClick={handleLogout}
            disabled={logoutLoading}
          >
            <FiLogOut />
            <span>{logoutLoading ? "Logging out..." : "Logout"}</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>{activePage}</h1>
            <p>Manage and track your job search journey.</p>
          </div>

          <div className="topbar-actions" style={{ position: "relative" }}>
            <button
              className="icon-button"
              aria-label="Notifications"
              onClick={() =>
                setShowNotifications((previous) => !previous)
              }
            >
              <FiBell />

              {notifications.length > 0 && (
                <span className="notification-count">
                  {notifications.length}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="notification-panel">
                <h3>Notifications</h3>

                {!notificationEnabled ? (
                  <p>Notifications are disabled in Settings.</p>
                ) : notifications.length === 0 ? (
                  <p>No follow-up reminders at the moment.</p>
                ) : (
                  notifications.map((application) => (
                    <div
                      className="notification-item"
                      key={application._id}
                    >
                      <FiCalendar />

                      <div>
                        <strong>{application.company}</strong>
                        <p>
                          Follow-up:{" "}
                          {application.followUpDateObject.toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}

                <button
                  className="view-all-button"
                  onClick={() => {
                    setActivePage("Follow-ups");
                    setShowNotifications(false);
                  }}
                >
                  View all follow-ups
                </button>
              </div>
            )}

            <button
              className="add-application-button"
              onClick={() => setShowForm(true)}
            >
              <FiPlus />
              Add Application
            </button>
          </div>
        </header>

        {error && <div className="error-message">{error}</div>}

        {successMessage && (
          <div className="success-message">
            <FiCheckCircle />
            {successMessage}
          </div>
        )}

        {/* DASHBOARD */}
        {activePage === "Dashboard" && (
          <>
            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-card-top">
                  <span>Total Applications</span>
                  <div className="stat-icon purple">
                    <FiBriefcase />
                  </div>
                </div>
                <h2>{stats.total || 0}</h2>
                <p>All tracked applications</p>
              </div>

              <div className="stat-card">
                <div className="stat-card-top">
                  <span>Interviews</span>
                  <div className="stat-icon blue">
                    <FiCalendar />
                  </div>
                </div>
                <h2>{stats.interviewing || 0}</h2>
                <p>Active interview processes</p>
              </div>

              <div className="stat-card">
                <div className="stat-card-top">
                  <span>Offers</span>
                  <div className="stat-icon green">
                    <FiArrowUpRight />
                  </div>
                </div>
                <h2>{stats.offers || 0}</h2>
                <p>Job offers received</p>
              </div>

              <div className="stat-card">
                <div className="stat-card-top">
                  <span>Response Rate</span>
                  <div className="stat-icon orange">
                    <FiBarChart2 />
                  </div>
                </div>
                <h2>{stats.responseRate || 0}%</h2>
                <p>Applications with responses</p>
              </div>
            </section>

            <section className="dashboard-grid">
              <div className="dashboard-card recent-applications">
                <div className="section-header">
                  <div>
                    <h2>Recent Applications</h2>
                    <p>Your latest job applications</p>
                  </div>

                  <button
                    className="view-all-button"
                    onClick={() => setActivePage("My Applications")}
                  >
                    View All
                  </button>
                </div>

                {loading ? (
                  <p className="loading-text">Loading applications...</p>
                ) : recentApplications.length === 0 ? (
                  <div className="empty-state">
                    <FiBriefcase />
                    <h3>No applications yet</h3>
                    <p>Add your first job application to get started.</p>
                  </div>
                ) : (
                  <div className="recent-list">
                    {recentApplications.map((application) => (
                      <div className="recent-item" key={application._id}>
                        <div className="company-avatar">
                          {application.company?.charAt(0)?.toUpperCase()}
                        </div>

                        <div className="recent-item-info">
                          <h4>{application.company}</h4>
                          <p>{application.role}</p>
                        </div>

                        <span
                          className={`status-badge ${application.status?.toLowerCase()}`}
                        >
                          {application.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="dashboard-card follow-ups-card">
                <div className="section-header">
                  <div>
                    <h2>Upcoming Follow-ups</h2>
                    <p>Stay on top of your applications</p>
                  </div>
                  <FiClock className="section-icon" />
                </div>

                {upcomingFollowUps.length === 0 ? (
                  <div className="empty-state">
                    <FiCalendar />
                    <h3>No upcoming follow-ups</h3>
                    <p>Your scheduled follow-ups will appear here.</p>
                  </div>
                ) : (
                  <div className="follow-up-list">
                    {upcomingFollowUps.slice(0, 5).map((application) =>
                      renderFollowUpItem(application)
                    )}
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {/* APPLICATIONS */}
        {activePage === "My Applications" && (
          <ApplicationsList
            onApplicationsChanged={fetchDashboardData}
          />
        )}

        {/* FOLLOW-UPS */}
        {activePage === "Follow-ups" && (
          <div className="dashboard-grid">
            <section className="dashboard-card">
              <h2>
                <FiAlertCircle /> Overdue Follow-ups (
                {overdueFollowUps.length})
              </h2>

              {overdueFollowUps.length === 0 ? (
                <p>No overdue follow-ups. Great work!</p>
              ) : (
                <div className="follow-up-list">
                  {overdueFollowUps.map((application) =>
                    renderFollowUpItem(application, true)
                  )}
                </div>
              )}
            </section>

            <section className="dashboard-card">
              <h2>
                <FiCalendar /> Upcoming Follow-ups (
                {upcomingFollowUps.length})
              </h2>

              {upcomingFollowUps.length === 0 ? (
                <p>No upcoming follow-ups scheduled.</p>
              ) : (
                <div className="follow-up-list">
                  {upcomingFollowUps.map((application) =>
                    renderFollowUpItem(application)
                  )}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ANALYTICS */}
        {activePage === "Analytics" && (
          <>
            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-card-top">
                  <span>Total Applications</span>
                  <div className="stat-icon purple">
                    <FiBriefcase />
                  </div>
                </div>
                <h2>{stats.total || 0}</h2>
                <p>All tracked applications</p>
              </div>

              <div className="stat-card">
                <div className="stat-card-top">
                  <span>Interviews</span>
                  <div className="stat-icon blue">
                    <FiCalendar />
                  </div>
                </div>
                <h2>{stats.interviewing || 0}</h2>
                <p>Interview processes</p>
              </div>

              <div className="stat-card">
                <div className="stat-card-top">
                  <span>Offers</span>
                  <div className="stat-icon green">
                    <FiArrowUpRight />
                  </div>
                </div>
                <h2>{stats.offers || 0}</h2>
                <p>Offers received</p>
              </div>

              <div className="stat-card">
                <div className="stat-card-top">
                  <span>Response Rate</span>
                  <div className="stat-icon orange">
                    <FiBarChart2 />
                  </div>
                </div>
                <h2>{stats.responseRate || 0}%</h2>
                <p>Applications with responses</p>
              </div>
            </section>

            <section className="analytics-grid">
              <div className="dashboard-card chart-card">
                <div className="section-header">
                  <div>
                    <h2>Applications by Status</h2>
                    <p>Distribution of your applications</p>
                  </div>
                </div>

                {statusData.length === 0 ? (
                  <div className="empty-state">
                    <FiBarChart2 />
                    <h3>No chart data available</h3>
                    <p>Add applications to see your status breakdown.</p>
                  </div>
                ) : (
                  <div className="chart-container">
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={statusData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          innerRadius={55}
                          paddingAngle={3}
                          label
                        >
                          {statusData.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="dashboard-card chart-card">
                <div className="section-header">
                  <div>
                    <h2>Monthly Applications</h2>
                    <p>Applications over the last six months</p>
                  </div>
                </div>

                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={monthlyData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                      />
                      <XAxis dataKey="month" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar
                        dataKey="applications"
                        name="Applications"
                        fill="#e9a58b"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            <section className="dashboard-card analytics-breakdown">
              <h2>Application Status Breakdown</h2>

              {[
                {
                  label: "Saved",
                  value:
                    statusData.find((x) => x.name === "Saved")?.value || 0,
                },
                {
                  label: "Applied",
                  value:
                    statusData.find((x) => x.name === "Applied")?.value || 0,
                },
                {
                  label: "Interviewing",
                  value:
                    statusData.find((x) => x.name === "Interviewing")?.value ||
                    0,
                },
                {
                  label: "Offers",
                  value:
                    statusData.find((x) => x.name === "Offer")?.value || 0,
                },
                {
                  label: "Rejected",
                  value:
                    statusData.find((x) => x.name === "Rejected")?.value || 0,
                },
              ].map((item) => {
                const percentage =
                  stats.total > 0
                    ? Math.round((item.value / stats.total) * 100)
                    : 0;

                return (
                  <div className="analytics-item" key={item.label}>
                    <div className="analytics-item-header">
                      <strong>{item.label}</strong>
                      <span>
                        {item.value} ({percentage}%)
                      </span>
                    </div>

                    <div className="analytics-track">
                      <div
                        className="analytics-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </section>
          </>
        )}

        {/* SETTINGS */}
        {activePage === "Settings" && (
          <section className="dashboard-card settings-card">
            <h2>Application Settings</h2>
            <p>Manage your account and application preferences.</p>

            <div className="settings-preference">
              <h3>Account Information</h3>

              <label>Display Name</label>
              <input type="text" value={user.name || ""} readOnly />

              <label>Email Address</label>
              <input type="email" value={user.email || ""} readOnly />

              <p>
                Your account information is managed securely through your
                JobTrack account.
              </p>
            </div>

            <div className="settings-preference">
              <h3>Notification Preferences</h3>
              <p>
                Show reminders for upcoming and overdue follow-ups.
              </p>

              <label className="settings-checkbox">
                <input
                  type="checkbox"
                  checked={notificationEnabled}
                  onChange={(event) =>
                    handleNotificationChange(event.target.checked)
                  }
                />
                Enable follow-up notifications
              </label>
            </div>

            <div className="settings-preference">
              <h3>Application Information</h3>
              <p>JobTrack - Personal Job Application Tracker</p>
              <p>Version 1.0.0</p>
            </div>

            <button
              type="button"
              className="add-application-button"
              onClick={handleLogout}
              disabled={logoutLoading}
            >
              <FiLogOut />
              {logoutLoading ? "Logging out..." : "Logout"}
            </button>
          </section>
        )}

        {/* PROFILE */}
        {activePage === "Profile" && (
          <section className="dashboard-card profile-card">
            <div className="profile-avatar large">
              {user.name?.trim()?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <h2>{user.name}</h2>
            <p>Personal Account</p>
            <p>{user.email}</p>

            <div className="profile-details">
              <div>
                <strong>Total Applications</strong>
                <span>{stats.total || 0}</span>
              </div>

              <div>
                <strong>Interviews</strong>
                <span>{stats.interviewing || 0}</span>
              </div>

              <div>
                <strong>Offers</strong>
                <span>{stats.offers || 0}</span>
              </div>
            </div>

            <button
              className="add-application-button"
              onClick={() => setActivePage("Settings")}
            >
              <FiSettings /> Account Settings
            </button>
          </section>
        )}
      </main>

      {showForm && (
        <ApplicationForm
          onClose={() => setShowForm(false)}
          onApplicationAdded={async () => {
            await fetchDashboardData();
            setShowForm(false);
          }}
        />
      )}
    </div>
  );
}

export default App;
