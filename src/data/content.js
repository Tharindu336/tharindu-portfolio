// All site copy lives here — edit this file to update the portfolio.

export const profile = {
  first: "Tharindu",
  last: "Abeysinghe",
  roles: ["Emerging Data Scientist", "SQA Analyst", "Data Analyst", "Digital Creator"],
  location: "Sri Lanka",
  coordinates: "7.87° N, 80.77° E",
  timezone: "Asia/Colombo",
  degree: "BSc (Hons) in Information Technology",
  school: "The Open University of Sri Lanka",
  // Add your email address here to show it on the Contact page.
  email: "",
  socials: [
    { label: "LinkedIn", handle: "tharindu-abeysinghe", href: "https://www.linkedin.com/in/tharindu-abeysinghe-226a912b3/" },
    { label: "GitHub", handle: "@Tharindu336", href: "https://github.com/Tharindu336" }
  ],
  intro:
    "I'm an IT undergraduate at the Open University of Sri Lanka working where data science, software quality and product interfaces meet — turning raw data into models, and models into things people can actually use."
};

export const categories = ["All", "AI & Data", "Mobile", "Software", "Knowledge Systems"];

export const projects = [
  {
    slug: "forest-watch-sl",
    title: "Forest-Watch SL",
    repo: "ForestWatch-SL",
    category: "AI & Data",
    year: "2026",
    stack: ["Python", "PyTorch", "Google Earth Engine", "FastAPI", "React"],
    art: "sphere",
    accent: "#c8ff5e",
    featured: true,
    summary: "Satellite early warnings of forest degradation for four Sri Lankan forests, live on the web.",
    description: [
      "Forest-Watch SL watches Sinharaja, Wilpattu, Knuckles and Wasgamuwa for early signs of degradation. Each month it reads 24 months of Landsat, Sentinel-2 and Sentinel-1 radar imagery, with rainfall and soil moisture, from Google Earth Engine, and scores fixed sample places with a spatio-temporal transformer.",
      "It separates drought from real damage, forecasts 12-month loss risk, and turns warnings into field visits whose findings are kept as ground truth. It runs on free services only: the website and API on Vercel, the scans on GitHub Actions, and all saved work in Supabase."
    ],
    highlights: [
      "Monthly satellite scans of four protected forests",
      "Transformer, GRU, random forest and pixel CNN compared",
      "Climate attribution: drought vs. real damage",
      "Serverless: Vercel + GitHub Actions + Supabase"
    ],
    live: "https://forest-watch-two.vercel.app/",
    url: null // private repository: the live site is the link
  },
  {
    slug: "neuroaurum",
    title: "NeuroAurum",
    repo: "NeuroAurum",
    category: "AI & Data",
    year: "2026",
    stack: ["Python", "Machine Learning", "Regression"],
    art: "surface",
    accent: "#5ef2ff",
    featured: true,
    summary: "An intelligent real-estate price predictor with diagnostic model metrics.",
    description: [
      "NeuroAurum is a real-estate price prediction project built in Python. It takes property data through a data-driven prediction workflow and produces price estimates from a trained model.",
      "Alongside the predictions it exposes diagnostic model metrics, so the quality of each model can be checked rather than taken on trust."
    ],
    highlights: ["Price prediction model", "Diagnostic model metrics", "End-to-end prediction workflow"],
    url: "https://github.com/Tharindu336/NeuroAurum"
  },
  {
    slug: "patientprep-sl",
    title: "PatientPrep SL",
    repo: "Patient-prep-SL",
    category: "Mobile",
    year: "2026",
    stack: ["TypeScript", "React Native", "Expo", "Firebase", "Cloudflare Workers", "Groq AI"],
    art: "phone",
    accent: "#ff3d81",
    featured: true,
    summary: "A privacy-first Android app that helps patients prepare for doctor visits, with an AI coach.",
    description: [
      "PatientPrep SL helps patients in Sri Lanka walk into a consultation ready. They log symptoms, medicines, questions and the appointment itself, and the app turns it all into a one-page visit summary they can share with the doctor.",
      "An AI coach in English, Sinhala or Tamil helps patients put their concerns into words and suggests questions to ask, and points to 1990 or 119 when something sounds urgent. Health records stay on the phone; only the account profile is stored in Firebase."
    ],
    highlights: [
      "Android app built with Expo and React Native",
      "Symptom, medicine and question tracking with a visit summary",
      "AI coach in English, Sinhala and Tamil",
      "Health data kept on the device; signed-in access to the AI"
    ],
    apk: "https://expo.dev/artifacts/eas/2DdABr_RgIgc6Y0rg-3LliEn_0C6rMdICIMaeyfYdtg.apk",
    url: "https://github.com/Tharindu336/Patient-prep-SL"
  },
  {
    slug: "health-diagnosis",
    title: "Health Diagnosis",
    repo: "health-diagnosis",
    category: "AI & Data",
    year: "2026",
    stack: ["Jupyter Notebook", "Python", "Data Analysis"],
    art: "pulse",
    accent: "#c8ff5e",
    featured: true,
    summary: "Notebook-based health diagnosis exploration and model experiments.",
    description: [
      "A notebook-driven exploration of health diagnosis data, used for data analysis and machine-learning model experimentation.",
      "The work moves from exploratory analysis through to modelling, with each step documented inside Jupyter."
    ],
    highlights: ["Exploratory data analysis", "Model experimentation", "Reproducible notebooks"],
    url: "https://github.com/Tharindu336/health-diagnosis"
  },
  {
    slug: "customer-churn",
    title: "Customer Churn",
    repo: "customer-churn-probability-prediction",
    category: "AI & Data",
    year: "2026",
    stack: ["Jupyter Notebook", "Python", "Regression"],
    art: "curve",
    accent: "#8b7bff",
    featured: true,
    summary: "A machine-learning regression model that predicts churn probability.",
    description: [
      "A machine-learning regression model that estimates the probability that a customer will churn.",
      "Built in Jupyter, it covers data preparation, model training and evaluation of the predicted probabilities."
    ],
    highlights: ["Churn probability regression", "Feature preparation", "Model evaluation"],
    url: "https://github.com/Tharindu336/customer-churn-probability-prediction"
  },
  {
    slug: "industrial-app-development",
    title: "Industrial App Dev",
    repo: "Industrial-Application-development-project---ITE5622",
    category: "Software",
    year: "2026",
    stack: ["Team project", "ITE5622"],
    art: "blocks",
    accent: "#ffb84d",
    summary: "A shared code environment for an industrial application project.",
    description: [
      "The code-sharing environment for the ITE5622 Industrial Application Development project.",
      "It serves as the collaborative base for the team's application work across the course."
    ],
    highlights: ["Collaborative codebase", "Industrial application scope", "Course project (ITE5622)"],
    url: "https://github.com/Tharindu336/Industrial-Application-development-project---ITE5622"
  },
  {
    slug: "slot-machine",
    title: "Slot Machine",
    repo: "Slot-machine-for-Casino",
    category: "Software",
    year: "2026",
    stack: ["Python", "Tkinter"],
    art: "slots",
    accent: "#ff3d81",
    summary: "A functional Python slot machine with balance tracking.",
    description: [
      "A desktop slot machine game written in Python with a Tkinter interface.",
      "It tracks the player's balance between rounds and uses randomised spin logic for each pull."
    ],
    highlights: ["Tkinter desktop UI", "Balance tracking", "Randomised spin logic"],
    url: "https://github.com/Tharindu336/Slot-machine-for-Casino"
  },
  {
    slug: "photoclone",
    title: "Photoclone",
    repo: "Photoclone",
    category: "Software",
    year: "2026",
    stack: ["Java", "Spring Boot", "REST"],
    art: "gallery",
    accent: "#5ef2ff",
    summary: "A Spring Boot backend for an online image browsing app.",
    description: [
      "Photoclone is a backend sample for an online image browsing application, built with Spring Boot.",
      "The project is currently under development."
    ],
    highlights: ["Spring Boot backend", "Image browsing domain", "Work in progress"],
    url: "https://github.com/Tharindu336/Photoclone"
  },
  {
    slug: "sri-lankan-travel-buddy",
    title: "Travel Buddy",
    repo: "Sri-Lankan-Travel-buddy",
    category: "Knowledge Systems",
    year: "2025",
    stack: ["Prolog", "AI"],
    art: "graph",
    accent: "#c8ff5e",
    summary: "An AI-powered Sri Lankan travel recommender written in Prolog.",
    description: [
      "An AI-powered travel recommendation system for Sri Lanka, built with Prolog.",
      "Destinations and preferences are expressed as logic facts and rules, and recommendations are derived by querying them."
    ],
    highlights: ["Logic programming in Prolog", "Rule-based recommendations", "Sri Lankan destinations"],
    url: "https://github.com/Tharindu336/Sri-Lankan-Travel-buddy"
  },
  {
    slug: "minesweeper",
    title: "Minesweeper",
    repo: "Minesweeper",
    category: "Knowledge Systems",
    year: "2025",
    stack: ["Knowledge Representation"],
    art: "mines",
    accent: "#8b7bff",
    summary: "Knowledge programming and representation built around Minesweeper.",
    description: [
      "A knowledge programming and representation project that uses Minesweeper as its problem domain.",
      "The board state and its constraints are represented as knowledge, which is then reasoned over to make moves."
    ],
    highlights: ["Knowledge representation", "Constraint reasoning", "Game-based problem domain"],
    url: "https://github.com/Tharindu336/Minesweeper"
  },
  {
    slug: "software-architecture",
    title: "Software Architecture",
    repo: "SAAssignment",
    category: "Software",
    year: "2024",
    stack: ["JavaScript"],
    art: "layers",
    accent: "#ffb84d",
    summary: "Code and report package for a software architecture assignment.",
    description: [
      "The code files and written report for a software architecture assignment, implemented in JavaScript.",
      "It pairs a working implementation with the architectural reasoning behind it."
    ],
    highlights: ["Layered architecture", "JavaScript implementation", "Written design report"],
    url: "https://github.com/Tharindu336/SAAssignment"
  }
];

