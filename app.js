/*
  AI Resume Builder & ATS Optimizer - Main Application Controller
  Coordinates form state, live canvas rendering, preset loading, 
  real-time ATS score animations, print routines, and event hookups.
*/

// Application State
let resumeData = {
  targetRole: "",
  jobDesc: "",
  name: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  summary: "",
  skills: {
    technical: "",
    tools: "",
    languages: ""
  },
  experience: [],
  projects: [],
  education: [],
  certifications: "",
  achievements: ""
};

let activeTemplate = "classic";

// DOM Elements
document.addEventListener("DOMContentLoaded", () => {
  // Initialize original UI helpers
  initAccordions();
  initDynamicListBuilders();
  initPresetLoader();
  initFormBindings();
  initAIPolishers();
  initChatbot();
  initExport();
  initTemplateSelectors();
  initInteractivePlaceholders();
  
  // Initialize SaaS bindings & auth loops
  initSaaSEvents();
  checkSupabaseConnection();
  initSaaSAuth();
});

// --- 1. ACCORDION CONTROLLER ---
function initAccordions() {
  const headers = document.querySelectorAll(".accordion-header");
  headers.forEach(header => {
    header.addEventListener("click", () => {
      const item = header.parentElement;
      const isActive = item.classList.contains("active");
      
      // Close other accordions
      document.querySelectorAll(".accordion-item").forEach(i => i.classList.remove("active"));
      
      if (!isActive) {
        item.classList.add("active");
      }
    });
  });
}

// --- 2. DYNAMIC LIST BUILDERS (Experience, Projects, Education) ---
function initDynamicListBuilders() {
  // Experience Add
  document.getElementById("btn-add-experience").addEventListener("click", () => {
    addExperienceRecord();
    updateATSScore();
    renderResume();
  });
  
  // Project Add
  document.getElementById("btn-add-project").addEventListener("click", () => {
    addProjectRecord();
    updateATSScore();
    renderResume();
  });
  
  // Education Add
  document.getElementById("btn-add-education").addEventListener("click", () => {
    addEducationRecord();
    updateATSScore();
    renderResume();
  });
}

function addExperienceRecord(data = null) {
  const container = document.getElementById("experience-list-builder");
  const index = container.children.length;
  
  const record = {
    role: data ? data.role : "",
    org: data ? data.org : "",
    dates: data ? data.dates : "",
    responsibilities: data ? data.responsibilities : ""
  };
  
  resumeData.experience.push(record);
  
  const card = document.createElement("div");
  card.className = "list-item-card";
  card.dataset.index = index;
  card.innerHTML = `
    <button class="list-item-delete" type="button" title="Delete record">✕</button>
    <div class="form-grid">
      <div class="form-group">
        <label>Job Title / Role *</label>
        <input type="text" class="exp-role" value="${record.role}" placeholder="e.g. Senior Software Engineer">
      </div>
      <div class="form-group">
        <label>Organization & Location *</label>
        <input type="text" class="exp-org" value="${record.org}" placeholder="e.g. TechCorp | San Francisco, CA">
      </div>
      <div class="form-group">
        <label>Employment Dates *</label>
        <input type="text" class="exp-dates" value="${record.dates}" placeholder="e.g. Mar 2023 - Present">
      </div>
      <div class="form-group full-width">
        <label>Key Responsibilities & Achievements (One bullet per line) *</label>
        <div class="bullet-input-wrapper">
          <textarea class="exp-responsibilities" placeholder="Developed core web APIs...\nFixed latency bottlenecks...">${record.responsibilities}</textarea>
          <div class="ai-enhance-bar">
            <button type="button" class="ai-polish-btn exp-ai-polish">
              <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 22 22 22"></polygon></svg>
              ✨ AI Polish Bullets
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
  
  // Attach event listeners
  card.querySelector(".list-item-delete").addEventListener("click", () => {
    card.remove();
    reindexItems("experience");
    updateATSScore();
    renderResume();
  });
  
  const bindInputs = ["exp-role", "exp-org", "exp-dates", "exp-responsibilities"];
  bindInputs.forEach(cls => {
    card.querySelector(`.${cls}`).addEventListener("input", (e) => {
      const idx = parseInt(card.dataset.index);
      const prop = cls === "exp-role" ? "role" : cls === "exp-org" ? "org" : cls === "exp-dates" ? "dates" : "responsibilities";
      resumeData.experience[idx][prop] = e.target.value;
      updateATSScore();
      renderResume();
    });
  });
  
  // Individual AI Bullet Polish Binding
  card.querySelector(".exp-ai-polish").addEventListener("click", () => {
    const textarea = card.querySelector(".exp-responsibilities");
    const originalText = textarea.value;
    if (!originalText || originalText.trim().length < 5) return;
    
    const btn = card.querySelector(".exp-ai-polish");
    btn.classList.add("loading");
    btn.innerHTML = `Polishing...`;
    
    setTimeout(() => {
      const lines = originalText.split("\n");
      const polishedLines = lines.map(line => polishBulletPoint(line));
      textarea.value = polishedLines.join("\n");
      
      // Update state
      const idx = parseInt(card.dataset.index);
      resumeData.experience[idx].responsibilities = textarea.value;
      
      btn.classList.remove("loading");
      btn.innerHTML = `✨ AI Polish Bullets`;
      updateATSScore();
      renderResume();
      addBotMessage(`I've polished the job achievements for your role as **${resumeData.experience[idx].role || "Experience Record"}** using professional action verbs and impact metrics! Copy them into your final draft.`);
    }, 800);
  });
  
  container.appendChild(card);
}

