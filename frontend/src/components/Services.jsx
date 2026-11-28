import React from "react";
import {
  Construction,
  Trash2,
  Droplets,
  Lightbulb,
  ArrowUpRight,
  Waves,
  CloudRain,
  Toilet,
  PawPrint,
  TreePine,
  Fence,
} from "lucide-react";

import "./Services.css";

const services = [
  {
    icon: Construction,
    title: "Road & Potholes",
    description:
      "Report damaged roads, potholes and unsafe streets in your neighbourhood.",
    color: "orange",
  },
  {
    icon: Trash2,
    title: "Garbage & Cleanliness",
    description:
      "Report overflowing dustbins, uncollected garbage and sanitation issues.",
    color: "green",
  },
  {
    icon: Droplets,
    title: "Water Supply",
    description:
      "Raise complaints about water shortages, irregular supply and water leakage.",
    color: "blue",
  },
  {
    icon: Lightbulb,
    title: "Streetlights",
    description:
      "Report damaged streetlights and poorly illuminated public areas.",
    color: "purple",
  },
  {
    icon: Waves,
    title: "Drainage & Sewage",
    description:
      "Report blocked drains, sewage overflow and drainage leakage.",
    color: "blue",
  },
  {
    icon: CloudRain,
    title: "Waterlogging & Flooding",
    description:
      "Report rainwater accumulation and flooded roads in your area.",
    color: "orange",
  },
  {
    icon: Toilet,
    title: "Public Toilets & Sanitation",
    description:
      "Report dirty, damaged or poorly maintained public toilets.",
    color: "green",
  },
  {
    icon: PawPrint,
    title: "Stray Animals",
    description:
      "Report stray animals creating safety problems in public areas.",
    color: "purple",
  },
  {
    icon: TreePine,
    title: "Fallen Trees & Road Blockages",
    description:
      "Report fallen trees and other obstacles blocking public roads.",
    color: "orange",
  },
  {
    icon: Fence,
    title: "Parks & Public Spaces",
    description:
      "Report damaged playgrounds, poorly maintained parks, broken benches and unsafe public spaces.",
    color: "green",
  },
];

function Services() {
  const handleReportIssue = (category) => {
    window.dispatchEvent(
      new CustomEvent("selectComplaintCategory", {
        detail: { category },
      })
    );

    document.getElementById("voice-complaint")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <section className="services-section" id="services">
      <div className="section-heading">
        <span className="section-label">CIVIC SERVICES</span>

        <h2>One Voice. Many Solutions.</h2>

        <p>
          Speak up about problems in your community. We make it easier
          for every citizen to be heard.
        </p>
      </div>

      <div className="services-grid">
        {services.map((service) => {
          const Icon = service.icon;

          return (
            <div className="service-card" key={service.title}>
              <div className={`service-icon ${service.color}`}>
                <Icon size={27} />
              </div>

              <h3>{service.title}</h3>

              <p>{service.description}</p>

              <button
                type="button"
                className="service-link"
                onClick={() => handleReportIssue(service.title)}
              >
                Report an issue <ArrowUpRight size={17} />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Services;