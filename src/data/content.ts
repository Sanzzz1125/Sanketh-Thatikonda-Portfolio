// All copy and data for the site. Edit here to update content without
// touching layout. Images live in /public/projects.

export interface ProjectLink {
    label: string;
    href: string;
}

export interface Project {
    id: string;
    title: string;
    kind: string;
    tagline: string;
    description: string;
    stats: { value: string; label: string }[];
    tech: string[];
    links: ProjectLink[];
    /** Screenshot shown in WebGL. Omit when the project uses a live demo or no visual. */
    image?: string;
    imageAlt?: string;
    /** Optional second shot, shown smaller and overlapping the main one. */
    detail?: string;
    detailAlt?: string;
    /** Width / height of the main media frame (default 16/10). */
    aspect?: number;
    /** An interactive recreation of the product instead of a screenshot. */
    demo?: "spinvert" | "notchly";
    /** Brand tint: drives the background glow while the project is on screen. */
    color: string;
}

export const PROJECTS: Project[] = [
    {
        id: "biomvira",
        title: "Biomvira",
        kind: "Capstone · AI + Full stack",
        tagline: "From blood insights to better bites.",
        description:
            "Upload an Indian lab report. Biomvira reads it, explains every result, and plans a day or a week of home meals that fit your diet, allergies, region and language.",
        stats: [
            { value: "61", label: "blood tests understood" },
            { value: "276", label: "Indian home dishes" },
            { value: "884", label: "backend tests" },
        ],
        tech: ["Python", "FastAPI", "React 19", "TypeScript", "OR-Tools", "PostgreSQL"],
        links: [{ label: "Live", href: "https://www.biomvira.live/" }],
        image: "/projects/biomvira-live.jpg",
        imageAlt: "Biomvira home page: from blood insights to better bites",
        detail: "/projects/biomvira-plan.jpg",
        detailAlt: "Three one-day diet plan options built from a lab report",
        color: "#2fbf8f",
    },
    {
        id: "syncleetx",
        title: "SyncLeetX",
        kind: "Chrome extension · Live on Web Store",
        tagline: "Solve the problem. Your sheet ticks itself.",
        description:
            "Tracks every accepted LeetCode and GFG solution, ticks it off in the DSA sheet you follow, keeps your streak, and backs your code up to your own GitHub repo.",
        stats: [
            { value: "4", label: "DSA sheets built in" },
            { value: "28", label: "patterns with templates" },
            { value: "0", label: "servers, all local" },
        ],
        tech: ["JavaScript", "Manifest V3", "GitHub Git Data API", "LeetCode GraphQL", "Chrome Storage"],
        links: [
            {
                label: "Web Store",
                href: "https://chromewebstore.google.com/detail/syncleetx/dcnjkjgbpogajgdcbafclhmgeobkjlan",
            },
            { label: "Website", href: "https://syncleetx.netlify.app/" },
            { label: "Synced repo", href: "https://github.com/Sanzzz1125/CodeSync" },
        ],
        image: "/projects/syncleetx-site.jpg",
        imageAlt: "SyncLeetX website: solve the problem, your sheet ticks itself",
        detail: "/projects/syncleetx-today.webp",
        detailAlt: "SyncLeetX Today view with streak and revision queue",
        color: "#ffb938",
    },
    {
        id: "fullstack-compass",
        title: "FullStack Compass",
        kind: "Learning platform · MERN",
        tagline: "From zero to full-stack engineer.",
        description:
            "A MERN learning platform covering every layer of the modern web stack, with deep-dive content, practice games, curated resources and full app-clone blueprints.",
        stats: [
            { value: "13", label: "technologies covered" },
            { value: "20+", label: "practice games" },
            { value: "10+", label: "clone blueprints" },
        ],
        tech: ["React", "Vite", "Node.js", "Express", "MongoDB", "React Router"],
        links: [
            { label: "Live", href: "https://www.fullstackcompass.in/" },
            { label: "Code", href: "https://github.com/Sanzzz1125/fullStackCompass" },
        ],
        image: "/projects/fsc-home.jpg",
        imageAlt: "FullStack Compass home page: from zero to full-stack engineer",
        color: "#19e6a7",
    },
    {
        id: "spinvert",
        title: "Spinvert",
        kind: "Desktop app · Rust + Tauri",
        tagline: "Drop a file on the circle. Aim. Let go. Converted.",
        description:
            "An offline file converter that lives on your desktop as a single glass circle. Photos, PDFs, Office files, video, audio, speech and AI tools, in one gesture.",
        stats: [
            { value: "38 MB", label: "installer" },
            { value: "100%", label: "offline" },
            { value: "99", label: "speech languages" },
        ],
        tech: ["Rust", "Tauri 2", "React 19", "TypeScript", "FFmpeg", "whisper.cpp"],
        links: [
            { label: "Code", href: "https://github.com/Sanzzz1125/SpinVert" },
            { label: "Download", href: "https://github.com/Sanzzz1125/SpinVert/releases/latest" },
        ],
        demo: "spinvert",
        color: "#8b6cff",
    },
    {
        id: "notchly",
        title: "Notchly",
        kind: "macOS app · Swift",
        tagline: "A control centre in your MacBook’s notch.",
        description:
            "Music with synced lyrics, calendar, a file shelf with AirDrop, clipboard history, timers and quick toggles, one hover away. Free, open source, no tracking.",
        stats: [
            { value: "12", label: "themes, incl. Liquid Glass" },
            { value: "6", label: "motion styles" },
            { value: "0", label: "accounts or tracking" },
        ],
        tech: ["Swift", "SwiftUI", "AppKit", "EventKit", "Spotify Web API"],
        links: [{ label: "Code", href: "https://github.com/Sanzzz1125/Notchly" }],
        demo: "notchly",
        color: "#ff5f8f",
    },
    {
        id: "campus-reporting",
        title: "Campus Reporting",
        kind: "Role-based system · MERN",
        tagline: "Report. Track. Resolve.",
        description:
            "Complaint management with four dashboards (student, faculty, worker, admin), JWT auth and MongoDB Atlas, deployed live on Render.",
        stats: [],
        tech: ["React", "Node.js", "Express", "MongoDB", "JWT"],
        links: [
            { label: "Live", href: "https://campus-frontend-7ue1.onrender.com/" },
            { label: "Code", href: "https://github.com/Sanzzz1125/Campus-Reporting-System" },
        ],
        color: "#6a4bff",
    },
    {
        id: "job-tracker",
        title: "Job Tracker Pro",
        kind: "Java backend · MVC",
        tagline: "Every application, one dashboard.",
        description:
            "Job application tracker with a CRUD dashboard, admin analytics and a clean MVC architecture on Java Servlets and MySQL.",
        stats: [],
        tech: ["Java Servlets", "JDBC", "MySQL", "MVC"],
        links: [{ label: "Code", href: "https://github.com/Sanzzz1125/JobTrackerPro" }],
        color: "#4c8dff",
    },
];

