
import { useState, useEffect, useRef } from "react";

import {
  ArrowLeft,
  Search,
  MapPin,
  BriefcaseBusiness,
  ExternalLink,
  Clock3,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  AlertCircle,
  Building2,
  Globe,
  Wallet,
  CalendarDays
} from "lucide-react";

import api from "../services/api";
import "./JobSearch.css";

const dateOptions = [
  { value: 0, label: "Any time" },
  { value: 1, label: "Last 24 hours" },
  { value: 3, label: "Last 3 days" },
  { value: 7, label: "Last 7 days" },
  { value: 15, label: "Last 15 days" },
  { value: 30, label: "Last 30 days" }
];

function JobSearch({ token, onBack, onLogout }) {

  const [keyword, setKeyword] = useState("Java Developer");
  const [location, setLocation] = useState("India");
  const [maxDaysOld, setMaxDaysOld] = useState(7);

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const [page, setPage] = useState(1);
  const [totalAvailable, setTotalAvailable] = useState(0);

  const [activeSearch, setActiveSearch] = useState({
    keyword: "",
    location: "",
    maxDaysOld: 7
  });

  const requestRef = useRef(null);

  const resultsPerPage = 10;

  const totalPages = Math.min(
    10,
    Math.max(1, Math.ceil(totalAvailable / resultsPerPage))
  );

  useEffect(() => {
    return () => requestRef.current?.abort();
  }, []);

  const fetchJobs = async (
    searchKeyword,
    searchLocation,
    searchPage,
    searchMaxDaysOld
  ) => {

    if (requestRef.current) return;

    if (!searchKeyword.trim()) {
      setError("Please enter a job title or keyword.");
      return;
    }

    const controller = new AbortController();

    requestRef.current = controller;

    setLoading(true);
    setError("");

    try {

      const response = await api.get(
        "/integrations/adzuna/search",
        {
          params: {
            keyword: searchKeyword.trim(),
            location: searchLocation.trim() || "India",
            page: searchPage,
            maxDaysOld: searchMaxDaysOld
          },
          headers: {
            Authorization: `Bearer ${token}`
          },
          signal: controller.signal
        }
      );

      setJobs(response.data.jobs || []);

      setTotalAvailable(
        response.data.totalAvailable || 0
      );

      setPage(searchPage);

      setActiveSearch({
        keyword: searchKeyword.trim(),
        location: searchLocation.trim() || "India",
        maxDaysOld: searchMaxDaysOld
      });

      setSearched(true);

    } catch (err) {

      if (
        controller.signal.aborted ||
        err.code === "ERR_CANCELED"
      ) {
        return;
      }

      const status = err.response?.status;

      if (status === 401) {

        onLogout();

      } else if (status === 429) {

        setError(
          "Job provider request limit reached. Please try again later."
        );

      } else if (status === 504) {

        setError(
          "Job provider connection timed out."
        );

      } else if (status === 503) {

        setError(
          "Job provider is currently unavailable."
        );

      } else if (status === 400) {

        setError(
          "Invalid search parameters. Please check your filters."
        );

      } else {

        setError(
          "Unable to fetch jobs. Please try again."
        );
      }

    } finally {

      if (requestRef.current === controller) {
        requestRef.current = null;
      }

      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  };

  const handleSearch = (event) => {

    event.preventDefault();

    fetchJobs(
      keyword,
      location,
      1,
      maxDaysOld
    );
  };

  const handlePageChange = (newPage) => {

    if (
      newPage < 1 ||
      newPage > totalPages ||
      loading
    ) {
      return;
    }

    fetchJobs(
      activeSearch.keyword,
      activeSearch.location,
      newPage,
      activeSearch.maxDaysOld
    );
  };

  const formatDate = (dateValue) => {

    if (!dateValue) return "Date not available";

    const hasTimezone =
      /Z$|[+-]\d{2}:\d{2}$/.test(dateValue);

    const date = new Date(
      hasTimezone ? dateValue : `${dateValue}Z`
    );

    if (Number.isNaN(date.getTime())) {
      return "Date not available";
    }

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const getSafeJobUrl = (value) => {

    if (!value) return null;

    try {

      const url = new URL(value);

      const host = url.hostname.toLowerCase();

      const allowedHost =
        host === "adzuna.in" ||
        host.endsWith(".adzuna.in") ||
        host === "adzuna.com" ||
        host.endsWith(".adzuna.com");

      if (
        url.protocol !== "https:" ||
        !allowedHost ||
        url.username ||
        url.password
      ) {
        return null;
      }

      return url.href;

    } catch {

      return null;
    }
  };

  const getDateLabel = (value) => {

    return dateOptions.find(
      (option) => option.value === value
    )?.label || "Any time";
  };

  return (

    <div className="job-search-page">

      <div className="job-search-container">

        <button
          type="button"
          className="job-back-button"
          onClick={onBack}
        >
          <ArrowLeft size={19} />
          Back to Dashboard
        </button>

        <header className="job-search-header">

          <div className="job-header-icon">
            <BriefcaseBusiness size={28} />
          </div>

          <div>
            <h1>Discover Jobs</h1>
            <p>
              Find your next career opportunity
              with real-time job listings.
            </p>
          </div>

        </header>

        <form
          className="job-search-form"
          onSubmit={handleSearch}
        >

          <div className="job-search-field">

            <label htmlFor="job-keyword">
              Job title or keyword
            </label>

            <div className="job-input-wrapper">

              <Search size={20} />

              <input
                id="job-keyword"
                type="text"
                value={keyword}
                onChange={(event) =>
                  setKeyword(event.target.value)
                }
                placeholder="e.g. Java Developer"
                maxLength={150}
                required
              />

            </div>

          </div>

          <div className="job-search-field">

            <label htmlFor="job-location">
              Location
            </label>

            <div className="job-input-wrapper">

              <MapPin size={20} />

              <input
                id="job-location"
                type="text"
                value={location}
                onChange={(event) =>
                  setLocation(event.target.value)
                }
                placeholder="e.g. Noida"
                maxLength={150}
              />

            </div>

          </div>

          {/* New Date Posted Filter */}

          <div className="job-search-field">

            <label htmlFor="job-date-filter">
              Date posted
            </label>

            <div className="job-input-wrapper job-select-wrapper">

              <CalendarDays size={20} />

              <select
                id="job-date-filter"
                className="job-date-select"
                value={maxDaysOld}
                onChange={(event) =>
                  setMaxDaysOld(
                    Number(event.target.value)
                  )
                }
              >

                {dateOptions.map((option) => (

                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>

                ))}

              </select>

            </div>

          </div>

          <button
            type="submit"
            className="job-search-button"
            disabled={loading || !keyword.trim()}
          >

            {loading ? (

              <>
                <LoaderCircle
                  size={19}
                  className="job-spinner"
                />
                Searching...
              </>

            ) : (

              <>
                <Search size={19} />
                Search Jobs
              </>

            )}

          </button>

        </form>

        <div className="job-provider-info">

          <Globe size={15} />

          Job listings powered by

          <a
            href="https://www.adzuna.in/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Adzuna
          </a>

        </div>

        {error && (

          <div
            className="job-error-message"
            role="alert"
          >
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>

        )}

        {loading && (

          <div
            className="job-loading-state"
            role="status"
          >

            <LoaderCircle
              size={38}
              className="job-spinner"
            />

            <h3>Finding opportunities...</h3>

            <p>
              Fetching jobs from our job provider.
            </p>

          </div>

        )}

        {!loading && !searched && !error && (

          <div className="job-empty-state">

            <Search size={48} />

            <h2>Find your next opportunity</h2>

            <p>
              Enter your preferred job title,
              location and date filter to discover
              available jobs.
            </p>

          </div>

        )}

        {!loading && searched && (

          <section className="job-results-section">

            <div className="job-results-header">

              <div>

                <h2>Search Results</h2>

                <p>
                  {totalAvailable.toLocaleString("en-IN")}
                  {" "}matching jobs reported by provider
                </p>

                <div className="job-active-filters">

                  <span>
                    <Search size={13} />
                    {activeSearch.keyword}
                  </span>

                  <span>
                    <MapPin size={13} />
                    {activeSearch.location}
                  </span>

                  <span>
                    <CalendarDays size={13} />
                    {getDateLabel(
                      activeSearch.maxDaysOld
                    )}
                  </span>

                </div>

              </div>

              <span className="job-results-count">
                Showing {jobs.length} jobs
              </span>

            </div>

            {jobs.length === 0 ? (

              <div className="job-empty-state">

                <BriefcaseBusiness size={45} />

                <h2>No jobs found</h2>

                <p>
                  Try a different keyword,
                  location or wider date range.
                </p>

              </div>

            ) : (

              <div className="real-job-list">

                {jobs.map((job, index) => {

                  const safeUrl =
                    getSafeJobUrl(job.applicationUrl);

                  return (

                    <article
                      className="real-job-card"
                      key={
                        job.id ??
                        `${job.applicationUrl}-${index}`
                      }
                    >

                      <div className="real-job-card-top">

                        <div className="real-company-logo">
                          <Building2 size={25} />
                        </div>

                        <div className="real-job-info">

                          <h3>{job.title}</h3>

                          <p className="real-company-name">
                            {job.company ||
                              "Company not disclosed"}
                          </p>

                          <div className="real-job-meta">

                            <span>
                              <MapPin size={15} />
                              {job.location ||
                                "Location not disclosed"}
                            </span>

                            {job.jobType && (

                              <span>
                                <BriefcaseBusiness size={15} />
                                {job.jobType}
                              </span>

                            )}

                            <span>
                              <Clock3 size={15} />
                              {formatDate(job.postedAt)}
                            </span>

                          </div>

                        </div>

                        <span className="job-source-badge">
                          Adzuna
                        </span>

                      </div>

                      {job.description && (

                        <p className="real-job-description">

                          {job.description.length > 260
                            ? `${job.description.slice(0, 260)}...`
                            : job.description}

                        </p>

                      )}

                      <div className="real-job-card-bottom">

                        <div className="real-job-salary">

                          <Wallet size={17} />

                          <span>
                            {job.salary
                              ? `Salary: ${job.salary}`
                              : "Salary not disclosed"}
                          </span>

                        </div>

                        {safeUrl ? (

                          <a
                            className="real-job-apply-button"
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >

                            View Job
                            <ExternalLink size={16} />

                          </a>

                        ) : (

                          <span>Job link unavailable</span>

                        )}

                      </div>

                    </article>

                  );
                })}

              </div>

            )}

            {totalPages > 1 && (

              <div className="job-pagination">

                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() =>
                    handlePageChange(page - 1)
                  }
                >
                  <ChevronLeft size={18} />
                  Previous
                </button>

                <span className="job-page-number">
                  Page {page} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={
                    page >= totalPages || loading
                  }
                  onClick={() =>
                    handlePageChange(page + 1)
                  }
                >
                  Next
                  <ChevronRight size={18} />
                </button>

              </div>

            )}

          </section>

        )}

      </div>

    </div>

  );
}

export default JobSearch;
