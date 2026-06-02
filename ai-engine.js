/*
  AI Resume Builder & ATS Optimizer - Core AI & ATS Engine
  Provides local NLP heuristics, ATS scanning calculations,
  STAR-based professional bullet rewriting, and conversational chatbot interactions.
*/

// Industry Keywords Library for standard domains (Expanded to 8 premium domains)
const INDUSTRY_KEYWORDS = {
  "software-engineer": [
    "React", "Node.js", "TypeScript", "JavaScript", "Python", "SQL", "REST APIs", 
    "AWS", "Docker", "System Architecture", "Git", "CI/CD", "Unit Testing", 
    "Agile", "Scrum", "Redux", "GraphQL", "NoSQL", "Microservices", "Cloud Computing",
    "Clean Code", "Design Patterns", "Webpack", "Performance Tuning", "Next.js", "Serverless"
  ],
  "product-manager": [
    "Product Strategy", "Product Roadmap", "User Research", "Agile Methodology", 
    "Scrum", "A/B Testing", "KPIs", "Stakeholder Management", "SQL", "Data Analytics", 
    "User Stories", "Feature Prioritization", "Market Analysis", "Cross-Functional Leadership", 
    "JIRA", "Confluence", "Figma", "Customer Discovery", "Product Lifecycle", "Wireframing",
    "Launch Strategy", "Competitive Analysis", "User Journey", "Product Prioritization"
  ],
  "data-analyst": [
    "SQL", "Python", "R", "Tableau", "Power BI", "Data Visualization", "Data Modeling", 
    "Predictive Analytics", "Statistics", "A/B Testing", "Excel", "Data Cleaning", 
    "ETL Pipelines", "Pandas", "NumPy", "Business Intelligence", "KPIs", "Regression Analysis", 
    "Google Analytics", "Data-driven Decision Making", "BigQuery", "Snowflake", "Data Warehousing"
  ],
  "devops-engineer": [
    "Kubernetes", "Docker", "Terraform", "CI/CD", "Jenkins", "Ansible", "CloudFormation",
    "Prometheus", "Grafana", "AWS", "Azure", "GCP", "Infrastructure as Code", "Linux",
    "Bash", "Python", "GitLab CI", "CloudWatch", "Microservices", "System Security",
    "Helm Charts", "Nginx", "System Observability", "VPC Networking", "Configuration Automation"
  ],
  "uiux-designer": [
    "Figma", "User Research", "Wireframing", "Prototyping", "Design Systems", "Typography",
    "Information Architecture", "Usability Testing", "Interaction Design", "Visual Design",
    "User Journeys", "Persona Development", "Adobe XD", "Creative Suite", "HEURISTIC Evaluation",
    "Typography Scales", "Site Mapping", "Zeplin Handoff", "Visual Mockups", "Responsive Layouts"
  ],
  "digital-marketer": [
    "SEO", "Google Analytics", "Content Marketing", "PPC Campaigns", "SEM", "Email Marketing",
    "Hubspot", "Marketing Automation", "Copywriting", "Growth Hacking", "Social Media Marketing",
    "A/B Testing", "CRO", "UTM Tracking", "ROI Optimization", "Brand Strategy",
    "Google Ads", "Lead Nurturing", "SEO Keyword Audit", "ROAS Enhancement", "SaaS Growth"
  ],
  "data-scientist": [
    "Python", "R", "Machine Learning", "Deep Learning", "SQL", "TensorFlow", "PyTorch",
    "Scikit-Learn", "Predictive Modeling", "Statistics", "NLP", "Data Visualization",
    "Clustering", "Regression Analysis", "Big Data", "Spark", "Pandas", "NumPy",
    "Neural Networks", "Feature Engineering", "Dataset Cleaning", "Anomaly Detection"
  ],
  "corporate-banker": [
    "Financial Modeling", "Credit Risk", "Portfolio Management", "Corporate Valuation",
    "M&A Advisory", "Due Diligence", "Compliance", "Risk Management", "Quantitative Analysis",
    "Underwriting", "Excel Modeling", "Commercial Lending", "Financial Analysis", "Client Relations",
    "LBO Modeling", "DCF Valuation", "Debt Package Structuring", "Deal Pipeline Management"
  ]
};