/** Projects shown as their own full panel; the rest share the last panel. */
export const HEADLINE_PROJECTS = PROJECTS.slice(0, 5);
export const PAIRED_PROJECTS = PROJECTS.slice(5);

/** About: who you are, not what you built (the work section does that). */
export const ABOUT =
    "I’m Sanketh, a developer who can’t leave everyday friction alone. Most of what I build starts as a small annoyance in my own day, and I keep going until it disappears. I care about software that respects people: fast, private by default, and made for whoever is actually using it, in their own language. Away from projects, I’m usually deep in a DSA problem, or obsessing over the small details that make an interface feel alive.";

export const SKILLS: { group: string; items: string[] }[] = [
    {
        group: "Frontend",
        items: ["React", "TypeScript", "JavaScript", "Next.js", "Three.js / R3F", "GSAP", "Tailwind", "HTML & CSS"],
    },
    {
        group: "Backend",
        items: ["Node.js", "Express", "NestJS", "FastAPI", "Spring Boot", "Hibernate", "Java Servlets", "REST & JWT"],
    },
    {
        group: "Data",
        items: ["MongoDB", "PostgreSQL", "MySQL", "Redis", "Oracle", "OR-Tools"],
    },
    {
        group: "Native & languages",
        items: ["Rust · Tauri", "Swift", "Chrome Extensions", "Python", "Java", "C / C++"],
    },
];

export const MARQUEE_WORDS = [
    "React",
    "Rust",
    "FastAPI",
    "Swift",
    "Three.js",
    "Spring Boot",
    "MongoDB",
    "TypeScript",
    "Chrome MV3",
    "PostgreSQL",
    "Tauri",
];

export const EXPERIENCE = [
    {
        org: "Alassa Technology Solutions",
        role: "AI Intern",
        period: "Jun 2026 — Jul 2026",
        details: [
            "Engineered core feature updates and resolved critical bugs for an AI-driven viva and mock interview platform.",
            "Optimized authentication, scheduling workflows and voice-agent functionality across Next.js, NestJS, FastAPI and Redis.",
        ],
    },
    {
        org: "EduSkills Academy",
        role: "Java Full Stack Intern",
        period: "Dec 2025 — Mar 2026",
        details: [
            "Full stack development with Spring Boot and Hibernate on enterprise-grade backend systems.",
            "Built scalable REST APIs and responsive UI components across a 3-month engagement.",
        ],
    },
    {
        org: "SR University, Warangal",
        role: "B.Tech, Computer Science · 9.57 CGPA",
        period: "2023 — 2027",
        details: [
            "Core: Data Structures, Operating Systems, DBMS, Design & Analysis of Algorithms.",
            "Before that: Sri Chaitanya Junior College, Intermediate (MPC), 9.45 CGPA.",
        ],
    },
];

export const STATS = [
    { value: "9.57", label: "CGPA" },
    { value: "400+", label: "LeetCode problems solved" },
    { value: "07", label: "products shipped" },
    { value: "02", label: "internships" },
];

/** Served from /public under its real name so downloads are named properly. */
export const RESUME_URL = "/Sanketh_Thatikonda_Resume.pdf";

export const CONTACT = {
    email: "sanketh.thatikonda@gmail.com",
    phone: "+91 9573530101",
    github: "https://github.com/Sanzzz1125",
    linkedin: "https://www.linkedin.com/in/sanketh-thatikonda-428197286/",
};

export const NAV_ITEMS = [
    { id: "work", label: "Work" },
    { id: "about", label: "About" },
    { id: "experience", label: "Experience" },
    { id: "contact", label: "Contact" },
] as const;
