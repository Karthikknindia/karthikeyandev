export interface AppPermission {
  name: string;
  label: string;
  reason: string;
}

export interface AppFaq {
  question: string;
  answer: string;
}

export interface AppScreenshot {
  src: string;
  alt: string;
  caption: string;
}

export interface MobileAppProject {
  slug: string;
  order: string;
  name: string;
  apkLabel: string;
  category: string;
  tagline: string;
  shortDescription: string;
  detailedDescription: string;
  features: string[];
  icon: string;
  apkPath: string | null;
  externalDownloadUrl?: string;
  apkFileName: string;
  version: string;
  versionCode: number;
  packageName: string;
  fileSizeBytes: number;
  minAndroid: string;
  targetAndroid: string;
  sha256: string;
  featured?: boolean;
  techStack: string[];
  permissions: AppPermission[];
  screenshots: AppScreenshot[];
  theme: {
    accentHex: string;
    secondaryHex: string;
    badgeClass: string;
    glowClass: string;
    gradientClass: string;
    borderHoverClass: string;
    buttonClass: string;
  };
  faqs: AppFaq[];
  releaseInfo?: {
    publishedAt: string;
    previousVersion: string | null;
    kind: "new" | "update";
    notes: string;
  };
}

export interface WebsiteProject {
  slug: string;
  order: string;
  name: string;
  url: string;
  displayDomain: string;
  category: string;
  tagline: string;
  shortDescription: string;
  detailedDescription: string;
  features: string[];
  logo: string;
  desktopScreenshot: string;
  mobileScreenshot: string;
  techStack: string[];
  disclaimer?: string;
  theme: {
    accentHex: string;
    secondaryHex: string;
    badgeClass: string;
    glowClass: string;
    gradientClass: string;
    buttonClass: string;
  };
}

export interface TechStackItem {
  name: string;
  category: "Mobile" | "Web" | "Backend & Auth" | "Platform" | "AI & ML";
  verifiedIn: string;
}

/**
 * Central developer & contact configuration.
 * Leave contact fields empty ("") to keep them hidden until configured.
 */
export const developerConfig = {
  name: "Karthikeyan",
  brandName: "Karthikeyan Studio",
  eyebrow: "INDEPENDENT DEVELOPER · DIGITAL PRODUCT CREATOR",
  heroHeading: "I Build Digital Experiences That Make Everyday Life Better.",
  heroDescription:
    "From intelligent AI-powered assistants and personal finance tools to entertainment platforms and everyday utilities, I design and develop digital products that solve real-world problems.",
  profilePhoto: "/websites/resume-avatar.jpg", // e.g. "/avatar.jpg" (placed inside public/)
  resumeUrl: "https://karthikeyanresume.netlify.app/",
  aboutParagraphs: [
    "I am a passionate software developer focused on building practical, user-friendly digital products. I enjoy transforming real-world problems into meaningful software solutions, ranging from mobile applications and AI-powered tools to modern websites and productivity platforms.",
    "My goal is to create technology that is not only functional but also intuitive, visually engaging, and genuinely useful in everyday life.",
  ],
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://karthikeyandev.work",
  contact: {
    email: "", // e.g. "hello@yourdomain.com"
    github: "", // e.g. "https://github.com/username"
    linkedin: "", // e.g. "https://linkedin.com/in/username"
    whatsapp: "", // e.g. "https://wa.me/91XXXXXXXXXX"
  },
};

export const confirmedTechStack: TechStackItem[] = [
  {
    name: "Angular",
    category: "Web",
    verifiedIn: "Enterprise Web & Desktop Apps (Karthikeyan Resume)",
  },
  {
    name: "React Native",
    category: "Mobile",
    verifiedIn: "AI Life Assistant, Movie Tracker, Room Mate, WalletBook",
  },
  {
    name: "Android SDK (API 24–36)",
    category: "Platform",
    verifiedIn: "Android 7.0+ compatibility across all APKs",
  },
  {
    name: "Firebase",
    category: "Backend & Auth",
    verifiedIn: "AI Life Assistant & Room Mate push services",
  },
  {
    name: "Next.js",
    category: "Web",
    verifiedIn: "CholaBrain & Developer Studio Portfolio",
  },
  {
    name: "TypeScript",
    category: "Web",
    verifiedIn: "Studio Web Architecture",
  },
  {
    name: "LLMs, AI & RAG",
    category: "AI & ML",
    verifiedIn: "AI Life Assistant, Gemini & Custom LLM Automation",
  },
  {
    name: "Google OAuth",
    category: "Backend & Auth",
    verifiedIn: "Spider-Man: Brand New Day Community",
  },
];

