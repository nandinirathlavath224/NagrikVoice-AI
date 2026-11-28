import React, { useState } from "react";
import {
  Search,
  ClipboardList,
  CheckCircle,
  MapPin,
  Navigation,
  Volume2,
  Building2,
  Clock3,
  ShieldCheck,
  FileText,
  ArrowRight,
  CircleCheck,
} from "lucide-react";
import API_BASE_URL from "../api";
import "./TrackComplaint.css";

function TrackComplaint() {
  const [referenceId, setReferenceId] = useState("");
  const [complaint, setComplaint] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const getConfirmationMessage = (language) => {
    switch (language) {
      case "te-IN":
        return "మీ ఫిర్యాదు నమోదు చేయబడింది. ఆందోళన చెందకండి, మేము మీకు సహాయం చేస్తాము.";
      case "hi-IN":
        return "आपकी शिकायत दर्ज कर ली गई है। चिंता न करें, हम आपकी मदद करेंगे।";
      default:
        return "Your complaint has been submitted. Don't worry, we are here to help you.";
    }
  };

  const speakConfirmation = (language) => {
    if (!("speechSynthesis" in window)) {
      setError("Voice playback is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(
      getConfirmationMessage(language)
    );

    utterance.lang = language || "en-IN";
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    const voices = window.speechSynthesis.getVoices();
    const matchingVoice = voices.find(
      (voice) => voice.lang.toLowerCase() === utterance.lang.toLowerCase()
    );

    if (matchingVoice) utterance.voice = matchingVoice;

    window.speechSynthesis.speak(utterance);
  };

  const trackComplaint = async () => {
    if (!referenceId.trim()) {
      setError("Please enter your complaint reference ID.");
      return;
    }

    setLoading(true);
    setError("");
    setComplaint(null);

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/complaints/${encodeURIComponent(
          referenceId.trim().toUpperCase()
        )}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Complaint not found.");
      }

      setComplaint(data.complaint);
      speakConfirmation(data.complaint.language);
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const hasCoordinates =
    complaint &&
    complaint.latitude !== null &&
    complaint.latitude !== "" &&
    complaint.longitude !== null &&
    complaint.longitude !== "" &&
    Number.isFinite(Number(complaint.latitude)) &&
    Number.isFinite(Number(complaint.longitude));

  const statusSteps = ["Submitted", "In Progress", "Resolved"];

  const currentStatusIndex = complaint
    ? statusSteps.indexOf(complaint.status)
    : -1;

  return (
    <section className="track-section" id="track-complaint">
      <div className="track-container">

        {/* Section heading */}
        <div className="track-heading">
          <span className="track-eyebrow">
            <span className="track-eyebrow-line"></span>
            COMPLAINT TRACKING
            <span className="track-eyebrow-line"></span>
          </span>

          <h2>
            Every Complaint Deserves
            <span> Attention.</span>
          </h2>

          <p>
            Stay informed about your civic complaint.
            Track its progress anytime, anywhere.
          </p>
        </div>

        {/* Information widgets */}
        <div className="track-info-widgets">
          <div className="track-info-card">
            <div className="track-info-icon purple">
              <FileText size={23} />
            </div>
            <div>
              <h4>Unique Reference ID</h4>
              <p>Track your complaint easily</p>
            </div>
          </div>

          <div className="track-info-card">
            <div className="track-info-icon pink">
              <Building2 size={23} />
            </div>
            <div>
              <h4>Department Assignment</h4>
              <p>Relevant department details</p>
            </div>
          </div>

          <div className="track-info-card">
            <div className="track-info-icon peach">
              <Clock3 size={23} />
            </div>
            <div>
              <h4>Status Monitoring</h4>
              <p>Follow complaint progress</p>
            </div>
          </div>
        </div>

        {/* Main tracking card */}
        <div className="track-box">
          <div className="track-card-icon">
            <ClipboardList size={31} />
          </div>

          <span className="track-card-label">CITIZEN SERVICE PORTAL</span>

          <h3>Check Complaint Status</h3>

          <p className="track-card-description">
            Enter the reference ID received after registering your complaint.
          </p>

          <div className="track-input">
            <div className="track-input-wrapper">
              <Search size={20} />
              <input
                type="text"
                placeholder="Enter ID (e.g. NVA-580026)"
                value={referenceId}
                onChange={(e) => setReferenceId(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") trackComplaint();
                }}
              />
            </div>

            <button onClick={trackComplaint} disabled={loading}>
              <Search size={18} />
              {loading ? "Searching..." : "Track Complaint"}
              {!loading && <ArrowRight size={17} />}
            </button>
          </div>

          <div className="track-secure-note">
            <ShieldCheck size={16} />
            Your complaint details are retrieved securely using your reference ID.
          </div>

          {error && (
            <div className="track-error">
              <span>!</span>
              {error}
            </div>
          )}

          {/* Complaint result */}
          {complaint && (
            <div className="track-result">

              <div className="track-result-header">
                <div className="track-result-success-icon">
                  <CheckCircle size={25} />
                </div>
                <div>
                  <span className="track-result-label">TRACKING RESULT</span>
                  <h3>Complaint Found!</h3>
                </div>
                <span className="status-badge">
                  {complaint.status}
                </span>
              </div>

              {/* Complaint progress timeline */}
              <div className="track-timeline">
                <h4>Complaint Progress</h4>

                <div className="track-timeline-steps">
                  {statusSteps.map((step, index) => {
                    const completed = currentStatusIndex >= index;
                    const active = currentStatusIndex === index;

                    return (
                      <div
                        className={`track-timeline-step ${
                          completed ? "completed" : ""
                        } ${active ? "active" : ""}`}
                        key={step}
                      >
                        <div className="track-timeline-marker">
                          <CircleCheck size={21} />
                        </div>

                        <div className="track-timeline-text">
                          <strong>{step}</strong>
                          <span>
                            {index === 0
                              ? "Complaint registered"
                              : index === 1
                              ? "Processing stage"
                              : "Marked as resolved"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Complaint information */}
              <div className="track-details-grid">
                <div className="track-detail-item">
                  <span>REFERENCE ID</span>
                  <strong>{complaint.id}</strong>
                </div>

                <div className="track-detail-item">
                  <span>CATEGORY</span>
                  <strong>{complaint.category}</strong>
                </div>

                <div className="track-detail-item">
                  <span>PRIORITY</span>
                  <strong>{complaint.priority || "Not specified"}</strong>
                </div>

                <div className="track-detail-item">
                  <span>LANGUAGE</span>
                  <strong>{complaint.language}</strong>
                </div>
              </div>

              <div className="track-description-box">
                <h4>
                  <FileText size={18} />
                  Complaint Description
                </h4>
                <p>{complaint.description}</p>
              </div>

              {complaint.department && (
                <div className="track-department-box">
                  <div className="track-department-icon">
                    <Building2 size={22} />
                  </div>
                  <div>
                    <span>RECOMMENDED DEPARTMENT</span>
                    <h4>{complaint.department}</h4>
                  </div>
                </div>
              )}

              {complaint.recommended_solution && (
                <div className="track-solution-box">
                  <h4>
                    <ShieldCheck size={19} />
                    Recommended Solution
                  </h4>
                  <p>{complaint.recommended_solution}</p>
                </div>
              )}

              {complaint.resolution_note && (
                <div className="track-resolution-box">
                  <h4>
                    <CheckCircle size={19} />
                    Resolution Update
                  </h4>
                  <p>{complaint.resolution_note}</p>
                </div>
              )}

              {/* Voice confirmation */}
              <div className="track-voice-confirmation">
                <div className="track-voice-icon">
                  <Volume2 size={21} />
                </div>

                <div className="track-voice-text">
                  <strong>Voice Confirmation</strong>
                  <p>{getConfirmationMessage(complaint.language)}</p>
                </div>

                <button
                  type="button"
                  onClick={() => speakConfirmation(complaint.language)}
                >
                  <Volume2 size={17} />
                  Listen
                </button>
              </div>

              {/* Location */}
              <div className="track-location">
                <h4>
                  <MapPin size={19} />
                  Complaint Location
                </h4>

                <p>
                  {complaint.location || "Location not provided"}
                </p>

                {hasCoordinates && (
                  <>
                    <p className="track-coordinates">
                      Latitude: {Number(complaint.latitude).toFixed(5)}
                      <br />
                      Longitude: {Number(complaint.longitude).toFixed(5)}
                    </p>

                    <a
                      href={`https://www.google.com/maps?q=${complaint.latitude},${complaint.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="track-map-link"
                    >
                      <Navigation size={16} />
                      View Location on Map
                    </a>
                  </>
                )}
              </div>

              <div className="track-registered-date">
                <Clock3 size={17} />
                <span>Registered on: {complaint.date}</span>
              </div>

            </div>
          )}
        </div>

        {/* Bottom reassurance banner */}
        <div className="track-bottom-banner">
          <div className="track-bottom-icon">
            <ShieldCheck size={25} />
          </div>
          <div>
            <h4>Your Voice Matters. Your Complaint Matters.</h4>
            <p>
              NagrikVoice AI helps citizens submit and monitor civic complaints
              through a simple, accessible platform.
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}

export default TrackComplaint;