export const disciplines = [
  {
    title: "Data Science",
    shape: "curve",
    body: "Machine-learning models, regression and experimentation — from raw dataset to a prediction you can defend.",
    tags: ["Python", "Jupyter", "Regression", "ML"]
  },
  {
    title: "Quality Assurance",
    shape: "blocks",
    body: "Thinking like the user who breaks things. Test planning and quality checks that keep software honest.",
    tags: ["SQA", "Test cases", "Bug tracking"]
  },
  {
    title: "Data Analysis",
    shape: "surface",
    body: "Exploring, cleaning and explaining data so the patterns are clear to the people who need them.",
    tags: ["EDA", "Visualisation", "Reporting"]
  },
  {
    title: "Digital Creation",
    shape: "phone",
    body: "Interfaces and apps across web, mobile and desktop — React, React Native, Spring Boot and more.",
    tags: ["React", "Expo", "Spring Boot", "UI"]
  }
];

export const stackGroups = [
  { title: "Languages", items: ["Python", "Java", "JavaScript", "TypeScript", "Prolog"] },
  { title: "AI / Data", items: ["Jupyter", "Machine Learning", "Regression Models", "Data Analysis"] },
  { title: "App / Backend", items: ["React", "React Native", "Expo", "Spring Boot", "Tkinter"] },
  { title: "Workflow", items: ["Git", "GitHub", "Vercel", "VS Code", "npm"] }
];

export const marqueeWords = ["Python", "Machine Learning", "Data Analysis", "Quality Assurance", "React", "Java", "TypeScript", "Spring Boot", "Prolog"];
