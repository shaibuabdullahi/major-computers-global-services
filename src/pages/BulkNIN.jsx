
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Users,
  GraduationCap,
  Building2,
  ShieldCheck,
  ClipboardCheck,
  MessageCircle,
  ArrowRight,
  CheckCircle2,
  ArrowUpRight,
  FileCheck2,
  PhoneCall,
  CalendarCheck,
  HeartHandshake,
  BriefcaseBusiness,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import "./BulkNIN.css";

// Default business details used if Supabase settings are unavailable.
const defaultSettings = {
  business_name: "Major Computers Global Services",
  whatsapp_number: "2349051624232",
  tagline: "Services beyond words...",
  slogan: "Your Success is Our Priority!",
};

// Convert Nigerian numbers into WhatsApp international format.
function formatWhatsAppNumber(number) {
  const digits = String(number || "").replace(/\D/g, "");

  if (!digits) return defaultSettings.whatsapp_number;

  if (digits.startsWith("0")) {
    return `234${digits.slice(1)}`;
  }

  return digits;
}

const beneficiaries = [
  {
    icon: GraduationCap,
    title: "Schools & Educational Institutions",
    description:
      "Enrolment coordination assistance for schools and educational institutions organising registration for their students.",
  },
  {
    icon: Building2,
    title: "Companies & Businesses",
    description:
      "Support for businesses coordinating NIN enrolment arrangements for employees and personnel.",
  },
  {
    icon: Users,
    title: "Communities & Associations",
    description:
      "Assistance for community leaders, associations and organised groups coordinating enrolment for their members.",
  },
  {
    icon: HeartHandshake,
    title: "NGOs & Other Organisations",
    description:
      "Enquiry and coordination support for NGOs, religious organisations and other institutions.",
  },
];

const benefits = [
  "Organised group enrolment coordination",
  "Support for different organisation types",
  "Convenient enquiry and consultation",
  "Guidance on suitable enrolment arrangements",
  "Clear communication throughout the process",
  "Arrangements discussed around group requirements",
];

const processSteps = [
  {
    number: "01",
    icon: PhoneCall,
    title: "Contact Our Team",
    description:
      "Send us an enquiry through WhatsApp and introduce your organisation.",
  },
  {
    number: "02",
    icon: ClipboardCheck,
    title: "Share Your Requirements",
    description:
      "Tell us your organisation's location and estimated number of people requiring enrolment assistance.",
  },
  {
    number: "03",
    icon: CalendarCheck,
    title: "Discuss Arrangements",
    description:
      "We discuss suitable arrangements, availability and the next steps for your group.",
  },
  {
    number: "04",
    icon: FileCheck2,
    title: "Receive Guidance",
    description:
      "Our team provides guidance and assistance throughout the agreed process.",
  },
];