export const mobileApps: MobileAppProject[] = [
  {
    slug: "ai-life-assistant",
    order: "03",
    name: "AI Life Assistant",
    apkLabel: "AI Life Assistant",
    category: "Artificial Intelligence & Productivity",
    tagline: "A Smarter Way to Manage Your Life.",
    shortDescription:
      "An AI-powered personal assistant that brings intelligent conversations, spending analysis, smart reminders, and everyday assistance into one application.",
    detailedDescription:
      "AI Life Assistant is an intelligent digital companion designed to simplify everyday life. It combines AI-powered conversations, personal spending insights, reminders, and smart assistance into a unified experience, helping users stay organized and make more informed decisions.",
    features: [
      "AI-powered chat assistant",
      "AI spending analysis",
      "Intelligent reminders",
      "Personal productivity assistance",
      "Financial spending insights",
      "Everyday AI assistance",
    ],
    icon: "/icons/ai-life-assistant.png",
    apkPath: "/apps/ai-life-assistant.apk",
    apkFileName: "AI-Life-Assistant-v1.0.apk",
    version: "1.0",
    versionCode: 1,
    packageName: "com.ailifeassistant",
    fileSizeBytes: 34549277,
    minAndroid: "Android 7.0 (API 24)",
    targetAndroid: "Android 16 (API 36)",
    sha256: "0E13CEF1F6CD1CB1B8971256439A435333636A007E968DC00B06621194B124DF",
    featured: true,
    techStack: ["React Native", "Hermes Engine", "Firebase", "Android API 24–36"],
    permissions: [
      {
        name: "INTERNET & ACCESS_NETWORK_STATE",
        label: "Internet & Connectivity",
        reason: "Powers AI chat responses and checks online connectivity.",
      },
      {
        name: "POST_NOTIFICATIONS & ACCESS_NOTIFICATION_POLICY",
        label: "Smart Notifications",
        reason: "Delivers intelligent reminders and scheduled alerts.",
      },
      {
        name: "SCHEDULE_EXACT_ALARM & RECEIVE_BOOT_COMPLETED",
        label: "Exact Reminders",
        reason: "Ensures time-critical reminders fire accurately even after reboot.",
      },
      {
        name: "REQUEST_IGNORE_BATTERY_OPTIMIZATIONS & WAKE_LOCK",
        label: "Reliable Background Alerts",
        reason: "Prevents aggressive battery savers from delaying scheduled reminders.",
      },
      {
        name: "VIBRATE & FOREGROUND_SERVICE",
        label: "Haptics & Active Tasks",
        reason: "Provides tactile feedback and smooth background execution.",
      },
    ],
    screenshots: [
      { src: "/screenshots/ai-life-assistant-home.webp", alt: "Assistant dashboard with daily briefing, reminders and budget shortcuts", caption: "Daily overview and quick actions" },
      { src: "/screenshots/ai-life-assistant-reminders.webp", alt: "Reminders and Alerts screen with upcoming, habit and completed filters", caption: "Reminders and habits" },
      { src: "/screenshots/ai-life-assistant-expenses.webp", alt: "Expense tracker screen", caption: "Expense tracker" },
      { src: "/screenshots/ai-life-assistant-chat.webp", alt: "AI assistant conversation screen", caption: "AI assistant conversation" },
      { src: "/screenshots/ai-life-assistant-entry.webp", alt: "Expense categories and payment methods screen", caption: "Expense categories and payment methods" },
    ],
    theme: {
      accentHex: "#8B5CF6",
      secondaryHex: "#06B6D4",
      badgeClass:
        "bg-violet-500/10 text-violet-600 dark:text-violet-300 border-violet-500/25",
      glowClass: "from-violet-600/25 via-blue-600/20 to-cyan-500/25",
      gradientClass: "from-violet-500 via-blue-500 to-cyan-400",
      borderHoverClass: "hover:border-violet-500/40",
      buttonClass:
        "bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 text-white hover:brightness-110 shadow-lg shadow-violet-600/25",
    },
    faqs: [
      {
        question: "What Android version is required for AI Life Assistant?",
        answer:
          "AI Life Assistant supports Android 7.0 (API level 24) and newer, compiled up to Android 16 (API level 36).",
      },
      {
        question: "Why does the app request exact alarm and notification permissions?",
        answer:
          "Intelligent reminders rely on exact alarms and push notifications so your scheduled tasks and alerts trigger reliably on time.",
      },
      {
        question: "How can I verify the downloaded APK is authentic?",
        answer:
          "Compare the SHA-256 checksum listed on this page against the downloaded file before installing on your Android device.",
      },
    ],
  },
  {
    slug: "movie-tracker",
    order: "01",
    name: "Movie Tracker",
    apkLabel: "MovieTraker",
    category: "Entertainment & Lifestyle",
    tagline: "Your Movies. Your Memories. Your Watchlist.",
    shortDescription:
      "A personal movie companion that helps you track watched movies, discover upcoming releases, organize your movie collection, and understand your viewing habits.",
    detailedDescription:
      "Movie Tracker is designed for movie enthusiasts who want to organize their cinematic journey in one place. Keep track of the movies you have watched, compare your weekly viewing activity, maintain a personal movie collection, and stay informed about upcoming movies.",
    features: [
      "Weekly movie tracking",
      "Current week and previous week viewing statistics",
      "Upcoming movies",
      "Personal movie collection",
      "Watched movie management",
      "Movie watch history",
      "Viewing activity insights",
    ],
    icon: "/icons/movie-tracker.png",
    apkPath: "/apps/movie-tracker.apk",
    apkFileName: "Movie-Tracker-v1.0.apk",
    version: "1.0",
    versionCode: 1,
    packageName: "com.movietraker",
    fileSizeBytes: 37247211,
    minAndroid: "Android 7.0 (API 24)",
    targetAndroid: "Android 16 (API 36)",
    sha256: "0183F4BCC32EDD399EA85F336447FC0862D198B893114FFE7B887CD719F9F0BF",
    techStack: ["React Native", "Hermes Engine", "Android API 24–36"],
    permissions: [
      {
        name: "INTERNET & ACCESS_NETWORK_STATE / ACCESS_WIFI_STATE",
        label: "Movie Data & Network Status",
        reason: "Fetches upcoming movie listings, metadata, and poster information.",
      },
      {
        name: "POST_NOTIFICATIONS & SCHEDULE_EXACT_ALARM / USE_EXACT_ALARM",
        label: "Release & Watch Reminders",
        reason: "Notifies you about upcoming movie releases and scheduled reminders.",
      },
      {
        name: "VIBRATE, WAKE_LOCK & RECEIVE_BOOT_COMPLETED",
        label: "Alert Reliability",
        reason: "Keeps scheduled release notifications active across device restarts.",
      },
    ],
    screenshots: [
      { src: "/screenshots/movie-tracker-dashboard.webp", alt: "Watchlist dashboard with trending posters and planned movies", caption: "Watchlist overview" },
      { src: "/screenshots/movie-tracker-explore.webp", alt: "Explore Movies screen with search, ratings and movie summaries", caption: "Explore movies" },
      { src: "/screenshots/movie-tracker-series.webp", alt: "Explore TV shows screen", caption: "Explore TV shows" },
      { src: "/screenshots/movie-tracker-history.webp", alt: "Monthly watch history screen", caption: "Monthly watch history" },
      { src: "/screenshots/movie-tracker-library.webp", alt: "Personal movie library screen", caption: "Personal movie library" },
    ],
    theme: {
      accentHex: "#EF4444",
      secondaryHex: "#A855F7",
      badgeClass:
        "bg-rose-500/10 text-rose-600 dark:text-rose-300 border-rose-500/25",
      glowClass: "from-rose-600/25 via-red-600/15 to-purple-600/25",
      gradientClass: "from-rose-500 via-red-500 to-purple-500",
      borderHoverClass: "hover:border-rose-500/40",
      buttonClass:
        "bg-gradient-to-r from-rose-600 to-purple-600 text-white hover:brightness-110 shadow-lg shadow-rose-600/25",
    },
    faqs: [
      {
        question: "Why does the Android launcher show 'MovieTraker'?",
        answer:
          "The compiled Android package uses the internal app label 'MovieTraker' (package com.movietraker), showcased here as Movie Tracker.",
      },
      {
        question: "Can I track weekly viewing comparisons?",
        answer:
          "Yes, Movie Tracker tracks watched titles and compares your current week and previous week viewing activity.",
      },
      {
        question: "Does this APK work on iOS?",
        answer:
          "No. APK files are strictly for Android devices running Android 7.0 (API 24) or higher.",
      },
    ],
  },
  {
    slug: "room-mate",
    order: "02",
    name: "Room Mate",
    apkLabel: "Room Mate",
    category: "Productivity & Shared Living",
    tagline: "Share a Room. Not the Stress.",
    shortDescription:
      "A shared expense management application that makes it easier for roommates to manage groceries, rent, water cans, and everyday household expenses.",
    detailedDescription:
      "Room Mate simplifies shared living by helping room members organize common expenses and calculate each person's contribution. Whether it is monthly rent, groceries, drinking water, or everyday household purchases, Room Mate makes expense splitting easier and more transparent.",
    features: [
      "Shared household expense tracking",
      "Grocery expense management",
      "Water can expense tracking",
      "Monthly rent calculations",
      "Room member expense management",
      "Easy expense splitting",
      "Individual contribution calculations",
    ],
    icon: "/icons/room-mate-launcher.png",
    apkPath: "/apps/room-mate.apk",
    apkFileName: "Room-Mate-v1.0.apk",
    version: "1.0",
    versionCode: 1,
    packageName: "com.karthik.roommanager",
    fileSizeBytes: 38607200,
    minAndroid: "Android 7.0 (API 24)",
    targetAndroid: "Android 16 (API 36)",
    sha256: "8CE0E0C3B01B2BD12AC1ED4D359C41232F95F725C2AF1A8A3F6F3F24FE0DC8D3",
    techStack: ["React Native", "Hermes Engine", "Firebase", "Android API 24–36"],
    permissions: [
      {
        name: "INTERNET & ACCESS_NETWORK_STATE",
        label: "Sync & Connectivity",
        reason: "Syncs shared room expenses and member contributions online.",
      },
      {
        name: "POST_NOTIFICATIONS & Firebase Messaging (c2dm)",
        label: "Roommate Updates",
        reason: "Sends notifications for expense updates and rent reminders.",
      },
      {
        name: "SCHEDULE_EXACT_ALARM & RECEIVE_BOOT_COMPLETED",
        label: "Scheduled Reminders",
        reason: "Supports recurring rent or household settlement alerts.",
      },
    ],
    screenshots: [
      { src: "/screenshots/room-mate-dashboard.webp", alt: "Room dashboard showing water stock, deliveries and shared assets", caption: "Shared room overview" },
      { src: "/screenshots/room-mate-equipment.webp", alt: "Room Equipment screen showing inventory totals and the Add Equipment button", caption: "Shared equipment inventory" },
      { src: "/screenshots/room-mate-settings.webp", alt: "Room preferences and sync screen", caption: "Room preferences and sync" },
      { src: "/screenshots/room-mate-delivery.webp", alt: "Record a water delivery screen", caption: "Record a water delivery" },
      { src: "/screenshots/room-mate-add-equipment.webp", alt: "Add equipment and warranty details screen", caption: "Add equipment and warranty details" },
    ],
    theme: {
      accentHex: "#10B981",
      secondaryHex: "#14B8A6",
      badgeClass:
        "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/25",
      glowClass: "from-emerald-500/25 via-teal-500/20 to-cyan-500/20",
      gradientClass: "from-emerald-500 via-teal-500 to-cyan-400",
      borderHoverClass: "hover:border-emerald-500/40",
      buttonClass:
        "bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:brightness-110 shadow-lg shadow-emerald-600/25",
    },
    faqs: [
      {
        question: "What types of expenses can roommates track?",
        answer:
          "Room Mate supports groceries, drinking water cans, monthly rent calculations, and everyday shared household purchases.",
      },
      {
        question: "How does it help avoid confusion between room members?",
        answer:
          "Every shared purchase is logged with transparent individual contribution calculations and simple splitting.",
      },
      {
        question: "Which Android versions are supported?",
        answer:
          "Any Android device running Android 7.0 (Nougat, API 24) or higher.",
      },
    ],
  },
  {
    slug: "walletbook",
    order: "04",
    name: "WalletBook",
    apkLabel: "WalletBook",
    category: "Personal Finance",
    tagline: "Know Your Money. Control Your Spending.",
    shortDescription:
      "A personal money management application that helps users track their income, expenses, and everyday financial activities.",
    detailedDescription:
      "WalletBook is a personal finance management application inspired by traditional money management tools. It provides a convenient way to record financial transactions, monitor spending, organize income and expenses, and develop better money management habits.",
    features: [
      "Income tracking",
      "Expense tracking",
      "Personal transaction management",
      "Spending history",
      "Financial overview",
      "Everyday money management",
    ],
    icon: "/icons/walletbook.png",
    apkPath: "/apps/walletbook.apk",
    apkFileName: "WalletBook-v1.0.apk",
    version: "1.0",
    versionCode: 1,
    packageName: "com.moneymanager",
    fileSizeBytes: 27548592,
    minAndroid: "Android 7.0 (API 24)",
    targetAndroid: "Android 16 (API 36)",
    sha256: "7DAE6D0E1C9C494B2048FECAA926BCE5CE0DB7E6C883AF789F06E9ABC50B7887",
    techStack: ["React Native", "Hermes Engine", "Android API 24–36"],
    permissions: [
      {
        name: "READ_EXTERNAL_STORAGE & WRITE_EXTERNAL_STORAGE",
        label: "Backup & Export Storage",
        reason: "Allows saving and restoring transaction records or financial exports locally.",
      },
      {
        name: "POST_NOTIFICATIONS & SCHEDULE_EXACT_ALARM",
        label: "Daily Logging Reminders",
        reason: "Reminds you to log daily expenses and review financial summaries.",
      },
      {
        name: "INTERNET & ACCESS_NETWORK_STATE",
        label: "Network Access",
        reason: "Supports app connectivity and update checks when online.",
      },
    ],
    screenshots: [
      { src: "/screenshots/walletbook-transactions.webp", alt: "Daily transaction overview screen", caption: "Daily transaction overview" },
      { src: "/screenshots/walletbook-expense.webp", alt: "Expense entry screen", caption: "Expense entry" },
      { src: "/screenshots/walletbook-income.webp", alt: "Income entry screen", caption: "Income entry" },
      { src: "/screenshots/walletbook-stats.webp", alt: "Monthly income and expense totals screen", caption: "Monthly income and expense totals" },
      { src: "/screenshots/walletbook-settings.webp", alt: "Backup and restore settings screen", caption: "Backup and restore settings" },
    ],
    theme: {
      accentHex: "#3B82F6",
      secondaryHex: "#F59E0B",
      badgeClass:
        "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25",
      glowClass: "from-blue-600/25 via-indigo-500/20 to-amber-500/25",
      gradientClass: "from-blue-500 via-sky-500 to-amber-400",
      borderHoverClass: "hover:border-amber-500/40",
      buttonClass:
        "bg-gradient-to-r from-blue-600 to-amber-500 text-white hover:brightness-110 shadow-lg shadow-blue-600/25",
    },
    faqs: [
      {
        question: "Why does WalletBook request storage permissions?",
        answer:
          "Storage access allows saving and reading local transaction exports or backups on older Android versions.",
      },
      {
        question: "What makes WalletBook different from shared expense apps?",
        answer:
          "WalletBook focuses on personal income, personal spending history, and individual money management habits rather than roommate splitting.",
      },
      {
        question: "How large is the WalletBook APK?",
        answer:
          "WalletBook is the lightest APK in the suite at 26.3 MB (27,548,592 bytes).",
      },
    ],
  },
];

