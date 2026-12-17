
/*
 * From Uiverse.io by vamsidevendrakumar - https://uiverse.io/vamsidevendrakumar/soft-shrimp-94
 * MIT License, Copyright (c) vamsidevendrakumar (Vamsi Devendra Kumar)
 */
import React, { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  ShieldCheck,
  Construction,
} from "lucide-react";

import AnimatedButtonLabel from "../components/AnimatedButtonLabel";
import "./Development.css";

const progressData = [
  { title: "Earthworks & Grading", percent: 100 },
  { title: "Boundary Wall & Gate", percent: 85 },
  { title: "Road Network", percent: 60 },
  { title: "Amenities & Utilities", percent: 25 },
];

const phases = [
  {
    number: "Phase 01",
    title: "Planning & Approvals",
    description: "Title clearance, zoning, and NOCs verified",
    status: "COMPLETED",
    type: "completed",
  },
  {
    number: "Phase 02",
    title: "Infrastructure & Roads",
    description: "Main highway connection, boundary wall, internal avenues",
    status: "IN PROGRESS",
    type: "progress",
  },
  {
    number: "Phase 03",
    title: "Green Spaces & Utilities",
    description: "37% dedicated recreation areas, water, and electrification",
    status: "UPCOMING",
    type: "upcoming",
  },
  {
    number: "Phase 04",
    title: "Handover & Possession",
    description: "Plot demarcation and client handovers",
    status: "TARGET Q4 2027",
    type: "target",
  },
];

const updates = [
  {
    id: 1,
    date: "DECEMBER 2026",
    title: "Main Entrance & Highway Connection",
    description: "Sub-base compaction and access lanes complete",
    category: "Roads & Access",
    image:
      "public/Images/optimized/4.0000.png",
  },
  {
    id: 2,
    date: "NOVEMBER 2026",
    title: "Boundary Wall & Perimeter Security",
    description: "85% of western perimeter completed",
    category: "Boundary Wall",
    image:
      "public/Images/optimized/17.0000.png",
  },
  {
    id: 3,
    date: "OCTOBER 2026",
    title: "Internal Roadways & Drainage",
    description: "Base layers underway across Sector A",
    category: "Roads & Access",
    image:
      "public/Images/optimized/19.0000.png",
  },
];

const filters = [
  "All Updates",
  "Aerial & Drone",
  "Roads & Access",
  "Boundary Wall",
  "Amenities",
];

const documents = [
  "Master Plan (PDF)",
  "Clear Title & Land Ownership Records",
  "Regulatory & Environmental NOCs",
];

function Development() {
  const [activeFilter, setActiveFilter] = useState("All Updates");

  const filteredUpdates =
    activeFilter === "All Updates"
      ? updates
      : updates.filter((item) => item.category === activeFilter);

  return (
    <main className="development-page">

      {/* DEVELOPMENT OVERVIEW */}

    <section className="development-overview" id="development">

        <div className="overview-left">
          <span className="section-eyebrow">DEVELOPMENT</span>

          <h1>Development overview</h1>

          <p>
            Verified project stages and progress updates will be
            published here as they are provided.
          </p>

          <a className="consultation-btn uiverse-text-button" href="#contact">
            <AnimatedButtonLabel>Plan a private consultation</AnimatedButtonLabel>
            <ArrowRight size={15} />
          </a>
        </div>

        <div className="overall-progress-card">

          <div className="progress-heading">
            <h3>Overall Infrastructure Progress: 48% Complete</h3>
          </div>

          <div className="overall-progress-track">
            <div className="overall-progress-fill" />
          </div>

          <div className="progress-grid">
            {progressData.map((item) => (
              <div className="progress-item" key={item.title}>
                <div className="circular-progress">
                  <svg viewBox="0 0 40 40">
                    <circle
                      className="progress-bg"
                      cx="20"
                      cy="20"
                      r="15"
                    />
                    <circle
                      className="progress-value"
                      cx="20"
                      cy="20"
                      r="15"
                      style={{
                        strokeDasharray: `${(item.percent / 100) * 94.2} 94.2`,
                      }}
                    />
                  </svg>
                </div>

                <div>
                  <h4>{item.title}</h4>
                  <span>
                    {item.percent}%{" "}
                    {item.percent === 100
                      ? "Completed"
                      : item.percent === 25
                      ? "Scheduled"
                      : "In Progress"}
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* PROJECT ROADMAP */}

      <section className="development-section">

        <div className="section-heading">
          <span>PROJECT ROADMAP & MILESTONES</span>
        </div>

        <div className="roadmap-line">
          <div className="roadmap-line-fill" />
          {phases.map((phase, index) => (
            <div
              className={`roadmap-dot ${phase.type}`}
              key={phase.number}
              style={{ left: `${(index / 3) * 100}%` }}
            />
          ))}
        </div>

        <div className="roadmap-grid">
          {phases.map((phase) => (
            <div className="phase-card" key={phase.number}>

              <div className="phase-top">
                <span>{phase.number}</span>
                <span className={`phase-status ${phase.type}`}>
                  {phase.status}
                </span>
              </div>

              <h3>{phase.title}</h3>
              <p>{phase.description}</p>

            </div>
          ))}
        </div>

      </section>

      {/* SITE PROGRESS UPDATES */}

      <section className="development-section updates-section">

        <div className="section-heading">
          <span>SITE PROGRESS UPDATES</span>
        </div>

        <div className="update-filters">
          {filters.map((filter) => (
            <button
              key={filter}
              className={`filter-btn ${
                activeFilter === filter ? "active" : ""
              } uiverse-text-button`}
              onClick={() => setActiveFilter(filter)}
            >
              <AnimatedButtonLabel>{filter}</AnimatedButtonLabel>
            </button>
          ))}
        </div>

        <div className="updates-grid">

          {filteredUpdates.length > 0 ? (
            filteredUpdates.map((item) => (
              <article className="update-card" key={item.id}>
                <div className="development-flip-inner">
                  <div className="development-flip-face development-flip-front">
                    <div className="update-image">
                      <img src={item.image} alt={item.title} loading="lazy" decoding="async" />

                      <span className="update-date">
                        {item.date}
                      </span>
                    </div>

                    <div className="update-content">
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                    </div>
                  </div>

                  <div
                    className="development-flip-face development-flip-back"
                    aria-hidden="true"
                  >
                    <img src={item.image} alt="" loading="lazy" decoding="async" />
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="empty-updates">
              <Construction size={25} />
              <p>No updates available in this category yet.</p>
            </div>
          )}

        </div>

      </section>

      {/* VERIFIED DOCUMENTATION */}

      <section className="development-section documentation-section">

        <div className="section-heading">
          <span>VERIFIED DOCUMENTATION</span>
        </div>

        <div className="documentation-card">

          <div className="documentation-intro">
            <div className="document-icon">
              <ShieldCheck size={23} />
            </div>

            <div>
              <h3>Verified Documents & Authority Approvals</h3>
              <p>
                Verified compliance documents to support your project.
              </p>
            </div>
          </div>

          <div className="document-list">
            {documents.map((document) => (
              <div className="document-item" key={document}>
                <CheckCircle2 size={14} />
                <span>{document}</span>
                <Download size={14} />
              </div>
            ))}
          </div>

        </div>

      </section>

    </main>
  );
}

export default Development;