// List of high-impact ATS-friendly Action Verbs
const ACTION_VERBS = [
  "Engineered", "Developed", "Spearheaded", "Optimized", "Designed", "Architected", 
  "Implemented", "Automated", "Orchestrated", "Formulated", "Supervised", "Coordinated", 
  "Pioneered", "Elevated", "Accelerated", "Catapulted", "Maximized", "Minimized", 
  "Redesigned", "Streamlined", "Negotiated", "Secured", "Constructed", "Cultivated", 
  "Executed", "Expanded", "Generated", "Directed", "Established", "Mentored"
];

// Heuristic rewrites for bullet points (STAR method)
const BULLET_POLISHER_DATABASE = [
  {
    triggers: ["bug", "fixed bug", "fixing bug", "errors"],
    replacements: [
      "Systematically debugged and optimized core software modules, eliminating [X]+ critical security vulnerabilities and increasing overall system stability by [Y]%.",
      "Designed and deployed comprehensive error-handling frameworks, reducing regression bugs by [X]% and enhancing system reliability under high loads.",
      "Diagnosed and resolved complex integration bottlenecks, restoring [X]% functionality and improving API response consistency."
    ]
  },
  {
    triggers: ["website", "site", "webpage", "built web", "wrote HTML"],
    replacements: [
      "Engineered a responsive, high-performance web application utilizing modern frameworks, reducing page load latencies by [X]% and increasing user retention by [Y]%.",
      "Architected and deployed modular, accessible frontend components, improving SEO rankings and ensuring seamless accessibility (WCAG AA compliance).",
      "Refactored legacy codebases into modern clean architecture, accelerating development team velocity by [X]% and minimizing layout shift indexes."
    ]
  },
  {
    triggers: ["database", "db", "queries", "sql", "table"],
    replacements: [
      "Architected and optimized enterprise database schemas, reducing query execution latencies by [X]% and securing high-volume transaction pathways.",
      "Designed robust indexing strategies and streamlined complex SQL queries, improving backend processing throughput by [X]% and ensuring data integrity.",
      "Successfully migrated on-premise relational databases to highly scalable cloud architectures, reducing storage costs by [X]%."
    ]
  },
  {
    triggers: ["team", "managed team", "led team", "helped people", "taught"],
    replacements: [
      "Orchestrated and mentored a high-performing, cross-functional squad of [X]+ engineers, increasing sprint velocity by [Y]% and delivering key milestones ahead of schedule.",
      "Spearheaded collaborative technical workshops and pair-programming programs, accelerating new hire onboarding ramp-up times by [X]%.",
      "Coordinated cross-departmental product alignment initiatives, streamlining project delivery timelines and eliminating production bottlenecks."
    ]
  },
  {
    triggers: ["test", "testing", "unit test", "qa"],
    replacements: [
      "Designed and executed rigorous automated unit and integration testing pipelines, elevating code coverage to [X]% and preventing major release defects.",
      "Pioneered QA automation frameworks that reduced manual testing overhead by [X]% and guaranteed stable continuous deployments.",
      "Formulated and implemented automated regression suites, assuring premium feature stability across multiple mobile and web platforms."
    ]
  },
  {
    triggers: ["customer", "client", "support", "helped client"],
    replacements: [
      "Cultivated deep client relationships and streamlined support ticket routing protocols, elevating customer satisfaction (CSAT) scores by [X]%.",
      "Spearheaded responsive feedback loops that translated customer pain points into actionable engineering features, decreasing churn rates by [X]%.",
      "Negotiated and resolved high-stakes client escalation requests, securing [X]% account retention and driving expansion opportunities."
    ]
  },
  {
    triggers: ["app", "mobile", "ios", "android"],
    replacements: [
      "Engineered and launched a high-performing mobile application to the App Store, generating over [X]+ downloads in the first month with a [Y]-star user rating.",
      "Optimized mobile assets and state management lifecycles, cutting battery consumption by [X]% and increasing active user session duration by [Y]%."
    ]
  },
  {
    triggers: ["speed", "fast", "performance", "slow"],
    replacements: [
      "Analyzed system bottlenecks and implemented critical performance optimizations, accelerating application rendering times by [X]% and decreasing server load by [Y]%.",
      "Optimized asset bundle sizes and configured advanced caching policies, reducing global page load times to under [X] seconds."
    ]
  },
  // --- NEW DOMAINS (DevOps, UI/UX, Marketing, Finance) ---
  {
    triggers: ["devops", "deploy", "infrastructure", "ci/cd", "pipeline", "servers", "kubernetes", "cloud"],
    replacements: [
      "Architected and engineered robust CI/CD deployment pipelines using GitLab and Terraform, cutting deployment cycle times by [X]% and establishing zero-downtime deployment policies.",
      "Configured highly scalable Kubernetes orchestrations across AWS clusters, accommodating a [X]x surge in user traffic while reducing hardware overhead by [Y]%.",
      "Established automated system monitoring and telemetry alerts with Prometheus and Grafana, driving average MTTR down by [X]%."
    ]
  },
  {
    triggers: ["design", "wireframe", "mockup", "figma", "ui", "ux", "user research"],
    replacements: [
      "Formulated and deployed a unified, accessible Figma design system, enhancing designer-to-developer handoff speed by [X]% and securing WCAG AA compliance.",
      "Conducted extensive usability testing and structured interactive user flows, boosting user onboarding conversion metrics by [X]%.",
      "Redesigned legacy workflows and constructed high-fidelity prototypes, elevating overall customer satisfaction (CSAT) score by [X] points."
    ]
  },
  {
    triggers: ["marketing", "seo", "campaign", "ads", "social media", "sales"],
    replacements: [
      "Spearheaded multi-channel digital SEO and content campaigns, generating a [X]% increase in organic web acquisition traffic and capturing $[Y] in sales pipelines.",
      "Structured and optimized PPC campaigns and email automation sequences, lowering overall CAC by [X]% and raising campaign ROAS to [Y]x.",
      "Constructed A/B testing frameworks for landing pages, raising click-through rates (CTR) by [X]% and maximizing email click margins."
    ]
  },
  {
    triggers: ["finance", "modeling", "financial", "valuation", "bank", "deal"],
    replacements: [
      "Constructed granular discounted cash flow (DCF) and leveraged buyout (LBO) financial models, advising executive leadership on a high-stakes $[X] merger transaction.",
      "Evaluated credit risk parameters and structured commercial loan packages, securing [X]% compliance with underwriting parameters.",
      "Formulated comprehensive portfolio risk models, reducing asset exposure volatility by [X]% while maximizing investment yield thresholds."
    ]
  }
];

