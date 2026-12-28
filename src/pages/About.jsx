
import { useEffect, useState } from "react";
import {
  Target,
  Eye,
  ShieldCheck,
  Lightbulb,
  Handshake,
  Users,
  ArrowUpRight,
  Award,
} from "lucide-react";

import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "./About.css";

const defaultSettings = {
  business_name: "Major Computers Global Services",
  tagline: "Services beyond words...",
  slogan: "Your Success is Our Priority!",
};

// Company values remain part of the existing website content.
const companyValues = [
  {
    icon: ShieldCheck,
    title: "Reliability",
    description:
      "We value dependable service and aim to give every customer a professional experience.",
  },
  {
    icon: Lightbulb,
    title: "Practical Innovation",
    description:
      "We embrace useful technology and practical solutions that make everyday tasks easier.",
  },
  {
    icon: Handshake,
    title: "Customer Commitment",
    description:
      "We listen to our customers and focus on understanding their needs before offering assistance.",
  },
  {
    icon: Users,
    title: "Knowledge Sharing",
    description:
      "We believe in empowering people through computer education and accessible digital skills.",
  },
];

function About() {
  const [settings, setSettings] = useState(defaultSettings);

  // Retrieve current business branding information.
  useEffect(() => {
    let isMounted = true;

    async function fetchWebsiteSettings() {
      const { data, error } = await supabase
        .from("site_settings")
        .select("business_name, tagline, slogan")
        .eq("id", true)
        .maybeSingle();

      if (error) {
        console.error("Unable to load About page settings:", error.message);
        return;
      }

      if (data && isMounted) {
        setSettings({
          business_name:
            data.business_name || defaultSettings.business_name,
          tagline: data.tagline || defaultSettings.tagline,
          slogan: data.slogan || defaultSettings.slogan,
        });
      }
    }

    fetchWebsiteSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="about-page">

      {/* Company introduction */}
      <section className="about-hero">
        <div className="container about-hero-content">
          <span className="section-label">ABOUT OUR COMPANY</span>

          <h1>
            Empowering People Through
            <span> Technology and Digital Services.</span>
          </h1>

          <p>
            {settings.business_name} provides reliable ICT solutions,
            professional computer training, online registration assistance
            and business support services.
          </p>

          <div className="about-hero-actions">
            <Link to="/services" className="about-primary-link">
              Explore Our Services
              <ArrowUpRight size={18} />
            </Link>

            <Link to="/contact" className="about-secondary-link">
              Get in Touch
            </Link>
          </div>
        </div>
      </section>

      {/* Company story */}
      <section className="about-story section-padding">
        <div className="container about-content">

          <div className="about-story-heading">
            <span className="section-label">WHO WE ARE</span>

            <h2>
              Your Trusted Technology and Business Support Partner
            </h2>

            <div className="about-story-accent">
              <Award size={22} />
              <span>Over 12 Years of Experience</span>
            </div>
          </div>

          <div className="about-story-text">
            <p>
              {settings.business_name} is a technology and business
              support centre based in Ankpa, Kogi State, Nigeria. For over
              12 years, we have been providing services designed to make
              digital tasks, business activities and technology learning
              easier for individuals and organisations.
            </p>

            <p>
              Our services cover computer training, website development,
              graphic design, online registration assistance, document
              services and bulk NIN enrolment support.
            </p>

            <p>
              We combine practical experience, technology and
              customer-focused support to help people access useful
              digital services and develop valuable computer skills.
            </p>

            <p>
              Whether someone needs assistance with an online application,
              professional computer training or a business support service,
              our goal is to provide a helpful and dependable experience.
            </p>

            <Link to="/services" className="about-text-link">
              Discover what we do
              <ArrowUpRight size={17} />
            </Link>
          </div>

        </div>
      </section>

      {/* Experience banner */}
      <section className="about-experience-section">
        <div className="container">
          <div className="about-experience-banner">

            <div className="about-experience-number">
              <strong>12+</strong>
              <span>Years of Experience</span>
            </div>

            <div className="about-experience-divider"></div>

            <div className="about-experience-content">
              <span>EXPERIENCE YOU CAN RELY ON</span>
              <h2>Technology, Learning and Service Excellence.</h2>
              <p>
                Supporting individuals and organisations through
                ICT, computer education and business services.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Mission and vision */}
      <section className="about-values section-padding">
        <div className="container">

          <div className="section-heading">
            <span className="section-label">OUR PURPOSE</span>
            <h2>Our Mission and Vision</h2>
            <p>
              The principles that guide our work and shape
              the services we provide.
            </p>
          </div>

          <div className="values-grid">

            <article className="value-card">
              <div className="value-card-icon">
                <Target size={27} />
              </div>

              <span className="value-card-label">OUR MISSION</span>

              <h3>Making Technology More Accessible</h3>

              <p>
                To provide accessible, reliable and professional ICT,
                digital and business support services while equipping
                individuals with practical technology skills.
              </p>
            </article>

            <article className="value-card">
              <div className="value-card-icon">
                <Eye size={27} />
              </div>

              <span className="value-card-label">OUR VISION</span>

              <h3>Empowering People for a Digital Future</h3>

              <p>
                To become a trusted centre for technology education
                and digital business solutions, empowering individuals
                and organisations to succeed in a changing world.
              </p>
            </article>

          </div>
        </div>
      </section>

      {/* Company values */}
      <section className="about-principles section-padding">
        <div className="container">

          <div className="section-heading">
            <span className="section-label">WHAT GUIDES US</span>
            <h2>Our Core Values</h2>
            <p>
              The standards we aim to uphold in our work,
              customer relationships and training.
            </p>
          </div>

          <div className="about-principles-grid">
            {companyValues.map((value) => {
              const Icon = value.icon;

              return (
                <article className="about-principle-card" key={value.title}>
                  <div className="about-principle-icon">
                    <Icon size={25} />
                  </div>

                  <h3>{value.title}</h3>

                  <p>{value.description}</p>
                </article>
              );
            })}
          </div>

        </div>
      </section>

      {/* Closing call to action */}
      <section className="about-cta-section">
        <div className="container">
          <div className="about-cta">

            <div>
              <span>{settings.business_name.toUpperCase()}</span>
              <h2>Let's help you move forward.</h2>
              <p>
                {settings.tagline} {settings.slogan}
              </p>
            </div>

            <Link to="/contact" className="about-cta-link">
              Contact Our Team
              <ArrowUpRight size={18} />
            </Link>

          </div>
        </div>
      </section>

    </main>
  );
}

export default About;
