
import { useEffect, useState } from "react";

import {
  ArrowRight,
  ArrowUpRight,
  MessageCircle,
  GraduationCap,
  Monitor,
  Globe,
  FileText,
  Printer,
  Megaphone,
  IdCard,
  CheckCircle2,
  ShieldCheck,
  Users,
  Award,
  Laptop,
  Quote,
  Star,
} from "lucide-react";

import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "./Home.css";

// Default business details and homepage content.
const defaultBusiness = {
  business_name: "Major Computers Global Services",
  whatsapp_number: "2349051624232",
  tagline: "Services beyond words...",
  slogan: "Your Success is Our Priority!",
};

const defaultHomepage = {
  hero: {
    title: "Technology and Digital Services",
    subtitle:
      "From professional computer training and digital solutions to online registrations and reliable business centre services, Major Computers Global Services is here to support your success.",
    content: {
      eyebrow: "YOUR TRUSTED ICT & BUSINESS PARTNER",
      heading_highlight: " That Move You Forward.",
      trust_title: "12+ Years of Experience",
      trust_description:
        "Committed to quality service and customer satisfaction.",
    },
  },

  introduction: {
    title: "Practical Solutions.",
    subtitle: "Professional Support.",
    content: {
      section_label: "WELCOME TO MAJOR COMPUTERS",
      paragraph_one:
        "We are a technology and business support centre based in Ankpa, Kogi State, providing ICT solutions, computer education, online registration assistance and essential business services.",
      paragraph_two:
        "Our goal is to make technology more accessible while helping individuals and organisations handle their everyday digital needs.",
      experience_number: "12+",
      experience_title: "Years of Service Experience",
      experience_description:
        "Dedicated to technology, practical learning and reliable business support.",
    },
  },

  services: {
    title: "Services Designed Around Your Needs",
    subtitle:
      "Explore our range of technology, registration, training and business support services.",
    content: {
      section_label: "WHAT WE OFFER",
    },
  },

  reasons: {
    title: "Support You Can Count On",
    subtitle:
      "We focus on practical solutions, helpful service and making technology easier to access.",
    content: {
      section_label: "WHY CHOOSE US",
    },
  },

  training: {
    title: "Learn Today. Prepare for Tomorrow.",
    subtitle:
      "Explore our computer training programmes, from Microsoft Office and CorelDRAW to software development.",
    content: {
      eyebrow: "BUILD YOUR DIGITAL SKILLS",
    },
  },

  bulk_nin: {
    title: "Group Enrolment Support",
    subtitle:
      "We provide coordinated bulk NIN enrolment support for schools, companies, organisations and communities. Contact our team to discuss your group's requirements and available arrangements.",
    content: {
      section_label: "BULK NIN ENROLMENT",
      heading_highlight: " Made Easier.",
      visual_label: "FOR SCHOOLS & ORGANISATIONS",
      visual_title: "Coordinated Group Enrolment Support",
      visual_description:
        "Enquiries for schools, companies, communities and other organisations.",
    },
  },

  testimonials: {
    title: "What Our Customers Say",
    subtitle:
      "Hear from customers who have shared their experiences with Major Computers Global Services.",
    content: {
      section_label: "CUSTOMER EXPERIENCES",
    },
  },

  cta: {
    title: "What Can We Help You Achieve Today?",
    subtitle:
      "Speak with our team about computer training, ICT solutions, online registration or any of our business support services.",
    content: {
      eyebrow: "LET'S WORK TOGETHER",
      button_text: "Contact Us on WhatsApp",
    },
  },
};

// Homepage service cards.
const services = [
  {
    icon: Globe,
    title: "Online Registration",
    description:
      "Assistance with NIN, BVN, CAC, job applications, Post-UTME and other online registration services.",
    link: "/services",
  },
  {
    icon: IdCard,
    title: "Bulk NIN Enrolment",
    description:
      "Coordinated bulk NIN enrolment support for schools, companies, organisations and communities.",
    link: "/bulk-nin",
  },
  {
    icon: Monitor,
    title: "ICT & Digital Solutions",
    description:
      "Website design, graphic design, system formatting, software installation and digital support.",
    link: "/services",
  },
  {
    icon: GraduationCap,
    title: "Computer Training",
    description:
      "Practical learning in Microsoft Office, CorelDRAW, internet skills and software development.",
    link: "/training",
  },
  {
    icon: Printer,
    title: "Business Centre",
    description:
      "Convenient photocopying, lamination, passport photography, POS and document services.",
    link: "/services",
  },
  {
    icon: Megaphone,
    title: "Publication & Advertising",
    description:
      "Support with change-of-name publication, loss-of-document publication and advertisements.",
    link: "/services",
  },
];