function addProjectRecord(data = null) {
  const container = document.getElementById("projects-list-builder");
  const index = container.children.length;
  
  const record = {
    title: data ? data.title : "",
    tech: data ? data.tech : "",
    description: data ? data.description : ""
  };
  
  resumeData.projects.push(record);
  
  const card = document.createElement("div");
  card.className = "list-item-card";
  card.dataset.index = index;
  card.innerHTML = `
    <button class="list-item-delete" type="button" title="Delete record">✕</button>
    <div class="form-grid">
      <div class="form-group">
        <label>Project Title *</label>
        <input type="text" class="proj-title" value="${record.title}" placeholder="e.g. Serverless Cloud Dashboard">
      </div>
      <div class="form-group">
        <label>Technologies Used *</label>
        <input type="text" class="proj-tech" value="${record.tech}" placeholder="e.g. React.js, AWS Lambda, Node.js">
      </div>
      <div class="form-group full-width">
        <label>Project Description & Core Achievements (One bullet per line) *</label>
        <div class="bullet-input-wrapper">
          <textarea class="proj-desc" placeholder="Architected a backend pipeline that...\nOptimized image loading assets...">${record.description}</textarea>
          <div class="ai-enhance-bar">
            <button type="button" class="ai-polish-btn proj-ai-polish">
              <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 22 22 22"></polygon></svg>
              ✨ AI Polish Project
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
  
  card.querySelector(".list-item-delete").addEventListener("click", () => {
    card.remove();
    reindexItems("projects");
    updateATSScore();
    renderResume();
  });
  
  const bindInputs = ["proj-title", "proj-tech", "proj-desc"];
  bindInputs.forEach(cls => {
    card.querySelector(`.${cls}`).addEventListener("input", (e) => {
      const idx = parseInt(card.dataset.index);
      const prop = cls === "proj-title" ? "title" : cls === "proj-tech" ? "tech" : "description";
      resumeData.projects[idx][prop] = e.target.value;
      updateATSScore();
      renderResume();
    });
  });
  
  // AI Polish Project Description
  card.querySelector(".proj-ai-polish").addEventListener("click", () => {
    const textarea = card.querySelector(".proj-desc");
    const originalText = textarea.value;
    if (!originalText || originalText.trim().length < 5) return;
    
    const btn = card.querySelector(".proj-ai-polish");
    btn.classList.add("loading");
    btn.innerHTML = `Polishing...`;
    
    setTimeout(() => {
      const lines = originalText.split("\n");
      const polishedLines = lines.map(line => polishBulletPoint(line));
      textarea.value = polishedLines.join("\n");
      
      const idx = parseInt(card.dataset.index);
      resumeData.projects[idx].description = textarea.value;
      
      btn.classList.remove("loading");
      btn.innerHTML = `✨ AI Polish Project`;
      updateATSScore();
      renderResume();
      addBotMessage(`Polished project details for **${resumeData.projects[idx].title || "Project Record"}** successfully! Real-time metrics added.`);
    }, 800);
  });
  
  container.appendChild(card);
}

function addEducationRecord(data = null) {
  const container = document.getElementById("education-list-builder");
  const index = container.children.length;
  
  const record = {
    degree: data ? data.degree : "",
    school: data ? data.school : "",
    date: data ? data.date : "",
    gpa: data ? data.gpa : ""
  };
  
  resumeData.education.push(record);
  
  const card = document.createElement("div");
  card.className = "list-item-card";
  card.dataset.index = index;
  card.innerHTML = `
    <button class="list-item-delete" type="button" title="Delete record">✕</button>
    <div class="form-grid">
      <div class="form-group">
        <label>Degree & Major *</label>
        <input type="text" class="edu-degree" value="${record.degree}" placeholder="e.g. BS in Computer Science">
      </div>
      <div class="form-group">
        <label>School Name & Location *</label>
        <input type="text" class="edu-school" value="${record.school}" placeholder="e.g. Stanford University | Stanford, CA">
      </div>
      <div class="form-group">
        <label>Graduation Date *</label>
        <input type="text" class="edu-date" value="${record.date}" placeholder="e.g. Sep 2016 - Jun 2020">
      </div>
      <div class="form-group">
        <label>GPA & Achievements (Optional)</label>
        <input type="text" class="edu-gpa" value="${record.gpa}" placeholder="e.g. GPA: 3.8/4.0, Dean's List">
      </div>
    </div>
  `;
  
  card.querySelector(".list-item-delete").addEventListener("click", () => {
    card.remove();
    reindexItems("education");
    updateATSScore();
    renderResume();
  });
  
  const bindInputs = ["edu-degree", "edu-school", "edu-date", "edu-gpa"];
  bindInputs.forEach(cls => {
    card.querySelector(`.${cls}`).addEventListener("input", (e) => {
      const idx = parseInt(card.dataset.index);
      const prop = cls === "edu-degree" ? "degree" : cls === "edu-school" ? "school" : cls === "edu-date" ? "date" : "gpa";
      resumeData.education[idx][prop] = e.target.value;
      updateATSScore();
      renderResume();
    });
  });
  
  container.appendChild(card);
}

function reindexItems(type) {
  const containerId = type === "experience" ? "experience-list-builder" : type === "projects" ? "projects-list-builder" : "education-list-builder";
  const container = document.getElementById(containerId);
  
  // Re-write resumeData array
  const tempArray = [];
  
  Array.from(container.children).forEach((card, newIdx) => {
    card.dataset.index = newIdx;
    
    if (type === "experience") {
      tempArray.push({
        role: card.querySelector(".exp-role").value,
        org: card.querySelector(".exp-org").value,
        dates: card.querySelector(".exp-dates").value,
        responsibilities: card.querySelector(".exp-responsibilities").value
      });
    } else if (type === "projects") {
      tempArray.push({
        title: card.querySelector(".proj-title").value,
        tech: card.querySelector(".proj-tech").value,
        description: card.querySelector(".proj-desc").value
      });
    } else {
      tempArray.push({
        degree: card.querySelector(".edu-degree").value,
        school: card.querySelector(".edu-school").value,
        date: card.querySelector(".edu-date").value,
        gpa: card.querySelector(".edu-gpa").value
      });
    }
  });
  
  resumeData[type] = tempArray;
}

// --- 3. FORM BINDINGS ---
function initFormBindings() {
  const bindSimple = [
    { id: "input-target-role", prop: "targetRole" },
    { id: "input-job-desc", prop: "jobDesc" },
    { id: "input-fullname", prop: "name" },
    { id: "input-email", prop: "email" },
    { id: "input-phone", prop: "phone" },
    { id: "input-location", prop: "location" },
    { id: "input-linkedin", prop: "linkedin" },
    { id: "input-summary", prop: "summary" },
    { id: "input-certifications", prop: "certifications" },
    { id: "input-achievements", prop: "achievements" }
  ];
  
  bindSimple.forEach(item => {
    const el = document.getElementById(item.id);
    el.addEventListener("input", (e) => {
      resumeData[item.prop] = e.target.value;
      updateATSScore();
      renderResume();
    });
  });
  
  // Skills binding
  const skillsKeys = [
    { id: "input-skills-technical", key: "technical" },
    { id: "input-skills-tools", key: "tools" },
    { id: "input-skills-languages", key: "languages" }
  ];
  skillsKeys.forEach(item => {
    const el = document.getElementById(item.id);
    el.addEventListener("input", (e) => {
      resumeData.skills[item.key] = e.target.value;
      updateATSScore();
      renderResume();
    });
  });
}

// --- 4. AI POLISH INITIATORS (Summary) ---
function initAIPolishers() {
  document.getElementById("ai-polish-summary").addEventListener("click", () => {
    const summaryInput = document.getElementById("input-summary");
    const text = summaryInput.value;
    if (!text || text.trim().length < 10) return;
    
    const btn = document.getElementById("ai-polish-summary");
    btn.classList.add("loading");
    btn.innerHTML = `Polishing...`;
    
    setTimeout(() => {
      // Create high converting executive bio summary
      const targetRole = resumeData.targetRole || "Highly Skilled Professional";
      const techSkills = resumeData.skills.technical ? resumeData.skills.technical.split(",").slice(0, 3).join(", ") : "core business verticals";
      
      const refined = `Accomplished and results-driven ${targetRole} with a proven record of excellence in designing and optimizing ${techSkills}. Strategic architect of high-velocity operations, expert at resolving critical system bottlenecks and spearheading cross-functional collaboration. Highly proficient in fast-paced standard methodologies, devoted to accelerating organizational conversion rates and deploying scalable solutions that yield measurable corporate impact.`;
      
      summaryInput.value = refined;
      resumeData.summary = refined;
      
      btn.classList.remove("loading");
      btn.innerHTML = `✨ AI Polish Summary`;
      
      updateATSScore();
      renderResume();
      addBotMessage("I have polished your Professional Summary to represent a senior high-impact profile. It highlights your leading technologies and active execution competencies!");
    }, 900);
  });
}

// --- 5. PRE-FILLED PRESET INDUSTRY LOADERS ---
const MOCK_DATASETS = {
  "software-engineer": {
    targetRole: "Senior Frontend Engineer",
    jobDesc: "We are seeking a Senior Frontend Engineer proficient in React, TypeScript, and AWS cloud infrastructures. The ideal candidate should be able to optimize web performance, write clean unit testing, design reusable systems, and collaborate within high-velocity Scrum squads.",
    name: "Alex Mercer",
    email: "alex.mercer@devmail.tech",
    phone: "+1 (415) 555-0142",
    location: "San Francisco, CA",
    linkedin: "linkedin.com/in/alexmercer",
    summary: "Innovative Senior Frontend Engineer with 6+ years of experience designing and deploying high-performance web applications. Expert in React, TypeScript, and scalable cloud architectures. Proven track record of improving site loading speeds, establishing automated testing infrastructures, and leading cross-functional teams to deliver enterprise-grade software products.",
    skills: {
      technical: "ReactJS, NextJS, Redux Toolkit, Webpack Optimization, CI/CD Pipelines, AWS Deployments, Serverless Architecture",
      tools: "Git, Docker, JIRA, Webpack, Figma, VS Code",
      languages: "TypeScript, JavaScript (ES6+), HTML5, CSS3 (Flexbox/Grid), SQL"
    },
    experience: [
      {
        role: "Lead Frontend Engineer",
        org: "TechCorp Solutions | San Francisco, CA",
        dates: "Mar 2023 - Present",
        responsibilities: "Spearheaded the refactoring of an enterprise SaaS dashboard using React and TypeScript, boosting application responsiveness by 35% and reducing First Contentful Paint by 1.2s.\nOrchestrated a cross-functional squad of 5 engineers to deliver modular design components, accelerating release cycles by 20%.\nImplemented comprehensive Jest and React Testing Library suites, elevating unit test coverage from 45% to 92% and preventing major regressions."
      },
      {
        role: "Senior Software Engineer",
        org: "Innovate Systems | San Jose, CA",
        dates: "Jun 2020 - Feb 2023",
        responsibilities: "Engineered and launched an analytics visualization platform handling 5M+ daily queries, utilizing optimized SQL schemas and advanced indexing.\nStreamlined webpack bundle sizes by 40% through code splitting and tree shaking, improving mobile conversion rate by 14%."
      }
    ],
    projects: [
      {
        title: "E-Commerce Cloud Platform",
        tech: "React, Node.js, AWS S3, Stripe API",
        description: "Architected and built a serverless e-commerce platform processing $200K+ monthly transactions, achieving 99.99% operational uptime and sub-second API latencies."
      }
    ],
    education: [
      {
        degree: "Bachelor of Science in Computer Science",
        school: "Stanford University | Stanford, CA",
        date: "Sep 2016 - Jun 2020",
        gpa: "GPA: 3.85/4.00, Graduated with Honors"
      }
    ],
    certifications: "AWS Certified Solutions Architect - Associate\nCertified ScrumMaster (CSM)",
    achievements: "Recipient of the TechCorp Excellence Award (2024) for system performance optimizations.\nWinner of Stanford Hackathon (2019) out of 100+ competing engineering teams."
  },
  "product-manager": {
    targetRole: "Senior Technical Product Manager",
    jobDesc: "Looking for an elite Technical Product Manager to lead cloud and API platforms. Responsibilities include defining the product roadmap, coordinating cross-functional engineering teams, performing A/B testing analytics, features prioritization, and user stories formulation.",
    name: "Samantha Vance",
    email: "samantha.vance@productpro.io",
    phone: "+1 (312) 555-0982",
    location: "Chicago, IL",
    linkedin: "linkedin.com/in/samanthavance",
    summary: "Strategic Technical Product Manager with 7+ years of experience directing high-growth cloud SaaS products. Adept at bridging the gap between deep engineering concepts and business objectives. Proven capability to coordinate global teams, formulate roadmap strategy, boost active monthly users, and launch high-conversion software integrations.",
    skills: {
      technical: "Product Strategy, Roadmap Definition, API Platform Scaling, A/B Testing, User Discovery Research, Stakeholder Management",
      tools: "JIRA, Confluence, Figma, Tableau, Mixpanel, Excel",
      languages: "SQL (BigQuery), Python (Data Science), HTML/CSS"
    },
    experience: [
      {
        role: "Senior Technical Product Manager",
        org: "CloudStream Systems | Chicago, IL",
        dates: "Jan 2022 - Present",
        responsibilities: "Spearheaded the design and launch of an external API developer portal, growing API-driven platform revenue by 48% ($4.2M ARR increase).\nOrchestrated a roadmap prioritization schema utilizing SQL data models, reducing development backlog latency by 30%.\nCoordinated product lifecycles across 4 engineering clusters to roll out key billing integrations, driving customer onboarding conversion up by 22%."
      },
      {
        role: "Product Manager - Analytics",
        org: "MetricWise Corp | Boston, MA",
        dates: "Sep 2018 - Dec 2021",
        responsibilities: "Pioneered interactive dashboards utilizing Tableau and Mixpanel, increasing daily active user (DAU) retention rates by 18%.\nFormulated 50+ granular user stories and led sprint alignment meetings, accelerating time-to-market cycles by 15%."
      }
    ],
    projects: [
      {
        title: "Developer API Platform Engine",
        tech: "Postman, Swagger, OpenAPI, Node.js",
        description: "Orchestrated the engineering and release of a public OpenAPI compliant specification, decreasing third-party client integration onboarding cycles from 3 weeks to 2 days."
      }
    ],
    education: [
      {
        degree: "Master of Business Administration (MBA)",
        school: "Northwestern University (Kellogg) | Evanston, IL",
        date: "Sep 2016 - Jun 2018",
        gpa: "Specialization in Technology Management"
      }
    ],
    certifications: "Pragmatic Institute Certified (Level VI)\nProject Management Professional (PMP)",
    achievements: "Authored 3 widely cited whitepapers on modern cloud API architecture integration strategies.\nKeynote Speaker at Chicago Tech Leadership Conference (2025)."
  },
  "data-analyst": {
    targetRole: "Lead Business Data Analyst",
    jobDesc: "Seeking a Lead Business Data Analyst to construct BI reporting systems, run predictive analytics algorithms, manage data modeling pipelines, optimize ETL databases, write expert SQL schemas, and communicate KPI metrics clearly to executive stakeholders.",
    name: "Marcus Brody",
    email: "marcus.brody@analyticsgroup.net",
    phone: "+1 (206) 555-9083",
    location: "Seattle, WA",
    linkedin: "linkedin.com/in/marcusbrody",
    summary: "Expert Business Data Analyst with 5+ years of experience architecting analytical solutions and BI reporting suites. Specialized in deep-tier SQL database modeling, predictive analytics pipelines, and executive stakeholder presentation. Track record of uncovering cost-saving opportunities and structuring data assets to maximize conversions.",
    skills: {
      technical: "BI Reporting Suites, Data Modeling Schemas, ETL Pipeline Orchestration, Statistical Regression, Predictive Analytics, A/B Testing",
      tools: "Tableau, PowerBI, Excel, Airflow, Snowflake, Git",
      languages: "SQL (PostgreSQL/Redshift), Python (Pandas/Scikit-learn), R"
    },
    experience: [
      {
        role: "Lead Business Data Analyst",
        org: "Zeta Commerce | Seattle, WA",
        dates: "Nov 2022 - Present",
        responsibilities: "Architected scalable Snowflake data warehouses and Tableau dashboards, unlocking visual telemetry that cut marketing cost overhead by 25%.\nSpearheaded predictive user churn models in Python, enabling proactive outreach campaigns that successfully retained $1.8M in enterprise client accounts.\nOptimized legacy SQL query scripts, accelerating data warehouse ETL pipeline execution cycles by 40%."
      },
      {
        role: "Junior Data Analyst",
        org: "Acuity Business Consultants | Seattle, WA",
        dates: "Oct 2020 - Oct 2022",
        responsibilities: "Constructed comprehensive KPI dashboards for Fortune 500 stakeholders, providing clarity on operational metrics and driving 12% profit margins optimization.\nConducted extensive A/B testing analytics that raised landing page sign-up conversion metrics by 18%."
      }
    ],
    projects: [
      {
        title: "Predictive Sales forecasting Model",
        tech: "Python, Scikit-Learn, Redshift, Tableau",
        description: "Formulated a regression forecasting pipeline tracking 120+ micro-variables, attaining a 94.6% accuracy rate in forecasting seasonal revenue bounds."
      }
    ],
    education: [
      {
        degree: "Bachelor of Science in Applied Mathematics",
        school: "University of Washington | Seattle, WA",
        date: "Sep 2016 - Jun 2020",
        gpa: "GPA: 3.91/4.00, Summa Cum Laude"
      }
    ],
    certifications: "Google Data Analytics Professional Certificate\nTableau Desktop Certified Professional",
    achievements: "Designed an open-source Python telemetry script with 500+ GitHub stars.\nGraduated in top 2% of the Applied Mathematics department."
  },
  "devops-engineer": {
    targetRole: "Senior DevOps & Cloud Engineer",
    jobDesc: "Seeking a Senior DevOps Engineer to manage scalable cloud architectures, optimize CI/CD pipelines, configure Kubernetes orchestrations, deploy Terraform IaC templates, and automate Prometheus/Grafana system monitoring protocols.",
    name: "David Chen",
    email: "david.chen@cloudops.net",
    phone: "+1 (206) 555-0182",
    location: "Seattle, WA",
    linkedin: "linkedin.com/in/davidchenops",
    summary: "Highly certified Senior DevOps & Cloud Infrastructure Engineer with 6+ years of expertise architecting high-availability systems on AWS. Expert at deploying Infrastructure as Code (IaC) utilizing Terraform, automating zero-downtime CI/CD continuous delivery, and organizing secure, high-density Kubernetes containers. Passionate about minimizing operational latencies and boosting infrastructure cost efficiencies.",
    skills: {
      technical: "Infrastructure as Code (Terraform), Kubernetes Clusters, Continuous Delivery pipelines, Cloud Automation, Microservices Routing",
      tools: "AWS, Docker, Jenkins, Ansible, GitLab CI, Prometheus, Grafana, CloudWatch",
      languages: "Bash Scripting, Python, YAML, SQL"
    },
    experience: [
      {
        role: "Senior DevOps Engineer",
        org: "CloudNet Systems | Seattle, WA",
        dates: "Aug 2022 - Present",
        responsibilities: "Architected robust continuous integration and automated deployment systems using GitLab CI and Terraform, accelerating delivery cycles by 45%.\nOrchestrated secure Kubernetes clusters across AWS EKS ecosystems, hosting 120+ microservices and slashing server hardware overhead costs by 28%.\nEstablished comprehensive Prometheus and Grafana alerts monitoring, shrinking MTTR metrics by 35%."
      },
      {
        role: "Infrastructure Consultant",
        org: "Apex Technical Squad | Portland, OR",
        dates: "Jul 2018 - Jul 2022",
        responsibilities: "Engineered automated cloud migration plans utilizing AWS and Docker containers, reducing on-premise infrastructure overhead billings by 20%."
      }
    ],
    projects: [
      {
        title: "Multi-Region Serverless Pipeline",
        tech: "Terraform, Ansible, AWS, Jenkins",
        description: "Designed and engineered an automated, multi-region failover pipeline handling zero-downtime deployments for 3M+ active subscribers, securing 99.999% cloud availability."
      }
    ],
    education: [
      {
        degree: "Bachelor of Science in Information Technology",
        school: "University of Washington | Seattle, WA",
        date: "Sep 2014 - Jun 2018",
        gpa: "Specialization in Network Security & Cloud Deployments"
      }
    ],
    certifications: "AWS Certified DevOps Engineer - Professional\nHashiCorp Certified: Terraform Associate",
    achievements: "Spearheaded Cloud Migration task force that consolidated infrastructure and saved $240K in annual AWS billing.\nAWS User Group Guest speaker on modern Infrastructure-as-Code paradigms."
  },
  "uiux-designer": {
    targetRole: "Lead UI/UX & Product Designer",
    jobDesc: "We are seeking a Lead Product Designer to guide visual interfaces design. Must be expert at conducting user research, wireframing, creating Figma design systems, usability testing, layout prototyping, and collaborating with developer squads.",
    name: "Chloe Sterling",
    email: "chloe.sterling@creativespace.design",
    phone: "+1 (212) 555-0199",
    location: "New York, NY",
    linkedin: "linkedin.com/in/chloesterling",
    summary: "Innovative Lead UI/UX and Product Designer with 6+ years of experience crafting user-centric, high-conversion visual interfaces. Dedicated expert at establishing corporate-wide Figma design systems, facilitating usability workshops, translating user pain points into actionable wireframes, and collaborating closely with engineering squads to deliver cohesive WCAG-compliant customer journeys.",
    skills: {
      technical: "User Research, Wireframing & Prototyping, Design Systems Architecture, Interaction Design, Heuristic Evaluation, Usability Testing",
      tools: "Figma, Sketch, Adobe Creative Suite, InVision, JIRA, Zeplin",
      languages: "Semantic HTML5, Modular CSS3 (Responsive Design), JavaScript"
    },
    experience: [
      {
        role: "Lead Product Designer",
        org: "Prism Digital Group | New York, NY",
        dates: "Nov 2022 - Present",
        responsibilities: "Formulated and deployed a comprehensive, enterprise-level Figma design system, boosting designer-to-developer handoff speed by 35% and securing product accessibility alignment (WCAG AA compliance).\nConducted deep-tier user discovery research and structured interactive prototypes, elevating user onboarding conversion rates by 22%.\nFacilitated cross-functional design sprints and user testing sessions, resolving key checkout friction points and lowering shopping cart churn rate by 18%."
      },
      {
        role: "UX Interaction Designer",
        org: "Pixelworks Studios | Brooklyn, NY",
        dates: "Oct 2020 - Oct 2022",
        responsibilities: "Conducted usability studies on mobile wireframes, producing UX revisions that drove overall visual readability parameters up by 15%."
      }
    ],
    projects: [
      {
        title: "Fintech Mobile Wallet Redesign",
        tech: "Figma, Adobe Illustrator, Usability Testing",
        description: "Spearheaded the research and end-to-end interface redesign of a digital wallet app, elevating the average App Store score from 3.2 to 4.7 stars and boosting weekly transaction values by 30%."
      }
    ],
    education: [
      {
        degree: "Bachelor of Fine Arts in Interaction Design",
        school: "School of Visual Arts | New York, NY",
        date: "Sep 2016 - May 2020",
        gpa: "GPA: 3.82/4.00, Graduated with Honors"
      }
    ],
    certifications: "Nielsen Norman Group UX Certified (UXC #8293)\nGoogle UX Design Professional Certificate",
    achievements: "Recipient of the SVA Design Excellence Award (2020) for visual prototyping.\nDesign Speaker on 'Designing for Accessibility' at New York Design Week (2024)."
  },
  "digital-marketer": {
    targetRole: "Senior Growth & Digital Marketer",
    jobDesc: "Seeking a Senior Digital Marketer to lead SEO strategies, optimize PPC campaign ads, coordinate content marketing, design email automation tracks, perform web analytics, and boost overall conversion rate optimization (CRO) ROI metrics.",
    name: "Sarah Jenkins",
    email: "sarah.jenkins@growthmarketing.com",
    phone: "+1 (312) 555-0155",
    location: "Austin, TX",
    linkedin: "linkedin.com/in/sarahjenkinsgrowth",
    summary: "Dynamic Senior Growth & Digital Marketer with 7+ years of experience scaling acquisition metrics and organic capture channels for high-growth SaaS corporations. Proven specialist in driving SEO content architectures, orchestrating high-yield PPC campaign architectures, managing marketing automation platforms, and executing conversion rate optimization (CRO) trials that maximize campaign ROI.",
    skills: {
      technical: "SEO Strategy Optimization, PPC Campaign Architecture, Marketing Automation, Conversion Rate Optimization (CRO), A/B Testing, Email Campaign Analytics",
      tools: "Google Analytics (GA4), Hubspot, SEMrush, Salesforce, Google Ads, Mailchimp",
      languages: "UTM Tracking Schemas, HTML/CSS (Template Optimization), SQL"
    },
    experience: [
      {
        role: "Senior Digital Growth Specialist",
        org: "MetricFlow SaaS | Austin, TX",
        dates: "May 2021 - Present",
        responsibilities: "Spearheaded comprehensive organic SEO content strategy campaigns, accelerating inbound web capture traffic by 54% and generating $250K+ in qualified pipeline.\nStructured and managed multi-channel PPC campaign ads across Google and LinkedIn, driving down customer acquisition costs (CAC) by 18% while raising campaign ROAS to 4.2x.\nFormulated dynamic automated email nurture sequences in HubSpot, raising email click-through rates (CTR) by 26% and boosting trial conversions by 14%."
      },
      {
        role: "Inbound Marketing Associate",
        org: "Launchpad Agencies | Dallas, TX",
        dates: "Jan 2017 - Apr 2021",
        responsibilities: "Designed monthly newsletter layouts and lead capture pages, enhancing lead subscriber databases by 30%."
      }
    ],
    projects: [
      {
        title: "SaaS Enterprise Inbound Launch",
        tech: "Google Ads, HubSpot, Webflow, SEMrush",
        description: "Designed and executed an enterprise lead-generation launch that generated 12,000+ targeted marketing qualified leads (MQLs) within 90 days with a 24% landing page CRO rate."
      }
    ],
    education: [
      {
        degree: "Bachelor of Science in Business Marketing",
        school: "University of Texas | Austin, TX",
        date: "Sep 2012 - Dec 2016",
        gpa: "Graduated with Distinction"
      }
    ],
    certifications: "Google Ads Search & Measurement Certification\nHubSpot Marketing Automation Professional",
    achievements: "Winner of Austin Marketing Association 'Growth Marketer of the Year' award (2024).\nFeatured Author in leading growth hacking publication with 50K+ readers."
  },
  "data-scientist": {
    targetRole: "Senior Data Scientist",
    jobDesc: "Looking for an elite Senior Data Scientist to construct machine learning modeling pipelines, deploy predictive algorithms, optimize deep learning clusters, configure SQL databases, write PyTorch/TensorFlow scripts, and present analytics data models to executive stakeholders.",
    name: "Dr. Ethan Hunt",
    email: "ethan.hunt@datasciencecorp.com",
    phone: "+1 (617) 555-0928",
    location: "Boston, MA",
    linkedin: "linkedin.com/in/dr-ethanhunt-data",
    summary: "Academically grounded and highly execution-driven Senior Data Scientist with a PhD in Applied Mathematics and 5+ years of corporate experience deploying predictive modeling and machine learning architectures. Expert at engineering Python pipelines using PyTorch and Scikit-Learn, structuring predictive intelligence, configuring deep learning clusters, and translating analytical outputs into high-yield commercial strategic models.",
    skills: {
      technical: "Predictive Data Modeling, Machine Learning Pipeline Design, Deep Learning Networks, Statistical Regression, Natural Language Processing (NLP), Clustering",
      tools: "TensorFlow, PyTorch, Jupyter, Snowflake, Tableau, Spark, Git",
      languages: "Python (SciPy/Pandas), R, SQL, MATLAB"
    },
    experience: [
      {
        role: "Senior Data Scientist",
        org: "Alpha Intelligence | Boston, MA",
        dates: "Sep 2021 - Present",
        responsibilities: "Architected and deployed a deep learning forecasting pipeline in PyTorch tracking 150+ customer telemetry variables, achieving 94.8% model prediction accuracy.\nSpearheaded a neural user-churn mitigation algorithm in Python, saving $1.8M in enterprise client accounts from attrition.\nOptimized Redshift database modeling structures and automated daily analytics data clean pipelines in Spark, cutting query latency times by 40%."
      },
      {
        role: "Mathematical Researcher",
        org: "Boston Research Labs | Cambridge, MA",
        dates: "Sep 2018 - Jun 2021",
        responsibilities: "Developed statistical algorithms for complex datasets, enhancing analytics capabilities and reducing analytical forecast variances."
      }
    ],
    projects: [
      {
        title: "NLP Customer Support Intelligence",
        tech: "PyTorch, HuggingFace, Python, AWS",
        description: "Designed and deployed a state-of-the-art NLP classification script to categorize incoming support requests, raising support resolution speeds by 50% and cutting ticketing overhead by 22%."
      }
    ],
    education: [
      {
        degree: "Doctor of Philosophy (PhD) in Applied Mathematics",
        school: "Harvard University | Cambridge, MA",
        date: "Sep 2016 - Jun 2021",
        gpa: "Dissertation: High-Dimensional Predictive Architectures"
      }
    ],
    certifications: "TensorFlow Developer Certificate\nSnowflake Certified Data Analyst",
    achievements: "Published 5 widely cited research papers in leading International Machine Learning Conferences.\nCreator of open-source Python telemetry script with 1,200+ stars on GitHub."
  },
  "corporate-banker": {
    targetRole: "Vice President - Corporate Banking",
    jobDesc: "Seeking a Corporate Banking Professional to manage client credit risk portfolios, construct discounted cash flow (DCF) models, perform due diligence valuation, structure commercial loan underwriting packages, manage compliance guidelines, and expand corporate banking client relations.",
    name: "Victoria Sterling",
    email: "victoria.sterling@capitalbank.com",
    phone: "+1 (212) 555-0177",
    location: "New York, NY",
    linkedin: "linkedin.com/in/victoriasterlingfinance",
    summary: "High-performing Corporate Banking Executive with 8+ years of experience structuring complex commercial debt packages, managing multimillion-dollar credit risk portfolios, and building deep corporate client relationships. Expert at constructing meticulous DCF and LBO financial models, orchestrating rigid credit underwriting processes, and aligning all credit transactions with federal regulatory compliance.",
    skills: {
      technical: "Financial Modeling (DCF/LBO), Credit Risk Management, Corporate Valuation Strategy, Commercial Debt Structuring, Financial Compliance Auditing, Underwriting",
      tools: "Excel (Advanced Modeling), Bloomberg Terminal, CapIQ, Salesforce, JIRA",
      languages: "SQL (Basic Financial Queries), VBA, Financial Ratios Systems"
    },
    experience: [
      {
        role: "Vice President - Corporate Lending",
        org: "Manhattan Capital Bank | New York, NY",
        dates: "Mar 2021 - Present",
        responsibilities: "Spearheaded the evaluation and financial modeling underwriting for 18+ high-stakes commercial loan debt packages, securing $240M+ in capital volume with a 0.0% default rate.\nConstructed granular discounted cash flow (DCF) and leveraged buyout (LBO) structures, advising executive corporate stakeholders on $45M+ capital transactions.\nStructured a systematic risk analytics auditing protocol, reducing regulatory compliance gaps to absolute zero and saving $50K in potential oversight penalties."
      },
      {
        role: "Financial Credit Analyst",
        org: "Apex Commercial Trust | New York, NY",
        dates: "Jul 2017 - Feb 2021",
        responsibilities: "Analyzed credit reports and compiled risk metrics files for small-to-medium enterprises, assuring portfolio risk guidelines fit standards."
      }
    ],
    projects: [
      {
        title: "Industrial Capital Restructuring Advisory",
        tech: "Bloomberg, Advanced Excel Modeling, CapIQ",
        description: "Successfully structured a complex $85M syndicated credit facility for a major manufacturing firm, resulting in a 120bps reduction in borrowing costs and driving corporate stability."
      }
    ],
    education: [
      {
        degree: "Master of Science in Finance & Banking",
        school: "Columbia University | New York, NY",
        date: "Sep 2013 - Jun 2015",
        gpa: "Graduated top 5% of class"
      }
    ],
    certifications: "Chartered Financial Analyst (CFA) Charterholder\nCertified Treasury Professional (CTP)",
    achievements: "Negotiated and closed the largest single corporate loan debt deal in Manhattan Capital history ($110M syndicate).\nRecipient of the 'Underwriter of the Year' corporate banking accolade (2023)."
  }
};

function initPresetLoader() {
  const selector = document.getElementById("preset-selector");
  selector.addEventListener("change", (e) => {
    const val = e.target.value;
    if (val === "none") return;
    
    const data = MOCK_DATASETS[val];
    if (!data) return;
    
    // Clear lists first
    document.getElementById("experience-list-builder").innerHTML = "";
    document.getElementById("projects-list-builder").innerHTML = "";
    document.getElementById("education-list-builder").innerHTML = "";
    
    // De-serialize into State
    resumeData = JSON.parse(JSON.stringify(data));
    
    // Fill static simple inputs
    document.getElementById("input-target-role").value = resumeData.targetRole;
    document.getElementById("input-job-desc").value = resumeData.jobDesc;
    document.getElementById("input-fullname").value = resumeData.name;
    document.getElementById("input-email").value = resumeData.email;
    document.getElementById("input-phone").value = resumeData.phone;
    document.getElementById("input-location").value = resumeData.location;
    document.getElementById("input-linkedin").value = resumeData.linkedin;
    document.getElementById("input-summary").value = resumeData.summary;
    document.getElementById("input-certifications").value = resumeData.certifications;
    document.getElementById("input-achievements").value = resumeData.achievements;
    
    // Skills
    document.getElementById("input-skills-technical").value = resumeData.skills.technical;
    document.getElementById("input-skills-tools").value = resumeData.skills.tools;
    document.getElementById("input-skills-languages").value = resumeData.skills.languages;
    
    // Dynamically spawn lists
    resumeData.experience.forEach(exp => addExperienceRecord(exp));
    resumeData.projects.forEach(proj => addProjectRecord(proj));
    resumeData.education.forEach(edu => addEducationRecord(edu));
    
    // Reindex just to be safe
    reindexItems("experience");
    reindexItems("projects");
    reindexItems("education");
    
    // Update dashboard & render
    updateATSScore();
    renderResume();
    
    // Send bot feedback
    addBotMessage(`Successfully loaded the **${data.targetRole}** professional preset! You'll notice the ATS Score jumped. Review the keyword checks and Live Preview, and test the AI polisher tools!`);
  });
}