// General fallbacks if no bullet pattern fits
const VERB_FALLBACKS = [
  "Spearheaded the development and optimization of core operational systems, driving a [X]% boost in process efficiency.",
  "Designed and executed automated pipeline integrations, reducing delivery cycle overhead by [X]% while sustaining zero-downtime guidelines.",
  "Engineered robust, highly reusable modular layouts, elevating visual interface quality and raising engagement metrics by [X]%."
];

// Dictionaries for dynamic sentence restructuring
const STRONG_ACTION_VERBS = [
  "Spearheaded", "Engineered", "Orchestrated", "Pioneered", "Architected", 
  "Optimized", "Streamlined", "Formulated", "Decongested", "Catapulted"
];

const WEAK_VERB_MAPPING = {
  "made": "Engineered",
  "did": "Executed",
  "helped": "Collaborated on",
  "wrote": "Formulated",
  "worked on": "Spearheaded design of",
  "managed": "Orchestrated",
  "used": "Leveraged",
  "created": "Architected",
  "ran": "Directed",
  "built": "Constructed"
};

/**
 * Parses bullet point text and polishes it using industry database
 * @param {string} text 
 * @returns {string} Highly polished resume bullet point
 */
function polishBulletPoint(text) {
  if (!text || text.trim() === "") return "";
  const cleaned = text.toLowerCase().trim();
  
  // 1. Look for exact match in database triggers
  for (const entry of BULLET_POLISHER_DATABASE) {
    for (const trigger of entry.triggers) {
      if (cleaned.includes(trigger)) {
        // Return random suitable high-impact alternative
        const index = Math.floor(Math.random() * entry.replacements.length);
        return entry.replacements[index];
      }
    }
  }
  
  // 2. Advanced Dynamic STAR Sentence Assembly (Heuristic Restructuring)
  let workingText = text.trim();
  
  // Remove leading bullet characters
  workingText = workingText.replace(/^[•\-\*\s✓]+/, "").trim();
  
  // Swap starting weak verbs if detected
  let firstWord = workingText.split(" ")[0].toLowerCase();
  let replacedVerb = false;
  let newStart = "";
  
  Object.keys(WEAK_VERB_MAPPING).forEach(weak => {
    if (workingText.toLowerCase().startsWith(weak + " ") && !replacedVerb) {
      const remaining = workingText.slice(weak.length).trim();
      newStart = WEAK_VERB_MAPPING[weak] + " " + remaining;
      replacedVerb = true;
    }
  });
  
  if (!replacedVerb) {
    // If it doesn't start with a strong verb, prepend one
    const startsWithVerb = ACTION_VERBS.some(v => v.toLowerCase() === firstWord);
    if (!startsWithVerb) {
      const randomVerb = STRONG_ACTION_VERBS[Math.floor(Math.random() * STRONG_ACTION_VERBS.length)];
      // Lowercase the original first word if it was a generic noun
      newStart = randomVerb + " " + workingText.charAt(0).toLowerCase() + workingText.slice(1);
    } else {
      // Starts with a strong verb, capitalize it properly
      newStart = workingText.charAt(0).toUpperCase() + workingText.slice(1);
    }
  }
  
  // Remove trailing period if present for clean appending
  if (newStart.endsWith(".")) {
    newStart = newStart.slice(0, -1);
  }
  
  // Check if sentence already has a metric/number. If not, append a custom STAR impact clause!
  const hasNumber = /\b\d+/.test(newStart);
  if (!hasNumber) {
    // Context-sensitive metrics
    if (cleaned.includes("design") || cleaned.includes("figma") || cleaned.includes("ui") || cleaned.includes("user") || cleaned.includes("ux")) {
      newStart += ", optimizing interface efficiency by [X]% and elevating usability satisfaction metrics by [Y]%";
    } else if (cleaned.includes("devops") || cleaned.includes("server") || cleaned.includes("cloud") || cleaned.includes("pipeline") || cleaned.includes("deploy")) {
      newStart += ", achieving a [X]% reduction in deployment cycle durations and securing [Y]% system reliability";
    } else if (cleaned.includes("seo") || cleaned.includes("marketing") || cleaned.includes("ads") || cleaned.includes("social") || cleaned.includes("sales")) {
      newStart += ", driving a [X]% increase in organic customer acquisition and lowering campaign acquisition costs by [Y]%";
    } else if (cleaned.includes("finance") || cleaned.includes("model") || cleaned.includes("valuation") || cleaned.includes("budget")) {
      newStart += ", reducing operational forecast volatility by [X]% and identifying $[Y] in capital saving avenues";
    } else if (cleaned.includes("code") || cleaned.includes("react") || cleaned.includes("sql") || cleaned.includes("api") || cleaned.includes("database")) {
      newStart += ", resulting in a [X]% improvement in processing latency and cutting infrastructure overhead by [Y]%";
    } else {
      newStart += ", driving a [X]% increase in operational throughput and establishing elevated execution benchmarks";
    }
  }
  
  // Append closing period
  return newStart + ".";
}

