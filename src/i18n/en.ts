import type { PackageId, Tier } from "../data/site";

const en = {
  meta: {
    home: {
      title: "Cybirx | Software development company",
      description:
        "Cybirx is a software development company in Saudi Arabia and Syria. We design, build and support websites, mobile apps and business systems.",
    },
    services: {
      title: "Services | Cybirx software development",
      description:
        "Website development, mobile apps, admin dashboards, backend and databases, payments, and 12 months of support from Cybirx.",
    },
    order: {
      title: "Start a project | Cybirx",
      description: "Tell Cybirx about your website, app or system. Choose a package, or describe what you need.",
    },
  },
  ui: {
    skip: "Skip to content",
    menu: "Menu",
    main: "Main",
    start: "Start a project",
    darkTheme: "Dark theme",
    otherLanguage: "العربية",
  },
  nav: [
    { name: "Services", href: "/services/" },
    { name: "Packages", href: "/#packages" },
    { name: "How we work", href: "/#how-we-work" },
    { name: "Our work", href: "/#work" },
    { name: "Questions", href: "/#questions" },
  ],
  hero: {
    title: "We build your app or website, and support it for a year",
    text: "Cybirx is a software development company in Saudi Arabia and Syria. We design your project, build it and publish it, then hand over the full source code.",
    services: "See our services",
  },
  floor: {
    title: "Five of our apps",
    text: "The screens come from the apps themselves",
  },
  servicesIntro: {
    title: "Our services",
    text: "One team does the design, the development, the launch and the support",
    pageTitle: "Services",
    pageText:
      "We take a project from the first idea to launch, and look after it for a year. Here is what each part includes.",
    fromPrice: "From {price}",
    everyPackage: "In every package",
    onRequest: "On request",
    from: "From {price} in the",
    fromLink: "{package} package",
    every: "Included in",
    everyLink: "every package",
    ask: "Tell us what you need to connect and",
    askLink: "we'll scope it with you",
  },
  services: [
    {
      id: "websites",
      name: "Website development",
      short: "Designed and built from scratch for your business, and ready for search engines",
      detail:
        "We design the site around your business, build it and launch it. You get a control panel to run it yourself.",
      includes: [
        "Custom design and development",
        "Works on every device",
        "Structured and fast for search engines",
        "Contact forms and user management",
        "Domain and hosting setup",
      ],
      cover: "website" as PackageId | "every" | "ask",
    },
    {
      id: "mobile-apps",
      name: "Mobile app development",
      short: "iPhone and Android apps, native or cross-platform, published to both stores",
      detail:
        "Native or cross-platform, depending on what your project needs. We build the app and the system behind it, then publish it for you.",
      includes: [
        "iOS and Android apps",
        "User accounts and sign-in",
        "Push notifications",
        "Tuned for mobile devices",
        "App Store and Google Play publishing",
      ],
      cover: "apps" as PackageId | "every" | "ask",
    },
    {
      id: "dashboards",
      name: "Admin dashboards",
      short: "One control panel for your website, your app, your customers and your team",
      detail:
        "Every project comes with a control panel, so you can run your platform and make day-to-day changes without a developer.",
      includes: [
        "Manage content, customers and orders",
        "User accounts and permissions",
        "One panel for website and app",
        "Secure sign-in",
      ],
      cover: "every" as PackageId | "every" | "ask",
    },
    {
      id: "backend",
      name: "Backend and databases",
      short: "APIs, accounts and a database hosted near your users",
      detail:
        "This is the system your website and app run on. We keep it secure, build it to grow, and host the data close to your users so it loads quickly.",
      includes: [
        "Secure, scalable database",
        "API development and integration",
        "Encrypted data transmission",
        "Deployment and full system setup",
      ],
      cover: "website-apps" as PackageId | "every" | "ask",
    },
    {
      id: "payments",
      name: "Payments and integrations",
      short: "Cards, digital wallets and the other services your business already uses",
      detail:
        "Your customers pay inside your website or app, and the money goes directly to your business account. We also connect the other services you use.",
      includes: [
        "Credit card payments",
        "Digital wallets",
        "Payouts to your own business account",
        "Connections to other services by API",
      ],
      cover: "ask" as PackageId | "every" | "ask",
    },
    {
      id: "support",
      name: "Support and maintenance",
      short: "12 months of warranty and support after launch, with up to 6 new features",
      detail:
        "Every package includes a year of technical warranty and support. After that, you can keep adding to your product whenever you need to.",
      includes: [
        "12-month technical warranty and support",
        "Up to 6 feature additions after delivery",
        "Regular system updates",
        "Support team available 24/7",
      ],
      cover: "every" as PackageId | "every" | "ask",
    },
  ],
  delivery: {
    title: "From a request to a delivered system",
    text: "A sample project: what a client sends us, and what we hand over",
    request: "The client's request",
    fields: [
      ["Business", "Travel agency, Riyadh"],
      ["Package", "Apps (iOS, Android), Business"],
      ["Languages", "Arabic and English"],
    ],
    messageLabel: "What do you want to build?",
    message:
      "We want a booking app for flights and hotels. Customers should find both, pay once and see their trips. Our team needs one place to manage bookings and refunds.",
    handover: "What we deliver",
    items: [
      { name: "Booking app", text: "Flights, hotels and trips in one app, live on both stores", tag: "iOS, Android" },
      { name: "Flight and hotel search", text: "Live seats, rooms and prices from the client's suppliers", tag: "2 suppliers" },
      { name: "Online payments", text: "Flight and hotel in one payment, by card or digital wallet", tag: "2 methods" },
      { name: "Trip notifications", text: "Booking confirmations and flight changes, sent to the phone" },
      { name: "Dashboard", text: "Bookings, refunds, customers and reports", tag: "3 user roles" },
      { name: "Backend and database", text: "Secure API, encrypted data, hosted near the users" },
      { name: "Source code", text: "The full system, owned by the client" },
      { name: "Support", text: "Technical warranty, with up to 6 feature additions", tag: "12 months" },
    ],
  },
  packagesIntro: {
    title: "Packages",
    text: "Clear prices with no hidden fees. You can pay in installments.",
    size: "Project size",
    popular: "Popular",
    request: "Request this package",
  },
  tiers: {
    store: { name: "Store", note: "Standard projects" },
    business: { name: "Business", note: "Larger projects" },
  } as Record<Tier, { name: string; note: string }>,
  packages: {
    website: {
      name: "Website",
      summary: "Designed for your business and ready for search engines",
      features: [
        "Custom website design and development",
        "Works on every device",
        "Structured and fast for search engines",
        "Contact forms",
        "Domain and hosting setup",
      ],
    },
    "website-apps": {
      name: "Website & Apps",
      summary: "Web and app, with the system behind them",
      features: [
        "Custom website or mobile app development",
        "Works on every device",
        "API integration and backend",
        "Deployment and full system setup",
      ],
    },
    apps: {
      name: "Apps (iOS, Android)",
      summary: "Mobile apps with their own backend",
      features: [
        "Native or cross-platform mobile app",
        "Push notifications",
        "API integration and backend",
        "App Store and Google Play publishing",
      ],
    },
  } as Record<PackageId, { name: string; summary: string; features: string[] }>,
  everyPackage: {
    title: "Every package includes",
    features: [
      "Admin dashboard to manage it all",
      "Secure, scalable database",
      "User accounts and management",
      "Performance and security optimization",
      "12-month technical warranty and support",
      "Up to 6 feature additions after delivery",
    ],
  },
  process: {
    title: "How we work",
    steps: [
      { name: "Request", text: "Fill out the form with a few details about your project and the package that fits it." },
      { name: "Meeting", text: "We discuss what you need, agree on the scope, and give you a timeline before any work starts." },
      { name: "Build", text: "We design and develop your project. You can pay in installments as each stage is reached." },
      { name: "Launch and support", text: "We deploy everything, hand over full ownership, and support it for the next 12 months." },
    ],
  },
  library: {
    title: "Our work library",
    text: "Apps we have worked on, with pages from inside each one",
    choose: "Choose an app",
    pause: "Pause",
    play: "Play",
    store: "See it on Google Play",
    rodi: {
      name: "Rodi",
      short: "For customers",
      type: "Barber services app",
      text: "Customers find a barber, or a stylist for women, then book and pay. The visit comes to their home.",
      pages: ["Home", "Barber profile", "Explore"],
    },
    roxcab: {
      name: "RoxCab",
      short: "For riders",
      type: "Transportation app",
      text: "Riders choose where to go, pick a car and follow the driver on the map.",
      pages: ["Review order", "Driver on the way", "Trip history"],
    },
    business: {
      name: "Rodi Business",
      short: "For barbers",
      type: "The barber's side of Rodi",
      text: "Barbers set their own services, prices and hours, take bookings and withdraw what they earn.",
      pages: ["Earnings", "Home", "Services and prices"],
    },
    driver: {
      name: "RoxDriver",
      short: "For drivers",
      type: "The driver's side of RoxCab",
      text: "Drivers receive trip requests, follow the route and see what they earned each week.",
      pages: ["New trip request", "Earnings", "Wallet"],
    },
    bzaar: {
      name: "Bzaar",
      short: "Marketplace",
      type: "Marketplace app",
      text: "Sellers post a listing with photos and a location. Buyers search by category and save what they like.",
      pages: ["Home", "Product", "Categories"],
    },
  },
  questions: {
    title: "Questions clients ask",
    items: [
      {
        q: "What is Cybirx?",
        a: "A software development company in Saudi Arabia and Syria. We build websites, mobile apps and the databases behind them, from the first idea to launch, and give you a control panel to run them.",
      },
      {
        q: "Will my app or website be secure?",
        a: "Yes. Every project has secure sign-in, encrypted data transmission, a protected database and regular system updates.",
      },
      {
        q: "How will I receive payments inside my app or website?",
        a: "We connect it to a payment provider. Your customers pay by credit card, digital wallet or another supported method, and the money goes directly to your business account.",
      },
      {
        q: "How long does it take to build an app or website?",
        a: "A standard website usually takes a few weeks. A full mobile app or a larger platform takes from several weeks to a few months. You get a timeline before the project starts.",
      },
      {
        q: "Can I pay the agreed amount in installments?",
        a: "Yes. The total is usually split into payments at the start, during development and on final delivery.",
      },
      {
        q: "Can I update my app in the future?",
        a: "Yes. The 12-month warranty covers support, maintenance and up to 6 feature additions after delivery. We can develop more updates and features whenever you need them.",
      },
      {
        q: "Will I get 100% ownership of my app or website?",
        a: "Yes. After delivery you own all of it, including the system and its database.",
      },
      {
        q: "How can I contact support?",
        a: "On WhatsApp or by email. Our support team is available 24/7.",
      },
    ],
  },
  closing: {
    title: "Take control of your digital project",
    text: "Tell us what you need and we'll set up a meeting",
    whatsapp: "Chat on WhatsApp",
  },
  footer: {
    about: "Software development company, based in Saudi Arabia and the Syrian Arab Republic",
    services: "Services",
    company: "Company",
    follow: "Follow",
    contact: "Contact",
    whatsapp: "WhatsApp",
  },
  order: {
    title: "Tell us about your project",
    text: "Fill this out and send it on WhatsApp or by email. We'll reply to set up a meeting.",
    email: "Email",
    phone: "Phone",
    whatsapp: "WhatsApp",
    openChat: "Open a chat",
    package: "Package",
    unsure: "Not sure yet",
    size: "Project size",
    first: "First name",
    last: "Last name",
    company: "Company",
    optional: "optional",
    when: "When do you need it?",
    whenOptions: ["Not decided yet", "As soon as possible", "Within 3 months", "Later than 3 months"],
    message: "What do you want to build?",
    messageHint: "Who will use it, what it should do, and any websites or apps you like.",
    sendWhatsapp: "Send on WhatsApp",
    sendEmail: "Send by email",
    doneWhatsapp: "WhatsApp has your request ready. Press send there to finish.",
    doneEmail: "Your email app has the request ready. Press send there to finish.",
    againWhatsapp: "Open WhatsApp again",
    againEmail: "Open the email again",
    subject: "Project request from",
  },
};

export type Content = typeof en;
export default en;