// --- 6. REAL-TIME ATS SCANNER & GRAPHICS ENGINE ---
function updateATSScore() {
  const result = calculateATSScore(resumeData);
  
  // Update Score textual values
  const valText = document.getElementById("ats-score-val");
  valText.innerText = result.score;
  
  document.getElementById("ats-score-status").innerText = result.status;
  document.getElementById("ats-score-desc").innerText = result.desc;
  
  // Animate Circular SVG gauge
  const ring = document.getElementById("ats-score-ring");
  
  // Set stroke color dynamically based on thresholds
  let strokeColor = "#ef4444"; // Red
  if (result.score >= 85) {
    strokeColor = "#10b981"; // Emerald Green
  } else if (result.score >= 70) {
    strokeColor = "#f59e0b"; // Amber Yellow
  } else if (result.score >= 45) {
    strokeColor = "#6366f1"; // Indigo Purple
  }
  
  ring.style.stroke = strokeColor;
  
  // dashoffset = totalCircumference - (totalCircumference * percentage) / 100
  const circumference = 283;
  const offset = circumference - (circumference * result.score) / 100;
  ring.style.strokeDashoffset = offset;
  
  // Update keyword container
  const kwContainer = document.getElementById("keywords-container");
  kwContainer.innerHTML = "";
  
  if (result.matchedKeywords.length === 0 && result.missingKeywords.length === 0) {
    kwContainer.innerHTML = `<div style="font-size: 0.75rem; color: hsl(var(--text-muted)); padding: 0.5rem 0;">Type target role or paste a Job description to load keywords.</div>`;
  } else {
    result.matchedKeywords.forEach(kw => {
      const tag = document.createElement("span");
      tag.className = "keyword-tag matched";
      tag.innerHTML = `✓ ${kw}`;
      kwContainer.appendChild(tag);
    });
    
    result.missingKeywords.forEach(kw => {
      const tag = document.createElement("span");
      tag.className = "keyword-tag missing";
      tag.innerHTML = `+ Add ${kw}`;
      tag.style.cursor = "pointer";
      tag.title = "Click to add skill to technical skills";
      tag.addEventListener("click", () => {
        const input = document.getElementById("input-skills-technical");
        if (input.value.trim() === "") {
          input.value = kw;
        } else {
          input.value += ", " + kw;
        }
        // Dispatch input event to trigger updates
        input.dispatchEvent(new Event("input"));
      });
      kwContainer.appendChild(tag);
    });
  }
  
  // Update optimization suggestions list
  const optBullets = document.getElementById("optimizations-bullets");
  optBullets.innerHTML = "";
  
  result.improvements.forEach(imp => {
    const li = document.createElement("li");
    if (imp.urgent) {
      li.className = "urgent";
    }
    li.innerText = imp.text;
    optBullets.appendChild(li);
  });

  // Hook up SaaS Auto-Save
  if (window.supabaseService && window.supabaseService.isConfigured() && window.currentResumeId) {
    triggerAutoSave();
  }
}

