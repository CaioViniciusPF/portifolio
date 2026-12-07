import type { SiteData } from "@/types";

export const siteDataEn: SiteData = {
  hero: {
    greeting: "Hi, my name is",
    name: "Caio Vinicius",
    roles: [
      "I'm a full stack developer in the making and computer engineering student at UFC - Federal University of Ceará.",
    ],
    bio: "Full stack developer in the making, with professional front-end experience in React, Next.js and TypeScript. Front-end Developer at the SEATIC project/UFC, previously at Altlab/UFC and the GTI Junior Enterprise.",
    photo: "/images/hero.jpeg",
    scrollLabel: "scroll",
    cta: {
      primary: { label: "See experience", href: "#experience" },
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

  about: {
    eyebrow: "about me",
    title: "About me",
    paragraphs: [
      "Full stack developer in the making. Professionally, I build interfaces with React, Next.js and TypeScript; in my own projects, I build complete applications, from the database to deployment.",
      "I'm currently a Front-end Developer at UFC's SEATIC project, responsible for the screens of a system for a partner company, from design in Figma to implementation. Before that, at the Altlab laboratory, I integrated the WiseControl front-end with the back-end REST APIs, and I was Project Director at the GTI Junior Enterprise, leading deliveries for real clients.",
      "In my personal projects, the back-end is Python with FastAPI, SQLite and pytest. I also study GSAP and Three.js to deepen my knowledge of web animation. This site is the lab for that.",
    ],
    highlights: [
      { label: "Location", value: "Fortaleza, Brazil" },
      { label: "Education", value: "Computer Eng., UFC" },
      { label: "Experience", value: "~3 years" },
      { label: "Focus", value: "Full stack" },
    ],
  },

  skills: {
    eyebrow: "skills",
    title: "Skills",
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
    eyebrow: "projects",
    title: "Projects",
    viewSiteLabel: "Visit site",
    items: [
      {
        title: "Livo",
        description: "Migraine tracking app built by five UFC students. My part: the offline-first architecture, the database security audit and the design system.",
        tech: ["React Native", "Expo", "TypeScript", "Supabase"],
        context: "UFC, team of 5",
        github: "github.com/MetodoLima/Livo-Enxaqueca",
      },
      {
        title: "telegram-monitor",
        description: "Personal deal monitor for Telegram groups: keyword and price rules, bot alerts and a settings page. Runs at zero cost on an Oracle VM.",
        tech: ["Python", "FastAPI", "SQLite", "pytest", "Oracle Cloud"],
        context: "Personal",
        image: "/images/projects/telegram-monitor.png",
        github: "github.com/CaioViniciusPF/telegram-monitor",
      },
      {
        title: "WiseControl",
        description: "Monitoring and control system built for UFC's Altlab laboratory. Interface built with Next.js, React and MUI, integrated with back-end REST APIs.",
        tech: ["Next.js", "React", "MUI", "TypeScript"],
        context: "Altlab, UFC",
      },
      {
        title: "Portfolio",
        description: "This site: personal portfolio and GSAP study playground. Each section explores a different feature of the library.",
        tech: ["Next.js", "GSAP", "TypeScript", "Tailwind CSS"],
        context: "Personal",
        github: "github.com/CaioViniciusPF/portfolio",
      },
    ],
  },

  experience: {
    eyebrow: "experience",
    title: "Experience",
    educationTitle: "Education",
    items: [
      {
        role: "Front-end Developer",
        company: "SEATIC Project, UFC",
        period: "Nov/2026 – Present",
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
        period: "Aug/2025 – May/2026",
        location: "Fortaleza, Brazil · Remote",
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
        period: "Jan/2024 – Aug/2025",
        location: "Fortaleza, Brazil · Hybrid",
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
        period: "Jun/2022 – Feb/2023",
        location: "Fortaleza, Brazil · On-site",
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
      period: "2023 – 2028 (expected)",
    },
  ],

  contact: {
    eyebrow: "contact",
    title: "Contact",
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
      success: "Message sent! I'll reply soon.",
      error: "Couldn't send the message. Try again or email me directly.",
    },
  },
};