/**
 * Calculates a comprehensive ATS Score and provides optimizations
 * @param {Object} resumeData The entire resume data structure
 * @returns {Object} Analytical review metrics
 */
function calculateATSScore(resumeData) {
  let score = 0;
  let breakdown = {
    completeness: 0,  // max 20
    actionVerbs: 0,   // max 25
    metrics: 0,       // max 20
    keywords: 0       // max 35
  };
  
  let criticalImprovements = [];
  let matchedKeywords = [];
  let missingKeywords = [];
  
  // --- 1. COMPLETENESS & STRUCTURE (20%) ---
  let completePoints = 0;
  if (resumeData.name && resumeData.name.trim().length > 3) completePoints += 4;
  if (resumeData.email && resumeData.email.includes("@")) completePoints += 4;
  if (resumeData.phone && resumeData.phone.trim().length > 5) completePoints += 2;
  if (resumeData.location && resumeData.location.trim().length > 3) completePoints += 2;
  if (resumeData.summary && resumeData.summary.trim().length > 30) completePoints += 4;
  if (resumeData.skills && (resumeData.skills.technical || "").trim().length > 5) completePoints += 4;
  breakdown.completeness = completePoints;
  
  if (completePoints < 12) {
    criticalImprovements.push({ text: "Complete your contact details and professional summary", urgent: true });
  }
  
  // --- 2. ACTION VERB DETECTOR (25%) ---
  let verbCount = 0;
  let allBulletsText = "";
  
  // Gather experience & project text
  if (resumeData.experience && Array.isArray(resumeData.experience)) {
    resumeData.experience.forEach(exp => {
      if (exp.responsibilities) allBulletsText += " " + exp.responsibilities;
    });
  }
  if (resumeData.projects && Array.isArray(resumeData.projects)) {
    resumeData.projects.forEach(proj => {
      if (proj.description) allBulletsText += " " + proj.description;
    });
  }
  
  // Count matches
  ACTION_VERBS.forEach(verb => {
    const regex = new RegExp("\\b" + verb + "\\b", "gi");
    const matches = allBulletsText.match(regex);
    if (matches) {
      verbCount += matches.length;
    }
  });
  
  // 1 point per verb match, max 25
  breakdown.actionVerbs = Math.min(25, verbCount * 3);
  if (breakdown.actionVerbs < 15) {
    criticalImprovements.push({ text: "Increase use of strong, descriptive action verbs (e.g. Engineered, Spearheaded)", urgent: true });
  } else {
    criticalImprovements.push({ text: "Excellent action verb usage!", urgent: false });
  }

  // --- 3. METRICS AND QUANTIFIED RESULTS (20%) ---
  // Search for numbers, percentages, dollar signs, KPI triggers
  const metricRegex = /\b\d+%\b|\b\d+\s*(?:K|M|B)?\b|\$\d+/g;
  const metricMatches = allBulletsText.match(metricRegex);
  let metricCount = metricMatches ? metricMatches.length : 0;
  
  // Count unfilled placeholders
  const placeholderRegex = /\[([A-Za-z0-9\s%$-]+)\]/g;
  const placeholderMatches = ((resumeData.summary || "") + " " + allBulletsText).match(placeholderRegex);
  const placeholderCount = placeholderMatches ? placeholderMatches.length : 0;

  breakdown.metrics = Math.min(20, metricCount * 4);
  
  if (placeholderCount > 0) {
    criticalImprovements.push({
      text: `You have ${placeholderCount} unfilled metric placeholder(s) (e.g. [X]%). Click them directly in the Live Preview to replace them with your actual numbers!`,
      urgent: true
    });
    // Penalize metrics score for having unfilled placeholders
    breakdown.metrics = Math.max(0, breakdown.metrics - placeholderCount * 3);
  } else if (breakdown.metrics < 12) {
    criticalImprovements.push({ text: "Add more quantifiable achievements (% speeds, $ budgets, team sizes)", urgent: true });
  } else {
    criticalImprovements.push({ text: "Great inclusion of measurable performance metrics!", urgent: false });
  }

  // --- 4. KEYWORDS & JOB DESCRIPTION MATCH (35%) ---
  let keywordPoints = 0;
  let targetKeywords = [];
  
  // Parse target role keywords
  const targetRoleClean = (resumeData.targetRole || "").toLowerCase().trim();
  let foundPreset = false;
  
  Object.keys(INDUSTRY_KEYWORDS).forEach(presetKey => {
    const presetClean = presetKey.replace("-", " ");
    if (targetRoleClean.includes(presetClean) || targetRoleClean.includes(presetKey.split("-")[0])) {
      targetKeywords = [...INDUSTRY_KEYWORDS[presetKey]];
      foundPreset = true;
    }
  });
  
  // Fallback default keywords if no role matched
  if (!foundPreset) {
    targetKeywords = ["Management", "Leadership", "Communication", "Collaboration", "Strategy", "Execution", "Optimization", "Analysis", "Data", "Security"];
  }
  
  // Merge custom keywords from Job Description input if present
  if (resumeData.jobDesc && resumeData.jobDesc.trim().length > 10) {
    const jdClean = resumeData.jobDesc.toLowerCase();
    // Exclude common prepositions/conjunctions and extract nouns/adjectives
    const potentialBuzzwords = [
      "react", "angular", "vue", "javascript", "python", "aws", "docker", "kubernetes", "cloud", 
      "pipeline", "database", "analytics", "dashboard", "scrum", "agile", "strategy", "roadmap", 
      "marketing", "seo", "sales", "finance", "compliance", "testing", "automation", "ux", "ui", "figma",
      "terraform", "ansible", "jenkins", "tableau", "powerbi", "sql", "hubspot", "pytorch", "tensorflow"
    ];
    potentialBuzzwords.forEach(buzz => {
      if (jdClean.includes(buzz) && !targetKeywords.some(k => k.toLowerCase() === buzz)) {
        // Add capitalization
        targetKeywords.push(buzz.charAt(0).toUpperCase() + buzz.slice(1));
      }
    });
  }

  // Check matching status
  const resumeTextLower = (
    (resumeData.summary || "") + " " +
    (resumeData.skills.technical || "") + " " +
    (resumeData.skills.tools || "") + " " +
    (resumeData.skills.languages || "") + " " +
    allBulletsText
  ).toLowerCase();
  
  // Deduplicate keywords list to prevent double counting
  const uniqueTargetKeywords = Array.from(new Set(targetKeywords));
  
  uniqueTargetKeywords.forEach(kw => {
    if (resumeTextLower.includes(kw.toLowerCase())) {
      matchedKeywords.push(kw);
      keywordPoints += 3.0; // Dynamic scale based on role density
    } else {
      missingKeywords.push(kw);
    }
  });
  
  breakdown.keywords = Math.min(35, Math.ceil(keywordPoints));
  
  if (missingKeywords.length > 5) {
    criticalImprovements.push({ text: `Missing key role competencies: ${missingKeywords.slice(0, 3).join(", ")}`, urgent: true });
  } else {
    criticalImprovements.push({ text: "Outstanding keyword density alignment", urgent: false });
  }

  // --- FINAL SCORE SUMMATION ---
  score = breakdown.completeness + breakdown.actionVerbs + breakdown.metrics + breakdown.keywords;
  score = Math.min(100, Math.max(10, Math.round(score)));
  
  // Set descriptive status message
  let statusText = "Action Needed";
  let statusDesc = "Your resume has critical formatting gaps and lacks keywords. Recruiter conversion will be low.";
  
  if (score >= 85) {
    statusText = "Excellent (Interview Ready)";
    statusDesc = "Superb keyword density, high-action verbs, and excellent STAR achievements. Ready for submission!";
  } else if (score >= 70) {
    statusText = "Good (Highly Competitive)";
    statusDesc = "Highly competitive profile. Incorporate a few more metrics and missing keywords to break into 90+ percentile.";
  } else if (score >= 45) {
    statusText = "Needs Refinement";
    statusDesc = "Good structural start, but lacks measurable metrics and critical job-role matching keywords. Use the AI Polisher!";
  }
  
  return {
    score: score,
    status: statusText,
    desc: statusDesc,
    matchedKeywords: matchedKeywords,
    missingKeywords: missingKeywords,
    improvements: criticalImprovements
  };
}