// --- 7. DYNAMIC LIVE RESUME RENDERER ---
function highlightPlaceholders(text, path) {
  if (!text) return "";
  let idx = 0;
  return text.replace(/\[([A-Za-z0-9\s%$-]+)\]/g, (match, p1) => {
    idx++;
    return `<span class="interactive-placeholder" contenteditable="true" data-path="${path}" data-index="${idx - 1}" data-original="${p1}" title="Click directly to edit this metric">${match}</span>`;
  });
}

function renderResume() {
  const content = document.getElementById("resume-rendered-content");
  
  // Safely escape outputs
  const esc = (txt) => {
    if (!txt) return "";
    return txt.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };
  
  // Split experience responsibilities, certifications & achievements by newline
  const formatBullets = (text, path) => {
    if (!text) return "";
    const lines = text.split("\n");
    return lines.map(line => {
      if (line.trim() === "") return "";
      // Strip leading bullet characters if user added them
      const cleanLine = line.replace(/^[•\-\*\s✓]+/, "").trim();
      const escaped = esc(cleanLine);
      const highlighted = highlightPlaceholders(escaped, path);
      return `<li>${highlighted}</li>`;
    }).join("");
  };

  // Construct Experience HTML
  let expHTML = "";
  resumeData.experience.forEach((exp, index) => {
    if (exp.role || exp.org || exp.dates || exp.responsibilities) {
      expHTML += `
        <div class="resume-item">
          <div class="resume-item-header">
            <span>${esc(exp.role)}</span>
            <span class="resume-item-date">${esc(exp.dates)}</span>
          </div>
          <div class="resume-item-org">${esc(exp.org)}</div>
          <ul class="resume-item-bullets">
            ${formatBullets(exp.responsibilities, `experience.${index}.responsibilities`)}
          </ul>
        </div>
      `;
    }
  });

  // Construct Projects HTML
  let projHTML = "";
  resumeData.projects.forEach((proj, index) => {
    if (proj.title || proj.tech || proj.description) {
      projHTML += `
        <div class="resume-item">
          <div class="resume-item-header">
            <span>${esc(proj.title)} <span style="font-weight:500; font-size:9pt; color:#4a5568;">(${esc(proj.tech)})</span></span>
          </div>
          <ul class="resume-item-bullets" style="margin-top:0.2rem;">
            ${formatBullets(proj.description, `projects.${index}.description`)}
          </ul>
        </div>
      `;
    }
  });

  // Construct Education HTML
  let eduHTML = "";
  resumeData.education.forEach(edu => {
    if (edu.degree || edu.school || edu.date) {
      eduHTML += `
        <div class="resume-item" style="margin-bottom: 0.5rem;">
          <div class="resume-item-header">
            <span>${esc(edu.degree)}</span>
            <span class="resume-item-date">${esc(edu.date)}</span>
          </div>
          <div class="resume-item-org" style="font-weight:500; font-size:9.5pt;">${esc(edu.school)}</div>
          ${edu.gpa ? `<div style="font-size:9pt; color:#4a5568; margin-top:0.1rem;">${esc(edu.gpa)}</div>` : ""}
        </div>
      `;
    }
  });

  // Construct Skills Row Block
  let skillsHTML = "";
  const tSkills = esc(resumeData.skills.technical);
  const tlSkills = esc(resumeData.skills.tools);
  const lSkills = esc(resumeData.skills.languages);
  
  if (tSkills || tlSkills || lSkills) {
    skillsHTML += `
      <div class="resume-skills-block">
        ${tSkills ? `
          <div class="resume-skills-row">
            <span class="resume-skills-label">Technical Competencies: </span>
            <span class="resume-skills-val">${tSkills}</span>
          </div>
        ` : ""}
        ${tlSkills ? `
          <div class="resume-skills-row">
            <span class="resume-skills-label">Tools & Frameworks: </span>
            <span class="resume-skills-val">${tlSkills}</span>
          </div>
        ` : ""}
        ${lSkills ? `
          <div class="resume-skills-row">
            <span class="resume-skills-label">Languages & Databases: </span>
            <span class="resume-skills-val">${lSkills}</span>
          </div>
        ` : ""}
      </div>
    `;
  }

  // Construct Certifications & Achievements
  let certHTML = "";
  if (resumeData.certifications) {
    certHTML += `
      <div class="resume-item">
        <ul class="resume-item-bullets" style="margin-top:0.2rem;">
          ${formatBullets(resumeData.certifications, "certifications")}
        </ul>
      </div>
    `;
  }
  
  let achHTML = "";
  if (resumeData.achievements) {
    achHTML += `
      <div class="resume-item">
        <ul class="resume-item-bullets" style="margin-top:0.2rem;">
          ${formatBullets(resumeData.achievements, "achievements")}
        </ul>
      </div>
    `;
  }

  // Assemble FULL rendered resume
  content.innerHTML = `
    <div class="resume-name" id="res-name-val">${esc(resumeData.name) || "YOUR NAME"}</div>
    <div class="resume-contact">
      ${resumeData.email ? `<span>${esc(resumeData.email)}</span>` : ""}
      ${resumeData.phone ? `<span>${esc(resumeData.phone)}</span>` : ""}
      ${resumeData.linkedin ? `<span>${esc(resumeData.linkedin)}</span>` : ""}
      ${resumeData.location ? `<span>${esc(resumeData.location)}</span>` : ""}
    </div>
    
    ${resumeData.summary ? `
      <div class="resume-section-title">Professional Summary</div>
      <div class="resume-section-divider"></div>
      <div class="resume-summary-text">${highlightPlaceholders(esc(resumeData.summary), "summary")}</div>
    ` : ""}
    
    ${tSkills || tlSkills || lSkills ? `
      <div class="resume-section-title">Core Skills</div>
      <div class="resume-section-divider"></div>
      ${skillsHTML}
    ` : ""}
    
    ${expHTML ? `
      <div class="resume-section-title" style="margin-top:1.4rem;">Professional Experience</div>
      <div class="resume-section-divider"></div>
      <div class="resume-grid">
        ${expHTML}
      </div>
    ` : ""}
    
    ${projHTML ? `
      <div class="resume-section-title" style="margin-top:1.4rem;">Academic & Personal Projects</div>
      <div class="resume-section-divider"></div>
      <div class="resume-grid">
        ${projHTML}
      </div>
    ` : ""}
    
    ${eduHTML ? `
      <div class="resume-section-title" style="margin-top:1.4rem;">Education</div>
      <div class="resume-section-divider"></div>
      <div class="resume-grid">
        ${eduHTML}
      </div>
    ` : ""}
    
    ${resumeData.certifications ? `
      <div class="resume-section-title" style="margin-top:1.4rem;">Certifications</div>
      <div class="resume-section-divider"></div>
      ${certHTML}
    ` : ""}
    
    ${resumeData.achievements ? `
      <div class="resume-section-title" style="margin-top:1.4rem;">Achievements</div>
      <div class="resume-section-divider"></div>
      ${achHTML}
    ` : ""}
  `;
}

