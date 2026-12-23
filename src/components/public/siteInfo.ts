import type { ThemeMode } from "@/theme/themeConfig"

export const COMPANY = {
  name: "DM Advance Tech",
  tagline: "Professional Facility Services in Gurugram",
  phones: [
    { display: "+91 70658 67460", href: "tel:+917065867460" },
    { display: "+91 82858 63367", href: "tel:+918285863367" },
  ],
  email: "techdmadvance@gmail.com",
  address:
    "House No. 05, Gali No. 10, RBSM Colony, Damdama Lake Road, Bhondsi, Gurugram, Haryana - 122102",
}

export const MAP_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  "RBSM Colony, Damdama Lake Road, Bhondsi, Gurugram, Haryana 122102",
)}`

export const SERVICES = [
  {
    title: "Housekeeping",
    desc: "Daily upkeep, so rooms, floors and shared areas stay clean through the week.",
    suits: "Offices, schools, PGs and residences",
    image: "/assets/cleaning/housekeeping.webp",
    alt: "Housekeeper making a bed with fresh linen",
  },
  {
    title: "Cleaning Services",
    desc: "A monthly plan, or a single clean before guests arrive or after a tenant leaves.",
    suits: "Houses, flats and commercial spaces",
    image: "/assets/cleaning/cleaning.webp",
    alt: "Living room floor being mopped",
  },
  {
    title: "Water Tank Cleaning",
    desc: "Safe, hygienic cleaning of the tank that supplies your kitchen and bathrooms.",
    suits: "Homes, societies and corporate buildings",
    image: "/assets/cleaning/water-tank.webp",
    alt: "Two water tanks on a rooftop",
  },
  {
    title: "Office Maintenance",
    desc: "Desks, floors and common areas kept clean and in order while your team works.",
    suits: "Offices of any size",
    image: "/assets/cleaning/office.webp",
    alt: "Bright, tidy open-plan office",
  },
  {
    title: "Manpower Services",
    desc: "Trained staff for your site. Tell us how many people you need and for what work.",
    suits: "Businesses and institutions",
    image: "/assets/cleaning/manpower.webp",
    alt: "Three uniformed cleaners with their equipment",
  },
]

/** Logo amber, darkened in light mode so it stays readable as text. */
export const getBrandAccent = (theme: ThemeMode) =>
  theme === "dark" ? "#ffb627" : "#8f5400"
