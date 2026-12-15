/* Café details shared across the site. Fictional demo content. */

export const SITE = {
  name: "Aroma Haven",
  tagline: "Small-batch café & roastery",
  address: ["123 Brew Street", "Coffee District"],
  phone: { display: "+91 98765 43210", href: "tel:+919876543210" },
  email: "hello@aromahaven.cafe",
  /** digits only, used for wa.me links */
  whatsapp: "919876543210",
};

/** Opening hours: [open, close] in 24h, indexed by JS weekday (0 = Sunday). */
export const HOURS: [number, number][] = [
  [8, 21], // Sun
  [7, 20],
  [7, 20],
  [7, 20],
  [7, 20],
  [7, 20], // Fri
  [8, 21], // Sat
];

export const HOURS_ROWS = [
  { label: "Monday – Friday", days: [1, 2, 3, 4, 5], hours: "7:00 am – 8:00 pm" },
  { label: "Saturday – Sunday", days: [6, 0], hours: "8:00 am – 9:00 pm" },
];

export const NAV_LINKS = [
  { name: "Home", path: "/" },
  { name: "Menu", path: "/menu" },
  { name: "About", path: "/about" },
  { name: "Gallery", path: "/gallery" },
  { name: "Contact", path: "/contact" },
];
