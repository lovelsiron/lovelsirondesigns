export type RecordId = "web" | "graphics" | "about" | "contact";

export interface TrackItem {
  number: string;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  dateCreated: string;
  description: string;
  tags: string[];
  cover?: string;
  link?: string;
}

export interface VinylRecord {
  id: RecordId;
  catalog: string;
  side: string;
  rpm: 33 | 45;
  title: string;
  shortTitle: string;
  tagline: string;
  cover: string;
  labelTint: string;
  audio?: string;
  tracks?: TrackItem[];
}

export const VINYL_RECORDS: VinylRecord[] = [
  {
    id: "about",
    catalog: "LVL-01",
    side: "SIDE A",
    rpm: 45,
    title: "About Me",
    shortTitle: "About Me",
    tagline: "Liner notes on Lovel — designer, builder, and visual thinker.",
    cover: "/images/cover-about.jpg",
    labelTint: "#E4062F",
    audio: "/audio/album1.mp3",
  },
  {
    id: "web",
    catalog: "LVL-02",
    side: "SIDE B",
    rpm: 33,
    title: "Web Development & Design",
    shortTitle: "Web & Dev",
    tagline: "Interfaces, motion, and engineered digital experiences.",
    cover: "/images/cover-web.jpg",
    labelTint: "#E4062F",
    audio: "/audio/album2.mp3",
    tracks: [
      {
        number: "01",
        title: "Turntable Portfolio",
        subtitle: "Interactive Vinyl Listening Room",
        category: "Web Dev",
        year: "2026",
        dateCreated: "Mar 2026",
        description:
          "This very vinyl listening room—single-viewport storytelling inspired by analog sleeves, Spider-Verse energy, and studio hardware.",
        tags: ["Next.js", "TypeScript", "Framer Motion", "Tailwind"],
        link: "#turntable",
      },
      {
        number: "02",
        title: "Aurum & Co",
        subtitle: "Brand Website & Editorial Store",
        category: "Web Design",
        year: "2026",
        dateCreated: "Jan 2026",
        description:
          "A restrained commerce experience balancing bold typography, smooth product reveals, and fast Next.js rendering.",
        tags: ["Figma", "Next.js", "Tailwind", "Motion"],
        link: "#aurum",
      },
      {
        number: "03",
        title: "Pulse Care UI/UX",
        subtitle: "Medical Dashboard & Design System",
        category: "UI/UX",
        year: "2025",
        dateCreated: "Oct 2025",
        description:
          "Calm, high-clarity clinical interface system designed to reduce cognitive load across scheduling and patient records.",
        tags: ["Figma", "UI/UX", "Design System", "React"],
        link: "#pulse",
      },
      {
        number: "04",
        title: "Mono Journal",
        subtitle: "Interactive Publishing Platform",
        category: "Web Dev",
        year: "2025",
        dateCreated: "Jul 2025",
        description:
          "Grid-driven digital publication with tactile page transitions, dark/light optics, and custom reading controls.",
        tags: ["HTML/CSS", "JavaScript", "WordPress", "Elementor"],
        link: "#mono",
      },
      {
        number: "05",
        title: "Velocity Funnel Studio",
        subtitle: "High-Converting SaaS Landing & CRM",
        category: "Web Design",
        year: "2025",
        dateCreated: "Apr 2025",
        description:
          "End-to-end landing experience and automated lead pipeline built for rapid campaign testing and high conversion.",
        tags: ["GoHighLevel", "UI/UX", "CSS", "Figma"],
        link: "#velocity",
      },
    ],
  },
  {
    id: "graphics",
    catalog: "LVL-03",
    side: "SIDE C",
    rpm: 33,
    title: "Graphics",
    shortTitle: "Graphics",
    tagline: "Brand marks, posters, and tactile visual compositions.",
    cover: "/images/cover-graphics.jpg",
    labelTint: "#C90529",
    audio: "/audio/album3.mp3",
    tracks: [
      {
        number: "01",
        title: "Abstract Form Lab",
        subtitle: "Generative & Print Poster Series",
        category: "Posters",
        year: "2026",
        dateCreated: "Feb 2026",
        description:
          "An ongoing visual study exploring negative space, analog ink grain, and stark crimson focal balance.",
        tags: ["Photoshop", "Illustrator", "Print"],
      },
      {
        number: "02",
        title: "Apex Geometrics",
        subtitle: "Logo & Visual Identity System",
        category: "Branding",
        year: "2025",
        dateCreated: "Nov 2025",
        description:
          "Sharp modular monogram and visual identity built to scale effortlessly from favicon to large-format print.",
        tags: ["Illustrator", "Branding", "Vector"],
      },
      {
        number: "03",
        title: "Echo Session Posters",
        subtitle: "Music & Event Key Visuals",
        category: "Posters",
        year: "2025",
        dateCreated: "Aug 2025",
        description:
          "Limited-edition Swiss-inspired gig posters pairing bold grotesque layouts with textured monochrome imagery.",
        tags: ["Photoshop", "Typography", "Editorial"],
      },
      {
        number: "04",
        title: "Kino Type Studies",
        subtitle: "Display Lettering & Social Kit",
        category: "Social Media",
        year: "2025",
        dateCreated: "May 2025",
        description:
          "Experimental title frames and social visual kits crafted for independent film nights and creative drops.",
        tags: ["Photoshop", "Canva", "Lettering"],
      },
      {
        number: "05",
        title: "Cinco Streetwear Drop",
        subtitle: "Campaign Visuals & Merch Graphics",
        category: "Branding",
        year: "2024",
        dateCreated: "Dec 2024",
        description:
          "High-contrast editorial photography treatments, lookbook layouts, and apparel print graphics.",
        tags: ["Lightroom", "Photoshop", "Illustrator"],
      },
    ],
  },
  {
    id: "contact",
    catalog: "LVL-04",
    side: "SIDE D",
    rpm: 45,
    title: "Contact",
    shortTitle: "Contact",
    tagline: "Send a message, drop a brief, or start a collaboration.",
    cover: "/images/cover-contact.jpg",
    labelTint: "#E4062F",
    audio: "/audio/album4.mp3",
  },
];

export const ABOUT_INFO = {
  heading: "Lovel — Designer & Developer",
  bio: "I craft calm, purposeful visual identities and interactive web experiences. Inspired by analog print, film grain, and Swiss restraint, I focus on work that feels tactile, intentional, and unmistakably human.",
  facts: [
    { label: "Focus", value: "Web & Graphics" },
    { label: "Style", value: "Minimal · Analog" },
    { label: "Status", value: "Open for Work" },
  ],
  skills: [
    "Next.js",
    "TypeScript",
    "Tailwind CSS",
    "Framer Motion",
    "UI / UX",
    "Brand Identity",
    "Art Direction",
    "Logo Design",
  ],
};

export const CONTACT_INFO = {
  email: "lovelsiron.designs@gmail.com",
  availability: "Available for freelance projects & collaborations",
  socials: [
    { label: "LinkedIn", handle: "linkedin.com/in/lovellsiron", href: "https://www.linkedin.com/in/lovellsiron/" },
    { label: "Behance", handle: "behance.net/lovel_designs", href: "https://www.behance.net/lovel_designs" },
    { label: "Instagram", handle: "@lovelsirondesigns", href: "https://instagram.com" },
  ],
};