// --- 8. TEMPLATE HOT SWAP SELECTOR ---
function initTemplateSelectors() {
  const btns = document.querySelectorAll(".template-btn");
  const canvas = document.getElementById("resume-canvas");
  
  btns.forEach(btn => {
    btn.addEventListener("click", () => {
      btns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      
      const tmpl = btn.dataset.template;
      activeTemplate = tmpl;
      
      // Swap classes
      canvas.className = `paper-canvas template-${tmpl}`;
      updateATSScore();
      renderResume();
    });
  });
}

// --- 9. CHATBOT INTERFACE BINDINGS ---
function initChatbot() {
  const sendBtn = document.getElementById("btn-chat-send");
  const input = document.getElementById("chat-input-field");
  
  const sendMessage = () => {
    const text = input.value.trim();
    if (text === "") return;
    
    // Add user message card
    addUserMessage(text);
    input.value = "";
    
    // Bot response thinking simulation
    const container = document.getElementById("chat-messages-container");
    const thinkingCard = document.createElement("div");
    thinkingCard.className = "message bot";
    thinkingCard.innerText = "Analyzing requirements...";
    container.appendChild(thinkingCard);
    container.scrollTop = container.scrollHeight;
    
    setTimeout(() => {
      thinkingCard.remove();
      const botResponse = generateChatbotResponse(text, resumeData.targetRole);
      addBotMessage(botResponse);
    }, 700);
  };
  
  sendBtn.addEventListener("click", sendMessage);
  input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
  });
}

function addUserMessage(text) {
  const container = document.getElementById("chat-messages-container");
  const msg = document.createElement("div");
  msg.className = "message user";
  msg.innerText = text;
  container.appendChild(msg);
  container.scrollTop = container.scrollHeight;
}

