
import { useState, useEffect } from "react";

import {
  LayoutDashboard,
  Search,
  BriefcaseBusiness,
  FileText,
  Mail,
  UserRound,
  Settings,
  Bell,
  ArrowUpRight,
  MapPin,
  Clock3,
  Bookmark,
  Sparkles,
  ChevronRight,
  LogOut
} from "lucide-react";

import api from "./services/api";
import "./App.css";

const jobs = [
  {
    company: "Google",
    role: "Software Developer Intern",
    location: "Bangalore, India",
    type: "Internship",
    match: 95,
    time: "2 days ago",
    color: "#4285F4"
  },
  {
    company: "Microsoft",
    role: "Java Developer",
    location: "Hyderabad, India",
    type: "Full-time",
    match: 91,
    time: "1 day ago",
    color: "#00A4EF"
  },
  {
    company: "Amazon",
    role: "Backend Developer",
    location: "Remote, India",
    type: "Internship",
    match: 87,
    time: "3 days ago",
    color: "#FF9900"
  }
];

const stats = [
  { label: "Jobs Discovered", value: "128", change: "+12 this week", icon: Search },
  { label: "AI Matches", value: "42", change: "High relevance", icon: Sparkles },
  { label: "Applications", value: "18", change: "Across companies", icon: BriefcaseBusiness },
  { label: "Emails Pending", value: "06", change: "Awaiting approval", icon: Mail }
];

function Dashboard({ token, onLogout, onProfile, onResume, onJobSearch }) {

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    const controller = new AbortController();

    const fetchProfile = async () => {
      try {
        const response = await api.get("/user/profile", {
          headers: {
            Authorization: `Bearer ${token}`
          },
          signal: controller.signal
        });

        setUser(response.data);

      } catch (err) {

        if (controller.signal.aborted) return;

        if (err.response?.status === 401) {
          onLogout();
        } else {
          setError("Unable to load your profile. Please try again.");
        }

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => controller.abort();

  }, [token, onLogout]);

  const userName = user?.name || "Job Seeker";

  const initials = userName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <h2>Loading your workspace...</h2>
        <p>Preparing your AI Job Hunter dashboard.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-loading">
        <h2>Something went wrong</h2>
        <p>{error}</p>
        <button className="primary-button" onClick={onLogout}>
          Return to Login
        </button>
      </div>
    );
  }

  return (
    <div className="app">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <BriefcaseBusiness size={23} />
          </div>
          <span>JobHunter<span className="brand-dot">.</span></span>
        </div>

        <p className="menu-label">WORKSPACE</p>

        <nav className="navigation">
          <a className="nav-link active" href="#dashboard">
            <LayoutDashboard size={19} /> Dashboard
          </a>
          <button type="button" className="nav-link profile-nav-button" onClick={onJobSearch}>
            <Search size={19} /> Find Jobs
          </button>
          <a className="nav-link" href="#matches">
            <Sparkles size={19} /> AI Matches
          </a>
          <a className="nav-link" href="#applications">
            <BriefcaseBusiness size={19} /> Applications
          </a>
          <a className="nav-link" href="#emails">
            <Mail size={19} /> Email Center
            <span className="nav-count">6</span>
          </a>
          <button
            type="button"
            className="nav-link profile-nav-button"
            onClick={onResume}
          >
            <FileText size={19} /> My Resume
          </button>
        </nav>

        <div className="sidebar-bottom">
          <p className="menu-label">PREFERENCES</p>

       <button
  type="button"
  className="nav-link profile-nav-button"
  onClick={onProfile}
>
  <UserRound size={19} />
  My Profile
</button>



          <a className="nav-link" href="#settings">
            <Settings size={19} /> Settings
          </a>

          <button
            type="button"
            className="logout-button"
            onClick={onLogout}
          >
            <LogOut size={19} /> Logout
          </button>

          <div className="user-card" id="profile">
            <div className="avatar">{initials}</div>

            <div className="user-details">
              <strong title={userName}>{userName}</strong>
              <small title={user?.email}>{user?.email}</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content" id="dashboard">

        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / Dashboard</span>
            <h2>Dashboard</h2>
          </div>

          <div className="top-actions">
            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
              <span className="notification-dot"></span>
            </button>

            <div className="top-avatar" title={userName}>
              {initials}
            </div>
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <span className="welcome-tag">
              <Sparkles size={14} /> YOUR CAREER, SIMPLIFIED
            </span>

            <h1>Welcome back, {userName}!</h1>

            <p>Discover opportunities that match your skills and career goals.</p>
          </div>

          <button type="button" className="primary-button" onClick={onJobSearch}>
            <Search size={17} /> Explore Jobs
          </button>
        </section>

        <section className="stats-grid">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div className="stat-card" key={stat.label}>
                <div className="stat-top">
                  <span>{stat.label}</span>
                  <div className="stat-icon">
                    <Icon size={19} />
                  </div>
                </div>
                <h2>{stat.value}</h2>
                <small>{stat.change}</small>
              </div>
            );
          })}
        </section>

        <section className="content-section" id="jobs">
          <div className="section-heading">
            <div>
              <h2>Recommended Jobs</h2>
              <p>Opportunities selected for your profile</p>
            </div>
            <button type="button" className="view-all" onClick={onJobSearch} style={{ background: "transparent", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
              View all <ChevronRight size={16} />
            </button>
          </div>

          <div className="job-list">
            {jobs.map((job) => (
              <article className="job-card" key={job.company}>
                <div
                  className="company-logo"
                  style={{ "--company-color": job.color }}
                >
                  {job.company.charAt(0)}
                </div>

                <div className="job-info">
                  <h3>{job.role}</h3>
                  <strong>{job.company}</strong>
                  <div className="job-meta">
                    <span><MapPin size={14} /> {job.location}</span>
                    <span><Clock3 size={14} /> {job.time}</span>
                  </div>
                </div>

                <div className="job-match">
                  <span>{job.match}%</span>
                  <small>Match score</small>
                </div>

                <span className="job-type">{job.type}</span>

                <button className="save-button" aria-label="Save job">
                  <Bookmark size={18} />
                </button>

                <button className="apply-button">
                  View Job <ArrowUpRight size={15} />
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="bottom-grid">
          <div className="panel" id="emails">
            <div className="section-heading">
              <div>
                <h2>Recruiter Outreach</h2>
                <p>Your email activity</p>
              </div>
              <Mail size={20} />
            </div>

            <div className="outreach-row">
              <span className="status-dot pending"></span>
              <div>
                <strong>Emails awaiting approval</strong>
                <small>Review before sending</small>
              </div>
              <b>06</b>
            </div>

            <div className="outreach-row">
              <span className="status-dot sent"></span>
              <div>
                <strong>Emails sent</strong>
                <small>Successfully delivered</small>
              </div>
              <b>12</b>
            </div>
          </div>

          <div className="panel ai-panel" id="matches">
            <div className="ai-symbol">
              <Sparkles size={23} />
            </div>
            <h2>AI Career Assistant</h2>
            <p>Find opportunities based on your skills, experience and career preferences.</p>
            <button className="secondary-button">
              Explore AI Matches <ArrowUpRight size={16} />
            </button>
          </div>
        </section>

        <footer>
          AI Job Hunter <span>•</span> Your intelligent job search companion
        </footer>

      </main>
    </div>
  );
}

export default Dashboard;
