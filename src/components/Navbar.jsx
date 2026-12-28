
import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, MessageCircle } from "lucide-react";
import { supabase } from "../lib/supabase";
import "./Navbar.css";

// Default business details are used if Supabase settings are unavailable.
const defaultSettings = {
  business_name: "Major Computers Global Services",
  logo_url: "/images/major-computers-logo.png",
  whatsapp_number: "2349051624232",
};

// Convert Nigerian phone numbers into WhatsApp's international format.
function formatWhatsAppNumber(number) {
  const digits = String(number || "").replace(/\D/g, "");

  if (!digits) return defaultSettings.whatsapp_number;

  if (digits.startsWith("0")) {
    return `234${digits.slice(1)}`;
  }

  return digits;
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [settings, setSettings] = useState(defaultSettings);

  // Load the latest business branding and WhatsApp details.
  useEffect(() => {
    let isMounted = true;

    async function fetchWebsiteSettings() {
      const { data, error } = await supabase
        .from("site_settings")
        .select("business_name, logo_url, whatsapp_number")
        .eq("id", true)
        .maybeSingle();

      if (error) {
        console.error("Unable to load Navbar settings:", error.message);
        return;
      }

      if (data && isMounted) {
        setSettings({
          business_name:
            data.business_name || defaultSettings.business_name,
          logo_url: data.logo_url || defaultSettings.logo_url,
          whatsapp_number:
            data.whatsapp_number || defaultSettings.whatsapp_number,
        });
      }
    }

    fetchWebsiteSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about" },
    { name: "Services", path: "/services" },
    { name: "Computer Training", path: "/training" },
    { name: "Our Team", path: "/team" },
    { name: "Bulk NIN", path: "/bulk-nin" },
    { name: "News & Updates", path: "/news" },
    { name: "Contact Us", path: "/contact" },
  ];

  const whatsappLink = `https://wa.me/${formatWhatsAppNumber(
    settings.whatsapp_number
  )}`;

  return (
    <header className="navbar">
      <div className="container navbar-container">
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <img
            src={settings.logo_url}
            alt={settings.business_name}
          />
        </Link>

        <button
          className="mobile-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>

        <nav className={`navbar-links ${menuOpen ? "active" : ""}`}>
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              onClick={closeMenu}
              className={({ isActive }) =>
                isActive ? "active-link" : ""
              }
            >
              {link.name}
            </NavLink>
          ))}

          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="navbar-cta"
            onClick={closeMenu}
          >
            <MessageCircle size={17} />
            WhatsApp
          </a>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