function addBotMessage(text) {
  const container = document.getElementById("chat-messages-container");
  const msg = document.createElement("div");
  msg.className = "message bot";
  
  // Basic markdown bolding converter for bot replies (**text** -> <strong>text</strong>, \n -> <br>)
  let html = text
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/✨/g, "<span style='color:hsl(var(--secondary)); font-weight:bold;'>✨</span>")
    .replace(/\n/g, "<br>")
    .replace(/•/g, "&bull;");
    
  msg.innerHTML = html;
  container.appendChild(msg);
  container.scrollTop = container.scrollHeight;
}

// --- 10. PDF HIGH-FIDELITY EXPORT ROUTINE ---
function initExport() {
  document.getElementById("export-pdf-btn").addEventListener("click", () => {
    // Audit check before printing
    const score = calculateATSScore(resumeData).score;
    if (score < 70) {
      if (confirm(`Your current ATS score is ${score}/100. We recommend polishing your details to get above 70+ before submitting. Would you still like to export?`)) {
        window.print();
      }
    } else {
      window.print();
    }
  });
}

// --- 11. INTERACTIVE PREVIEW PLACEHOLDER SYNC ---
function initInteractivePlaceholders() {
  const canvas = document.getElementById("resume-canvas");
  
  // Listen for real-time input typing inside contenteditable spans
  canvas.addEventListener("input", (e) => {
    if (e.target.classList.contains("interactive-placeholder")) {
      const path = e.target.dataset.path;
      const index = parseInt(e.target.dataset.index);
      const val = e.target.innerText;
      syncPlaceholderToSource(path, index, val);
    }
  });

  // Re-render canvas on blur to clean up successfully edited placeholders
  canvas.addEventListener("focusout", (e) => {
    if (e.target.classList.contains("interactive-placeholder")) {
      const path = e.target.dataset.path;
      const index = parseInt(e.target.dataset.index);
      const val = e.target.innerText;
      
      syncPlaceholderToSource(path, index, val);
      renderResume();
    }
  });
}

function syncPlaceholderToSource(path, placeholderIdx, newValue) {
  const parts = path.split(".");
  let text = "";
  
  // Get text from state
  if (parts.length === 1) {
    text = resumeData[parts[0]];
  } else if (parts.length === 3) {
    text = resumeData[parts[0]][parseInt(parts[1])][parts[2]];
  }
  
  if (typeof text !== "string") return;
  
  // Find the placeholderIdx-th match of /\[([A-Za-z0-9\s%$-]+)\]/g and replace it
  const regex = /\[([A-Za-z0-9\s%$-]+)\]/g;
  let currentIdx = 0;
  
  let updatedText = text.replace(regex, (match, p1) => {
    if (currentIdx === placeholderIdx) {
      currentIdx++;
      // If user typed something, we use it. Otherwise keep original placeholder text.
      return newValue.trim() === "" ? match : newValue;
    }
    currentIdx++;
    return match;
  });
  
  // Write back to state and directly update the form element value to keep in sync
  if (parts.length === 1) {
    resumeData[parts[0]] = updatedText;
    const el = document.getElementById(`input-${parts[0]}`);
    if (el) el.value = updatedText;
  } else if (parts.length === 3) {
    resumeData[parts[0]][parseInt(parts[1])][parts[2]] = updatedText;
    
    // Update builder input
    const containerId = parts[0] === "experience" ? "experience-list-builder" : "projects-list-builder";
    const container = document.getElementById(containerId);
    if (container) {
      const card = container.querySelector(`[data-index="${parts[1]}"]`);
      if (card) {
        const cls = parts[2] === "responsibilities" ? "exp-responsibilities" : "proj-desc";
        const textarea = card.querySelector(`.${cls}`);
        if (textarea) textarea.value = updatedText;
      }
    }
  }
  
  // Dynamically update the score gauge and lists in real-time (without full canvas re-render)
  updateATSScore();
}

/* ==========================================================================
   RESUMEAI SAAS MODULE IMPLEMENTATION
   ========================================================================== */

// 1. SaaS State Variables
window.currentUser = null;
window.currentProfile = null;
window.currentResumeId = null;
let saveTimeout = null;

// 2. Global Toast Notification Helper
function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  
  let icon = "ℹ️";
  if (type === "success") icon = "✓";
  if (type === "error") icon = "⚠";
  
  toast.innerHTML = `<span class="toast-icon">${icon}</span> <span>${message}</span>`;
  container.appendChild(toast);
  
  setTimeout(() => toast.classList.add("show"), 10);
  
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 350);
  }, 3500);
}

// 3. View Switcher Routing Logic
function showView(viewName) {
  const views = {
    auth: document.getElementById("auth-view"),
    dashboard: document.getElementById("dashboard-view"),
    editor: document.getElementById("editor-view")
  };
  
  Object.keys(views).forEach(k => {
    if (views[k]) {
      views[k].style.display = k === viewName ? (k === "editor" ? "flex" : "block") : "none";
    }
  });
}

// 4. Setup Wizard Dynamic Credential Connection
function checkSupabaseConnection() {
  const wizard = document.getElementById("db-setup-modal");
  if (!window.supabaseService || !window.supabaseService.isConfigured()) {
    if (wizard) wizard.style.display = "flex";
    return false;
  }
  if (wizard) wizard.style.display = "none";
  return true;
}

// 5. Setup event listeners for SaaS operations
function initSaaSEvents() {
  // Setup credentials saving
  document.getElementById("btn-save-setup").addEventListener("click", () => {
    const url = document.getElementById("setup-db-url").value;
    const key = document.getElementById("setup-db-key").value;
    
    if (!url || !key) {
      showToast("Please fill in both Supabase URL and Anon Key.", "error");
      return;
    }
    
    const success = window.supabaseService.saveCredentials(url, key);
    if (success) {
      showToast("Database connected successfully!", "success");
      document.getElementById("db-setup-modal").style.display = "none";
      // Re-init auth listener with new client
      initSaaSAuth();
    } else {
      showToast("Failed to connect. Please check your Supabase credentials.", "error");
    }
  });

  // Auth Card Redirections
  document.getElementById("goto-register").addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("login-card").style.display = "none";
    document.getElementById("register-card").style.display = "block";
  });
  document.getElementById("goto-login").addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("register-card").style.display = "none";
    document.getElementById("login-card").style.display = "block";
  });
  document.getElementById("goto-forgot").addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("login-card").style.display = "none";
    document.getElementById("forgot-card").style.display = "block";
  });
  document.getElementById("goto-login-forgot").addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("forgot-card").style.display = "none";
    document.getElementById("login-card").style.display = "block";
  });

  // Auth Operations submitting
  document.getElementById("login-form").addEventListener("submit", handleLogin);
  document.getElementById("register-form").addEventListener("submit", handleRegister);
  document.getElementById("forgot-form").addEventListener("submit", handleForgotPassword);
  document.getElementById("btn-logout").addEventListener("click", handleLogout);

  // Profile Settings operations
  document.getElementById("btn-save-profile").addEventListener("click", saveUserProfile);
  
  // Profile photo upload trigger bindings
  document.getElementById("btn-trigger-upload").addEventListener("click", () => {
    document.getElementById("profile-photo-input").click();
  });
  document.getElementById("avatar-trigger-area").addEventListener("click", () => {
    document.getElementById("profile-photo-input").click();
  });
  document.getElementById("profile-photo-input").addEventListener("change", uploadProfileAvatar);

  // Resume Manager triggers
  document.getElementById("btn-create-resume").addEventListener("click", createNewResume);
  document.getElementById("btn-editor-back").addEventListener("click", () => {
    // Back to dashboard
    currentResumeId = null;
    showView("dashboard");
    loadSaaSDashboard();
  });

  // Jobs Opportunity modal tracker bindings
  document.getElementById("btn-add-job-modal").addEventListener("click", () => {
    // Clear inputs first
    document.getElementById("job-title-input").value = "";
    document.getElementById("job-company-input").value = "";
    document.getElementById("job-location-input").value = "";
    document.getElementById("job-url-input").value = "";
    document.getElementById("job-status-input").value = "Saved";
    document.getElementById("job-desc-input").value = "";
    
    document.getElementById("job-setup-modal").style.display = "flex";
  });
  document.getElementById("btn-cancel-job").addEventListener("click", () => {
    document.getElementById("job-setup-modal").style.display = "none";
  });
  document.getElementById("btn-save-job").addEventListener("click", saveTrackedJobOpportunity);

  // Cover Letter trigger actions inside workspace
  document.getElementById("btn-generate-cover-letter").addEventListener("click", generateAICoverLetterAction);
  document.getElementById("btn-save-cover-letter").addEventListener("click", saveCoverLetterAction);
  document.getElementById("btn-download-cover-letter").addEventListener("click", downloadCoverLetterAction);
}

// 6. Supabase Authentication Event Loop
function initSaaSAuth() {
  if (!window.supabaseService || !window.supabaseService.isConfigured()) return;
  const supabase = window.supabaseService.getClient();

  // Listen to Auth State Changes
  supabase.auth.onAuthStateChange((event, session) => {
    if (session && session.user) {
      window.currentUser = session.user;
      showView("dashboard");
      loadSaaSDashboard();
    } else {
      window.currentUser = null;
      window.currentProfile = null;
      window.currentResumeId = null;
      showView("auth");
    }
  });

  // Check current session on load
  supabase.auth.getSession().then(({ data: { session } }) => {
    if (session && session.user) {
      window.currentUser = session.user;
      showView("dashboard");
      loadSaaSDashboard();
    } else {
      showView("auth");
    }
  });
}

// --- Auth Submission Action Handlers ---
async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;
  const btn = document.getElementById("btn-login-submit");

  if (!email || !password) {
    showToast("Please enter email and password.", "error");
    return;
  }

  btn.innerText = "Signing In...";
  btn.disabled = true;

  const supabase = window.supabaseService.getClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  btn.innerText = "Sign In";
  btn.disabled = false;

  if (error) {
    showToast(error.message, "error");
  } else {
    showToast("Logged in successfully!", "success");
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById("register-name").value;
  const email = document.getElementById("register-email").value;
  const password = document.getElementById("register-password").value;
  const btn = document.getElementById("btn-register-submit");

  if (!name || !email || !password) {
    showToast("Please fill in all fields.", "error");
    return;
  }

  if (password.length < 6) {
    showToast("Password must be at least 6 characters.", "error");
    return;
  }

  btn.innerText = "Creating Account...";
  btn.disabled = true;

  const supabase = window.supabaseService.getClient();
  
  const signUpOptions = {
    data: {
      full_name: name
    }
  };
  
  // Detect file:// protocol and omit emailRedirectTo to avoid invalid redirect API validation errors
  if (window.location.protocol !== "file:") {
    signUpOptions.emailRedirectTo = window.location.href;
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: signUpOptions
  });

  btn.innerText = "Create Account";
  btn.disabled = false;

  if (error) {
    showToast(error.message, "error");
  } else {
    if (data && data.session) {
      showToast("Registration successful! Welcome to ResumeAI Pro.", "success");
      window.currentUser = data.session.user;
      showView("dashboard");
      loadSaaSDashboard();
    } else {
      showToast("Registration successful! Please check your email to confirm your account.", "success");
      if (window.location.protocol === "file:") {
        showToast("Tip: Running locally via file://. For instant signup without email confirmation, disable 'Confirm email' in your Supabase Auth Providers settings.", "info");
      }
      document.getElementById("register-card").style.display = "none";
      document.getElementById("login-card").style.display = "block";
    }
  }
}

