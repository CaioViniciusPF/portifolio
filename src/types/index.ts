export interface HeroData {
  greeting: string;
  name: string;
  role: string;
  cta: {
    primary: { label: string; href: string };
    secondary: { label: string; href: string };
  };
}

export interface NavLink {
  label: string;
  href: string;
}

export interface ConstellationLabel {
  name: string;
  ra: number;
  dec: number;
}

export interface SkyContent {
  label: string;
  turn: string;
  note: string;
  // Norte, leste, sul e oeste, nessa ordem.
  compass: [string, string, string, string];
  constellations: ConstellationLabel[];
}

export interface AboutData {
  title: string;
  photo: string;
  photoAlt: string;
  sky: SkyContent;
  paragraphs: string[];
  highlights: { label: string; value: string }[];
}

export interface SkillGroup {
  category: string;
  skills: string[];
}

export interface SkillsData {
  title: string;
  usedInLabel: string;
  groups: SkillGroup[];
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  location: string;
  description: string[];
  tech: string[];
}

export interface ExperienceData {
  title: string;
  educationTitle: string;
  items: ExperienceItem[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
}

export interface ContactFormField {
  label: string;
  placeholder: string;
}

export interface ContactFormContent {
  title: string;
  fields: {
    name: ContactFormField;
    email: ContactFormField;
    message: ContactFormField;
  };
  submit: string;
  sending: string;
  sent: string;
  success: string;
  error: string;
}

export interface ContactData {
  ctaHeadline: string;
  description: string;
  email: string;
  emailLabel: string;
  github: string;
  linkedin: string;
  location: string;
  locationLabel: string;
  form: ContactFormContent;
}

export interface ProjectItem {
  title: string;
  // Forma que os pontos assumem ao chegar no projeto (ver components/atlas/shapes.ts).
  shape: "mascot" | "screen" | "dashboard" | "planet";
  description: string;
  tech: string[];
  context: string;
  image?: { src: string; alt: string; width: number; height: number };
  note?: string;
  link?: string;
  github?: string;
}

export interface ProjectsData {
  title: string;
  codeLabel: string;
  viewSiteLabel: string;
  items: ProjectItem[];
}

export type Locale = "pt" | "en";

export interface SettingsContent {
  title: string;
  close: string;
  theme: { label: string; light: string; dark: string; system: string };
  motion: { label: string; hint: string };
  comet: { label: string; hint: string };
  intro: { label: string; hint: string };
}

export interface SiteData {
  hero: HeroData;
  nav: NavLink[];
  resumeLabel: string;
  settings: SettingsContent;
  about: AboutData;
  skills: SkillsData;
  projects: ProjectsData;
  experience: ExperienceData;
  education: EducationItem[];
  contact: ContactData;
}