function BulkNIN() {
  const [settings, setSettings] = useState(defaultSettings);

  // Retrieve business details from Supabase.
  useEffect(() => {
    let isMounted = true;

    async function fetchWebsiteSettings() {
      const { data, error } = await supabase
        .from("site_settings")
        .select("business_name, whatsapp_number, tagline, slogan")
        .eq("id", true)
        .maybeSingle();

      if (error) {
        console.error(
          "Unable to load Bulk NIN page settings:",
          error.message
        );
        return;
      }

      if (data && isMounted) {
        setSettings({
          business_name:
            data.business_name || defaultSettings.business_name,
          whatsapp_number:
            data.whatsapp_number || defaultSettings.whatsapp_number,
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

  // Build the WhatsApp enquiry link using saved business details.
  const enquiryMessage =
    `Hello ${settings.business_name}, I would like to enquire about ` +
    "bulk NIN enrolment assistance for my organisation. " +
    "I would like to discuss our requirements.";

  const enquiryUrl = `https://wa.me/${formatWhatsAppNumber(
    settings.whatsapp_number
  )}?text=${encodeURIComponent(enquiryMessage)}`;

  return (
    <main className="bulk-nin-page">
      {/* 1. Hero introduction */}
      <section className="bulk-nin-hero">
        <div className="container bulk-nin-hero-grid">
          <div className="bulk-nin-hero-content">
            <span className="bulk-nin-eyebrow">
              BULK NIN ENROLMENT ASSISTANCE
            </span>

            <h1>
              Organising NIN Enrolment for
              <span> Groups Made Easier.</span>
            </h1>

            <p>
              We assist schools, businesses, NGOs, communities and
              other organisations with coordinating bulk NIN
              enrolment enquiries and suitable registration arrangements.
            </p>

            <div className="bulk-nin-hero-actions">
              <a
                href={enquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bulk-nin-primary-button"
              >
                <MessageCircle size={19} />
                Enquire on WhatsApp
                <ArrowUpRight size={17} />
              </a>

              <Link
                to="/services"
                className="bulk-nin-secondary-button"
              >
                Explore Our Services
                <ArrowRight size={17} />
              </Link>
            </div>

            <div className="bulk-nin-trust-note">
              <ShieldCheck size={19} />
              <span>
                Professional assistance and organised coordination
              </span>
            </div>
          </div>

          {/* Visual service showcase */}
          <div className="bulk-nin-visual">
            <div className="bulk-nin-visual-decoration"></div>

            <div className="bulk-nin-visual-main">
              <div className="bulk-nin-visual-top">
                <span className="bulk-nin-visual-icon">
                  <Users size={29} />
                </span>

                <span className="bulk-nin-visual-status">
                  GROUP SUPPORT
                </span>
              </div>

              <span className="bulk-nin-visual-label">
                FOR SCHOOLS & ORGANISATIONS
              </span>

              <h2>One Organisation. A Coordinated Approach.</h2>

              <p>
                Helping groups organise their enrolment enquiries
                with professional assistance.
              </p>

              <div className="bulk-nin-visual-divider"></div>

              <div className="bulk-nin-visual-stat">
                <div>
                  <GraduationCap size={20} />
                  <span>Schools</span>
                </div>

                <div>
                  <BriefcaseBusiness size={20} />
                  <span>Businesses</span>
                </div>

                <div>
                  <Users size={20} />
                  <span>Communities</span>
                </div>
              </div>
            </div>

            <div className="bulk-nin-floating-icon">
              <ShieldCheck size={26} />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Organisations we serve */}
      <section className="bulk-nin-beneficiaries section-padding">
        <div className="container">
          <div className="bulk-nin-section-heading">
            <span className="bulk-nin-eyebrow">WHO WE SUPPORT</span>

            <h2>Bulk Enrolment Support for Different Organisations</h2>

            <p>
              Whether you represent a school, business, association
              or community, we can discuss your group's enrolment needs.
            </p>
          </div>

          <div className="bulk-nin-beneficiary-grid">
            {beneficiaries.map((item, index) => {
              const Icon = item.icon;

              return (
                <article
                  className="bulk-nin-beneficiary-card"
                  key={item.title}
                >
                  <div className="bulk-nin-beneficiary-top">
                    <div className="bulk-nin-card-icon">
                      <Icon size={27} />
                    </div>

                    <span>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3>{item.title}</h3>

                  <p>{item.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Service benefits */}
      <section className="bulk-nin-benefits section-padding">
        <div className="container bulk-nin-benefits-grid">
          <div className="bulk-nin-benefits-content">
            <span className="bulk-nin-eyebrow">
              WHY WORK WITH US
            </span>

            <h2>
              A More Organised Way to Coordinate Group Enquiries
            </h2>

            <p>
              Coordinating enrolment for several people requires
              proper communication and planning. We help organisations
              discuss their requirements and understand the appropriate
              arrangements.
            </p>

            <div className="bulk-nin-benefit-list">
              {benefits.map((benefit) => (
                <div
                  className="bulk-nin-benefit-item"
                  key={benefit}
                >
                  <CheckCircle2 size={20} />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>

            <a
              href={enquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bulk-nin-benefits-link"
            >
              Discuss Your Requirements
              <ArrowRight size={18} />
            </a>
          </div>

          <div className="bulk-nin-benefits-visual">
            <div className="bulk-nin-benefits-card">
              <div className="bulk-nin-benefits-card-icon">
                <ClipboardCheck size={42} />
              </div>

              <span className="bulk-nin-benefits-card-label">
                ORGANISATION SUPPORT
              </span>

              <h3>Coordinated Enrolment Assistance</h3>

              <p>
                Tell us about your organisation and receive guidance
                on the appropriate next steps.
              </p>

              <div className="bulk-nin-benefits-divider"></div>

              <div className="bulk-nin-benefits-brand">
                <strong>
                  {settings.business_name.toUpperCase()}
                </strong>
                <small>{settings.tagline}</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Enquiry process */}
      <section className="bulk-nin-process section-padding">
        <div className="container">
          <div className="bulk-nin-section-heading">
            <span className="bulk-nin-eyebrow">HOW IT WORKS</span>

            <h2>Four Steps to Get Started</h2>

            <p>
              Getting started is straightforward. Contact our team
              to discuss your organisation's requirements.
            </p>
          </div>

          <div className="bulk-nin-process-grid">
            {processSteps.map((step) => {
              const Icon = step.icon;

              return (
                <article
                  className="bulk-nin-process-card"
                  key={step.number}
                >
                  <div className="bulk-nin-process-top">
                    <div className="bulk-nin-process-icon">
                      <Icon size={24} />
                    </div>

                    <span className="bulk-nin-step-number">
                      {step.number}
                    </span>
                  </div>

                  <h3>{step.title}</h3>

                  <p>{step.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Personal information protection */}
      <section className="bulk-nin-privacy">
        <div className="container">
          <div className="bulk-nin-privacy-content">
            <div className="bulk-nin-privacy-icon">
              <ShieldCheck size={29} />
            </div>

            <div>
              <span className="bulk-nin-privacy-label">
                IMPORTANT PRIVACY NOTICE
              </span>

              <h3>Protect Your Personal Information</h3>

              <p>
                Do not send NIN numbers, identity documents or other
                sensitive personal information through this website
                or ordinary WhatsApp messages. Our team will explain
                the appropriate registration procedure and authorised
                channels.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Final enquiry call to action */}
      <section className="bulk-nin-cta">
        <div className="container">
          <div className="bulk-nin-cta-content">
            <span className="bulk-nin-eyebrow">
              LET'S WORK TOGETHER
            </span>

            <h2>Need Bulk NIN Enrolment Assistance?</h2>

            <p>
              Contact {settings.business_name} to discuss
              your school's, company's, community's or organisation's
              enrolment requirements.
            </p>

            <a
              href={enquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bulk-nin-cta-button"
            >
              <MessageCircle size={19} />
              Start Your Enquiry
              <ArrowRight size={18} />
            </a>

            <span className="bulk-nin-cta-tagline">
              {settings.tagline} {settings.slogan}
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}

export default BulkNIN;
