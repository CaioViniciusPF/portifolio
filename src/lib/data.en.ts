import type { SiteData } from "@/types";
import { constellationLabels } from "./constellations";

export const siteDataEn: SiteData = {
  hero: {
    greeting: "Hi, my name is",
    name: "Caio Vinicius",
    role: "Full stack developer in the making and Computer Engineering student at UFC, in Fortaleza, Brazil.",
    cta: {
      primary: { label: "See projects", href: "#projects" },
      secondary: { label: "Get in touch", href: "#contact" },
    },
  },

  nav: [
    { label: "About", href: "#about" },
    { label: "Skills", href: "#skills" },
    { label: "Projects", href: "#projects" },
    { label: "Experience", href: "#experience" },
    { label: "Contact", href: "#contact" },
  ],

  resumeLabel: "Resume",

  settings: {
    title: "Settings",
    close: "Close settings",
    theme: { label: "Theme", light: "Light", dark: "Dark", system: "System" },
    motion: { label: "Motion", hint: "Animations and moving background" },
    comet: { label: "Comet cursor", hint: "The mouse leaves a trail of light" },
    intro: {
      label: "Opening",
      hint: "Play when the site loads",
    },
  },

  about: {
    title: "About me",
    photo: "/images/hero.jpeg",
    photoAlt: "Caio Vinicius smiling",
    sky: {
      label: "Map of the sky seen from Fortaleza",
      turn: "Turn the sky",
      note: "The map shows the sky over Fortaleza right now, with catalog stars in their real positions. The band of smaller dots draws the Milky Way.",
      compass: ["N", "E", "S", "W"],
      constellations: constellationLabels("en"),
    },
    paragraphs: [
      "Full stack developer in the making. Professionally, I build interfaces with React, Next.js and TypeScript; in my own projects, I build complete applications, from the database to deployment.",
      "I'm currently a Front-end Developer at UFC's SEATIC project, responsible for the screens of a system for a partner company, from design in Figma to implementation. Before that, at the Altlab laboratory, I integrated the WiseControl front-end with the back-end REST APIs, and I was Project Director at the GTI Junior Enterprise, leading deliveries for real clients.",
      "In my personal projects, the back-end is Python with FastAPI, SQLite and pytest. I also study GSAP and WebGL to deepen my knowledge of web animation. This site is the lab for that.",
    ],
    highlights: [
      { label: "Location", value: "Fortaleza, Brazil" },
      { label: "Education", value: "Computer Eng., UFC" },
      { label: "Experience", value: "~3 years" },
      { label: "Focus", value: "Full stack" },
    ],
  },

  skills: {
    title: "Skills",
    usedInLabel: "See what I used in each project",
    groups: [
      {
        category: "Back-end & data",
        skills: ["Node.js", "NestJS", "Python", "FastAPI", "PostgreSQL", "Supabase", "SQLite", "REST APIs", "pytest"],
      },
      {
        category: "Front-end",
        skills: ["React", "Next.js", "TypeScript", "JavaScript", "HTML5", "CSS3", "Tailwind CSS", "MUI", "GSAP", "Responsive Design"],
      },
      {
        category: "Mobile",
        skills: ["React Native", "Expo", "NativeWind"],
      },
      {
        category: "Tools",
        skills: ["Git", "GitHub", "Linux", "Figma", "WordPress", "PHP (basic)"],
      },
    ],
  },

  projects: {
    title: "Projects",
    codeLabel: "See the code on GitHub",
    viewSiteLabel: "Visit site",
    items: [
      {
        title: "Livo",
        shape: "mascot",
        description: "Migraine tracking app built by five UFC students. My part: the offline-first architecture, the database security audit and the design system.",
        tech: ["React Native", "Expo", "TypeScript", "Supabase"],
        context: "UFC, team of 5",
        image: {
          src: "/images/projects/livo.webp",
          alt: "Livo, the app mascot, meditating",
          width: 640,
          height: 640,
        },
        github: "github.com/MetodoLima/Livo-Enxaqueca",
      },
      {
        title: "telegram-monitor",
        shape: "screen",
        description: "Personal deal monitor for Telegram groups: keyword and price rules, bot alerts and a settings page. Runs at zero cost on an Oracle VM.",
        tech: ["Python", "FastAPI", "SQLite", "pytest", "Oracle Cloud"],
        context: "Personal",
        image: {
          src: "/images/projects/telegram-monitor.webp",
          alt: "telegram-monitor rules screen, with included and excluded terms and a price limit",
          width: 1100,
          height: 605,
        },
        github: "github.com/CaioViniciusPF/telegram-monitor",
      },
      {
        title: "WiseControl",
        shape: "dashboard",
        description: "Monitoring and control system built for UFC's Altlab laboratory. Interface built with Next.js, React and MUI, integrated with back-end REST APIs.",
        tech: ["Next.js", "React", "MUI", "TypeScript"],
        context: "Altlab, UFC",
        note: "The drawing is an illustration. The real screens are not public.",
      },
      {
        title: "Portfolio",
        shape: "planet",
        description: "This site. The same dots form my name, the sky over Fortaleza and each project. It is where I study web animation.",
        tech: ["Next.js", "TypeScript", "GSAP", "WebGL", "Tailwind CSS"],
        context: "Personal",
        github: "github.com/CaioViniciusPF/portifolio",
      },
    ],
  },

  experience: {
    title: "Experience",
    educationTitle: "Education",
    items: [
      {
        role: "Front-end Developer",
        company: "SEATIC Project, UFC",
        period: "Nov/2026 to Present",
        location: "Fortaleza, Brazil",
        description: [
          "Responsible for the screens of a system built by the lab for a partner company.",
          "Interface design in Figma and front-end implementation based on it.",
          "Teamwork with the requirements and development areas, in contact with the client's legacy system.",
        ],
        tech: ["Figma", "Git", "GitLab"],
      },
      {
        role: "Front-end Developer",
        company: "Altlab, UFC",
        period: "Aug/2025 to May/2026",
        location: "Fortaleza, Brazil (Remote)",
        description: [
          "Development of the WiseControl system with Next.js, React and MUI.",
          "Integration with REST APIs to consume and display back-end data.",
          "Building responsive interfaces focused on usability and best practices.",
        ],
        tech: ["Next.js", "React", "MUI", "TypeScript", "Git"],
      },
      {
        role: "Project Director",
        company: "GTI Junior Enterprise",
        period: "Jan/2024 to Aug/2025",
        location: "Fortaleza, Brazil (Hybrid)",
        description: [
          "Led the projects department at a web development company focused on front-end.",
          "Built responsive applications and landing pages with React, Next.js and Tailwind.",
          "Managed team, deadlines and processes for real clients.",
        ],
        tech: ["React", "Next.js", "Tailwind CSS", "JavaScript", "Git"],
      },
      {
        role: "Front-end Intern",
        company: "Midiat",
        period: "Jun/2022 to Feb/2023",
        location: "Fortaleza, Brazil (On-site)",
        description: [
          "Developed web projects with WordPress, HTML, CSS and JavaScript.",
          "Maintained the internal system built with PHP.",
        ],
        tech: ["WordPress", "HTML", "CSS", "JavaScript", "PHP"],
      },
    ],
  },

  education: [
    {
      degree: "Computer Engineering",
      institution: "Federal University of Ceará (UFC)",
      period: "2023 to 2028 (expected)",
    },
  ],

  contact: {
    ctaHeadline: "Let's talk.",
    description: "Open to opportunities, collaborations and conversations. Feel free to reach out.",
    email: "freirescaiovini@gmail.com",
    emailLabel: "Email",
    github: "github.com/CaioViniciusPF",
    linkedin: "linkedin.com/in/caiovinicius-dev",
    location: "Fortaleza, Brazil",
    locationLabel: "Location",
    form: {
      title: "Send a message",
      fields: {
        name: { label: "Name", placeholder: "Your name" },
        email: { label: "Email", placeholder: "you@company.com" },
        message: {
          label: "Message",
          placeholder: "Tell me about the opportunity or leave a message...",
        },
      },
      submit: "Send message",
      sending: "Sending...",
      sent: "Sent",
      success: "Message sent! I'll reply soon.",
      error: "Couldn't send the message. Try again or email me directly.",
    },
  },
};