// Reasons customers choose the business.
const reasons = [
  {
    icon: Award,
    title: "Over 12 Years of Experience",
    description:
      "Practical experience in technology, computer education and business support services.",
  },
  {
    icon: ShieldCheck,
    title: "Dependable Assistance",
    description:
      "A commitment to professional service and helping customers with their needs.",
  },
  {
    icon: Users,
    title: "Individual & Group Support",
    description:
      "Services designed for individuals, schools, businesses and organisations.",
  },
];

// Generate initials for customers without profile photos.
function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

// Format Nigerian phone numbers for WhatsApp.
function formatWhatsAppNumber(number) {
  const digits = String(number || "").replace(/\D/g, "");

  if (!digits) return defaultBusiness.whatsapp_number;

  if (digits.startsWith("0")) {
    return `234${digits.slice(1)}`;
  }

  return digits;
}

// Safely read a homepage section's JSON content.
function getSectionContent(section) {
  if (
    section?.content &&
    typeof section.content === "object" &&
    !Array.isArray(section.content)
  ) {
    return section.content;
  }

  return {};
}

function Home() {
  const [homepageSections, setHomepageSections] = useState({});
  const [testimonials, setTestimonials] = useState([]);
  const [business, setBusiness] = useState(defaultBusiness);

  const [loadingTestimonials, setLoadingTestimonials] = useState(true);

  // Load published homepage sections and business settings.
  useEffect(() => {
    let isMounted = true;

    async function fetchHomepageData() {
      const [
        { data: sectionsData, error: sectionsError },
        { data: businessData, error: businessError },
      ] = await Promise.all([
        supabase
          .from("homepage_sections")
          .select(
            "section_key, title, subtitle, content, display_order"
          )
          .eq("is_published", true)
          .order("display_order", { ascending: true }),

        supabase
          .from("site_settings")
          .select(
            "business_name, whatsapp_number, tagline, slogan"
          )
          .eq("id", true)
          .maybeSingle(),
      ]);

      if (!isMounted) return;

      if (sectionsError) {
        console.error(
          "Error loading homepage sections:",
          sectionsError.message
        );
      } else {
        // Convert the returned sections into an easy-to-use object.
        const sectionMap = {};

        (sectionsData || []).forEach((section) => {
          sectionMap[section.section_key] = section;
        });

        setHomepageSections(sectionMap);
      }

      if (businessError) {
        console.error(
          "Error loading homepage business settings:",
          businessError.message
        );
      } else if (businessData) {
        setBusiness({
          business_name:
            businessData.business_name ||
            defaultBusiness.business_name,
          whatsapp_number:
            businessData.whatsapp_number ||
            defaultBusiness.whatsapp_number,
          tagline:
            businessData.tagline || defaultBusiness.tagline,
          slogan:
            businessData.slogan || defaultBusiness.slogan,
        });
      }
    }

    fetchHomepageData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Load only approved customer testimonials.
  useEffect(() => {
    let isMounted = true;

    async function fetchTestimonials() {
      const { data, error } = await supabase
        .from("testimonials")
        .select(
          "id, customer_name, customer_role, message, photo_url"
        )
        .eq("status", "approved")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (!isMounted) return;

      if (error) {
        console.error(
          "Error loading testimonials:",
          error.message
        );

        setTestimonials([]);
      } else {
        setTestimonials(data || []);
      }

      setLoadingTestimonials(false);
    }

    fetchTestimonials();

    return () => {
      isMounted = false;
    };
  }, []);

  // Merge saved sections with the existing default content.
  const getSection = (sectionKey) => {
    const defaults = defaultHomepage[sectionKey];
    const saved = homepageSections[sectionKey];

    if (!defaults) return { title: "", subtitle: "", content: {} };

    return {
      ...defaults,
      ...(saved || {}),
      content: {
        ...defaults.content,
        ...getSectionContent(saved),
      },
    };
  };

  const hero = getSection("hero");
  const intro = getSection("introduction");
  const servicesSection = getSection("services");
  const reasonsSection = getSection("reasons");
  const training = getSection("training");
  const bulkNin = getSection("bulk_nin");
  const testimonialsSection = getSection("testimonials");
  const cta = getSection("cta");

  // Build WhatsApp links from the saved business number.
  const whatsappLink = `https://wa.me/${formatWhatsAppNumber(
    business.whatsapp_number
  )}`;

  const generalEnquiryUrl = `${whatsappLink}?text=${encodeURIComponent(
    `Hello ${business.business_name}, I would like to make an enquiry about your services.`
  )}`;

  return (
    <main className="home-page">
      {/* 1. Homepage hero */}
      <section className="hero-section">
        <div className="container hero-container">
          <div className="hero-content">
            <div className="hero-label">
              <span className="hero-label-dot"></span>
              {hero.content.eyebrow}
            </div>

            <h1>
              {hero.title}
              <span>
                {hero.content.heading_highlight}
              </span>
            </h1>

            <p className="hero-description">
              {hero.subtitle}
            </p>

            <div className="hero-actions">
              <a
                href={generalEnquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hero-primary-button"
              >
                <MessageCircle size={19} />
                Chat With Us
                <ArrowRight size={17} />
              </a>

              <a
                href="#home-services"
                className="hero-secondary-button"
              >
                Explore Our Services
                <ArrowUpRight size={17} />
              </a>
            </div>

            <div className="hero-trust">
              <div className="hero-trust-icon">
                <CheckCircle2 size={20} />
              </div>

              <p>
                <strong>
                  {hero.content.trust_title}
                </strong>

                <span>
                  {hero.content.trust_description}
                </span>
              </p>
            </div>
          </div>

          {/* Visual service showcase */}
          <div className="hero-visual">
            <div className="hero-visual-glow"></div>

            <div className="hero-brand-card">
              <div className="hero-brand-top">
                <span>WELCOME TO</span>

                <span className="hero-brand-status">
                  <span></span>
                  SERVICES YOU CAN TRUST
                </span>
              </div>

              <img
                src="/images/major-computers-logo.png"
                alt={`${business.business_name} logo`}
              />

              <p className="hero-brand-tagline">
                {business.tagline}
              </p>

              <div className="hero-service-grid">
                <div className="hero-service-item">
                  <div className="hero-service-icon">
                    <Monitor size={23} />
                  </div>
                  <span>ICT Solutions</span>
                </div>

                <div className="hero-service-item">
                  <div className="hero-service-icon">
                    <FileText size={23} />
                  </div>
                  <span>Online Registration</span>
                </div>

                <div className="hero-service-item">
                  <div className="hero-service-icon">
                    <GraduationCap size={23} />
                  </div>
                  <span>Computer Training</span>
                </div>

                <div className="hero-service-item">
                  <div className="hero-service-icon">
                    <Globe size={23} />
                  </div>
                  <span>Web Development</span>
                </div>
              </div>

              <div className="hero-card-footer">
                <span className="hero-footer-dot"></span>
                Supporting individuals, schools and businesses.
              </div>
            </div>

            <div className="hero-floating-badge">
              <GraduationCap size={23} />

              <div>
                <strong>Learn. Grow. Succeed.</strong>
                <span>Practical computer training</span>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-bottom-accent"></div>
      </section>

      {/* 2. Company introduction */}
      <section className="home-intro section-padding">
        <div className="container home-intro-grid">
          <div className="home-intro-content">
            <span className="section-label">
              {intro.content.section_label}
            </span>

            <h2>
              {intro.title}
              <span> {intro.subtitle}</span>
            </h2>

            <p>{intro.content.paragraph_one}</p>

            <p>{intro.content.paragraph_two}</p>

            <Link to="/about" className="home-text-link">
              Learn More About Us
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="home-intro-highlight">
            <div className="home-intro-highlight-icon">
              <Laptop size={32} />
            </div>

            <strong>
              {intro.content.experience_number}
            </strong>

            <h3>
              {intro.content.experience_title}
            </h3>

            <p>
              {intro.content.experience_description}
            </p>

            <div className="home-intro-highlight-footer">
              {business.slogan}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Services overview */}
      <section
        className="home-services section-padding"
        id="home-services"
      >
        <div className="container">
          <div className="home-section-heading">
            <div>
              <span className="section-label">
                {servicesSection.content.section_label}
              </span>

              <h2>{servicesSection.title}</h2>

              <p>{servicesSection.subtitle}</p>
            </div>

            <Link to="/services" className="home-view-all">
              View All Services
              <ArrowUpRight size={18} />
            </Link>
          </div>

          <div className="home-services-grid">
            {services.map((service, index) => {
              const Icon = service.icon;

              return (
                <article
                  className="home-service-card"
                  key={service.title}
                >
                  <div className="home-service-card-top">
                    <div className="home-service-icon">
                      <Icon size={26} />
                    </div>

                    <span>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3>{service.title}</h3>

                  <p>{service.description}</p>

                  <Link
                    to={service.link}
                    className="home-service-link"
                  >
                    Learn More
                    <ArrowUpRight size={17} />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Why choose us */}
      <section className="home-reasons section-padding">
        <div className="container">
          <div className="home-section-heading home-reasons-heading">
            <div>
              <span className="section-label">
                {reasonsSection.content.section_label}
              </span>

              <h2>{reasonsSection.title}</h2>

              <p>{reasonsSection.subtitle}</p>
            </div>
          </div>

          <div className="home-reasons-grid">
            {reasons.map((reason) => {
              const Icon = reason.icon;

              return (
                <article
                  className="home-reason-card"
                  key={reason.title}
                >
                  <div className="home-reason-icon">
                    <Icon size={27} />
                  </div>

                  <h3>{reason.title}</h3>

                  <p>{reason.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Computer training promotion */}
      <section className="home-training-section section-padding">
        <div className="container">
          <div className="home-training-banner">
            <div className="home-training-icon">
              <GraduationCap size={55} strokeWidth={1.5} />
            </div>

            <div className="home-training-content">
              <span>{training.content.eyebrow}</span>

              <h2>{training.title}</h2>

              <p>{training.subtitle}</p>
            </div>

            <Link
              to="/training"
              className="home-training-link"
            >
              Explore Training
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Bulk NIN promotion */}
      <section className="home-bulk-section section-padding">
        <div className="container home-bulk-grid">
          <div className="home-bulk-visual">
            <div className="home-bulk-icon">
              <Users size={54} />
            </div>

            <span>{bulkNin.content.visual_label}</span>

            <h3>{bulkNin.content.visual_title}</h3>

            <p>{bulkNin.content.visual_description}</p>
          </div>

          <div className="home-bulk-content">
            <span className="section-label">
              {bulkNin.content.section_label}
            </span>

            <h2>
              {bulkNin.title}
              <span>{bulkNin.content.heading_highlight}</span>
            </h2>

            <p>{bulkNin.subtitle}</p>

            <Link
              to="/bulk-nin"
              className="home-bulk-link"
            >
              Explore Bulk NIN Services
              <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Customer testimonials */}
      <section className="home-testimonials section-padding">
        <div className="container">
          <div className="home-section-heading">
            <div>
              <span className="section-label">
                {testimonialsSection.content.section_label}
              </span>

              <h2>{testimonialsSection.title}</h2>

              <p>{testimonialsSection.subtitle}</p>
            </div>
          </div>

          {loadingTestimonials ? (
            <div className="home-testimonials-message">
              Loading customer testimonials...
            </div>
          ) : testimonials.length === 0 ? (
            <div className="home-testimonials-message">
              <Quote size={30} />

              <p>
                Customer testimonials will appear here once they
                have been approved and published.
              </p>
            </div>
          ) : (
            <div className="home-testimonials-grid">
              {testimonials.map((testimonial) => (
                <article
                  className="home-testimonial-card"
                  key={testimonial.id}
                >
                  <div className="home-testimonial-quote">
                    <Quote size={27} />
                  </div>

                  <div
                    className="home-testimonial-stars"
                    aria-label="Customer testimonial"
                  >
                    <Star size={16} />
                    <Star size={16} />
                    <Star size={16} />
                    <Star size={16} />
                    <Star size={16} />
                  </div>

                  <p className="home-testimonial-message">
                    {testimonial.message}
                  </p>

                  <div className="home-testimonial-customer">
                    {testimonial.photo_url ? (
                      <img
                        src={testimonial.photo_url}
                        alt={testimonial.customer_name}
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="home-testimonial-avatar">
                        {getInitials(testimonial.customer_name)}
                      </div>
                    )}

                    <div>
                      <h3>{testimonial.customer_name}</h3>

                      {testimonial.customer_role && (
                        <span>{testimonial.customer_role}</span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 8. Final call to action */}
      <section className="home-cta-section">
        <div className="container">
          <div className="home-cta">
            <span>{cta.content.eyebrow}</span>

            <h2>{cta.title}</h2>

            <p>{cta.subtitle}</p>

            <a
              href={generalEnquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="home-cta-button"
            >
              <MessageCircle size={19} />
              {cta.content.button_text}
              <ArrowRight size={18} />
            </a>

            <p className="home-cta-tagline">
              {business.tagline} {business.slogan}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;
