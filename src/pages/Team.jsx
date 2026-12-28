
import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
  MessageCircle,
  Award,
  GraduationCap,
  ArrowUpRight,
  CheckCircle2,
  Target,
  Handshake,
  Users,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { supabase } from "../lib/supabase";

import "./Team.css";

// Existing profiles remain available until team records are added to Supabase.
const fallbackTeamMembers = [
  {
    id: "founder",
    full_name: "Achimi Usman",
    role: "Founder & Business Owner",
    photo_url: "/images/team/founder.jpg",
    biography:
      "Leads Major Computers Global Services with a commitment to quality ICT services, computer education and digital empowerment.",
    isFounder: true,
  },
  {
    id: "member-1",
    full_name: "Saeed Ridwan",
    role: "Computer Training Instructor",
    photo_url: "/images/team/team-member-1.jpg",
    biography:
      "Supports learners through practical computer lessons and professional skills development.",
  },
  {
    id: "member-2",
    full_name: "Abdullahi Muhd Basheer",
    role: "ICT & Digital Services Specialist",
    photo_url: "/images/team/team-member-2.jpg",
    biography:
      "Supports the delivery of technology-related services and digital solutions.",
  },
  {
    id: "member-3",
    full_name: "Abdullahi Shaibu",
    role: "Graphic & Web Design Specialist",
    photo_url: "/images/team/team-member-3.jpg",
    biography:
      "Supports creative design projects and website development services.",
  },
  {
    id: "member-4",
    full_name: "Ibraheem",
    role: "Administrative & Customer Support",
    photo_url: "/images/team/team-member-4.jpg",
    biography:
      "Helps coordinate customer enquiries and provides support for daily business operations.",
  },
];

const teamPrinciples = [
  {
    icon: GraduationCap,
    title: "Knowledge & Learning",
    description:
      "We believe in developing practical skills that help people become more confident with technology.",
  },
  {
    icon: Target,
    title: "Commitment to Quality",
    description:
      "We aim to provide dependable services and professional support across our areas of work.",
  },
  {
    icon: Handshake,
    title: "Working Together",
    description:
      "We value teamwork, communication and understanding the needs of the people we serve.",
  },
];

// Generate initials for profiles without photographs.
function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

// Identify the founder using the role recorded in the database.
function isFounderMember(member) {
  return member.role?.toLowerCase().includes("founder");
}

