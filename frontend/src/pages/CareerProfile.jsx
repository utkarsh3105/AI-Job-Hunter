
import { useState, useEffect } from "react";
import {
  ArrowLeft,
  UserRound,
  GraduationCap,
  Code2,
  BriefcaseBusiness,
  FileText,
  Save,
  CheckCircle2,
} from "lucide-react";

import api from "../services/api";
import "./CareerProfile.css";

const initialProfile = {
  education: "",
  college: "",
  graduationYear: "",
  skills: "",
  preferredRoles: "",
  preferredLocations: "",
  experienceMonths: "",
  professionalSummary: "",
};

export default function CareerProfile({
  token,
  onBack,
  onLogout,
}) {
  const [profile, setProfile] = useState(initialProfile);
  const [savedProfile, setSavedProfile] = useState(initialProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const normalizeProfile = (data) =>
    Object.fromEntries(
      Object.keys(initialProfile).map((key) => [
        key,
        data[key] ?? "",
      ])
    );

  useEffect(() => {
    const controller = new AbortController();

    const fetchProfile = async () => {
      try {
        setLoading(true);
        setLoadFailed(false);
        setError("");

        const response = await api.get("/career-profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });

        const data = normalizeProfile(response.data);

        setProfile(data);
        setSavedProfile(data);
      } catch (err) {
        if (controller.signal.aborted) return;

        if (err.response?.status === 401) {
          onLogout();
        } else {
          setLoadFailed(true);
          setError("Unable to load career profile.");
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

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSuccess("");
    setError("");
  };

  const completedFields = Object.values(profile).filter(
    (value) => String(value ?? "").trim() !== ""
  ).length;

  const completion = Math.round(
    (completedFields / Object.keys(initialProfile).length) * 100
  );

  const hasChanges =
    JSON.stringify(profile) !== JSON.stringify(savedProfile);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving || loadFailed) return;

    setSaving(true);
    setError("");
    setSuccess("");

    const requestData = {
      education: profile.education.trim(),
      college: profile.college.trim(),

      graduationYear:
        profile.graduationYear === ""
          ? null
          : Number(profile.graduationYear),

      skills: profile.skills.trim(),
      preferredRoles: profile.preferredRoles.trim(),
      preferredLocations: profile.preferredLocations.trim(),

      experienceMonths:
        profile.experienceMonths === ""
          ? null
          : Number(profile.experienceMonths),

      professionalSummary:
        profile.professionalSummary.trim(),
    };

    try {
      const response = await api.put(
        "/career-profile",
        requestData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = normalizeProfile(response.data);

      setProfile(data);
      setSavedProfile(data);
      setSuccess("Career profile saved successfully!");
    } catch (err) {
      if (err.response?.status === 401) {
        onLogout();
      } else {
        setError(
          err.response?.status === 400
            ? "Please check your profile information."
            : "Unable to save profile. Please try again."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    if (
      hasChanges &&
      !window.confirm("Leave without saving your changes?")
    ) {
      return;
    }

    onBack();
  };

  if (loading) {
    return (
      <div className="career-loading">
        <div className="career-spinner"></div>
        <p>Loading your career profile...</p>
      </div>
    );
  }

  return (
    <div className="career-page">
      <div className="career-container">

        <button
          type="button"
          className="career-back"
          onClick={handleBack}
          disabled={saving}
        >
          <ArrowLeft size={19} />
          Back to Dashboard
        </button>

        <header className="career-header">
          <div className="career-header-icon">
            <UserRound size={30} />
          </div>

          <div>
            <h1>My Career Profile</h1>
            <p>
              Personalize your AI job recommendations.
            </p>
          </div>
        </header>

        <div className="career-progress-card">
          <div className="career-progress-heading">
            <div>
              <h3>Profile Strength</h3>
              <p>
                Complete your profile for better job matches.
              </p>
            </div>

            <strong>{completion}%</strong>
          </div>

          <div
            className="career-progress-track"
            role="progressbar"
            aria-label="Profile completion"
            aria-valuenow={completion}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="career-progress-fill"
              style={{ width: `${completion}%` }}
            />
          </div>

          <small>
            {completedFields} of 8 fields completed
          </small>
        </div>

        {error && (
          <div className="career-error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="career-success" role="status">
            <CheckCircle2 size={20} />
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <fieldset
            className="career-fieldset"
            disabled={saving || loadFailed}
          >

            <section className="career-card">
              <h2>
                <GraduationCap size={23} />
                Education Details
              </h2>

              <div className="career-grid">
                <div className="career-field">
                  <label htmlFor="education">
                    Degree / Qualification
                  </label>

                  <input
                    id="education"
                    name="education"
                    value={profile.education}
                    onChange={handleChange}
                    placeholder="e.g. B.Tech IT"
                    maxLength={200}
                  />
                </div>

                <div className="career-field">
                  <label htmlFor="college">
                    College / University
                  </label>

                  <input
                    id="college"
                    name="college"
                    value={profile.college}
                    onChange={handleChange}
                    placeholder="Enter college name"
                    maxLength={200}
                  />
                </div>

                <div className="career-field">
                  <label htmlFor="graduationYear">
                    Graduation Year
                  </label>

                  <input
                    id="graduationYear"
                    type="number"
                    name="graduationYear"
                    value={profile.graduationYear}
                    onChange={handleChange}
                    placeholder="2026"
                    min={1950}
                    max={2100}
                    step={1}
                  />
                </div>

                <div className="career-field">
                  <label htmlFor="experienceMonths">
                    Experience (Months)
                  </label>

                  <input
                    id="experienceMonths"
                    type="number"
                    name="experienceMonths"
                    value={profile.experienceMonths}
                    onChange={handleChange}
                    placeholder="0 for fresher"
                    min={0}
                    max={600}
                    step={1}
                  />
                </div>
              </div>
            </section>

            <section className="career-card">
              <h2>
                <Code2 size={23} />
                Technical Skills
              </h2>

              <div className="career-field">
                <label htmlFor="skills">
                  Your Skills
                </label>

                <textarea
                  id="skills"
                  name="skills"
                  value={profile.skills}
                  onChange={handleChange}
                  placeholder="Java, Python, SQL, React..."
                  rows={3}
                  maxLength={1000}
                />

                <small>
                  Separate each skill using a comma.
                </small>
              </div>

              <div className="career-skill-tags">
                {profile.skills
                  .split(",")
                  .map((skill) => skill.trim())
                  .filter(Boolean)
                  .map((skill, index) => (
                    <span key={`${skill}-${index}`}>
                      {skill}
                    </span>
                  ))}
              </div>
            </section>

            <section className="career-card">
              <h2>
                <BriefcaseBusiness size={23} />
                Job Preferences
              </h2>

              <div className="career-grid">
                <div className="career-field">
                  <label htmlFor="preferredRoles">
                    Preferred Job Roles
                  </label>

                  <textarea
                    id="preferredRoles"
                    name="preferredRoles"
                    value={profile.preferredRoles}
                    onChange={handleChange}
                    placeholder="Java Developer, Backend Developer"
                    rows={3}
                    maxLength={500}
                  />
                </div>

                <div className="career-field">
                  <label htmlFor="preferredLocations">
                    Preferred Locations
                  </label>

                  <textarea
                    id="preferredLocations"
                    name="preferredLocations"
                    value={profile.preferredLocations}
                    onChange={handleChange}
                    placeholder="Noida, Delhi NCR, Remote"
                    rows={3}
                    maxLength={500}
                  />
                </div>
              </div>
            </section>

            <section className="career-card">
              <h2>
                <FileText size={23} />
                Professional Summary
              </h2>

              <div className="career-field">
                <label htmlFor="professionalSummary">
                  About Yourself
                </label>

                <textarea
                  id="professionalSummary"
                  name="professionalSummary"
                  value={profile.professionalSummary}
                  onChange={handleChange}
                  placeholder="Describe your skills, experience and career goals..."
                  rows={5}
                  maxLength={2000}
                />

                <small className="career-character-count">
                  {profile.professionalSummary.length}/2000
                  characters
                </small>
              </div>
            </section>

            <div className="career-actions">
              <span>
                {hasChanges
                  ? "You have unsaved changes"
                  : "No unsaved changes"}
              </span>

              <button
                type="submit"
                className="career-save"
                disabled={saving || loadFailed || !hasChanges}
              >
                <Save size={19} />
                {saving ? "Saving..." : "Save Career Profile"}
              </button>
            </div>

          </fieldset>
        </form>
      </div>
    </div>
  );
}
