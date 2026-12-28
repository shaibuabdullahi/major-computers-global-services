
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  GraduationCap,
  Monitor,
  Users,
  MessageCircle,
  Newspaper,
  Megaphone,
  BriefcaseBusiness,
  CalendarDays,
  BookOpen,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "./News.css";

// General information categories displayed on the News page.
const newsItems = [
  {
    id: 1,
    category: "Computer Training",
    label: "TRAINING INFORMATION",
    title: "Explore Our Computer Training Programmes",
    description:
      "Discover practical learning opportunities in Microsoft Office applications, CorelDRAW, basic computer operations and software development.",
    icon: GraduationCap,
    visual: "training",
    link: "/training",
    linkText: "Explore Programmes",
  },
  {
    id: 2,
    category: "ICT Services",
    label: "SERVICE INFORMATION",
    title: "Access Professional ICT and Digital Services",
    description:
      "Learn more about our online registration assistance, website development, graphic design, document preparation and other digital services.",
    icon: Monitor,
    visual: "services",
    link: "/services",
    linkText: "Explore Our Services",
  },
  {
    id: 3,
    category: "Bulk NIN",
    label: "ENROLMENT INFORMATION",
    title: "Bulk NIN Enrolment Assistance for Organisations",
    description:
      "Schools, businesses, communities and other organisations can contact our team to discuss group enrolment coordination.",
    icon: Users,
    visual: "nin",
    link: "/bulk-nin",
    linkText: "Learn More",
  },
];

const informationCategories = [
  {
    icon: GraduationCap,
    title: "Training Updates",
    description:
      "Information about computer training programmes and learning opportunities.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Business Announcements",
    description:
      "Company announcements, activities and important business information.",
  },
  {
    icon: Monitor,
    title: "ICT & Digital Services",
    description:
      "Updates and useful information about our technology-related services.",
  },
  {
    icon: Users,
    title: "Enrolment Information",
    description:
      "Important information about bulk NIN enrolment assistance and coordination.",
  },
];

