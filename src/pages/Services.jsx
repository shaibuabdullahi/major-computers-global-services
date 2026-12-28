
import { useEffect, useState } from "react";

import {
  Globe,
  IdCard,
  Monitor,
  GraduationCap,
  Printer,
  Megaphone,
  BriefcaseBusiness,
  ArrowUpRight,
  MessageCircle,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { Link } from "react-router-dom";

import { supabase } from "../lib/supabase";

import "./Services.css";

const whatsappLink = "https://wa.me/2349051624232";

// Existing content remains available until published database records exist.
const fallbackServices = [
  {
    number: "01",
    icon: Globe,
    title: "Online Registration & Applications",
    description:
      "Get reliable assistance with online registrations, applications and essential digital processes.",
    services: [
      "NIN and BVN services",
      "SIM registration",
      "CAC registration",
      "Job applications and updates",
      "Post-UTME registration",
      "Result checking",
      "Online and offline registrations",
    ],
  },
  {
    number: "02",
    icon: IdCard,
    title: "Bulk NIN Enrolment",
    description:
      "Organised bulk NIN enrolment support for schools, companies, institutions and communities.",
    services: [
      "School NIN enrolment",
      "Company and organisation enrolment",
      "Community enrolment",
      "Group enrolment coordination",
    ],
    detailLink: "/bulk-nin",
    detailText: "Explore Bulk NIN Services",
  },
  {
    number: "03",
    icon: Monitor,
    title: "ICT & Digital Solutions",
    description:
      "Practical technology solutions that help individuals and businesses work smarter.",
    services: [
      "Website design and development",
      "Website maintenance",
      "Graphic and banner design",
      "Computer system formatting",
      "Software installation",
      "Typing and document preparation",
    ],
  },
  {
    number: "04",
    icon: GraduationCap,
    title: "Computer Training",
    description:
      "Build practical computer and digital skills through structured, hands-on learning.",
    services: [
      "Microsoft Office packages",
      "Internet and computer fundamentals",
      "CorelDRAW and graphic design",
      "Software development training",
    ],
    detailLink: "/training",
    detailText: "Explore Training Programmes",
  },
  {
    number: "05",
    icon: Printer,
    title: "Business Centre Services",
    description:
      "Convenient document processing and everyday business support services.",
    services: [
      "Photocopying",
      "Document lamination",
      "Passport photography",
      "POS services",
    ],
  },
  {
    number: "06",
    icon: Megaphone,
    title: "Publication & Advertising",
    description:
      "Publication and advertising assistance to help individuals and businesses communicate important information.",
    services: [
      "Change-of-name publication",
      "Loss-of-document publication",
      "Newspaper advertisements",
      "Billboard advertisements",
    ],
  },
];

// Map database icon names to supported Lucide icons.
const serviceIcons = {
  globe: Globe,
  idcard: IdCard,
  "id-card": IdCard,
  monitor: Monitor,
  graduationcap: GraduationCap,
  "graduation-cap": GraduationCap,
  printer: Printer,
  megaphone: Megaphone,
  briefcasebusiness: BriefcaseBusiness,
  "briefcase-business": BriefcaseBusiness,
};

function getServiceIcon(iconName) {
  if (!iconName) return BriefcaseBusiness;

  return serviceIcons[iconName.toLowerCase()] || BriefcaseBusiness;
}

// Preserve useful links for the two existing specialist service pages.
function getServiceDetails(slug) {
  const specialLinks = {
    "bulk-nin": {
      detailLink: "/bulk-nin",
      detailText: "Explore Bulk NIN Services",
    },
    "computer-training": {
      detailLink: "/training",
      detailText: "Explore Training Programmes",
    },
  };

  return specialLinks[slug] || {};
}

function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Retrieve published services managed through the admin dashboard.
  useEffect(() => {
    let isMounted = true;

    async function fetchServices() {
      setLoading(true);
      setError("");

      const { data, error: fetchError } = await supabase
        .from("services")
        .select(
          "id, title, slug, short_description, description, icon, display_order"
        )
        .eq("is_published", true)
        .order("display_order", { ascending: true });

      if (!isMounted) return;

      if (fetchError) {
        console.error("Unable to load published services:", fetchError);

        setError(
          "We could not load the latest services. Please try again later."
        );

        setServices([]);
      } else {
        setServices(data || []);
      }

      setLoading(false);
    }

    fetchServices();

    return () => {
      isMounted = false;
    };
  }, []);

  // Use database content when available; otherwise preserve the existing content.
  const displayedServices =
    services.length > 0
      ? services.map((service, index) => ({
          ...service,
          number: String(index + 1).padStart(2, "0"),
          icon: getServiceIcon(service.icon),
          description:
            service.short_description ||
            service.description ||
            "Contact us to learn more about this service.",
          services: [],
          ...getServiceDetails(service.slug),
        }))
      : fallbackServices;

  return (
    <main className="services-page">
      {/* Page introduction */}
      <section className="services-hero">
        <div className="container">
          <span className="section-label">WHAT WE DO</span>

          <h1>
            Solutions That Move
            <span> You Forward.</span>
          </h1>

          <p>
            From technology and professional training to online
            registration and business support, we provide practical
            services that make everyday tasks easier.
          </p>

          <a href="#service-list" className="services-hero-link">
            Explore Our Services
            <ArrowUpRight size={18} />
          </a>
        </div>
      </section>

      {/* Overview of the company's expertise */}
      <section className="services-intro section-padding">
        <div className="container services-intro-content">
          <div>
            <span className="section-label">OUR EXPERTISE</span>

            <h2>
              Everything You Need,
              <span> All in One Place.</span>
            </h2>
          </div>

          <p>
            We bring together digital expertise, technology education
            and dependable business support to serve individuals,
            institutions and organisations.
          </p>
        </div>
      </section>

      {/* Main service categories */}
      <section
        className="service-list-section section-padding"
        id="service-list"
      >
        <div className="container">
          <div className="services-heading">
            <span className="section-label">OUR SERVICES</span>

            <h2>Explore What We Offer</h2>

            <p>
              Discover the right service for your personal,
              educational or business needs.
            </p>
          </div>

          {loading && (
            <div className="website-settings-loading">
              <RefreshCw size={24} className="website-settings-spinner" />
              <p>Loading our services...</p>
            </div>
          )}

          {error && (
            <div className="website-settings-message website-settings-error">
              <AlertCircle size={18} />
              <span>{error} Showing our available service information.</span>
            </div>
          )}

          {!loading && (
            <div className="services-grid">
              {displayedServices.map((service) => {
                const Icon = service.icon;

                return (
                  <article
                    className="service-card"
                    key={service.id || service.number}
                  >
                    <div className="service-card-top">
                      <div className="service-icon">
                        <Icon size={25} strokeWidth={1.8} />
                      </div>

                      <span className="service-number">
                        {service.number}
                      </span>
                    </div>

                    <h3>{service.title}</h3>

                    <p className="service-description">
                      {service.description}
                    </p>

                    {service.services.length > 0 && (
                      <ul>
                        {service.services.map((item) => (
                          <li key={item}>
                            <CheckCircle2 size={16} />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {service.detailLink && (
                      <Link
                        to={service.detailLink}
                        className="service-detail-link"
                      >
                        {service.detailText}
                        <ArrowUpRight size={17} />
                      </Link>
                    )}

                    <a
                      href={`${whatsappLink}?text=${encodeURIComponent(
                        `Hello Major Computers Global Services, I would like to make an enquiry about ${service.title}.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="service-enquiry"
                    >
                      <MessageCircle size={17} />
                      Make an enquiry
                      <ArrowUpRight size={17} />
                    </a>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Contact call to action */}
      <section className="services-cta-section">
        <div className="container services-cta">
          <div>
            <span>NEED PROFESSIONAL ASSISTANCE?</span>

            <h2>Let's help you get things done.</h2>

            <p>
              Talk to our team about the service you need.
              We're ready to assist.
            </p>
          </div>

          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="services-whatsapp"
          >
            <MessageCircle size={19} />
            Chat With Us
          </a>
        </div>
      </section>
    </main>
  );
}

export default Services;