async function handleForgotPassword(e) {
  e.preventDefault();
  const email = document.getElementById("forgot-email").value;
  const btn = document.getElementById("btn-forgot-submit");

  if (!email) {
    showToast("Please enter your email.", "error");
    return;
  }

  btn.innerText = "Sending Link...";
  btn.disabled = true;

  const supabase = window.supabaseService.getClient();
  const resetOptions = {};
  
  // Detect file:// protocol and omit redirectTo to avoid invalid redirect API validation errors
  if (window.location.protocol !== "file:") {
    resetOptions.redirectTo = window.location.href;
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, resetOptions);

  btn.innerText = "Send Reset Link";
  btn.disabled = false;

  if (error) {
    showToast(error.message, "error");
  } else {
    showToast("Password reset link sent to your email!", "success");
    document.getElementById("forgot-card").style.display = "none";
    document.getElementById("login-card").style.display = "block";
  }
}

async function handleLogout() {
  const supabase = window.supabaseService.getClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    showToast(error.message, "error");
  } else {
    showToast("Signed out successfully.", "info");
  }
}

// 7. Profile Manager Loader and Photo Upload
async function loadSaaSDashboard() {
  if (!currentUser) return;
  const supabase = window.supabaseService.getClient();

  // Load User profile info
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", currentUser.id)
    .single();

  if (!error && profile) {
    window.currentProfile = profile;
    document.getElementById("header-user-fullname").innerText = profile.full_name || "New Professional";
    document.getElementById("header-user-email").innerText = currentUser.email;
    
    // Fill in forms
    document.getElementById("profile-fullname").value = profile.full_name || "";
    document.getElementById("profile-linkedin").value = profile.linkedin_url || "";
    document.getElementById("profile-github").value = profile.github_url || "";
    document.getElementById("profile-portfolio").value = profile.portfolio_url || "";

    // Set Avatar Images
    if (profile.avatar_url) {
      document.getElementById("header-user-avatar").src = profile.avatar_url;
      document.getElementById("profile-avatar-preview").src = profile.avatar_url;
    } else {
      const defAvatar = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80";
      document.getElementById("header-user-avatar").src = defAvatar;
      document.getElementById("profile-avatar-preview").src = defAvatar;
    }
  } else {
    document.getElementById("header-user-fullname").innerText = "Professional User";
    document.getElementById("header-user-email").innerText = currentUser.email;
  }

  // Reload resumes list, cover letters and tracked jobs application lists
  loadSavedResumes();
  loadSavedCoverLetters();
  loadSavedJobs();
  calculateCompletenessMetric();
}

async function saveUserProfile() {
  if (!currentUser) return;
  const supabase = window.supabaseService.getClient();

  const fullname = document.getElementById("profile-fullname").value;
  const linkedin = document.getElementById("profile-linkedin").value;
  const github = document.getElementById("profile-github").value;
  const portfolio = document.getElementById("profile-portfolio").value;

  const btn = document.getElementById("btn-save-profile");
  btn.innerText = "Saving...";
  btn.disabled = true;

  const { error } = await supabase
    .from("profiles")
    .upsert({
      id: currentUser.id,
      full_name: fullname,
      linkedin_url: linkedin,
      github_url: github,
      portfolio_url: portfolio,
      updated_at: new Date()
    });

  btn.innerText = "Save Profile";
  btn.disabled = false;

  if (error) {
    showToast(error.message, "error");
  } else {
    showToast("Profile updated successfully!", "success");
    loadSaaSDashboard();
  }
}

async function uploadProfileAvatar(e) {
  if (!currentUser) return;
  const file = e.target.files[0];
  if (!file) return;

  // Validate size (Max 2MB)
  if (file.size > 2 * 1024 * 1024) {
    showToast("File size must be less than 2MB.", "error");
    return;
  }

  const supabase = window.supabaseService.getClient();
  const fileExt = file.name.split('.').pop();
  const filePath = `${currentUser.id}/avatar_${Date.now()}.${fileExt}`;

  showToast("Uploading photo...", "info");

  // 1. Upload to Supabase Storage Bucket
  const { error: uploadError } = await supabase.storage
    .from("profiles")
    .upload(filePath, file, { cacheControl: "3600", upsert: true });

  if (uploadError) {
    showToast(uploadError.message, "error");
    return;
  }

  // 2. Fetch public URL
  const { data: { publicUrl } } = supabase.storage
    .from("profiles")
    .getPublicUrl(filePath);

  // 3. Save public URL inside profiles table
  const { error: dbError } = await supabase
    .from("profiles")
    .update({ avatar_url: publicUrl })
    .eq("id", currentUser.id);

  if (dbError) {
    showToast(dbError.message, "error");
  } else {
    showToast("Avatar image uploaded successfully!", "success");
    loadSaaSDashboard();
  }
}

// 8. Resumes Database Storage Manager
async function loadSavedResumes() {
  if (!currentUser) return;
  const supabase = window.supabaseService.getClient();
  const container = document.getElementById("resumes-list-container");
  container.innerHTML = "";

  const { data: resumes, error } = await supabase
    .from("resumes")
    .select("*")
    .eq("user_id", currentUser.id)
    .order("updated_at", { ascending: false });

  // Update statistics active count card
  document.getElementById("stat-resumes-count").innerText = resumes ? resumes.length : 0;

  let bestATS = 0;
  if (resumes && resumes.length > 0) {
    resumes.forEach(r => {
      if (r.ats_score > bestATS) bestATS = r.ats_score;
    });
  }
  document.getElementById("stat-ats-score").innerText = bestATS;

  if (error) {
    container.innerHTML = `<div class="empty-state">Failed to load resumes: ${error.message}</div>`;
    return;
  }

  if (!resumes || resumes.length === 0) {
    container.innerHTML = `<div class="empty-state">No saved resumes found. Click "+ Create New Resume" to start building.</div>`;
    return;
  }

  resumes.forEach(res => {
    const card = document.createElement("div");
    card.className = "resume-list-item";
    
    let badgeClass = "low";
    if (res.ats_score >= 85) badgeClass = "excellent";
    else if (res.ats_score >= 70) badgeClass = "good";

    const lastUpdated = new Date(res.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

    card.innerHTML = `
      <div class="resume-meta-info" onclick="openResumeInEditor('${res.id}')">
        <span class="resume-meta-title">${res.title}</span>
        <span class="resume-meta-subtitle">
          <span>Target: ${res.target_role || "Not Specified"}</span>
          <span>Updated: ${lastUpdated}</span>
          <span class="ats-badge-saas ${badgeClass}">ATS: ${res.ats_score}</span>
        </span>
      </div>
      <div class="resume-actions">
        <button class="action-icon-btn" onclick="duplicateResumeRecord('${res.id}')" title="Duplicate Resume">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
        </button>
        <button class="action-icon-btn delete" onclick="deleteResumeRecord('${res.id}')" title="Delete Resume">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
        </button>
      </div>
    `;
    container.appendChild(card);
  });
}

async function createNewResume() {
  if (!currentUser) return;
  const supabase = window.supabaseService.getClient();

  showToast("Creating new resume...", "info");

  // Create initial blank template
  const defaultResume = {
    targetRole: "",
    jobDesc: "",
    name: currentProfile ? currentProfile.full_name : "",
    email: currentUser.email,
    phone: "",
    location: "",
    linkedin: currentProfile ? currentProfile.linkedin_url : "",
    summary: "",
    skills: { technical: "", tools: "", languages: "" },
    experience: [],
    projects: [],
    education: [],
    certifications: "",
    achievements: ""
  };

  const { data: record, error } = await supabase
    .from("resumes")
    .insert({
      user_id: currentUser.id,
      title: "My SaaS Resume",
      resume_data: defaultResume,
      ats_score: 0
    })
    .select()
    .single();

  if (error) {
    showToast(error.message, "error");
  } else {
    showToast("Resume created! Loading workspace...", "success");
    openResumeInEditor(record.id);
  }
}

// Make globally accessible for list onClick events
window.openResumeInEditor = async function(id) {
  if (!currentUser) return;
  const supabase = window.supabaseService.getClient();

  const { data: res, error } = await supabase
    .from("resumes")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    showToast(error.message, "error");
    return;
  }

  // Load into client editor workspace state
  window.currentResumeId = res.id;
  document.getElementById("editor-resume-title").innerText = res.title;
  
  // Re-write State
  resumeData = res.resume_data;

  // Load simple inputs
  document.getElementById("input-target-role").value = resumeData.targetRole || "";
  document.getElementById("input-job-desc").value = resumeData.jobDesc || "";
  document.getElementById("input-fullname").value = resumeData.name || "";
  document.getElementById("input-email").value = resumeData.email || "";
  document.getElementById("input-phone").value = resumeData.phone || "";
  document.getElementById("input-location").value = resumeData.location || "";
  document.getElementById("input-linkedin").value = resumeData.linkedin || "";
  document.getElementById("input-summary").value = resumeData.summary || "";
  document.getElementById("input-certifications").value = resumeData.certifications || "";
  document.getElementById("input-achievements").value = resumeData.achievements || "";

  document.getElementById("input-skills-technical").value = resumeData.skills.technical || "";
  document.getElementById("input-skills-tools").value = resumeData.skills.tools || "";
  document.getElementById("input-skills-languages").value = resumeData.skills.languages || "";

  // Clear builders and spawn
  document.getElementById("experience-list-builder").innerHTML = "";
  document.getElementById("projects-list-builder").innerHTML = "";
  document.getElementById("education-list-builder").innerHTML = "";

  if (resumeData.experience && Array.isArray(resumeData.experience)) {
    resumeData.experience.forEach(exp => addExperienceRecord(exp));
  }
  if (resumeData.projects && Array.isArray(resumeData.projects)) {
    resumeData.projects.forEach(proj => addProjectRecord(proj));
  }
  if (resumeData.education && Array.isArray(resumeData.education)) {
    resumeData.education.forEach(edu => addEducationRecord(edu));
  }

  // Ensure index mapping binds
  reindexItems("experience");
  reindexItems("projects");
  reindexItems("education");

  // Re-render
  updateATSScore();
  renderResume();

  // Clear cover letter outputs
  document.getElementById("cover-letter-job-desc").value = "";
  document.getElementById("cover-letter-content").value = "";
  document.getElementById("cover-letter-result-wrapper").style.display = "none";

  // Shift screen
  showView("editor");
  showToast("Workspace loaded.", "info");
};

