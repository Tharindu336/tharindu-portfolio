// Certifications & licences. Edit this file to add or update a credential.
// `image` paths point to files in /public/certificates. `verifyUrl: null` hides the verify button.

export const certCategories = ["All", "AI & ML", "Data", "Cloud", "Quality", "Emerging tech"];

// Field shape + tint the particle background takes on each credential's page.
const LOOK = {
  "AI & ML": { art: "graph", accent: "#8b7bff" },
  Data: { art: "curve", accent: "#5ef2ff" },
  Cloud: { art: "sphere", accent: "#ffb84d" },
  Quality: { art: "blocks", accent: "#c8ff5e" },
  "Emerging tech": { art: "helix", accent: "#ff3d81" }
};

const records = [
  {
    slug: "oracle-oci-data-science-professional",
    title: "OCI Data Science Professional",
    fullTitle: "Oracle Cloud Infrastructure 2025 Certified Data Science Professional",
    issuer: "Oracle",
    via: "Oracle University",
    type: "Professional certification",
    category: "Data",
    date: "2025-10-16",
    credentialId: "102918447OCI25DSOCP",
    verifyUrl: null,
    verifyNote: "Proctored Oracle certification exam. Employers can confirm it with Oracle University using the credential ID.",
    image: "/certificates/oracle-oci-data-science.webp",
    badge: "/certificates/oracle-oci-data-science-badge.webp",
    summary: "Oracle's professional-level certification for building, training and deploying machine-learning models on OCI Data Science.",
    description: [
      "An exam-based certification from Oracle University that recognises the ability to run the full machine-learning lifecycle on Oracle Cloud Infrastructure, from preparing data to serving models in production.",
      "It covers the OCI Data Science service end to end: notebook sessions, conda environments, the Accelerated Data Science (ADS) SDK, model catalog, model deployment, jobs and pipelines, with the security and governance that go around them."
    ],
    outcomes: [
      "Set up OCI Data Science projects, notebook sessions and conda environments",
      "Prepare and explore data, then train models with the ADS SDK and AutoML",
      "Store, version and document models in the model catalog",
      "Deploy models as HTTP endpoints and automate work with jobs and pipelines",
      "Apply OCI identity, policies and networking to keep ML workloads secure",
      "Monitor deployed models and follow MLOps practices"
    ],
    skills: ["OCI Data Science", "ADS SDK", "AutoML", "MLOps", "Model deployment"]
  },
  {
    slug: "ibm-ai-engineering",
    title: "IBM AI Engineering",
    issuer: "IBM",
    via: "Coursera · IBM Skills Network",
    type: "Professional certificate",
    category: "AI & ML",
    date: "2026-06-21",
    credentialId: "W0DXBBBPTK6P",
    verifyUrl: "https://coursera.org/verify/professional-cert/W0DXBBBPTK6P",
    image: "/certificates/ibm-ai-engineering.webp",
    summary: "A 13-course programme on training, fine-tuning and deploying deep-learning models and large language models.",
    description: [
      "IBM's professional certificate in AI engineering, taken across 13 courses. It starts with classical machine learning in Python and moves through deep learning with Keras, TensorFlow and PyTorch to modern generative AI.",
      "The later courses cover transformers and large language models in depth: data preparation, language modelling, fine-tuning with techniques such as LoRA and RLHF, and building applications with RAG and LangChain, ending in a hands-on project."
    ],
    outcomes: [
      "Build supervised and unsupervised machine-learning models in Python",
      "Design and train neural networks with Keras, TensorFlow and PyTorch",
      "Apply transfer learning to computer-vision and NLP problems",
      "Explain how GPT, BERT and LLaMA-style transformers work",
      "Fine-tune and adapt large language models with Hugging Face and PyTorch",
      "Build a generative AI application using RAG and LangChain"
    ],
    courses: [
      "Machine Learning with Python: Build Real-World ML Models",
      "Introduction to Deep Learning & Neural Networks with Keras",
      "Deep Learning with Keras and TensorFlow",
      "Introduction to Neural Networks and PyTorch",
      "Deep Learning with PyTorch",
      "AI Capstone Project with Deep Learning",
      "Generative AI and LLMs: Architecture and Data Preparation",
      "Gen AI Foundational Models for NLP & Language Understanding",
      "Generative AI Language Modeling with Transformers",
      "Generative AI Engineering and Fine-Tuning Transformers",
      "Generative AI Advanced Fine-Tuning for LLMs",
      "Fundamentals of AI Agents Using RAG and LangChain",
      "Project: Generative AI Applications with RAG and LangChain"
    ],
    skills: ["PyTorch", "TensorFlow", "Keras", "Transformers", "Hugging Face", "LangChain", "RAG"]
  },
  {
    slug: "ibm-rag-agentic-ai",
    title: "IBM RAG and Agentic AI",
    issuer: "IBM",
    via: "Coursera · IBM Skills Network",
    type: "Professional certificate",
    category: "AI & ML",
    date: "2026-04-23",
    credentialId: "6PTV2US1J9MI",
    verifyUrl: "https://coursera.org/verify/professional-cert/6PTV2US1J9MI",
    image: "/certificates/ibm-rag-agentic-ai.webp",
    summary: "A 10-course programme on retrieval-augmented generation, multimodal apps and multi-agent AI systems.",
    description: [
      "IBM's professional certificate for building advanced generative AI applications. Over 10 courses it moves from a first RAG app to vector databases, advanced retrievers and multimodal applications.",
      "The second half is about agents: tool and function calling, memory and feedback loops, and multi-agent systems built with LangChain, LangGraph, CrewAI, AutoGen and BeeAI, including agents that use the Model Context Protocol (MCP). It closes with a capstone project."
    ],
    outcomes: [
      "Build retrieval-augmented generation (RAG) applications from scratch",
      "Store and search embeddings with vector databases and advanced retrievers",
      "Create multimodal generative AI applications",
      "Design prompts and implement function calling for tool-using agents",
      "Orchestrate single and multi-agent workflows with LangChain and LangGraph",
      "Compare CrewAI, AutoGen and BeeAI, and build agents that use MCP"
    ],
    courses: [
      "Develop Generative AI Applications: Get Started",
      "Build RAG Applications: Get Started",
      "Vector Databases for RAG: An Introduction",
      "Advanced RAG with Vector Databases and Retrievers",
      "Build Multimodal Generative AI Applications",
      "Fundamentals of Building AI Agents",
      "Agentic AI with LangChain and LangGraph",
      "Agentic AI with LangGraph, CrewAI, AutoGen and BeeAI",
      "Build AI Agents using MCP",
      "RAG and Agentic AI Capstone Project"
    ],
    skills: ["RAG", "Vector databases", "LangGraph", "CrewAI", "AutoGen", "MCP", "Function calling"]
  },
  {
    slug: "aws-fundamentals",
    title: "AWS Fundamentals",
    issuer: "Amazon Web Services",
    via: "Coursera",
    type: "Specialization",
    category: "Cloud",
    date: "2026-05-25",
    credentialId: "WO12L44FVD3F",
    verifyUrl: "https://coursera.org/verify/specialization/WO12L44FVD3F",
    image: "/certificates/aws-fundamentals.webp",
    summary: "Core AWS services, cloud security, migration planning and serverless architecture, with hands-on labs.",
    description: [
      "A three-course specialization from AWS covering the essential services and ideas of the AWS cloud, including its shared-responsibility security model.",
      "It goes on to planning and carrying out migrations of existing workloads to AWS, and to designing and deploying serverless applications, with hands-on labs throughout."
    ],
    outcomes: [
      "Use core AWS compute, storage, database and networking services",
      "Apply IAM and the shared-responsibility model to secure workloads",
      "Plan a migration of existing applications to AWS",
      "Design scalable, highly available architectures",
      "Build and deploy serverless applications"
    ],
    courses: ["AWS Cloud Technical Essentials", "Migrating to the AWS Cloud", "Architecting Solutions on AWS"],
    skills: ["AWS", "IAM", "EC2", "S3", "Serverless", "Cloud migration"]
  },
  {
    slug: "software-quality-assurance-testing",
    title: "Software Quality Assurance and Testing",
    issuer: "Board Infinity",
    via: "Coursera",
    type: "Specialization",
    category: "Quality",
    date: "2026-05-10",
    credentialId: "ZU8Z8IG6P173",
    verifyUrl: "https://coursera.org/verify/specialization/ZU8Z8IG6P173",
    image: "/certificates/board-infinity-sqa-testing.webp",
    summary: "Manual and automated testing, defect management and QA practice across Agile and DevOps teams.",
    description: [
      "The Software Quality Assurance and Testing: From Basics to Advanced specialization, taken across four courses. It covers manual and automated testing, defect management and quality practice inside Agile and DevOps workflows.",
      "It includes hands-on work in test design, bug reporting, automation tools, and performance and security testing, finishing with a capstone that applies them to a real-world QA scenario."
    ],
    outcomes: [
      "Design test cases and plans from requirements",
      "Write clear, reproducible bug reports and manage defects",
      "Automate tests with modern testing tools",
      "Run performance and security tests",
      "Fit QA into Agile sprints and DevOps pipelines",
      "Apply the full QA process in a capstone project"
    ],
    courses: [
      "Introduction to Software Quality Assurance",
      "Automation and Modern Testing Tools",
      "Advanced Quality and Capstone Project",
      "Practical Software Testing"
    ],
    skills: ["Test design", "Test automation", "Defect management", "Performance testing", "Agile QA"]
  },
  {
    slug: "google-ai-essentials",
    title: "Google AI Essentials",
    issuer: "Google",
    via: "Coursera · Grow with Google",
    type: "Specialization",
    category: "AI & ML",
    date: "2025-10-13",
    credentialId: "270NGJRCUT18",
    verifyUrl: "https://coursera.org/verify/specialization/270NGJRCUT18",
    image: "/certificates/google-ai-essentials.webp",
    summary: "Five Google courses on using AI tools productively and responsibly, from prompting to staying current.",
    description: [
      "Google's five-course AI Essentials specialization, with hands-on practice in using generative AI tools in everyday work.",
      "It covers what AI can and cannot do, how to write effective prompts, how to spot bias and other harms, and how to keep up as the tools change."
    ],
    outcomes: [
      "Explain how AI and generative AI work, and where they fall short",
      "Use AI tools to speed up everyday tasks",
      "Write and refine effective prompts",
      "Recognise bias, privacy risks and other harms, and use AI responsibly",
      "Keep skills current as AI tools change"
    ],
    courses: [
      "Introduction to AI",
      "Maximize Productivity With AI Tools",
      "Discover the Art of Prompting",
      "Use AI Responsibly",
      "Stay Ahead of the AI Curve"
    ],
    skills: ["Prompt engineering", "Generative AI", "Responsible AI", "Productivity"]
  },
  {
    slug: "quantum-computing-qiskit",
    title: "Quantum Computing with Qiskit and Advanced Algorithms",
    issuer: "Packt",
    via: "Coursera",
    type: "Course",
    category: "Emerging tech",
    date: "2026-07-24",
    credentialId: "Z9V4FYFTBFRE",
    verifyUrl: "https://coursera.org/verify/Z9V4FYFTBFRE",
    image: "/certificates/packt-quantum-qiskit.webp",
    summary: "Quantum circuits and algorithms built and run with IBM's Qiskit framework.",
    description: [
      "A Packt course on programming quantum computers with Qiskit, IBM's open-source quantum SDK.",
      "It builds from qubits, superposition and entanglement up to quantum gates and circuits, then implements well-known quantum algorithms and runs them on simulators."
    ],
    outcomes: [
      "Explain qubits, superposition, entanglement and measurement",
      "Build quantum circuits from single- and multi-qubit gates in Qiskit",
      "Implement algorithms such as Deutsch–Jozsa, Grover's search and the quantum Fourier transform",
      "Run and analyse circuits on quantum simulators"
    ],
    skills: ["Qiskit", "Quantum circuits", "Quantum algorithms", "Python"]
  },
  {
    slug: "google-data-foundations",
    title: "Foundations: Data, Data, Everywhere",
    issuer: "Google",
    via: "Coursera",
    type: "Course",
    category: "Data",
    date: "2026-05-13",
    credentialId: "OTDQP0SMAAXQ",
    verifyUrl: "https://coursera.org/verify/OTDQP0SMAAXQ",
    image: "/certificates/google-data-foundations.webp",
    summary: "The first course of Google's Data Analytics programme: how analysts turn data into decisions.",
    description: [
      "The opening course of the Google Data Analytics Professional Certificate. It introduces how data analysts work and the tools they use every day.",
      "It follows the analysis process (ask, prepare, process, analyse, share, act), builds analytical thinking, and gives a first hands-on look at spreadsheets, SQL and data visualisation."
    ],
    outcomes: [
      "Describe the data analysis lifecycle and the analyst's role in it",
      "Apply analytical thinking to frame business questions",
      "Use spreadsheets to organise and examine data",
      "Explain where SQL and visualisation tools fit into analysis",
      "Understand data ecosystems and data-driven decision making"
    ],
    skills: ["Data analysis", "Spreadsheets", "SQL basics", "Analytical thinking"]
  },
  {
    slug: "microsoft-networking-cloud",
    title: "Introduction to Networking and Cloud Computing",
    issuer: "Microsoft",
    via: "Coursera",
    type: "Course",
    category: "Cloud",
    date: "2026-04-29",
    credentialId: "Y02I75L23RCK",
    verifyUrl: "https://coursera.org/verify/Y02I75L23RCK",
    image: "/certificates/microsoft-networking-cloud.webp",
    summary: "Networking fundamentals and cloud computing concepts, taught by Microsoft.",
    description: [
      "A Microsoft course covering the networking that cloud services run on, and the core ideas of cloud computing.",
      "It explains how networks move data, how addressing and name resolution work, and how cloud service and deployment models fit together, using Microsoft Azure as the example platform."
    ],
    outcomes: [
      "Explain network models, protocols and how data travels across networks",
      "Work with IP addressing, subnets and DNS",
      "Compare IaaS, PaaS and SaaS, and public, private and hybrid clouds",
      "Describe core cloud services, with Microsoft Azure as the example",
      "Recognise basic network and cloud security measures"
    ],
    skills: ["Networking", "TCP/IP", "DNS", "Cloud computing", "Azure"]
  },
  {
    slug: "supervised-machine-learning",
    title: "Supervised Machine Learning: Regression and Classification",
    issuer: "DeepLearning.AI & Stanford Online",
    via: "Coursera",
    type: "Course",
    category: "AI & ML",
    date: "2026-04-11",
    credentialId: "9SOS9JBGOGKV",
    verifyUrl: "https://coursera.org/verify/9SOS9JBGOGKV",
    image: "/certificates/deeplearning-supervised-ml.webp",
    summary: "Andrew Ng's course on the core of supervised learning: regression, classification and how models learn.",
    description: [
      "The first course of the Machine Learning Specialization by DeepLearning.AI and Stanford Online, taught by Andrew Ng.",
      "It builds linear and logistic regression from first principles, explains how gradient descent trains a model, and covers the practical habits that make models work, such as feature scaling and regularisation, implemented in Python with NumPy and scikit-learn."
    ],
    outcomes: [
      "Build linear regression models for prediction",
      "Build logistic regression models for classification",
      "Train models with cost functions and gradient descent",
      "Improve training with feature scaling and feature engineering",
      "Diagnose overfitting and fix it with regularisation",
      "Implement models in Python with NumPy and scikit-learn"
    ],
    skills: ["Regression", "Classification", "Gradient descent", "NumPy", "scikit-learn"]
  },
  {
    slug: "introduction-to-iot",
    title: "Introduction to IoT",
    issuer: "Simplilearn",
    via: "SkillUp",
    type: "Course",
    category: "Emerging tech",
    date: "2025-09-27",
    credentialId: "9054774",
    verifyUrl: null,
    verifyNote: "Verified Simplilearn SkillUp certificate. The certificate code can be checked with Simplilearn.",
    image: "/certificates/simplilearn-intro-iot.webp",
    summary: "How connected devices sense, communicate and feed data to the cloud.",
    description: [
      "A Simplilearn SkillUp course introducing the Internet of Things: the devices, networks and platforms that connect the physical world to software.",
      "It covers IoT architecture from sensors to the cloud, common communication protocols, real-world applications and the security challenges connected devices bring."
    ],
    outcomes: [
      "Describe IoT architecture, from sensors and actuators to the cloud",
      "Compare connectivity options and protocols such as MQTT and HTTP",
      "Explain how IoT platforms collect and process device data",
      "Identify IoT security and privacy risks",
      "Recognise IoT applications in industry, health and smart homes"
    ],
    skills: ["IoT architecture", "Sensors", "MQTT", "IoT security"]
  },
  {
    slug: "anthropic-ai-fluency-builders",
    title: "AI Fluency for Builders",
    issuer: "Anthropic & CodePath",
    via: "Anthropic Academy",
    type: "Course",
    category: "AI & ML",
    date: null,
    credentialId: null,
    verifyUrl: null,
    verifyNote: "Certificate of completion issued by Anthropic and CodePath.",
    image: "/certificates/anthropic-ai-fluency-builders.webp",
    summary: "Anthropic and CodePath's course on working with AI effectively, ethically and safely when building software.",
    description: [
      "A course created by Anthropic with CodePath that teaches AI fluency to people who build things: knowing how to work with AI systems effectively, efficiently, ethically and safely.",
      "It is built around Anthropic's 4D AI Fluency Framework (Delegation, Description, Discernment and Diligence) and applies it to real building work, from deciding what to hand to AI to checking and owning what it produces."
    ],
    outcomes: [
      "Decide which parts of a task to delegate to AI and which to keep (Delegation)",
      "Give AI clear goals, context and constraints (Description)",
      "Critically evaluate AI output for accuracy and quality (Discernment)",
      "Take responsibility for AI-assisted work and be open about it (Diligence)",
      "Use AI as a collaborator across the software building process"
    ],
    skills: ["AI fluency", "4D framework", "Prompting", "Responsible AI"]
  },
  {
    slug: "anthropic-claude-vertex-ai",
    title: "Claude with Google Vertex AI",
    issuer: "Anthropic",
    via: "Anthropic Academy",
    type: "Course",
    category: "AI & ML",
    date: null,
    credentialId: null,
    verifyUrl: null,
    verifyNote: "Certificate of completion issued by Anthropic.",
    image: "/certificates/anthropic-claude-vertex-ai.webp",
    summary: "Building applications with Claude models through Google Cloud's Vertex AI.",
    description: [
      "Anthropic's developer course on building with Claude through Google Cloud's Vertex AI platform.",
      "It goes from the first API request through prompt engineering and evaluation to tool use, retrieval-augmented generation, the Model Context Protocol and agent workflows, along with features such as prompt caching and extended thinking."
    ],
    outcomes: [
      "Call Claude models on Vertex AI and manage multi-turn conversations",
      "Write, test and evaluate prompts systematically",
      "Give Claude tools and handle tool calls",
      "Build retrieval-augmented generation pipelines",
      "Connect Claude to tools and data with the Model Context Protocol",
      "Design workflows and agents, using prompt caching and extended thinking"
    ],
    skills: ["Claude API", "Vertex AI", "Tool use", "RAG", "MCP", "Prompt evaluation"]
  }
];

export const certifications = records.map((c) => ({ ...LOOK[c.category], ...c }));

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-06-21" → "21 Jun 2026"; null → "Not dated". */
export function formatDate(iso, { short = false } = {}) {
  if (!iso) return "Not dated";
  const [y, m, d] = iso.split("-").map(Number);
  return short ? `${MONTHS[m - 1]} ${y}` : `${d} ${MONTHS[m - 1]} ${y}`;
}

/** Totals shown at the top of the certifications page. */
export function certStats(list = certifications) {
  const issuers = new Set(list.flatMap((c) => c.issuer.split(" & ")));
  const courses = list.reduce((n, c) => n + (c.courses ? c.courses.length : c.type === "Course" ? 1 : 0), 0);
  const verifiable = list.filter((c) => c.verifyUrl).length;
  return { records: list.length, issuers: issuers.size, courses, verifiable };
}