// Format announcement dates safely.
function formatAnnouncementDate(dateValue) {
  if (!dateValue) return "Recently published";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Recently published";
  }

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function News() {
  const [announcements, setAnnouncements] = useState([]);
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(true);
  const [announcementError, setAnnouncementError] = useState("");

  const whatsappMessage = encodeURIComponent(
    "Hello Major Computers Global Services, I would like to make an enquiry about your services and latest updates."
  );

  const whatsappLink = `https://wa.me/2349051624232?text=${whatsappMessage}`;

  // Retrieve only published announcements from Supabase.
  useEffect(() => {
    let isMounted = true;

    async function fetchAnnouncements() {
      setLoadingAnnouncements(true);
      setAnnouncementError("");

      const { data, error } = await supabase
        .from("announcements")
        .select(
          "id, title, slug, excerpt, content, cover_image_url, published_at, created_at"
        )
        .eq("status", "published")
        .order("published_at", {
          ascending: false,
          nullsFirst: false,
        })
        .order("created_at", { ascending: false });

      if (!isMounted) return;

      if (error) {
        console.error("Error loading announcements:", error.message);
        setAnnouncementError(
          "We could not load the latest announcements. Please try again later."
        );
        setAnnouncements([]);
      } else {
        setAnnouncements(data || []);
      }

      setLoadingAnnouncements(false);
    }

    fetchAnnouncements();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="news-page">
      {/* 1. News page introduction */}
      <section className="news-hero">
        <div className="container news-hero-content">
          <span className="news-eyebrow">
            <Newspaper size={15} />
            NEWS & COMPANY UPDATES
          </span>

          <h1>
            Stay Informed.
            <span> Stay Connected.</span>
          </h1>

          <p>
            Discover useful information, company announcements,
            computer training updates and important service
            information from Major Computers Global Services.
          </p>

          <div className="news-hero-actions">
            <a href="#latest-news" className="news-hero-button">
              Explore Information
              <ArrowRight size={18} />
            </a>

            <Link to="/contact" className="news-hero-secondary">
              Contact Our Team
            </Link>
          </div>

          <div className="news-hero-note">
            <Bell size={17} />
            <span>
              Stay connected with our latest information and announcements.
            </span>
          </div>
        </div>
      </section>

      {/* 2. Featured information */}
      <section className="featured-news section-padding">
        <div className="container">
          <div className="featured-news-card">
            <div className="featured-news-content">
              <span className="featured-label">
                <Megaphone size={15} />
                FEATURED INFORMATION
              </span>

              <h2>
                Take the Next Step Towards Your Digital Skills Development.
              </h2>

              <p>
                Technology skills open doors to new opportunities.
                Explore our computer training programmes and discover
                practical skills that can support your personal
                development, education and career goals.
              </p>

              <Link to="/training" className="featured-news-link">
                Discover Our Training
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="featured-news-visual">
              <div className="featured-news-icon">
                <GraduationCap size={76} strokeWidth={1.3} />
              </div>

              <div className="featured-floating-icon">
                <BookOpen size={27} />
              </div>

              <span className="featured-visual-caption">
                LEARN. PRACTISE. GROW.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Information categories */}
      <section className="news-categories section-padding">
        <div className="container">
          <div className="news-section-heading">
            <div>
              <span className="news-eyebrow">
                INFORMATION CENTRE
              </span>

              <h2>What Would You Like to Know?</h2>

              <p>
                Explore different areas of information available
                from Major Computers Global Services.
              </p>
            </div>
          </div>

          <div className="news-category-grid">
            {informationCategories.map((category) => {
              const Icon = category.icon;

              return (
                <article
                  className="news-category-card"
                  key={category.title}
                >
                  <div className="news-category-icon">
                    <Icon size={25} />
                  </div>

                  <h3>{category.title}</h3>

                  <p>{category.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. General information cards */}
      <section className="latest-news section-padding" id="latest-news">
        <div className="container">
          <div className="news-section-heading">
            <div>
              <span className="news-eyebrow">
                EXPLORE OUR INFORMATION
              </span>

              <h2>Services, Programmes & Updates</h2>

              <p>
                Find useful information about our services,
                training opportunities and enrolment support.
              </p>
            </div>

            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="news-heading-link"
            >
              Ask a Question
              <ArrowUpRight size={17} />
            </a>
          </div>

          <div className="news-grid">
            {newsItems.map((item, index) => {
              const Icon = item.icon;

              return (
                <article className="news-card" key={item.id}>
                  <div
                    className={`news-card-visual news-visual-${item.visual}`}
                  >
                    <span className="news-card-number">
                      0{index + 1}
                    </span>

                    <div className="news-card-icon">
                      <Icon size={46} strokeWidth={1.5} />
                    </div>

                    <span className="news-visual-label">
                      {item.label}
                    </span>
                  </div>

                  <div className="news-card-content">
                    <div className="news-card-meta">
                      <span className="news-category">
                        {item.category}
                      </span>

                      <span className="news-information-type">
                        <CalendarDays size={14} />
                        General Information
                      </span>
                    </div>

                    <h3>{item.title}</h3>

                    <p>{item.description}</p>

                    <Link
                      to={item.link}
                      className="news-card-link"
                    >
                      {item.linkText}
                      <ArrowRight size={17} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Official announcements loaded from Supabase */}
      <section className="latest-news section-padding">
        <div className="container">
          <div className="news-section-heading">
            <div>
              <span className="news-eyebrow">
                <Megaphone size={15} />
                OFFICIAL COMPANY UPDATES
              </span>

              <h2>Latest Announcements</h2>

              <p>
                Read the latest published announcements and updates
                from Major Computers Global Services.
              </p>
            </div>
          </div>

          {loadingAnnouncements ? (
            <div className="news-demo-note">
              <RefreshCw size={19} />
              <p>Loading the latest announcements...</p>
            </div>
          ) : announcementError ? (
            <div className="news-demo-note">
              <AlertCircle size={19} />
              <p>{announcementError}</p>
            </div>
          ) : announcements.length === 0 ? (
            <div className="news-demo-note">
              <Bell size={19} />
              <p>
                There are currently no published announcements.
                Please check back later for company news and updates.
              </p>
            </div>
          ) : (
            <div className="news-grid">
              {announcements.map((announcement, index) => {
                const announcementDate = formatAnnouncementDate(
                  announcement.published_at || announcement.created_at
                );

                const announcementDescription =
                  announcement.excerpt ||
                  announcement.content ||
                  "Read the latest update from Major Computers Global Services.";

                return (
                  <article
                    className="news-card"
                    key={announcement.id}
                  >
                    <div
                      className="news-card-visual"
                      style={
                        announcement.cover_image_url
                          ? {
                              backgroundImage: `url("${announcement.cover_image_url}")`,
                              backgroundSize: "cover",
                              backgroundPosition: "center",
                            }
                          : undefined
                      }
                    >
                      {!announcement.cover_image_url && (
                        <div className="news-card-icon">
                          <Newspaper
                            size={46}
                            strokeWidth={1.5}
                          />
                        </div>
                      )}

                      <span className="news-card-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span className="news-visual-label">
                        COMPANY UPDATE
                      </span>
                    </div>

                    <div className="news-card-content">
                      <div className="news-card-meta">
                        <span className="news-category">
                          Company Announcement
                        </span>

                        <span className="news-information-type">
                          <CalendarDays size={14} />
                          {announcementDate}
                        </span>
                      </div>

                      <h3>{announcement.title}</h3>

                      <p>{announcementDescription}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 6. Contact call to action */}
      <section className="news-cta section-padding">
        <div className="container">
          <div className="news-cta-content">
            <div className="news-cta-icon">
              <MessageCircle size={30} />
            </div>

            <span className="news-eyebrow">
              STAY CONNECTED
            </span>

            <h2>
              Have Questions About Our Services?
            </h2>

            <p>
              Contact Major Computers Global Services for more
              information about our computer training, ICT solutions,
              business services and bulk NIN enrolment assistance.
            </p>

            <div className="news-cta-actions">
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="news-cta-button"
              >
                Contact Us on WhatsApp
                <ArrowUpRight size={18} />
              </a>

              <Link to="/contact" className="news-cta-secondary">
                View Contact Details
              </Link>
            </div>

            <span className="news-cta-tagline">
              Services beyond words... Your Success is Our Priority!
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}

export default News;