/**
 * Handles chatbot conversation and generates responses
 * @param {string} userMessage Input text from chatbox
 * @param {string} currentRole Selected target job role
 * @returns {string} Professional chatbot advisor response (markdown supported)
 */
function generateChatbotResponse(userMessage, currentRole) {
  if (!userMessage || userMessage.trim() === "") return "Please let me know what you'd like to work on!";
  
  const msgClean = userMessage.toLowerCase().trim();
  
  // 1. Rewrite requests
  if (msgClean.includes("rewrite") || msgClean.includes("polish") || msgClean.includes("improve") || msgClean.includes("bullet")) {
    // Try to extract the phrase to rewrite
    let phrase = userMessage.replace(/rewrite|polish|improve|bullet/gi, "").trim();
    if (phrase.startsWith(":") || phrase.startsWith("-")) {
      phrase = phrase.slice(1).trim();
    }
    
    if (phrase.length < 5) {
      return "Sure! Please paste the exact bullet point or sentence you'd like me to polish (e.g. *'I managed some databases and sped up query times'*).";
    }
    
    const polished = polishBulletPoint(phrase);
    return `Here is a high-converting, professional bullet point optimized using the **STAR Method** (Situation, Task, Action, Result) and recruiter action verbs:

✨ **"${polished}"**

*Why this works:*
- Commences with a high-impact action verb.
- Naturally weaves in standard technical skills.
- Embeds an interactive metric placeholder (like **[X]%**) so you can click and edit it in the Live Preview to add your own actual business impact.

You can click and copy this directly into your Experience section!`;
  }
  
  // 2. Keyword requests
  if (msgClean.includes("keyword") || msgClean.includes("skills") || msgClean.includes("ats")) {
    let presetKey = "software-engineer";
    const cleanRole = (currentRole || "").toLowerCase();
    
    if (cleanRole.includes("product")) presetKey = "product-manager";
    else if (cleanRole.includes("data analyst")) presetKey = "data-analyst";
    else if (cleanRole.includes("devops")) presetKey = "devops-engineer";
    else if (cleanRole.includes("design") || cleanRole.includes("ui") || cleanRole.includes("ux")) presetKey = "uiux-designer";
    else if (cleanRole.includes("marketing") || cleanRole.includes("marketer")) presetKey = "digital-marketer";
    else if (cleanRole.includes("data scientist") || cleanRole.includes("science")) presetKey = "data-scientist";
    else if (cleanRole.includes("banker") || cleanRole.includes("finance")) presetKey = "corporate-banker";
    
    const keywords = INDUSTRY_KEYWORDS[presetKey] || ["Leadership", "Stakeholder Management", "Agile", "SQL", "Technical Architecture"];
    return `To optimize your resume for an ATS scanner targeting **${currentRole || "Professional roles"}**, ensure you weave in these top-tier industry keywords:

${keywords.map(k => `• **${k}**`).join("\n")}

*Pro Recruiter Tip:* Avoid 'keyword stuffing' (just listing them in a block). Instead, incorporate them naturally into your Professional Summary and Experience bullet descriptions (e.g., *"Utilized **${keywords[0]}** to deliver..."*).`;
  }

  // 3. Greeting
  if (msgClean.includes("hello") || msgClean.includes("hi ") || msgClean.includes("hey")) {
    return `Hello! I'm your AI Recruiter Advisor. 💼 

I can:
1. **Polish your bullets** to sound like a senior executive (e.g., ask: *"Rewrite 'coded a web app'"*).
2. **Recommend ATS keywords** for specific roles.
3. **Audit your current ATS score** and give custom improvement tips.

What role are we targeting today?`;
  }
  
  // 4. Default fallback
  const basicPolished = polishBulletPoint(userMessage);
  return `Excellent point. If we rewrite that to align with premium ATS requirements, we can structure it like this:

✨ **"${basicPolished}"**

*Recruiter Insight:* Always highlight the business benefit of your efforts. Did you save time? Did you cut costs? Did you increase revenue? 

Would you like me to recommend top keywords for your target role or critique another bullet point?`;
}

