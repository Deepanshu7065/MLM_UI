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
    desc: "Daily upkeep for offices, schools, PGs and residences.",
    image: "/assets/cleaning/housekeeping.webp",
    alt: "Housekeeper making a bed with fresh linen",
  },
  {
    title: "Cleaning Services",
    desc: "Monthly and need-based cleaning for houses, flats and commercial spaces.",
    image: "/assets/cleaning/cleaning.webp",
    alt: "Living room floor being mopped",
  },
  {
    title: "Water Tank Cleaning",
    desc: "Safe and hygienic cleaning for residential and corporate tanks.",
    image: "/assets/cleaning/water-tank.webp",
    alt: "Two water tanks on a rooftop",
  },
  {
    title: "Office Maintenance",
    desc: "Keeping your workplace clean and well maintained.",
    image: "/assets/cleaning/office.webp",
    alt: "Bright, tidy open-plan office",
  },
  {
    title: "Manpower Services",
    desc: "Trained staff as per your requirement.",
    image: "/assets/cleaning/manpower.webp",
    alt: "Three uniformed cleaners with their equipment",
  },
]

/** Logo amber, darkened in light mode so it stays readable as text. */
export const getBrandAccent = (theme: ThemeMode) =>
  theme === "dark" ? "#ffb627" : "#8f5400"
