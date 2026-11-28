import React, { useState, useRef, useEffect } from "react";
import {
  Mic,
  MicOff,
  Volume2,
  CheckCircle,
  Languages,
  MapPin,
  Navigation,
} from "lucide-react";
import API_BASE_URL from "../api";
import "./VoiceComplaint.css";

function VoiceComplaint() {
  const [language, setLanguage] = useState("en-IN");
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [complaint, setComplaint] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState("");

  const [location, setLocation] = useState("");
  const [coordinates, setCoordinates] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  const recognitionRef = useRef(null);

  const languages = [
    { name: "English", native: "English", code: "en-IN", symbol: "EN" },
    { name: "తెలుగు", native: "Telugu", code: "te-IN", symbol: "తె" },
    { name: "हिंदी", native: "Hindi", code: "hi-IN", symbol: "हि" },
  ];

  // Listen for service selection from Services.jsx
  useEffect(() => {
    const handleCategorySelection = (event) => {
      const category = event.detail.category;

      setSelectedCategory(category);
      setTranscript("");
      setComplaint(null);
      setError("");
    };

    window.addEventListener(
      "selectComplaintCategory",
      handleCategorySelection
    );

    return () => {
      window.removeEventListener(
        "selectComplaintCategory",
        handleCategorySelection
      );
    };
  }, []);

  // Detect current GPS location
  const detectLocation = () => {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError(
        "Your browser does not support location detection."
      );
      return;
    }

    setLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        setCoordinates({
          latitude,
          longitude,
        });

        setLocating(false);
      },
      (err) => {
        setLocating(false);

        if (err.code === 1) {
          setLocationError(
            "Please allow location permission in your browser."
          );
        } else if (err.code === 2) {
          setLocationError(
            "Your current location could not be detected."
          );
        } else {
          setLocationError(
            "Location request timed out. Please try again."
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  // Speak messages in selected language
  const speakMessage = (message, callback) => {
    if (!("speechSynthesis" in window)) {
      setError(
        "Your browser does not support voice responses."
      );
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(message);

    utterance.lang = language;
    utterance.rate = 0.9;
    utterance.pitch = 1;

    if (callback) {
      utterance.onend = callback;
    }

    window.speechSynthesis.speak(utterance);
  };

  // Welcome message
  const getWelcomeMessage = () => {
    if (language === "te-IN") {
      return "నమస్కారం! దయచేసి మీ సమస్యను చెప్పండి.";
    }

    if (language === "hi-IN") {
      return "नमस्ते! कृपया अपनी नागरिक समस्या बताएं।";
    }

    return "Hello! Please tell me your civic problem.";
  };

  // Start voice recognition
  const startListening = () => {
    setError("");
    setTranscript("");
    setComplaint(null);

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        "Please use Google Chrome for voice recognition."
      );
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = false;

    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript;
      setTranscript(spokenText);
    };

    recognition.onerror = (event) => {
      setListening(false);

      if (event.error === "not-allowed") {
        setError("Please allow microphone permission.");
      } else if (event.error === "no-speech") {
        setError("No speech detected. Please try again.");
      } else {
        setError(
          "Voice recognition failed. Please try again."
        );
      }
    };

    recognition.onend = () => {
      setListening(false);
    };

    speakMessage(getWelcomeMessage(), () => {
      try {
        recognition.start();
      } catch (err) {
        setListening(false);
        setError(
          "Unable to start microphone. Please try again."
        );
      }
    });
  };

  // Detect complaint category automatically
  // Specific categories are checked before general categories.
  const detectCategory = (text) => {
    const lowerText = text.toLowerCase();

    // 1. Fallen Trees & Road Blockages
    if (
      /fallen tree|tree fallen|tree fell|branches fallen|blocked road|road blocked|road blockage|రోడ్డుపై చెట్టు|చెట్టు పడిపోయింది|చెట్లు పడిపోయాయి|రోడ్డు మూసుకుపోయింది|దారి మూసుకుపోయింది|पेड़ गिर|पेड़ गिर गया|पेड़ गिर गए|रास्ता बंद|सड़क बंद|रास्ते में पेड़/i.test(lowerText)
    ) {
      return "Fallen Trees & Road Blockages";
    }

    // 2. Waterlogging & Flooding
    if (
      /waterlogging|water logging|flood|flooding|rainwater|water accumulated|water standing|రోడ్లపై నీరు|నీరు నిలిచిపోయింది|వర్షపు నీరు|వరద|నీటితో నిండిపోయింది|जलभराव|पानी भर गया|बाढ़|बारिश का पानी|सड़क पर पानी/i.test(lowerText)
    ) {
      return "Waterlogging & Flooding";
    }

    // 3. Public Toilets & Sanitation
    if (
      /public toilet|toilet|restroom|washroom|dirty toilet|toilet cleaning|పబ్లిక్ టాయిలెట్|మరుగుదొడ్డి|టాయిలెట్|మూత్రశాల|మరుగుదొడ్లు|शौचालय|सार्वजनिक शौचालय|टॉयलेट|गंदा शौचालय/i.test(lowerText)
    ) {
      return "Public Toilets & Sanitation";
    }

    // 4. Stray Animals
    if (
      /stray animal|stray dog|street dog|stray cattle|stray cow|animal attack|dogs roaming|వీధి కుక్కలు|కుక్కలు తిరుగుతున్నాయి|పశువులు తిరుగుతున్నాయి|వీధి జంతువులు|కుక్కల సమస్య|आवारा कुत्ते|आवारा पशु|सड़क पर जानवर|आवारा जानवर|कुत्तों का आतंक/i.test(lowerText)
    ) {
      return "Stray Animals";
    }

    // 5. Drainage & Sewage
    if (
      /drainage|drain|sewage|sewer|blocked drain|drain blocked|sewage overflow|dirty water flowing|మురుగు నీరు|డ్రైనేజీ|కాలువ|కాలువలు|మురుగు కాలువ|మురుగు నీరు పొంగి|కాలువ మూసుకుపోయింది|नाली|नालियां|नाला|नाली जाम|गंदा पानी|सीवेज|नाली का पानी/i.test(lowerText)
    ) {
      return "Drainage & Sewage";
    }

    // 6. Parks & Public Spaces
    if (
      /park|playground|public space|garden|broken bench|damaged playground|పార్కు|పార్క్|ఆట స్థలం|ఆటస్థలం|ఉద్యానవనం|పార్కులో|పార్క్ నిర్వహణ|బెంచీలు|पार्क|बगीचा|उद्यान|खेल का मैदान|पार्क की सफाई|टूटी बेंच/i.test(lowerText)
    ) {
      return "Parks & Public Spaces";
    }

    // 7. Streetlights
    if (
      /streetlight|street light|street lights|street lamp|lamp|electric pole light|వీధి దీపం|వీధి లైట్లు|లైట్ వెలగడం లేదు|వీధి దీపాలు|కరెంటు దీపం|స్ట్రీట్ లైట్|स्ट्रीट लाइट|सड़क की लाइट|बत्ती नहीं जल रही|स्ट्रीट लाइट खराब|सड़क की बत्ती/i.test(lowerText)
    ) {
      return "Streetlights";
    }

    // 8. Garbage & Cleanliness
    if (
      /garbage|waste|dustbin|trash|rubbish|unclean|dirty surroundings|garbage collection|చెత్త|చెత్త పేరుకుపోయింది|చెత్త తీసుకెళ్లడం లేదు|చెత్త కుండీ|పరిసరాలు అపరిశుభ్రం|చెత్త సేకరణ|కుళ్లిన చెత్త|कचरा|गंदगी|कूड़ा|कूड़ेदान|कचरा नहीं उठाया|गंदा इलाका|सफाई नहीं/i.test(lowerText)
    ) {
      return "Garbage & Cleanliness";
    }

    // 9. Water Supply
    if (
      /water supply|no water|water shortage|drinking water|water leakage|water pipe|tap water|నీటి సరఫరా|నీరు రావడం లేదు|నీటి సమస్య|తాగునీరు|నీటి కొరత|పైపు లీకేజీ|నీటి పైపు|మంచినీరు|నీళ్లు రావడం లేదు|पानी की समस्या|पानी नहीं आ रहा|पानी की सप्लाई|पेयजल|पानी की कमी|पाइप लीक/i.test(lowerText)
    ) {
      return "Water Supply";
    }

    // 10. Road & Potholes
    if (
      /pothole|road|roads|street damage|damaged road|broken road|road repair|గుంత|గుంతలు|రోడ్డు|రోడ్లు|దెబ్బతిన్న రోడ్డు|రోడ్డు మరమ్మత్తు|రోడ్డు పాడైంది|సరిగా లేని రోడ్డు|सड़क|सड़कों|गड्ढा|गड्ढे|टूटी सड़क|खराब सड़क|सड़क की मरम्मत/i.test(lowerText)
    ) {
      return "Road & Potholes";
    }

    return "General Civic Complaint";
  };

  // Register complaint through backend API
  const registerComplaint = async () => {
    if (!transcript.trim()) {
      setError("Please speak your complaint first.");
      return;
    }

    setSubmitting(true);
    setError("");

    const category =
      selectedCategory || detectCategory(transcript);

    try {
      const response = await fetch(
        `${API_BASE_URL}/complaints`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            description: transcript,
            category: category,
            language: language,
            location: location.trim(),
            coordinates: coordinates,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Complaint registration failed."
        );
      }

      setComplaint(data.complaint);

      let confirmationMessage = "";

      if (language === "te-IN") {
        confirmationMessage =
          `మీ ఫిర్యాదు విజయవంతంగా నమోదు చేయబడింది. మీ రిఫరెన్స్ నంబర్ ${data.complaint.id}.`;
      } else if (language === "hi-IN") {
        confirmationMessage =
          `आपकी शिकायत सफलतापूर्वक दर्ज कर ली गई है। आपका संदर्भ नंबर ${data.complaint.id} है।`;
      } else {
        confirmationMessage =
          `Your complaint has been registered successfully. Your reference number is ${data.complaint.id}.`;
      }

      speakMessage(confirmationMessage);
    } catch (err) {
      console.error("Registration error:", err);

      setError(
        err.message ||
          "Unable to connect to the backend. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Reset form
  const resetComplaint = () => {
    setTranscript("");
    setComplaint(null);
    setError("");
    setSelectedCategory("");
  };

  return (
    <section
      className="voice-section"
      id="voice-complaint"
    >
      <div className="voice-container">

        <div className="section-heading">
          <span className="section-label">
            VOICE ASSISTANT
          </span>

          <h2>Report Your Problem Through Voice</h2>

          <p>
            Speak in your preferred language. We are here to listen.
          </p>
        </div>

        <div className="voice-box">

          {/* LANGUAGE SELECTION */}
          <div className="language-selection">

            <div className="language-title">
              <Languages size={24} />

              <div>
                <h3>Choose Your Language</h3>
                <p>
                  Select the language you are comfortable speaking.
                </p>
              </div>
            </div>

            <div className="language-cards">

              {languages.map((item) => (
                <button
                  type="button"
                  key={item.code}
                  className={`language-card ${
                    language === item.code ? "selected" : ""
                  }`}
                  onClick={() => {
                    setLanguage(item.code);
                    setTranscript("");
                    setComplaint(null);
                    setError("");
                  }}
                  disabled={listening || submitting}
                >

                  <span className="language-symbol">
                    {item.symbol}
                  </span>

                  <span className="language-name">
                    {item.name}
                  </span>

                  <span className="language-status">
                    {language === item.code ? (
                      <>
                        <CheckCircle size={15} />
                        Selected
                      </>
                    ) : (
                      "Choose Language"
                    )}
                  </span>

                </button>
              ))}

            </div>
          </div>

          {/* SELECTED SERVICE CATEGORY */}
          {selectedCategory && (
            <div className="selected-category">
              <CheckCircle size={18} />

              <span>
                Selected Service:{" "}
                <strong>{selectedCategory}</strong>
              </span>
            </div>
          )}

          {/* LOCATION DETECTION */}
          <div className="location-box">

            <h3>
              <MapPin size={21} />
              Complaint Location
            </h3>

            <p>
              Tell us where the civic problem occurred.
            </p>

            <button
              type="button"
              className="location-detect-button"
              onClick={detectLocation}
              disabled={locating || submitting}
            >
              <Navigation size={18} />

              {locating
                ? "Detecting Location..."
                : "Use My Current Location"}
            </button>

            {coordinates && (
              <div className="location-success">
                <CheckCircle size={18} />

                GPS location detected successfully!

                <p>
                  Latitude:{" "}
                  {coordinates.latitude.toFixed(6)}
                  <br />

                  Longitude:{" "}
                  {coordinates.longitude.toFixed(6)}
                </p>
              </div>
            )}

            <div className="manual-location">

              <label htmlFor="complaint-location">
                Or enter your area / street / village
              </label>

              <input
                id="complaint-location"
                type="text"
                placeholder="Example: Ibrahimpatnam, Telangana"
                value={location}
                onChange={(e) =>
                  setLocation(e.target.value)
                }
                disabled={submitting}
              />

            </div>

            {locationError && (
              <p className="location-error">
                {locationError}
              </p>
            )}

          </div>

          {/* MICROPHONE AREA */}
          <div className="microphone-area">

            <button
              className={`microphone ${
                listening ? "active" : ""
              }`}
              onClick={startListening}
              disabled={listening || submitting}
              aria-label="Start voice complaint"
            >
              {listening ? (
                <MicOff size={35} />
              ) : (
                <Mic size={35} />
              )}
            </button>

            <h3>
              {listening
                ? "Listening..."
                : "Speak Your Complaint"}
            </h3>

            <p>
              {listening
                ? "Please explain your problem clearly."
                : "Tap the microphone and tell us your problem."}
            </p>

          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {/* COMPLAINT TRANSCRIPT */}
          {transcript && (
            <div className="transcript-box">

              <h4>
                <Volume2 size={18} />
                Your Complaint
              </h4>

              <p>{transcript}</p>

              <button
                className="listen-button"
                onClick={() => speakMessage(transcript)}
              >
                <Volume2 size={17} />
                Hear My Complaint
              </button>

              {!complaint && (
                <button
                  className="submit-complaint"
                  onClick={registerComplaint}
                  disabled={submitting}
                >
                  {submitting
                    ? "Registering..."
                    : "Register Complaint"}
                </button>
              )}

            </div>
          )}

          {/* SUCCESSFUL COMPLAINT REGISTRATION */}
          {complaint && (
            <div className="success-box">

              <CheckCircle size={40} />

              <h3>
                Complaint Registered Successfully!
              </h3>

              <p>
                Your complaint has been recorded.
              </p>

              <div className="complaint-details">

                <p>
                  <strong>Reference ID:</strong>{" "}
                  {complaint.id}
                </p>

                <p>
                  <strong>Category:</strong>{" "}
                  {complaint.category}
                </p>

                <p>
                  <strong>Description:</strong>{" "}
                  {complaint.description}
                </p>

                <p>
                  <strong>Location:</strong>{" "}
                  {complaint.location ||
                    location ||
                    "Not provided"}
                </p>

                <p>
                  <strong>Status:</strong>{" "}
                  {complaint.status}
                </p>

                <p>
                  <strong>Date:</strong>{" "}
                  {complaint.date}
                </p>

              </div>

              <button
                className="submit-complaint"
                onClick={resetComplaint}
              >
                Report Another Problem
              </button>

            </div>
          )}

        </div>
      </div>
    </section>
  );
}

export default VoiceComplaint;