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
    title: "We build the software",
    tail: "your business runs on.",
    text: "Cybirx is a software development company. We design, build and support websites, mobile apps and the systems behind them.",
    services: "See our services",
  },
  floor: {
    title: "Built as one system",
    text: "Sample screens from a travel booking app.",
    layers: ["Interface", "Services", "Data", "Servers"],
    code: { name: "Source code", text: "Written for your project, and yours to keep." },
    app: { name: "Mobile app", text: "What your customers use." },
    dash: { name: "Dashboard", text: "Where your team runs the business." },
  },
  mock: {
    site: {
      name: "Flights & Hotels",
      menu: ["Flights", "Hotels", "My trips"],
      book: "Book a trip",
      title: ["Flight and hotel,", "one booking"],
      cards: ["Flights", "Hotels", "Offers"],
    },
    app: {
      title: "Riyadh to Dubai",
      time: "8 to 11 January, 2 travellers",
      hotel: "Hotel in Dubai",
      stay: "3 nights with breakfast",
      lines: ["Flights", "Hotel"],
      total: "Total",
      amount: "SAR 2,830",
      pay: "Pay now",
    },
    dash: {
      menu: ["Bookings", "Flights", "Hotels", "Customers", "Payments", "Reports"],
      name: "Dashboard",
      today: "Today",
      revenue: "Revenue",
      amount: "SAR 84,600",
      bookings: "Bookings",
      head: ["No.", "Trip", "Status", "SAR"],
      rows: [
        ["1042", "Riyadh to Dubai", "Awaiting payment", "2,830"],
        ["1041", "Jeddah to Cairo", "Confirmed", "1,960"],
        ["1040", "Hotel in Madinah", "Confirmed", "720"],
        ["1039", "Riyadh to Istanbul", "Refunded", "3,450"],
      ],
    },
  },
  servicesIntro: {
    title: "Our services",
    text: "Hire us for the complete product. Design, development, launch and support come from one team.",
    pageTitle: "Services",
    pageText:
      "We take a project from the first idea to launch, and look after it for a year. Here is what each part includes.",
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
      short: "Custom business websites, designed and built from scratch and ready for search engines.",
      detail:
        "A website designed around your business, not a template. We handle the design, the build and the launch, and you get a control panel to run it.",
      includes: [
        "Custom design and development",
        "Responsive design for all devices",
        "SEO-optimized structure and performance",
        "Contact forms and user management",
        "Domain and hosting setup",
      ],
      cover: "website" as PackageId | "every" | "ask",
    },
    {
      id: "mobile-apps",
      name: "Mobile app development",
      short: "Native or cross-platform apps for iPhone and Android, published to both stores.",
      detail:
        "Apps for iOS and Android, native or cross-platform depending on what your project needs. We build the app and the system behind it, then publish it for you.",
      includes: [
        "iOS and Android apps",
        "User accounts and sign-in",
        "Push notifications",
        "Performance tuned for mobile devices",
        "App Store and Google Play publishing",
      ],
      cover: "apps" as PackageId | "every" | "ask",
    },
    {
      id: "dashboards",
      name: "Admin dashboards",
      short: "One control panel to manage your website, your app, your customers and your team.",
      detail:
        "Every project comes with a professional control panel, so you run your platform yourself. You don't need a developer for day-to-day changes.",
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
      short: "The system behind the screens: APIs, accounts and a database hosted near your users.",
      detail:
        "The part your customers never see, and the part everything depends on. We build it to stay secure and to grow with you, and host the data close to your users so it loads quickly.",
      includes: [
        "Secure, scalable database architecture",
        "API development and integration",
        "Encrypted data transmission",
        "Deployment and full system setup",
      ],
      cover: "website-apps" as PackageId | "every" | "ask",
    },
    {
      id: "payments",
      name: "Payments and integrations",
      short: "Cards, digital wallets and the other services your business already uses.",
      detail:
        "Take payments inside your website or app through trusted providers, with the money going directly to your business account. We also connect the outside services you rely on.",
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
      short: "12 months of warranty and support after launch, with new features included.",
      detail:
        "We stay after launch. Every package includes a year of technical warranty, and you can keep adding to your product whenever you need to.",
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
    text: "A sample project, to show what a client sends us and what we hand over.",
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
      { name: "Booking app", text: "Flights, hotels and trips in one app, live on both stores", tag: "iOS + Android" },
      { name: "Flight and hotel search", text: "Live seats, rooms and prices from the client's suppliers", tag: "2 suppliers" },
      { name: "Online payments", text: "Flight and hotel in one payment, by card or digital wallet", tag: "2 methods" },
      { name: "Trip notifications", text: "Booking confirmations and flight changes, sent to the phone", tag: "Push alerts" },
      { name: "Dashboard", text: "Bookings, refunds, customers and reports", tag: "3 user roles" },
      { name: "Backend and database", text: "Secure API, encrypted data, hosted near the users", tag: "Deployed" },
      { name: "Source code", text: "The full system transferred to the client", tag: "100% owned" },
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
    business: { name: "Business", note: "Big projects" },
  } as Record<Tier, { name: string; note: string }>,
  packages: {
    website: {
      name: "Website",
      summary: "Launch-ready websites for modern businesses",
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
    "website-apps": {
      name: "Website & Apps",
      summary: "Complete web and app solutions for scale",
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
    apps: {
      name: "Apps (iOS, Android)",
      summary: "High-performance mobile apps built to scale",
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
  } as Record<PackageId, { name: string; summary: string; features: string[] }>,
  everyPackage: ["12-month technical warranty and support", "Up to 6 feature additions after delivery"],
  process: {
    title: "How we work",
    steps: [
      {
        name: "Request",
        text: "Fill out the form with a few details about your project and the package that fits it.",
      },
      {
        name: "Meeting",
        text: "We discuss what you need, agree on the scope, and give you a clear timeline before any work starts.",
      },
      {
        name: "Build",
        text: "We design and develop your project. You can pay in installments as each stage is reached.",
      },
      {
        name: "Launch and support",
        text: "We deploy everything, hand over full ownership, and support it for the next 12 months.",
      },
    ],
  },
  library: {
    title: "Our work library",
    text: "Apps we have worked on, and the real pages inside them.",
    choose: "Choose an app",
    pause: "Pause",
    play: "Play",
    store: "See it on Google Play",
    rodi: {
      name: "Rodi",
      type: "Barber services app",
      text: "Customers find a barber, or a stylist for women, then book and pay. The visit comes to their home.",
      pages: ["Home", "Barber profile", "Explore"],
    },
    roxcab: {
      name: "RoxCab",
      type: "Transportation app",
      text: "Riders choose where to go, pick a car and follow the driver on the map.",
      pages: ["Review order", "Driver on the way", "Trip history"],
    },
    business: {
      name: "Rodi Business",
      type: "The barber's side of Rodi",
      text: "Barbers set their own services, prices and hours, take bookings and withdraw what they earn.",
      pages: ["Earnings", "Home", "Services and prices"],
    },
    driver: {
      name: "RoxDriver",
      type: "The driver's side of RoxCab",
      text: "Drivers receive trip requests, follow the route and see what they earned each week.",
      pages: ["New trip request", "Earnings", "Wallet"],
    },
    bzaar: {
      name: "Bzaar",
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
    ],
  },
  closing: {
    title: "Take control of",
    tail: "your digital project.",
    text: "Tell us what you need and we'll set up a meeting.",
    whatsapp: "Chat on WhatsApp",
  },
  footer: {
    about: "Software development company, based in Saudi Arabia and the Syrian Arab Republic.",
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
