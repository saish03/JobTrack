import { useEffect, useRef, useState } from "react";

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
  FiSearch,
  FiSun,
  FiTarget,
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

/* Dashboard-specific helpers. Dates from date-only fields are stored as ISO dates. */
const dateKey = (value) => {
  if (!value) return "";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
};

const shiftDate = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const STATUS_COLORS = {
  Saved: "#A59BBE",
  Applied: "#829DB5",
  Interviewing: "#C5A36D",
  Offer: "#659477",
  Rejected: "#C77C7C",
};

function CareerDashboard({ user, applications, stats, loading, onNavigate, onAdd }) {
  const today = new Date();
  const todayKey = dateKey(today);
  const firstName = user.name?.trim().split(/\s+/)[0] || "there";
  const goalKey = "jobtrack-weekly-goal:" + (user._id || user.id || user.email || user.name);
  const [goal, setGoal] = useState(() => {
    try {
      const saved = Number(localStorage.getItem(goalKey));
      return Number.isInteger(saved) && saved >= 1 && saved <= 100 ? saved : 5;
    } catch { return 5; }
  });
  const [period, setPeriod] = useState(7);
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [search, setSearch] = useState("");
  const submitted = applications.filter((a) => a.status !== "Saved");
  const dates = Array.from({length: period}, (_, i) => shiftDate(today, i - period + 1));
  const activity = dates.map((date) => ({
    day: date.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    count: submitted.filter((a) => dateKey(a.appliedDate || a.createdAt) === dateKey(date)).length,
  }));
  const weekStart = shiftDate(today, -((today.getDay() + 6) % 7));
  const weeklyCount = submitted.filter((a) => {
    const key = dateKey(a.appliedDate || a.createdAt);
    return key >= dateKey(weekStart) && key <= todayKey;
  }).length;
  const progress = Math.min(100, Math.round(weeklyCount / goal * 100));
  const reminders = applications.filter((a) => a.followUpDate && !["Offer", "Rejected"].includes(a.status))
    .sort((a, b) => dateKey(a.followUpDate).localeCompare(dateKey(b.followUpDate)));
  const overdue = reminders.filter((a) => dateKey(a.followUpDate) < todayKey);
  const dueToday = reminders.filter((a) => dateKey(a.followUpDate) === todayKey);
  const selectedReminders = reminders.filter((a) => dateKey(a.followUpDate) === selectedDate);
  const weekDays = Array.from({length: 7}, (_, i) => shiftDate(weekStart, i));
  const heatEnd = shiftDate(weekStart, 6);
  const heat = Array.from({length: 84}, (_, i) => {
    const day = shiftDate(heatEnd, i - 83);
    const key = dateKey(day);
    return { key, count: submitted.filter((a) => dateKey(a.appliedDate || a.createdAt) === key).length, future: key > todayKey };
  });
  const statuses = [
    {name:"Saved", value: stats.saved || 0},
    {name:"Applied", value: stats.applied || 0},
    {name:"Interviewing", value: stats.interviewing || 0},
    {name:"Offer", value: stats.offers || 0},
    {name:"Rejected", value: stats.rejected || 0},
  ];
  const recent = [...applications].sort((a,b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
  const filtered = recent.filter((a) => [a.company, a.role, a.location, a.status].some(v => String(v || "").toLowerCase().includes(search.trim().toLowerCase())));
  const hour = today.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const saveGoal = (value) => {
    const next = Number(value);
    if (!Number.isInteger(next) || next < 1 || next > 100) return;
    setGoal(next);
    try { localStorage.setItem(goalKey, String(next)); } catch { /* session-only preference */ }
  };

  if (loading) return <div className="career-skeleton" role="status" aria-live="polite">Loading your career workspace…<div/><div/><div/></div>;

  return (
    <div className="career-dashboard">
      <div className="career-greeting">
        <div>
          <p className="career-date">{today.toLocaleDateString("en-IN", {weekday:"long", day:"numeric", month:"long", year:"numeric"})}</p>
          <h2>{greeting}, <em>{firstName}.</em></h2>
          <p>Here is your job search at a glance.</p>
        </div>
        <label className="career-search"><FiSearch/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Find an application" aria-label="Search recent applications"/></label>
      </div>
      <section className="career-grid">
        <article className="career-card career-focus">
          <div className="career-focus-art" aria-hidden="true"><span/><span/><span/></div>
          <div className="career-focus-content">
            <span className="career-eyebrow"><FiSun/> Today's focus</span>
            <h3>{overdue.length ? "Time to reconnect." : dueToday.length ? "Stay one step ahead." : "Make room for your next opportunity."}</h3>
            <p>{overdue.length ? `${overdue.length} overdue follow-up${overdue.length === 1 ? "" : "s"} to review.` : dueToday.length ? `${dueToday.length} follow-up${dueToday.length === 1 ? "" : "s"} due today.` : "Keep your applications organized as you explore new roles."}</p>
            <button className="career-primary" onClick={overdue.length || dueToday.length ? () => onNavigate("Follow-ups") : onAdd}>{overdue.length || dueToday.length ? "Review follow-ups" : "Add an application"} <FiArrowUpRight/></button>
          </div>
        </article>

        <article className="career-card career-overview">
          <div className="career-card-heading"><h3>Career overview</h3><FiBriefcase/></div>
          <div className="career-stat-grid">
            {[
              ["Applications", stats.total || 0, <FiBriefcase/>],
              ["Interviewing", stats.interviewing || 0, <FiCalendar/>],
              ["Offers", stats.offers || 0, <FiCheckCircle/>],
              ["Response rate", `${stats.responseRate || 0}%`, <FiArrowUpRight/>],
            ].map(([label, value, icon]) => <div key={label} className="career-metric"><span>{icon}{label}</span><strong>{value}</strong></div>)}
          </div>
        </article>

        <article className="career-card career-goal">
          <div className="career-card-heading"><h3>Weekly goal</h3><FiTarget/></div>
          <div className="career-ring" style={{"--progress": progress + "%"}}><div><strong>{weeklyCount}<small>/{goal}</small></strong><span>submitted</span></div></div>
          <p>{weeklyCount >= goal ? "Weekly target reached!" : `${goal - weeklyCount} more to reach your target.`}</p>
          <label className="career-goal-setting">Target per week <input type="number" min="1" max="100" defaultValue={goal} onBlur={e => { const n = Number(e.target.value); if (Number.isInteger(n) && n >= 1 && n <= 100) saveGoal(n); else e.target.value = goal; }} onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }}/></label>
        </article>

        <article className="career-card career-activity">
          <div className="career-card-heading"><div><h3>Application activity</h3><p>Submitted applications by date</p></div><div className="career-period">{[7,30].map(n => <button type="button" key={n} className={period === n ? "active" : ""} onClick={() => setPeriod(n)} aria-pressed={period === n}>{n}d</button>)}</div></div>
          <div className="career-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={activity}><CartesianGrid vertical={false} stroke="#DCE2D5" strokeDasharray="3 5"/><XAxis dataKey="day" tick={{fontSize:10, fill:"#60765C"}} tickLine={false} axisLine={false} minTickGap={15}/><YAxis allowDecimals={false} tick={{fontSize:10,fill:"#60765C"}} axisLine={false} tickLine={false} width={30}/><Tooltip cursor={{fill:"#D5DFD0",opacity:0.3}}/><Bar dataKey="count" name="Applications" fill="#849B80" radius={[6,6,2,2]} animationDuration={650}/></BarChart></ResponsiveContainer></div>
        </article>

        <article className="career-card career-followups">
          <div className="career-card-heading"><h3>Follow-up calendar</h3><button className="view-all-button" onClick={() => onNavigate("Follow-ups")}>See all <FiArrowUpRight/></button></div>
          <div className="career-week">{weekDays.map(d => {
            const key = dateKey(d);
            const hasReminder = reminders.some(a => dateKey(a.followUpDate) === key);
            return <button key={key} className={key === selectedDate ? "selected" : ""} onClick={() => setSelectedDate(key)} aria-pressed={key === selectedDate} aria-label={d.toLocaleDateString("en-IN",{dateStyle:"full"})}><span>{d.toLocaleDateString("en-IN",{weekday:"short"})}</span><strong>{d.getDate()}</strong><i className={hasReminder ? "has-reminder" : ""}/></button>;
          })}</div>
          <p className="career-calendar-date">{new Date(selectedDate + "T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"long"})}</p>
          <div className="career-schedule">{selectedReminders.length ? selectedReminders.map(a => <div key={a._id} className="career-schedule-item"><FiClock/><div><strong>{a.company}</strong><span>{a.role}</span></div></div>) : <p>No follow-ups scheduled for this day.</p>}</div>
          {overdue.length > 0 && <button className="career-overdue" onClick={() => onNavigate("Follow-ups")}><FiAlertCircle/> {overdue.length} overdue · Review</button>}
        </article>

        <article className="career-card career-breakdown">
          <div className="career-card-heading"><h3>Application status</h3><button className="view-all-button" onClick={() => onNavigate("Analytics")}>Analytics <FiArrowUpRight/></button></div>
          <div className="career-donut">{stats.total > 0 ? <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={statuses.filter(s=>s.value>0)} dataKey="value" nameKey="name" innerRadius="64%" outerRadius="91%" paddingAngle={3} stroke="none">{statuses.filter(s=>s.value>0).map(s=><Cell key={s.name} fill={STATUS_COLORS[s.name]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer> : <div className="career-empty-ring"/>}<div className="career-donut-label"><strong>{stats.total || 0}</strong><span>Total</span></div></div>
          <div className="career-legend">{statuses.map(s=><div key={s.name}><i style={{background:STATUS_COLORS[s.name]}}/><span>{s.name}</span><strong>{s.value}</strong></div>)}</div>
        </article>

        <article className="career-card career-recent">
          <div className="career-card-heading"><h3>{search.trim() ? "Search results" : "Recently updated"}</h3><button className="view-all-button" onClick={() => onNavigate("My Applications")}>View all <FiArrowUpRight/></button></div>
          <div className="recent-list">{filtered.slice(0,6).map(a => <div className="recent-item" key={a._id}><div className="company-avatar">{a.company?.charAt(0)?.toUpperCase() || "?"}</div><div className="recent-item-info"><h4>{a.company}</h4><p>{a.role}</p></div><span className={`status-badge ${a.status?.toLowerCase()}`}>{a.status}</span></div>)}</div>
          {!filtered.length && <div className="empty-state"><FiBriefcase/><h3>{search ? "No matching applications" : "No applications yet"}</h3><p>{search ? "Try another company or role." : "Add an application to begin."}</p></div>}
        </article>

        <article className="career-card career-heatmap">
          <div className="career-card-heading"><div><h3>Consistency calendar</h3><p>Submitted applications across the last 12 calendar weeks</p></div><FiCalendar/></div>
          <div className="career-heat-scroll"><div className="career-heat-layout"><div className="career-heat-days">{["M","T","W","T","F","S","S"].map((d,i)=><span key={i}>{d}</span>)}</div><div className="career-heat-grid">{heat.map(day=><div key={day.key} className={`career-heat-cell level-${day.future ? "future" : Math.min(day.count,4)}`} title={`${day.key}: ${day.future ? "Future date" : day.count + " submitted"}`} aria-label={`${day.key}: ${day.future ? "Future date" : day.count + " submitted"}`}/>)}</div></div></div>
          <div className="career-heat-legend"><span>Less</span>{[0,1,2,3,4].map(n=><i key={n} className={`career-heat-cell level-${n}`}/>)}<span>More</span></div>
        </article>
      </section>
    </div>
  );
}



function App() {
  const [user, setUser] = useState(null);
  const requestVersion = useRef(0);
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
    const version = ++requestVersion.current;
    setLoading(true);
    try {
      setError("");

      const [firstPage, statsResponse] = await Promise.all([
        getApplications({ page: 1, limit: 50, sort: "-createdAt" }),
        getApplicationStats(),
      ]);
      const allApplications = [...(firstPage.data.data || [])];
      const totalPages = Number(firstPage.data.pagination?.totalPages || 1);
      for (let page = 2; page <= totalPages; page++) {
        if (version !== requestVersion.current) return;
        const response = await getApplications({ page, limit: 50, sort: "-createdAt" });
        allApplications.push(...(response.data.data || []));
      }
      if (version !== requestVersion.current) return;
      setApplications(allApplications);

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
      if (version !== requestVersion.current) return;
      console.error("Dashboard loading error:", err);

      if (err.response?.status === 401) {
        setApplications([]);
        setShowForm(false);
        setShowNotifications(false);
        setUser(null);
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data. Please check your server."
      );
    } finally {
      if (version === requestVersion.current) setLoading(false);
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
    setApplications([]);
    setStats({ total: 0, saved: 0, applied: 0, interviewing: 0, offers: 0, rejected: 0, responseRate: 0 });
    setLoading(true);
    setUser(loggedInUser);
    setActivePage("Dashboard");
    setError("");
    setSuccessMessage("");
  };

  // LOGOUT
  const handleLogout = async () => {
    if (logoutLoading) return;

    setLogoutLoading(true);
    requestVersion.current++;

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
    .filter((application) => application.followUpDate && !["Offer", "Rejected"].includes(application.status))
    .map((application) => ({
      ...application,
      followUpDateObject: new Date(dateKey(application.followUpDate) + "T00:00:00"),
    }))
    .filter((application) =>
      !Number.isNaN(application.followUpDateObject.getTime())
    )
    .sort(
      (a, b) =>
        a.followUpDateObject - b.followUpDateObject
    );

  const overdueFollowUps = followUpApplications.filter((application) => {
    return dateKey(application.followUpDate) < dateKey(today);
  });

  const upcomingFollowUps = followUpApplications.filter((application) => {
    return dateKey(application.followUpDate) >= dateKey(today);
  });


  // PIE CHART DATA
  const statusData = [
    {
      name: "Saved",
      value: stats.saved || 0,
    },
    {
      name: "Applied",
      value: stats.applied || 0,
    },
    {
      name: "Interviewing",
      value: stats.interviewing || 0,
    },
    {
      name: "Offer",
      value: stats.offers || 0,
    },
    {
      name: "Rejected",
      value: stats.rejected || 0,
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
      const applicationDate = new Date(dateKey(application.appliedDate || application.createdAt) + "T00:00:00");

      return (
        application.status !== "Saved" &&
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
            {activePage !== "Dashboard" && <p>Manage and track your job search journey.</p>}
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
          <CareerDashboard
            key={user._id || user.id || user.email || user.name}
            user={user}
            applications={applications}
            stats={stats}
            loading={loading}
            onNavigate={setActivePage}
            onAdd={() => setShowForm(true)}
          />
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
                          {statusData.map((entry) => (
                            <Cell
                              key={entry.name}
                              fill={STATUS_COLORS[entry.name]}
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
                    <p>Submitted applications over the last six months</p>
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
                        fill="#849B80"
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
