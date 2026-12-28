export type RecordId = "web" | "graphics" | "about" | "contact";

export interface TrackItem {
  number: string;
  title: string;
  subtitle: string;
  year: string;
  description: string;
  tags: string[];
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
        title: "Aurum & Co",
        subtitle: "Brand Website & Editorial Store",
        year: "2026",
        description:
          "A restrained commerce experience balancing bold typography, smooth product reveals, and fast Next.js rendering.",
        tags: ["Next.js", "TypeScript", "Motion"],
        link: "#aurum",
      },
      {
        number: "02",
        title: "Pulse Care UI/UX",
        subtitle: "Medical Dashboard & Design System",
        year: "2025",
        description:
          "Calm, high-clarity clinical interface system designed to reduce cognitive load across scheduling and patient records.",
        tags: ["UI/UX", "Design System", "React"],
        link: "#pulse",
      },
      {
        number: "03",
        title: "Mono Journal",
        subtitle: "Interactive Publishing Platform",
        year: "2025",
        description:
          "Grid-driven digital publication with tactile page transitions, dark/light optics, and custom reading controls.",
        tags: ["Web Design", "Tailwind", "CMS"],
        link: "#mono",
      },
      {
        number: "04",
        title: "Turntable Portfolio",
        subtitle: "Creative Direction & Frontend",
        year: "2026",
        description:
          "This very vinyl listening room—single-viewport storytelling inspired by analog sleeves and studio hardware.",
        tags: ["Concept", "Framer Motion", "Next.js"],
        link: "#turntable",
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
        subtitle: "Generative & Print Series",
        year: "2026",
        description:
          "An ongoing visual study exploring negative space, analog ink grain, and stark crimson focal balance.",
        tags: ["Art Direction", "Print", "Poster"],
      },
      {
        number: "02",
        title: "Apex Geometrics",
        subtitle: "Logo & Identity System",
        year: "2025",
        description:
          "Sharp modular monogram and visual identity built to scale effortlessly from favicon to large-format print.",
        tags: ["Logo", "Branding", "Vector"],
      },
      {
        number: "03",
        title: "Echo Session Posters",
        subtitle: "Music & Event Key Visuals",
        year: "2025",
        description:
          "Limited-edition Swiss-inspired gig posters pairing bold grotesque layouts with textured monochrome imagery.",
        tags: ["Typography", "Editorial", "Riso"],
      },
      {
        number: "04",
        title: "Kino Type Studies",
        subtitle: "Motion & Display Lettering",
        year: "2024",
        description:
          "Experimental title frames and social visual kits crafted for independent film nights and creative drops.",
        tags: ["Lettering", "Social Kit", "Identity"],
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
