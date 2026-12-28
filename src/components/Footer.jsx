
import { useEffect, useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "./Footer.css";

// Default details are displayed if website settings cannot be loaded.
const defaultSettings = {
  business_name: "Major Computers Global Services",
  tagline: "Services beyond words...",
  slogan: "Your Success is Our Priority!",
  phone_primary: "09051624232",
  phone_secondary: "08067862594",
  email: "majorglobals@gmail.com",
  address: "Opposite Unity Bank, Ankpa, Kogi State, Nigeria.",
  whatsapp_number: "2349051624232",
  logo_url: "/images/major-computers-logo.png",
};

// Format Nigerian phone numbers for telephone and WhatsApp links.
function formatPhoneNumber(number) {
  return String(number || "").replace(/[^\d+]/g, "");
}

function formatWhatsAppNumber(number) {
  const digits = String(number || "").replace(/\D/g, "");

  if (!digits) return defaultSettings.whatsapp_number;

  if (digits.startsWith("0")) {
    return `234${digits.slice(1)}`;
  }

  return digits;
}

function Footer() {
  const currentYear = new Date().getFullYear();

  const [settings, setSettings] = useState(defaultSettings);

  // Retrieve the latest business information from Supabase.
  useEffect(() => {
    let isMounted = true;

    async function fetchWebsiteSettings() {
      const { data, error } = await supabase
        .from("site_settings")
        .select(
          "business_name, tagline, slogan, phone_primary, phone_secondary, email, address, whatsapp_number, logo_url"
        )
        .eq("id", true)
        .maybeSingle();

      if (error) {
        console.error("Unable to load Footer settings:", error.message);
        return;
      }

      if (data && isMounted) {
        setSettings({
          business_name:
            data.business_name || defaultSettings.business_name,
          tagline: data.tagline || defaultSettings.tagline,
          slogan: data.slogan || defaultSettings.slogan,
          phone_primary:
            data.phone_primary || defaultSettings.phone_primary,
          phone_secondary:
            data.phone_secondary || defaultSettings.phone_secondary,
          email: data.email || defaultSettings.email,
          address: data.address || defaultSettings.address,
          whatsapp_number:
            data.whatsapp_number || defaultSettings.whatsapp_number,
          logo_url: data.logo_url || defaultSettings.logo_url,
        });
      }
    }

    fetchWebsiteSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  const whatsappMessage = encodeURIComponent(
    `Hello ${settings.business_name}, I would like to make an enquiry about your services.`
  );

  const whatsappLink = `https://wa.me/${formatWhatsAppNumber(
    settings.whatsapp_number
  )}?text=${whatsappMessage}`;

  // Main website navigation links.
  const quickLinks = [
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about" },
    { name: "Our Services", path: "/services" },
    { name: "Computer Training", path: "/training" },
    { name: "Our Team", path: "/team" },
    { name: "Bulk NIN Enrolment", path: "/bulk-nin" },
    { name: "News & Updates", path: "/news" },
    { name: "Contact Us", path: "/contact" },
  ];

  // Service links direct visitors to the relevant information pages.
  const services = [
    { name: "Online Registration", path: "/services" },
    { name: "Bulk NIN Enrolment", path: "/bulk-nin" },
    { name: "Computer Training", path: "/training" },
    { name: "Graphic & Web Design", path: "/services" },
    { name: "Business Centre Services", path: "/services" },
    { name: "Publication & Advertising", path: "/services" },
  ];

  const primaryPhone = formatPhoneNumber(settings.phone_primary);
  const secondaryPhone = formatPhoneNumber(settings.phone_secondary);
  const emailLink = `mailto:${settings.email}`;

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-main">

          {/* Company Information */}
          <div className="footer-brand">
            <Link
              to="/"
              className="footer-logo"
              aria-label={`${settings.business_name} - Home`}
            >
              <img
                src={settings.logo_url}
                alt={settings.business_name}
              />
            </Link>

            <p className="footer-tagline">
              {settings.tagline}
            </p>

            <p className="footer-description">
              Providing professional ICT solutions, computer training,
              online registration assistance and reliable business
              support services. {settings.slogan}
            </p>

            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-whatsapp"
              aria-label={`Chat with ${settings.business_name} on WhatsApp`}
            >
              <MessageCircle size={17} />
              Chat With Us
            </a>
          </div>

          {/* Quick Navigation Links */}
          <div className="footer-column">
            <h3>Quick Links</h3>

            <ul>
              {quickLinks.map((link) => (
                <li key={link.path}>
                  <Link to={link.path}>
                    <ArrowRight size={14} />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Service Links */}
          <div className="footer-column">
            <h3>Our Services</h3>

            <ul>
              {services.map((service) => (
                <li key={service.name}>
                  <Link to={service.path}>
                    <ArrowRight size={14} />
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div className="footer-column footer-contact">
            <h3>Get In Touch</h3>

            <div className="footer-contact-item">
              <MapPin size={19} />
              <p>{settings.address}</p>
            </div>

            {settings.phone_primary && (
              <a
                href={`tel:${primaryPhone}`}
                className="footer-contact-item"
              >
                <Phone size={18} />
                <span>{settings.phone_primary}</span>
              </a>
            )}

            {settings.phone_secondary && (
              <a
                href={`tel:${secondaryPhone}`}
                className="footer-contact-item"
              >
                <Phone size={18} />
                <span>{settings.phone_secondary}</span>
              </a>
            )}

            {settings.email && (
              <a
                href={emailLink}
                className="footer-contact-item"
              >
                <Mail size={18} />
                <span>{settings.email}</span>
              </a>
            )}
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <p>
            © {currentYear} {settings.business_name}.
            All rights reserved.
          </p>

          <p className="footer-bottom-tagline">
            {settings.slogan}
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
