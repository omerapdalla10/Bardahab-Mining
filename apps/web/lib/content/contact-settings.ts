import type { ContactSettings } from "@bardahab/shared";

/**
 * D-1 (street address, phone) is still open — left null until Bardahab supplies
 * them, so no "[Insert ...]" placeholder ever reaches the live site (CON-06).
 */
export const contactSettings: ContactSettings = {
  companyName: "Bardahab Mining Corporation",
  streetAddress: null,
  city: "Hargeisa, Somaliland",
  phone: null,
  hours: "Saturday – Thursday, 8:00 AM – 5:00 PM (EAT)",
  mapUrl: null,
  desks: {
    general: "info@bardahab.com",
    trading: "trading@bardahab.com",
    projects: "projects@bardahab.com",
  },
  routing: {
    "gold-supply": "trading",
    offtake: "trading",
    partnership: "projects",
    general: "general",
  },
};