/**
 * Generates a high-converting cover letter based on resume and target job requirements
 * @param {Object} resumeData The active resume data structure
 * @param {string} jobDesc Optional target job listing requirements
 * @returns {string} Professional plain text cover letter
 */
function generateCoverLetterText(resumeData, jobDesc) {
  const name = resumeData.name || "Alex Mercer";
  const email = resumeData.email || "alex.mercer@devmail.tech";
  const phone = resumeData.phone || "+1 (415) 555-0142";
  const location = resumeData.location || "San Francisco, CA";
  const targetRole = resumeData.targetRole || "Highly Skilled Professional";
  const summary = resumeData.summary || "";
  
  // Format current date
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  
  // Gather skills details
  const techSkills = resumeData.skills.technical ? resumeData.skills.technical.split(",").slice(0, 4).map(s => s.trim()).join(", ") : "core industry technologies";
  const tools = resumeData.skills.tools ? resumeData.skills.tools.split(",").slice(0, 3).map(s => s.trim()).join(", ") : "standard development frameworks";
  
  // Parse target company if possible from job desc
  let company = "Hiring Team";
  if (jobDesc && jobDesc.trim().length > 5) {
    // Simple heuristic search for company names
    const match = jobDesc.match(/(?:at|join|with)\s+([A-Z][a-zA-Z0-9\s]{2,20})(?:\s+corp|\s+inc|\s+systems|\s+solutions|\s+group)?/i);
    if (match && match[1] && match[1].toLowerCase().trim() !== "the") {
      company = match[1].trim();
    }
  }

  // Cover Letter Template Construction
  let letter = `${name}\n${location}\n${phone} | ${email}\n\n${today}\n\nTo,\nThe Hiring Committee\n${company}\n\n`;
  letter += `Subject: Application for ${targetRole} Position\n\n`;
  letter += `Dear Hiring Manager,\n\n`;
  
  // Opening Paragraph
  letter += `I am writing to express my enthusiastic interest in the ${targetRole} position at ${company}. As a dedicated professional with a proven track record of designing high-performance systems and managing cross-functional initiatives, I am confident that my technical skills and proactive execution capacity align perfectly with your organization's mission.\n\n`;
  
  // Core Pitch 1: Experience & Accomplishments
  if (resumeData.experience && resumeData.experience.length > 0 && resumeData.experience[0].role) {
    const latest = resumeData.experience[0];
    letter += `During my tenure as a ${latest.role} at ${latest.org || "my current firm"}, I have spearheaded several critical workflows focused on structural optimization and technical scaling. Specifically, I have excelled in ${latest.responsibilities ? latest.responsibilities.split("\n")[0].replace(/^[•\-\*\s✓]+/, "").trim().toLowerCase().replace(/\.$/, "") : "deploying high-yielding client-facing architectures"}. This background has cultivated my ability to translate complex business problems into actionable, elegant engineering solutions that consistently accelerate sprint delivery times.\n\n`;
  } else {
    letter += `Throughout my professional career, I have dedicated myself to building high-velocity digital solutions and resolving complex structural bottlenecks. I bring extensive experience coordinating cross-departmental product alignments, diagnosing system friction points, and implementing premium standard methodologies that drive tangible business outcomes.\n\n`;
  }

  // Core Pitch 2: Technical Skills
  letter += `My core technical competencies include extensive hands-on experience with ${techSkills}. Additionally, I have leveraged tools such as ${tools} to decongest backend lag margins, cut storage costs, and ensure WCAG AA compliance interfaces. I thrive in collaborative, fast-paced environments where standard methodologies, clean architectures, and automated regression suites are utilized to sustain zero-downtime deployment pipelines.\n\n`;

  // Closing Paragraph
  letter += `What excites me most about joining ${company} is your dedication to technological leadership and customer-centric design. I am eager to bring my background in high-velocity execution and performance tuning to your engineering teams, and I am confident that I can make a rapid, positive contribution to your bottom line.\n\n`;
  
  letter += `Thank you for your time, consideration, and review of my qualifications. I welcome the opportunity to discuss how my skill set and strategic vision can add value to the ${company} squad during a personal conversation.\n\n`;
  
  letter += `Sincerely,\n\n${name}`;
  
  return letter;
}
