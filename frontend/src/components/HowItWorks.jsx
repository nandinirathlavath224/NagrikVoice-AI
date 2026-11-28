import React from "react";
import {
  Mic,
  Brain,
  Building2,
  ClipboardCheck,
  ArrowRight,
  Languages,
  ShieldCheck,
  MapPin,
} from "lucide-react";

import "./HowItWorks.css";

const steps = [
  {
    icon: Mic,
    number: "01",
    tag: "VOICE INPUT",
    title: "Speak Your Complaint",
    description:
      "Describe your civic problem naturally in Telugu, Hindi or English.",
  },
  {
    icon: Brain,
    number: "02",
    tag: "SMART DETECTION",
    title: "Complaint Identification",
    description:
      "Your speech is converted into text and the system identifies the complaint category.",
  },
  {
    icon: Building2,
    number: "03",
    tag: "DEPARTMENT ROUTING",
    title: "Department Recommendation",
    description:
      "Get the relevant civic department and a recommended solution for your complaint.",
  },
  {
    icon: ClipboardCheck,
    number: "04",
    tag: "STATUS UPDATES",
    title: "Track Your Complaint",
    description:
      "Receive a unique complaint ID and follow your complaint status through the dashboard.",
  },
];

function HowItWorks() {
  return (
    <section className="how-section" id="how-it-works">

      {/* Section Heading */}
      <div className="section-heading">
        <span className="section-label">HOW NAGRIKVOICE WORKS</span>

        <h2>
          From Your Voice <span>to Action</span>
        </h2>

        <p>
          Reporting civic problems has never been easier.
          Just speak, submit and stay informed.
        </p>
      </div>

      {/* Four Process Cards */}
      <div className="steps-container">

        {steps.map((step, index) => {
          const Icon = step.icon;

          return (
            <React.Fragment key={step.number}>

              <div className="step-card">

                <div className="step-card-top">
                  <span className="step-number">
                    {step.number}
                  </span>

                  <span className="step-tag">
                    {step.tag}
                  </span>
                </div>

                <div className="step-icon">
                  <Icon size={34} strokeWidth={1.8} />
                </div>

                <h3>{step.title}</h3>

                <p>{step.description}</p>

                <div className="step-bottom">
                  <span>STEP {step.number}</span>
                  <span className="step-bottom-line"></span>
                </div>

              </div>

              {index !== steps.length - 1 && (
                <div className="step-connector">
                  <ArrowRight size={21} />
                </div>
              )}

            </React.Fragment>
          );
        })}

      </div>

      {/* Feature Highlights */}
      <div className="process-highlights">

        <div className="process-highlight">
          <div className="highlight-icon">
            <Languages size={21} />
          </div>

          <div>
            <h4>3 Languages</h4>
            <span>English, Hindi & Telugu</span>
          </div>
        </div>

        <div className="process-highlight">
          <div className="highlight-icon">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h4>Simple Reporting</h4>
            <span>Easy citizen experience</span>
          </div>
        </div>

        <div className="process-highlight">
          <div className="highlight-icon">
            <MapPin size={21} />
          </div>

          <div>
            <h4>Location Support</h4>
            <span>GPS or manual location</span>
          </div>
        </div>

      </div>

    </section>
  );
}

export default HowItWorks;