window.duplicateResumeRecord = async function(id) {
  if (!currentUser) return;
  const supabase = window.supabaseService.getClient();

  // Fetch original
  const { data: res, error: fetchErr } = await supabase
    .from("resumes")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchErr) {
    showToast(fetchErr.message, "error");
    return;
  }

  showToast("Duplicating record...", "info");

  // Insert copy
  const { error: insertErr } = await supabase
    .from("resumes")
    .insert({
      user_id: currentUser.id,
      title: `Copy of ${res.title}`,
      resume_data: res.resume_data,
      ats_score: res.ats_score,
      target_role: res.target_role
    });

  if (insertErr) {
    showToast(insertErr.message, "error");
  } else {
    showToast("Resume duplicated!", "success");
    loadSavedResumes();
  }
};

window.deleteResumeRecord = async function(id) {
  if (!confirm("Are you sure you want to delete this resume? This cannot be undone.")) return;
  if (!currentUser) return;
  const supabase = window.supabaseService.getClient();

  const { error } = await supabase
    .from("resumes")
    .delete()
    .eq("id", id);

  if (error) {
    showToast(error.message, "error");
  } else {
    showToast("Resume deleted successfully.", "info");
    loadSavedResumes();
  }
};

// 9. Automated Debounced Auto-saving implementation
function triggerAutoSave() {
  const indicator = document.getElementById("save-status-indicator");
  indicator.innerHTML = `<span class="save-status-dot saving"></span> Saving...`;

  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(async () => {
    const supabase = window.supabaseService.getClient();
    if (!supabase || !currentResumeId) return;

    const currentScore = calculateATSScore(resumeData).score;

    const { error } = await supabase
      .from("resumes")
      .update({
        resume_data: resumeData,
        ats_score: currentScore,
        target_role: resumeData.targetRole || "",
        updated_at: new Date()
      })
      .eq("id", currentResumeId);

    if (error) {
      console.error("Auto-save sync error:", error);
      indicator.innerHTML = `<span class="save-status-dot" style="background-color:#ef4444; box-shadow:0 0 8px #ef4444;"></span> Failed`;
    } else {
      indicator.innerHTML = `<span class="save-status-dot"></span> Saved`;
    }
  }, 1500);
}

// 10. Saved Jobs tracker opportunities board manager
async function loadSavedJobs() {
  if (!currentUser) return;
  const supabase = window.supabaseService.getClient();
  const container = document.getElementById("jobs-list-container");
  container.innerHTML = "";

  const { data: jobs, error } = await supabase
    .from("saved_jobs")
    .select("*")
    .eq("user_id", currentUser.id)
    .order("updated_at", { ascending: false });

  document.getElementById("stat-jobs-count").innerText = jobs ? jobs.length : 0;

  if (error) {
    container.innerHTML = `<div class="empty-state">Failed to load jobs: ${error.message}</div>`;
    return;
  }

  if (!jobs || jobs.length === 0) {
    container.innerHTML = `<div class="empty-state">No jobs tracked yet. Keep target listings organized.</div>`;
    return;
  }

  jobs.forEach(job => {
    const card = document.createElement("div");
    card.className = "job-track-card";
    
    const statusClass = (job.status || "Saved").toLowerCase();

    card.innerHTML = `
      <div class="job-info-saas">
        <span class="job-title-val">${job.job_title}</span>
        <span class="job-meta-val">${job.company} | ${job.location || "Remote"}</span>
      </div>
      <div style="display:flex; align-items:center; gap:0.75rem;">
        <span class="job-status-badge ${statusClass}">${job.status || "Saved"}</span>
        <button class="action-icon-btn delete" onclick="deleteTrackedJob('${job.id}')" title="Delete Opportunity">✕</button>
      </div>
    `;
    container.appendChild(card);
  });
}

async function saveTrackedJobOpportunity() {
  if (!currentUser) return;
  const supabase = window.supabaseService.getClient();

  const title = document.getElementById("job-title-input").value;
  const company = document.getElementById("job-company-input").value;
  const location = document.getElementById("job-location-input").value;
  const url = document.getElementById("job-url-input").value;
  const status = document.getElementById("job-status-input").value;
  const desc = document.getElementById("job-desc-input").value;

  if (!title || !company) {
    showToast("Please enter Job Title and Company.", "error");
    return;
  }

  const { error } = await supabase
    .from("saved_jobs")
    .insert({
      user_id: currentUser.id,
      job_title: title,
      company: company,
      location: location,
      url: url,
      status: status,
      description: desc
    });

  if (error) {
    showToast(error.message, "error");
  } else {
    showToast("Job opportunity saved to pipeline tracker!", "success");
    document.getElementById("job-setup-modal").style.display = "none";
    loadSavedJobs();
  }
}

window.deleteTrackedJob = async function(id) {
  if (!confirm("Remove this job listing from application board?")) return;
  const supabase = window.supabaseService.getClient();

  const { error } = await supabase
    .from("saved_jobs")
    .delete()
    .eq("id", id);

  if (error) {
    showToast(error.message, "error");
  } else {
    showToast("Job opportunity removed.", "info");
    loadSavedJobs();
  }
};

// 11. Cover Letter UI operations inside Editor
function generateAICoverLetterAction() {
  const jobDesc = document.getElementById("cover-letter-job-desc").value;
  if (!jobDesc || jobDesc.trim().length < 5) {
    showToast("Please paste a job description first.", "error");
    return;
  }

  const btn = document.getElementById("btn-generate-cover-letter");
  btn.innerText = "Generating Letter...";
  btn.disabled = true;

  setTimeout(() => {
    const text = generateCoverLetterText(resumeData, jobDesc);
    document.getElementById("cover-letter-content").value = text;
    document.getElementById("cover-letter-result-wrapper").style.display = "block";
    
    btn.innerText = "✨ Generate AI Cover Letter";
    btn.disabled = false;
    showToast("Cover letter generated! Review below.", "success");
  }, 1000);
}

async function saveCoverLetterAction() {
  if (!currentUser) return;
  const supabase = window.supabaseService.getClient();
  const content = document.getElementById("cover-letter-content").value;
  const jobDesc = document.getElementById("cover-letter-job-desc").value;

  if (!content) return;

  const title = `Letter - ${resumeData.targetRole || "Application"}`;
  
  const { error } = await supabase
    .from("cover_letters")
    .insert({
      user_id: currentUser.id,
      title: title,
      job_description: jobDesc,
      content: content
    });

  if (error) {
    showToast(error.message, "error");
  } else {
    showToast("Cover letter saved successfully!", "success");
    loadSavedCoverLetters();
  }
}

function downloadCoverLetterAction() {
  const content = document.getElementById("cover-letter-content").value;
  if (!content) return;

  const element = document.createElement("a");
  const file = new Blob([content], {type: 'text/plain'});
  element.href = URL.createObjectURL(file);
  element.download = `Cover_Letter_${(resumeData.targetRole || "Application").replace(/\s+/g, "_")}.txt`;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
  
  showToast("Download started.", "success");
}

async function loadSavedCoverLetters() {
  if (!currentUser) return;
  const supabase = window.supabaseService.getClient();
  const container = document.getElementById("coverletters-list-container");
  container.innerHTML = "";

  const { data: letters, error } = await supabase
    .from("cover_letters")
    .select("*")
    .eq("user_id", currentUser.id)
    .order("updated_at", { ascending: false });

  if (error) {
     container.innerHTML = `<div class="empty-state">Failed to load cover letters: ${error.message}</div>`;
     return;
  }

  if (!letters || letters.length === 0) {
    container.innerHTML = `<div class="empty-state">No saved cover letters found. Generates inside the editor accordion.</div>`;
    return;
  }

  letters.forEach(letter => {
    const card = document.createElement("div");
    card.className = "resume-list-item";
    
    const lastUpdated = new Date(letter.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    card.innerHTML = `
      <div class="resume-meta-info" onclick="downloadCoverLetterTextFile(\`${letter.content.replace(/`/g, '\\`').replace(/\n/g, '\\n')}\`, '${letter.title}')">
        <span class="resume-meta-title">${letter.title}</span>
        <span class="resume-meta-subtitle">
          <span>Created: ${lastUpdated}</span>
          <span style="color:hsl(var(--secondary));">Click to download text file</span>
        </span>
      </div>
      <div class="resume-actions">
        <button class="action-icon-btn delete" onclick="deleteCoverLetter('${letter.id}')" title="Delete Cover Letter">✕</button>
      </div>
    `;
    container.appendChild(card);
  });
}

window.downloadCoverLetterTextFile = function(content, title) {
  const element = document.createElement("a");
  const file = new Blob([content], {type: 'text/plain'});
  element.href = URL.createObjectURL(file);
  element.download = `${title.replace(/\s+/g, "_")}.txt`;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
  showToast("Download started.", "success");
};

window.deleteCoverLetter = async function(id) {
  if (!confirm("Are you sure you want to delete this cover letter?")) return;
  const supabase = window.supabaseService.getClient();

  const { error } = await supabase
    .from("cover_letters")
    .delete()
    .eq("id", id);

  if (error) {
    showToast(error.message, "error");
  } else {
    showToast("Cover letter deleted.", "info");
    loadSavedCoverLetters();
  }
};

// 12. Helper to dynamically calculate completeness metric
function calculateCompletenessMetric() {
  if (!currentProfile) return;
  let score = 0;
  let total = 4; // Name, LinkedIn, GitHub, Portfolio

  if (currentProfile.full_name) score++;
  if (currentProfile.linkedin_url) score++;
  if (currentProfile.github_url) score++;
  if (currentProfile.portfolio_url) score++;

  const percentage = Math.round((score / total) * 100);
  document.getElementById("stat-completeness").innerText = `${percentage}%`;
}