function Team() {
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Retrieve active team profiles from Supabase.
  useEffect(() => {
    let isMounted = true;

    async function fetchTeamMembers() {
      setLoading(true);
      setError("");

      const { data, error: fetchError } = await supabase
        .from("team_members")
        .select(
          "id, full_name, role, biography, photo_url, display_order"
        )
        .eq("is_active", true)
        .order("display_order", { ascending: true });

      if (!isMounted) return;

      if (fetchError) {
        console.error("Unable to load team members:", fetchError);

        setError(
          "We could not load the latest team information. Please try again later."
        );

        setTeamMembers([]);
      } else {
        setTeamMembers(data || []);
      }

      setLoading(false);
    }

    fetchTeamMembers();

    return () => {
      isMounted = false;
    };
  }, []);

  // Use database profiles when available, otherwise retain existing profiles.
  const displayedMembers =
    teamMembers.length > 0 ? teamMembers : fallbackTeamMembers;

  const founder = displayedMembers.find(isFounderMember);

  const otherMembers = displayedMembers.filter(
    (member) => !isFounderMember(member)
  );

  return (
    <main className="team-page">
      {/* 1. Team page introduction */}
      <section className="team-hero">
        <div className="container team-hero-content">
          <span className="team-eyebrow">
            THE PEOPLE BEHIND OUR SERVICES
          </span>

          <h1>
            Meet the People Behind
            <span> Major Computers.</span>
          </h1>

          <p>
            Behind every service is a commitment to helping individuals
            and businesses grow through technology, practical knowledge
            and dependable support.
          </p>

          <div className="team-hero-actions">
            <a href="#our-team" className="team-primary-button">
              Meet Our Team
              <ArrowUpRight size={18} />
            </a>

            <Link to="/contact" className="team-secondary-button">
              Contact Us
            </Link>
          </div>

          <div className="team-hero-trust">
            <CheckCircle2 size={18} />
            <span>Over 12 years of business experience</span>
          </div>
        </div>
      </section>

      {/* 2. Team profiles */}
      <section
        className="team-profiles-section section-padding"
        id="our-team"
      >
        <div className="container">
          <div className="team-section-heading">
            <span className="team-eyebrow">OUR PEOPLE</span>

            <h2>Meet Our Team</h2>

            <p>
              The people committed to providing reliable services,
              practical training and helpful customer support.
            </p>
          </div>

          {loading && (
            <div className="website-settings-loading">
              <RefreshCw
                size={24}
                className="website-settings-spinner"
              />
              <p>Loading our team...</p>
            </div>
          )}

          {error && (
            <div className="website-settings-message website-settings-error">
              <AlertCircle size={18} />
              <span>
                {error} Showing our available team information.
              </span>
            </div>
          )}

          {!loading && (
            <>
              {/* Featured founder profile */}
              {founder && (
                <div className="team-founder-section">
                  <div className="team-founder-visual">
                    {founder.photo_url ? (
                      <img
                        src={founder.photo_url}
                        alt={`Portrait of ${founder.full_name}`}
                        className="team-founder-photo"
                        loading="eager"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="team-founder-photo team-image-placeholder">
                        {getInitials(founder.full_name)}
                      </div>
                    )}

                    <div className="team-founder-award">
                      <Award size={19} />
                      <span>Founder</span>
                    </div>
                  </div>

                  <div className="team-founder-content">
                    <span className="team-founder-label">
                      BUSINESS LEADERSHIP
                    </span>

                    <h3>{founder.full_name}</h3>

                    <span className="team-founder-role">
                      {founder.role}
                    </span>

                    <p>
                      {founder.biography ||
                        "Leads Major Computers Global Services with a commitment to professional service and customer satisfaction."}
                    </p>

                    <div className="team-founder-highlights">
                      <span>
                        <CheckCircle2 size={16} />
                        ICT Services
                      </span>

                      <span>
                        <CheckCircle2 size={16} />
                        Computer Education
                      </span>

                      <span>
                        <CheckCircle2 size={16} />
                        Business Support
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Other team profiles */}
              {otherMembers.length > 0 && (
                <>
                  <div className="team-other-heading">
                    <div>
                      <span className="team-eyebrow">
                        OUR PROFESSIONAL TEAM
                      </span>

                      <h3>Meet Our Team Members</h3>
                    </div>

                    <span className="team-member-count">
                      {otherMembers.length}{" "}
                      {otherMembers.length === 1
                        ? "Team Profile"
                        : "Team Profiles"}
                    </span>
                  </div>

                  <div className="team-profile-grid">
                    {otherMembers.map((member, index) => (
                      <article
                        className="team-profile-card"
                        key={member.id}
                      >
                        <div className="team-profile-image">
                          {member.photo_url ? (
                            <img
                              src={member.photo_url}
                              alt={`Portrait of ${member.full_name}`}
                              className="team-member-photo"
                              loading="lazy"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="team-member-photo team-image-placeholder">
                              {getInitials(member.full_name)}
                            </div>
                          )}

                          <span className="team-profile-number">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>

                        <div className="team-profile-content">
                          <span className="team-profile-role">
                            {member.role}
                          </span>

                          <h3>{member.full_name}</h3>

                          <p>
                            {member.biography ||
                              "A valued member of the Major Computers Global Services team."}
                          </p>

                          <div className="team-profile-footer">
                            <span>
                              Major Computers Global Services
                            </span>

                            <ArrowUpRight size={17} />
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}

              {/* Empty state if no team records or fallback profiles exist */}
              {displayedMembers.length === 0 && (
                <div className="team-empty-state">
                  <Users size={35} />
                  <h3>Team information coming soon</h3>
                  <p>
                    Our team profiles will be available here soon.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* 3. Our working principles */}
      <section className="team-approach section-padding">
        <div className="container">
          <div className="team-section-heading">
            <span className="team-eyebrow">WHAT DRIVES US</span>

            <h2>A Team Working Towards Your Success</h2>

            <p>
              Our approach is guided by practical knowledge,
              professional service and a commitment to our customers.
            </p>
          </div>

          <div className="team-approach-grid">
            {teamPrinciples.map((principle) => {
              const Icon = principle.icon;

              return (
                <article
                  className="team-approach-card"
                  key={principle.title}
                >
                  <div className="team-icon">
                    <Icon size={27} />
                  </div>

                  <h3>{principle.title}</h3>

                  <p>{principle.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Contact call to action */}
      <section className="team-cta">
        <div className="container team-cta-content">
          <div>
            <span>LET'S WORK TOGETHER</span>

            <h2>Let's Help You Move Forward.</h2>

            <p>
              Whether you need digital services or want to develop
              new computer skills, our team is ready to assist.
            </p>
          </div>

          <Link to="/contact" className="team-contact-button">
            <MessageCircle size={18} />
            Get in Touch
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Team;
