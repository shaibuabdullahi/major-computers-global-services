
import { useEffect, useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  ArrowRight,
  Navigation,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import "./Contact.css";

// Default contact information used if Supabase settings are unavailable.
const defaultSettings = {
  business_name: "Major Computers Global Services",
  phone_primary: "09051624232",
  phone_secondary: "08067862594",
  email: "majorglobals@gmail.com",
  address: "Opposite Unity Bank, Ankpa, Kogi State, Nigeria.",
  whatsapp_number: "2349051624232",
};

// Format Nigerian telephone numbers for clickable phone links.
function formatPhoneNumber(number) {
  return String(number || "").replace(/[^\d+]/g, "");
}

// Convert Nigerian numbers into WhatsApp international format.
function formatWhatsAppNumber(number) {
  const digits = String(number || "").replace(/\D/g, "");

  if (!digits) return defaultSettings.whatsapp_number;

  if (digits.startsWith("0")) {
    return `234${digits.slice(1)}`;
  }

  return digits;
}

function Contact() {
  const [settings, setSettings] = useState(defaultSettings);

  // Retrieve current business contact information from Supabase.
  useEffect(() => {
    let isMounted = true;

    async function fetchContactSettings() {
      const { data, error } = await supabase
        .from("site_settings")
        .select(
          "business_name, phone_primary, phone_secondary, email, address, whatsapp_number"
        )
        .eq("id", true)
        .maybeSingle();

      if (error) {
        console.error("Unable to load Contact settings:", error.message);
        return;
      }

      if (data && isMounted) {
        setSettings({
          business_name:
            data.business_name || defaultSettings.business_name,
          phone_primary:
            data.phone_primary || defaultSettings.phone_primary,
          phone_secondary:
            data.phone_secondary || defaultSettings.phone_secondary,
          email: data.email || defaultSettings.email,
          address: data.address || defaultSettings.address,
          whatsapp_number:
            data.whatsapp_number || defaultSettings.whatsapp_number,
        });
      }
    }

    fetchContactSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  const primaryPhone = formatPhoneNumber(settings.phone_primary);
  const secondaryPhone = formatPhoneNumber(settings.phone_secondary);

  const whatsappMessage = encodeURIComponent(
    `Hello ${settings.business_name}, I would like to make an enquiry about your services. Please assist me.`
  );

  const whatsappLink = `https://wa.me/${formatWhatsAppNumber(
    settings.whatsapp_number
  )}?text=${whatsappMessage}`;

  // Generate a Google Maps search URL from the saved business address.
  const locationQuery = encodeURIComponent(
    `${settings.business_name} ${settings.address}`
  );

  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${locationQuery}`;

  // Contact cards are built from the latest saved business details.
  const contactDetails = [
    {
      icon: <MapPin size={23} />,
      title: "Our Office",
      description: settings.address,
      action: "View Location",
      link: mapsLink,
      external: true,
    },
    {
      icon: <Phone size={23} />,
      title: "Call Us",
      description: settings.phone_primary,
      secondLine: settings.phone_secondary,
      action: "Call Our Office",
      link: `tel:${primaryPhone}`,
    },
    {
      icon: <Mail size={23} />,
      title: "Email Us",
      description: settings.email,
      action: "Send an Email",
      link: `mailto:${settings.email}`,
    },
  ];

  return (
    <main className="contact-page">
      {/* Contact Hero */}
      <section className="contact-hero">
        <div className="container contact-hero-content">
          <span className="section-label">CONTACT US</span>

          <h1>
            Let's Talk About
            <span> Your Needs.</span>
          </h1>

          <p>
            Have questions about our services, computer training or
            online registration assistance? We are ready to listen,
            provide information and help you take the next step.
          </p>

          <div className="contact-hero-actions">
            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="contact-hero-button"
            >
              <MessageCircle size={19} />
              Chat With Us
            </a>

            <a
              href={`tel:${primaryPhone}`}
              className="contact-hero-call"
            >
              <Phone size={18} />
              Call Our Office
            </a>
          </div>

          <div className="contact-hero-note">
            <ShieldCheck size={17} />
            <span>Friendly assistance for your enquiries.</span>
          </div>
        </div>
      </section>

      {/* Contact Information */}
      <section className="contact-information section-padding">
        <div className="container">
          <div className="contact-heading">
            <span className="section-label">GET IN TOUCH</span>
            <h2>We Would Love to Hear From You</h2>
            <p>
              Choose the contact channel that works best for you.
              Our contact details are provided below.
            </p>
          </div>

          <div className="contact-details-grid">
            {contactDetails.map((item) => (
              <article className="contact-detail-card" key={item.title}>
                <div className="contact-detail-icon">
                  {item.icon}
                </div>

                <h3>{item.title}</h3>

                <p>{item.description}</p>

                {item.secondLine && (
                  <a
                    className="contact-second-phone"
                    href={`tel:${secondaryPhone}`}
                  >
                    {item.secondLine}
                  </a>
                )}

                <a
                  href={item.link}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noreferrer" : undefined}
                  className="contact-detail-link"
                >
                  {item.action}
                  <ArrowRight size={16} />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Actions */}
      <section className="contact-actions section-padding">
        <div className="container contact-actions-grid">
          <div className="contact-action-content">
            <span className="section-label">LET'S CONNECT</span>

            <h2>How Can We Help You Today?</h2>

            <p>
              Whether you need computer training, digital services,
              online registration assistance or bulk NIN enrolment,
              send us a message and let us know what you need.
            </p>

            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="contact-whatsapp-button"
            >
              <MessageCircle size={19} />
              Send Us a WhatsApp Message
              <ArrowRight size={18} />
            </a>

            <div className="contact-privacy-note">
              <Clock size={18} />
              <span>
                Contact us directly for enquiries and information
                about service availability.
              </span>
            </div>
          </div>

          <div className="contact-location-card">
            <div className="location-card-icon">
              <MapPin size={42} />
            </div>

            <span className="location-card-label">
              VISIT OUR OFFICE
            </span>

            <h3>{settings.business_name}</h3>

            <p>{settings.address}</p>

            <a
              href={mapsLink}
              target="_blank"
              rel="noreferrer"
              className="location-map-link"
            >
              <Navigation size={17} />
              Find Us on Google Maps
            </a>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="contact-bottom section-padding">
        <div className="container">
          <div className="contact-bottom-content">
            <h2>Services Beyond Words...</h2>

            <p>Your Success is Our Priority!</p>

            <a href={`tel:${primaryPhone}`}>
              Call Us Today
              <Phone size={17} />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Contact;