export const websites: WebsiteProject[] = [
  {
    slug: "cholabrain",
    order: "01",
    name: "CholaBrain (Chola AI)",
    url: "https://cholabrain.in/",
    displayDomain: "cholabrain.in",
    category: "Artificial Intelligence & Enterprise",
    tagline: "Building the Future of Artificial Intelligence.",
    shortDescription:
      "The official digital home for Chola AI — showcasing next-generation foundation models, enterprise AI solutions, technical architecture, and a multi-year AI roadmap.",
    detailedDescription:
      "CholaBrain (Chola AI) presents the vision, engineering roadmap, and research focus of an India-based next-generation AI initiative. The site communicates core pillars across foundation models, enterprise automation, coding assistants, AI agents, robotics AI, and responsible AI.",
    features: [
      "Vision & Five-Pillar Mission showcase",
      "Six Dimensions of Innovation (Research, Enterprise, Agents, Coding, Robotics, Responsible AI)",
      "Vertically integrated AI Architecture & interactive neural constellation visual",
      "Multi-year 2026–2035 strategic roadmap timeline",
      "Dedicated Investors, Careers, and Contact sections",
      "Responsive dark-space UI with cyan & indigo visual system",
    ],
    logo: "/websites/cholabrain-logo.svg",
    desktopScreenshot: "/websites/cholabrain-desktop.png",
    mobileScreenshot: "/websites/cholabrain-mobile.png",
    techStack: ["Next.js", "Responsive Dark UI", "Interactive Canvas / SVG Visuals"],
    theme: {
      accentHex: "#06B6D4",
      secondaryHex: "#6366F1",
      badgeClass:
        "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/25",
      glowClass: "from-cyan-500/25 via-blue-500/20 to-indigo-500/25",
      gradientClass: "from-cyan-400 via-sky-500 to-indigo-500",
      buttonClass:
        "bg-gradient-to-r from-cyan-500 to-indigo-600 text-white hover:brightness-110 shadow-lg shadow-cyan-500/25",
    },
  },
  {
    slug: "spiderman-brand-new-day",
    order: "02",
    name: "Spider-Man: Brand New Day",
    url: "https://spidermanbrandnewday.in/",
    displayDomain: "spidermanbrandnewday.in",
    category: "Entertainment & Fan Community",
    tagline: "A Digital Space for Spider-Man Fans.",
    shortDescription:
      "A members-only Spider-Man fan community platform where enthusiasts sign in to share photos, discuss movie theories, and connect around Spider-Man: Brand New Day.",
    detailedDescription:
      "Spider-Man: Brand New Day is an independent fan community portal built with an atmospheric comic-inspired dark interface. It provides authenticated member access for Spider-Man fans to share photos, explore community discussions, and connect under clear community guidelines.",
    features: [
      "Members-only fan community access portal",
      "Google OAuth ('Continue with Google') & email/password authentication",
      "Account creation & password recovery flow",
      "Community photo sharing & fan theory discussions",
      "Community Guidelines, Privacy, Terms & About Creator pages",
      "Cinematic crimson, obsidian & electric blue visual theme",
    ],
    logo: "/websites/spiderman-logo.svg",
    desktopScreenshot: "/websites/spiderman-desktop.png",
    mobileScreenshot: "/websites/spiderman-mobile.png",
    techStack: ["Full-Stack Web", "Google OAuth", "Email Authentication", "Responsive UI"],
    disclaimer:
      "Independent Fan Project — Created by fans for fans; not an official Marvel or Sony Pictures website.",
    theme: {
      accentHex: "#E62429",
      secondaryHex: "#2563EB",
      badgeClass:
        "bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/25",
      glowClass: "from-red-600/25 via-rose-600/15 to-blue-600/25",
      gradientClass: "from-red-500 via-rose-500 to-blue-500",
      buttonClass:
        "bg-gradient-to-r from-red-600 to-blue-600 text-white hover:brightness-110 shadow-lg shadow-red-600/25",
    },
  },
];

export function getAppBySlug(slug: string): MobileAppProject | undefined {
  return mobileApps.find((app) => app.slug === slug);
}

export function getPortfolioStats(apps: MobileAppProject[] = mobileApps) {
  const readyApkCount = apps.filter((a) => Boolean(a.apkPath || a.externalDownloadUrl)).length;
  return {
    mobileAppCount: apps.length,
    websiteCount: websites.length,
    totalProjects: apps.length + websites.length,
    readyApkCount,
  };
}
