
import { useEffect, useState } from "react";

import {
  Monitor,
  BriefcaseBusiness,
  Code2,
  Clock,
  BookOpen,
  ArrowUpRight,
  MessageCircle,
  CheckCircle2,
  Sparkles,
  GraduationCap,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { Link } from "react-router-dom";

import { supabase } from "../lib/supabase";

import "./Training.css";

const whatsappLink = "https://wa.me/2349051624232";

// Existing programmes remain available as fallback content.
const fallbackProgrammes = [
  {
    number: "01",
    title: "Three-Month Computer Training",
    duration: "3 Months",
    description:
      "Build essential computer skills and develop confidence using everyday digital tools.",
    icon: Monitor,
    highlight: "Build your foundation",
    courses: [
      "Microsoft Word",
      "Microsoft Excel",
      "Microsoft PowerPoint",
      "Microsoft Publisher",
      "Microsoft Access",
      "Internet and Basic Computer Operations",
    ],
    bonus: [
      "Microsoft Outlook",
      "Keyboarding and Typing",
      "File and Folder Management",
      "Printing and Document Management",
    ],
  },
  {
    number: "02",
    title: "Six-Month Computer Training",
    duration: "6 Months",
    description:
      "A more comprehensive programme combining office productivity, design and internet skills.",
    icon: BriefcaseBusiness,
    highlight: "Expand your digital skills",
    courses: [
      "Microsoft Word",
      "Microsoft Excel",
      "Microsoft PowerPoint",
      "Microsoft Publisher",
      "Microsoft Access",
      "CorelDRAW and Design Tools",
      "Internet and Basic Computer Operations",
    ],
    bonus: [
      "Microsoft Outlook",
      "Keyboarding and Typing",
      "File and Folder Management",
      "Printing and Document Management",
    ],
  },
  {
    number: "03",
    title: "Software Development",
    duration: "Duration discussed on enquiry",
    description:
      "Learn modern web development technologies and build practical skills for creating websites and applications.",
    icon: Code2,
    highlight: "Explore web development",
    courses: ["HTML", "CSS", "JavaScript", "React"],
    bonus: [],
  },
];

// Select an appropriate icon based on the course title.
function getProgrammeIcon(title = "") {
  const normalizedTitle = title.toLowerCase();

  if (
    normalizedTitle.includes("software") ||
    normalizedTitle.includes("development") ||
    normalizedTitle.includes("programming") ||
    normalizedTitle.includes("web")
  ) {
    return Code2;
  }

  if (
    normalizedTitle.includes("three") ||
    normalizedTitle.includes("basic") ||
    normalizedTitle.includes("computer")
  ) {
    return Monitor;
  }

  return BriefcaseBusiness;
}

// Convert the curriculum stored as JSON into a usable array.
function getCurriculumItems(curriculum) {
  if (Array.isArray(curriculum)) {
    return curriculum.filter(
      (item) => typeof item === "string" && item.trim()
    );
  }

  return [];
}

function Training() {
  const [programmes, setProgrammes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load published training programmes from Supabase.
  useEffect(() => {
    let isMounted = true;

    async function fetchProgrammes() {
      setLoading(true);
      setError("");

      const { data, error: fetchError } = await supabase
        .from("training_courses")
        .select(
          "id, title, slug, duration, summary, description, curriculum, display_order"
        )
        .eq("is_published", true)
        .order("display_order", { ascending: true });

      if (!isMounted) return;

      if (fetchError) {
        console.error("Unable to load training programmes:", fetchError);

        setError(
          "We could not load the latest training programmes. Please try again later."
        );

        setProgrammes([]);
      } else {
        setProgrammes(data || []);
      }

      setLoading(false);
    }

    fetchProgrammes();

    return () => {
      isMounted = false;
    };
  }, []);

  // Use published database content when available.
  const displayedProgrammes =
    programmes.length > 0
      ? programmes.map((programme, index) => ({
          ...programme,
          number: String(index + 1).padStart(2, "0"),
          icon: getProgrammeIcon(programme.title),
          highlight: "Develop practical skills",
          description:
            programme.summary ||
            programme.description ||
            "Contact us to learn more about this programme.",
          courses: getCurriculumItems(programme.curriculum),
          bonus: [],
        }))
      : fallbackProgrammes;

  return (
    <main className="training-page">
      {/* Training page hero */}
      <section className="training-hero">
        <div className="container training-hero-content">
          <div className="training-hero-text">
            <span className="section-label">
              LEARN. PRACTISE. GROW.
            </span>

            <h1>
              Build Skills.
              <span> Unlock Your Potential.</span>
            </h1>

            <p>
              Gain practical computer and technology skills through
              professional training designed to prepare you for
              today's digital world.
            </p>

            <div className="training-hero-actions">
              <a href="#programmes" className="training-primary-link">
                Explore Training Programmes
                <ArrowUpRight size={18} />
              </a>

              <Link to="/services" className="training-secondary-link">
                Explore Our Services
              </Link>
            </div>

            <div className="training-trust">
              <span>
                <CheckCircle2 size={17} />
                Practical learning
              </span>

              <span>
                <CheckCircle2 size={17} />
                Experienced instructors
              </span>
            </div>
          </div>

          <div className="training-hero-visual">
            <div className="training-visual-icon">
              <Monitor size={55} strokeWidth={1.3} />
            </div>

            <div className="training-visual-content">
              <span>YOUR FUTURE STARTS HERE</span>
              <h2>Learn Skills That Matter.</h2>
              <p>
                Turn knowledge into practical digital skills.
              </p>
            </div>

            <div className="training-visual-badge">
              <BookOpen size={20} />
              <span>Learn by doing</span>
            </div>
          </div>
        </div>
      </section>

      {/* Programme introduction */}
      <section className="training-intro section-padding">
        <div className="container training-intro-content">
          <div>
            <span className="section-label">
              OUR TRAINING PROGRAMMES
            </span>

            <h2>
              The Right Training for
              <span> Your Next Step.</span>
            </h2>
          </div>

          <p>
            Whether you are starting with basic computer skills
            or looking to enter software development, our training
            programmes offer opportunities to learn and grow.
          </p>
        </div>
      </section>

      {/* Available programmes */}
      <section
        className="programmes-section section-padding"
        id="programmes"
      >
        <div className="container">
          <div className="programmes-heading">
            <span className="section-label">
              CHOOSE YOUR PROGRAMME
            </span>

            <h2>Explore Our Courses</h2>

            <p>
              Find a programme that matches your learning goals.
            </p>
          </div>

          {loading && (
            <div className="website-settings-loading">
              <RefreshCw size={24} className="website-settings-spinner" />
              <p>Loading training programmes...</p>
            </div>
          )}

          {error && (
            <div className="website-settings-message website-settings-error">
              <AlertCircle size={18} />
              <span>
                {error} Showing our available training information.
              </span>
            </div>
          )}

          {!loading && (
            <div className="programmes-grid">
              {displayedProgrammes.map((programme) => {
                const Icon = programme.icon;

                return (
                  <article
                    className="programme-card"
                    key={programme.id || programme.number}
                  >
                    <div className="programme-card-top">
                      <div className="programme-icon">
                        <Icon size={26} strokeWidth={1.8} />
                      </div>

                      <span className="programme-number">
                        {programme.number}
                      </span>
                    </div>

                    <span className="programme-highlight">
                      <Sparkles size={14} />
                      {programme.highlight}
                    </span>

                    <div className="programme-duration">
                      <Clock size={15} />
                      {programme.duration}
                    </div>

                    <h3>{programme.title}</h3>

                    <p className="programme-description">
                      {programme.description}
                    </p>

                    {programme.courses.length > 0 && (
                      <div className="programme-curriculum">
                        <h4>What You Will Learn</h4>

                        <ul>
                          {programme.courses.map((course) => (
                            <li key={course}>
                              <CheckCircle2 size={16} />
                              <span>{course}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {programme.bonus.length > 0 && (
                      <div className="programme-bonus">
                        <h4>Bonus Learning Topics</h4>

                        <ul>
                          {programme.bonus.map((topic) => (
                            <li key={topic}>{topic}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <a
                      href={`${whatsappLink}?text=${encodeURIComponent(
                        `Hello Major Computers Global Services, I would like to enquire about the ${programme.title} programme.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="programme-enquiry"
                    >
                      <MessageCircle size={17} />
                      Enquire About This Programme
                      <ArrowUpRight size={17} />
                    </a>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Training enquiry call to action */}
      <section className="training-cta-section">
        <div className="container training-cta">
          <div>
            <span>READY TO START LEARNING?</span>

            <h2>Your journey towards new skills starts here.</h2>

            <p>
              Contact us to learn more about enrolment and available
              training arrangements.
            </p>
          </div>

          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="training-whatsapp"
          >
            <MessageCircle size={19} />
            Enquire on WhatsApp
          </a>
        </div>
      </section>
    </main>
  );
}

export default Training;
