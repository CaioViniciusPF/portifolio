import type { SiteData } from "@/types";
import { constellationLabels } from "./constellations";

export const siteData: SiteData = {
  hero: {
    greeting: "Olá, me chamo",
    name: "Caio Vinicius",
    role: "Desenvolvedor full stack em formação e estudante de Engenharia de Computação na UFC, em Fortaleza.",
    cta: {
      primary: { label: "Ver projetos", href: "#projects" },
      secondary: { label: "Fale comigo", href: "#contact" },
    },
  },

  nav: [
    { label: "Sobre", href: "#about" },
    { label: "Habilidades", href: "#skills" },
    { label: "Projetos", href: "#projects" },
    { label: "Experiência", href: "#experience" },
    { label: "Contato", href: "#contact" },
  ],

  resumeLabel: "Currículo",

  settings: {
    title: "Configurações",
    close: "Fechar configurações",
    theme: { label: "Tema", light: "Claro", dark: "Escuro", system: "Sistema" },
    motion: { label: "Movimento", hint: "Animações e fundo em movimento" },
    comet: { label: "Cursor de cometa", hint: "O mouse deixa um rastro de luz" },
    intro: {
      label: "Abertura",
      hint: "Tocar ao entrar no site",
    },
  },

  about: {
    title: "Sobre mim",
    photo: "/images/hero.jpeg",
    photoAlt: "Caio Vinicius sorrindo",
    sky: {
      label: "Mapa do céu visto de Fortaleza",
      turn: "Gire o céu",
      note: "O mapa mostra o céu sobre Fortaleza agora, com estrelas de catálogo nas posições reais. A faixa de pontos menores desenha a Via Láctea.",
      compass: ["N", "L", "S", "O"],
      constellations: constellationLabels("pt"),
    },
    paragraphs: [
      "Desenvolvedor full stack em formação. Profissionalmente, construo interfaces com React, Next.js e TypeScript; nos meus projetos, desenvolvo aplicações completas, do banco de dados ao deploy.",
      "Hoje sou bolsista no projeto SEATIC da UFC, responsável pelas telas de um sistema para uma empresa parceira, do design no Figma à implementação. Antes, no laboratório Altlab, integrei o front-end do sistema WiseControl às APIs REST do back-end, e fui Diretor de Projetos na Empresa Júnior GTI, liderando entregas para clientes reais.",
      "Nos projetos pessoais, o back-end é em Python com FastAPI, SQLite e pytest. E estudo GSAP e WebGL para aprofundar animações web. Este site é o laboratório disso.",
    ],
    highlights: [
      { label: "Localização", value: "Fortaleza, CE" },
      { label: "Formação", value: "Eng. Computação, UFC" },
      { label: "Experiência", value: "~3 anos" },
      { label: "Foco", value: "Full stack" },
    ],
  },

  skills: {
    title: "Habilidades",
    usedInLabel: "Veja o que usei em cada projeto",
    groups: [
      {
        category: "Back-end e dados",
        skills: ["Node.js", "NestJS", "Python", "FastAPI", "PostgreSQL", "Supabase", "SQLite", "APIs REST", "pytest"],
      },
      {
        category: "Front-end",
        skills: ["React", "Next.js", "TypeScript", "JavaScript", "HTML5", "CSS3", "Tailwind CSS", "MUI", "GSAP", "Design Responsivo"],
      },
      {
        category: "Mobile",
        skills: ["React Native", "Expo", "NativeWind"],
      },
      {
        category: "Ferramentas",
        skills: ["Git", "GitHub", "Linux", "Figma", "WordPress", "PHP (básico)"],
      },
    ],
  },

  projects: {
    title: "Projetos",
    codeLabel: "Ver o código no GitHub",
    viewSiteLabel: "Ver site",
    items: [
      {
        title: "Livo",
        shape: "mascot",
        description: "App de registro de crises de enxaqueca, feito por cinco estudantes da UFC. Minha parte: arquitetura offline-first, auditoria de segurança do banco e o design system.",
        tech: ["React Native", "Expo", "TypeScript", "Supabase"],
        context: "UFC, equipe de 5",
        image: {
          src: "/images/projects/livo.webp",
          alt: "Livo, o mascote do aplicativo, meditando",
          width: 640,
          height: 640,
        },
        github: "github.com/MetodoLima/Livo-Enxaqueca",
      },
      {
        title: "telegram-monitor",
        shape: "screen",
        description: "Monitor pessoal de promoções em grupos do Telegram: regras por palavra-chave e preço, alerta por bot e tela de configuração. Roda a custo zero numa VM da Oracle.",
        tech: ["Python", "FastAPI", "SQLite", "pytest", "Oracle Cloud"],
        context: "Pessoal",
        image: {
          src: "/images/projects/telegram-monitor.webp",
          alt: "Tela de regras do telegram-monitor, com termos de inclusão, exclusão e preço máximo",
          width: 1100,
          height: 605,
        },
        github: "github.com/CaioViniciusPF/telegram-monitor",
      },
      {
        title: "WiseControl",
        shape: "dashboard",
        description: "Sistema de monitoramento e controle desenvolvido para o laboratório Altlab da UFC. Interface com Next.js, React e MUI integrada a APIs REST do back-end.",
        tech: ["Next.js", "React", "MUI", "TypeScript"],
        context: "Altlab, UFC",
        note: "O desenho é uma ilustração. As telas reais não são públicas.",
      },
      {
        title: "Portfólio",
        shape: "planet",
        description: "Este site. Os mesmos pontos formam meu nome, o céu de Fortaleza e cada projeto. É onde estudo animação para a web.",
        tech: ["Next.js", "TypeScript", "GSAP", "WebGL", "Tailwind CSS"],
        context: "Pessoal",
        github: "github.com/CaioViniciusPF/portifolio",
      },
    ],
  },

  experience: {
    title: "Experiência",
    educationTitle: "Formação",
    items: [
      {
        role: "Desenvolvedor Front-end",
        company: "Projeto SEATIC, UFC",
        period: "Nov/2026 a Atual",
        location: "Fortaleza, CE",
        description: [
          "Responsável pelas telas de um sistema desenvolvido pelo laboratório para uma empresa parceira.",
          "Design das interfaces no Figma e implementação do front-end a partir delas.",
          "Trabalho em equipe com as áreas de requisitos e desenvolvimento, em contato com o sistema legado do cliente.",
        ],
        tech: ["Figma", "Git", "GitLab"],
      },
      {
        role: "Desenvolvedor Front-end",
        company: "Altlab, UFC",
        period: "Ago/2025 a Mai/2026",
        location: "Fortaleza, CE (Remoto)",
        description: [
          "Desenvolvimento do sistema WiseControl com Next.js, React e MUI.",
          "Integração com APIs REST para consumo e exibição de dados do back-end.",
          "Construção de interfaces responsivas com foco em usabilidade e boas práticas.",
        ],
        tech: ["Next.js", "React", "MUI", "TypeScript", "Git"],
      },
      {
        role: "Diretor de Projetos",
        company: "Empresa Júnior GTI",
        period: "Jan/2024 a Ago/2025",
        location: "Fortaleza, CE (Híbrido)",
        description: [
          "Liderança do setor de projetos em empresa de desenvolvimento web com foco em front-end.",
          "Desenvolvimento de aplicações e landing pages responsivas com React, Next.js e Tailwind.",
          "Gestão de equipe, prazos e processos para clientes reais.",
        ],
        tech: ["React", "Next.js", "Tailwind CSS", "JavaScript", "Git"],
      },
      {
        role: "Estagiário Front-end",
        company: "Midiat",
        period: "Jun/2022 a Fev/2023",
        location: "Fortaleza, CE (Presencial)",
        description: [
          "Desenvolvimento de projetos web com WordPress, HTML, CSS e JavaScript.",
          "Manutenção do sistema interno com PHP.",
        ],
        tech: ["WordPress", "HTML", "CSS", "JavaScript", "PHP"],
      },
    ],
  },

  education: [
    {
      degree: "Engenharia de Computação",
      institution: "Universidade Federal do Ceará (UFC)",
      period: "2023 a 2028 (previsão)",
    },
  ],

  contact: {
    ctaHeadline: "Vamos conversar.",
    description: "Aberto a oportunidades, colaborações e conversas. Pode mandar mensagem.",
    email: "freirescaiovini@gmail.com",
    emailLabel: "Email",
    github: "github.com/CaioViniciusPF",
    linkedin: "linkedin.com/in/caiovinicius-dev",
    location: "Fortaleza, CE",
    locationLabel: "Localização",
    form: {
      title: "Envie uma mensagem",
      fields: {
        name: { label: "Nome", placeholder: "Seu nome" },
        email: { label: "Email", placeholder: "voce@empresa.com" },
        message: {
          label: "Mensagem",
          placeholder: "Conte sobre a oportunidade ou deixe sua mensagem...",
        },
      },
      submit: "Enviar mensagem",
      sending: "Enviando...",
      sent: "Enviada",
      success: "Mensagem enviada! Respondo em breve.",
      error: "Não foi possível enviar. Tente novamente ou use o email direto.",
    },
  },
};
