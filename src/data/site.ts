// Everything a client reads that is likely to change: contacts, packages, quotes, questions.

export const contact = {
  email: "support@cybirx.com",
  phone: "+966 57 057 5269",
  phoneHref: "tel:+966570575269",
  whatsapp: "https://wa.me/966570575269",
};

export const socials = [
  { name: "X", href: "https://x.com/Cybirx" },
  { name: "Instagram", href: "https://www.instagram.com/cybirx/" },
  { name: "YouTube", href: "https://www.youtube.com/@Cybirx" },
  { name: "Facebook", href: "https://www.facebook.com/Cybirx" },
];

export const nav = [
  { name: "Packages", href: "/#packages" },
  { name: "Clients", href: "/#clients" },
  { name: "How it works", href: "/#how-it-works" },
  { name: "Questions", href: "/#questions" },
];

export type Tier = "store" | "business";

export const tiers: { id: Tier; name: string; note: string }[] = [
  { id: "store", name: "Store", note: "Standard projects" },
  { id: "business", name: "Business", note: "Big projects" },
];

export interface Package {
  id: string;
  name: string;
  summary: string;
  price: Record<Tier, number>;
  popular?: boolean;
  features: string[];
}

export const packages: Package[] = [
  {
    id: "website",
    name: "Website",
    summary: "Launch-ready websites for modern businesses",
    price: { store: 4999, business: 9999 },
    features: [
      "Custom website design and development",
      "Professional admin dashboard (control panel)",
      "Secure and scalable database integration",
      "Responsive design for all devices",
      "SEO-optimized structure and performance",
      "Domain & hosting deployment assistance",
      "Contact forms and user management system",
      "Performance and security optimization",
    ],
  },
  {
    id: "website-apps",
    name: "Website & Apps",
    summary: "Complete web and app solutions for scale",
    price: { store: 12999, business: 31999 },
    popular: true,
    features: [
      "Custom website or mobile application development",
      "Professional admin dashboard (control panel)",
      "Secure and scalable database architecture",
      "Optimized performance and fast loading",
      "User authentication and security system",
      "Deployment and full system setup",
      "API integration and backend infrastructure",
      "Responsive design for all devices",
    ],
  },
  {
    id: "apps",
    name: "Apps (iOS, Android)",
    summary: "High-performance mobile apps built to scale",
    price: { store: 9999, business: 24999 },
    features: [
      "Native or cross-platform mobile application",
      "Professional admin dashboard to manage the app",
      "Secure backend and database system",
      "User authentication and account management",
      "Push notifications system",
      "API integration and backend services",
      "Performance optimization for mobile devices",
      "App Store & Google Play publishing support",
    ],
  },
];

// Included in all three packages.
export const everyPackage = [
  "12-month technical warranty and support",
  "Up to 6 feature additions after delivery",
];

export const formatPrice = (n: number) => `$${n.toLocaleString("en-US")}`;

export const quotes = [
  {
    company: "Rodi",
    logo: "/clients/rodi.svg",
    name: "Bader",
    role: "CEO of Rodi",
    text: "Cybirx simplified our software development. Quick delivery, scalable solutions, and a clean interface — just perfect for our business.",
  },
  {
    company: "Bzaar",
    logo: "/clients/bzaar.svg",
    name: "Abd Alaziz",
    role: "CFO of Bzaar",
    text: "Cybirx streamlined our operations and accelerated delivery. Their scalable solutions and intuitive platform have improved our financial efficiency and supported smarter decision-making.",
  },
  {
    company: "Taweeth",
    logo: "/clients/taweeth.svg",
    name: "Rashed",
    role: "CEO of Taweeth",
    text: "Cybirx transformed the way we build software. Fast deployment, scalable architecture, and a sleek interface empower our teams and drive our business forward.",
  },
];

export const steps = [
  {
    name: "Fill out the form",
    text: "Provide a few details about your project so we can deliver the right solution for you.",
  },
  {
    name: "Have a meeting with us",
    text: "We discuss your project together, explore the best solutions and agree on a timeline.",
  },
  {
    name: "We build and deliver",
    text: "We develop your project with precision and deliver it ready to use.",
  },
];

export const reasons = [
  { name: "Security", text: "Secure sign-in, encrypted data and protected databases in every project." },
  { name: "Speed", text: "Pages and actions that respond without a wait." },
  { name: "Nearby databases", text: "Your data is hosted near your users, so it loads faster for them." },
  { name: "Delivery", text: "A clear timeline before we start, and a finished product at the end of it." },
];

export const questions = [
  {
    q: "What is Cybirx?",
    a: "Cybirx is a software development company that builds custom websites, mobile applications, and powerful database systems. We provide complete digital solutions, from idea and development to deployment, along with a professional control panel that gives you full control over your platform.",
  },
  {
    q: "Will my app or website be secure?",
    a: "Yes. Security is a core part of every project we build. We implement modern security practices including secure authentication, encrypted data transmission, protected databases, and regular system updates to ensure your application and user data remain safe and reliable.",
  },
  {
    q: "How will I receive payments inside my app or website?",
    a: "Your app or website can be integrated with secure payment gateways that allow your customers to pay using credit cards, digital wallets, or other supported methods. All payments are processed through trusted providers, and the funds are transferred directly to your connected business account.",
  },
  {
    q: "How long does it take to build an app or website?",
    a: "The development time depends on the size and complexity of the project. A standard website usually takes a few weeks, while a full mobile application or advanced platform may take several weeks to a few months. We always provide a clear timeline before starting the project.",
  },
  {
    q: "Can I pay the agreed amount in installments?",
    a: "Yes. We offer flexible payment plans where the total project cost can be divided into installments. Typically, payments are structured across key project stages such as project start, development progress, and final delivery.",
  },
  {
    q: "Can I update my app in the future?",
    a: "Yes. Your application can always be updated and improved over time. We also provide a 12-month warranty that includes support and maintenance, along with up to 6 feature additions after delivery. Additional updates or new features can be developed whenever you need them.",
  },
  {
    q: "Will I get 100% ownership of my app or website?",
    a: "Yes. Once the project is completed and delivered, you will have full ownership of your application or website, including the system and its database. This means you have complete control over your platform and how it is used or managed.",
  },
  {
    q: "How can I contact support?",
    a: "Our support team is available 24/7. Reach out on WhatsApp or by email for any assistance.",
  },
];
