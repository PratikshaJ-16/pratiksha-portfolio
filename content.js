/* EDIT THIS FILE to update personal content. Source: supplied résumé, 30 Nov 2026.
   Covers are original illustrations, not application screenshots. Optional: project.image.
   Keep null for unavailable links. No installation or build required. */
window.PORTFOLIO = {
  "name": "Pratiksha Janbandhu",
  "shortName": "Pratiksha J.",
  "initials": "pj",
  "greeting": "hello, i'm pratiksha",
  "role": "full-stack developer & C++ contributor",
  "heroLine1": "Building with",
  "heroLine2": "curiosity.",
  "availability": "Open to developer opportunities",
  "updated": "11 / 26",
  "targetRole": "Full-stack development, software engineering, and opportunities to build useful things with thoughtful teams.",
  "email": "janbandhupratiksha16@gmail.com",
  "resume": "assets/resume.pdf",
  "portrait": "assets/pratiksha.jpg.jpeg",
  "siteUrl": null,
  "aboutLead": "I’m Pratiksha, a developer who likes understanding how things work — and then making them work a little better.",
  "about": "My work moves between full-stack applications, AI-assisted tools, and C/C++ open-source contributions. I enjoy connecting the pieces: a useful interface, the logic behind it, and the data that makes it possible.",
  "educationSummary": "Pursuing an integrated B.Tech in Information Technology and MBA at ABV-IIITM, Gwalior. Expected graduation: May 2027.",
  "education": {
    "institution": "ABV-IIITM, Gwalior",
    "degree": "Integrated B.Tech in Information Technology & MBA",
    "period": "Nov 2022 — May 2027",
    "detail": "CGPA: 7.54 / 10"
  },
  "socials": [
    {
      "label": "GitHub",
      "url": "https://github.com/PratikshaJ-16"
    },
    {
      "label": "LinkedIn",
      "url": "https://www.linkedin.com/in/pratiksha-janbandhu-15b523260"
    },
    {
      "label": "LeetCode",
      "url": "https://leetcode.com/u/janbandhupratiksha16/"
    },
    {
      "label": "CodeChef",
      "url": "https://www.codechef.com/users/pratiksha_j"
    }
  ],
  "skills": [
    {
      "title": "Languages",
      "items": [
        "C++",
        "Java",
        "JavaScript",
        "Python",
        "C"
      ]
    },
    {
      "title": "Interfaces",
      "items": [
        "React",
        "React Native",
        "Next.js",
        "HTML & CSS",
        "Tailwind CSS"
      ]
    },
    {
      "title": "Behind the scenes",
      "items": [
        "Node.js",
        "Express",
        "FastAPI",
        "REST APIs",
        "Firebase",
        "AWS S3"
      ]
    },
    {
      "title": "Data & foundations",
      "items": [
        "PostgreSQL",
        "MySQL",
        "MongoDB",
        "Git & GitHub",
        "DSA",
        "OOP",
        "OS & networks"
      ]
    }
  ],
  "projects": [
    {
      "id": "repository-intel",
      "title": "Repository Intel",
      "category": "project",
      "categoryLabel": "Full-stack · AI",
      "type": "Project",
      "date": "May 2026",
      "cover": "repository",
      "subtitle": "Making unfamiliar codebases a little more familiar.",
      "description": "An AI-powered GitHub repository intelligence platform for indexing source code, searching across it, and asking questions with source-level citations.",
      "challenge": "Help developers find useful context in a repository without reading every file or relying on answers detached from the source.",
      "approach": "Parsed repositories with Tree-sitter and organized source into semantic chunks. Combined PostgreSQL full-text search and pgvector similarity using Reciprocal Rank Fusion, then grounded Gemini responses in retrieved code.",
      "outcome": "Built repository indexing, hybrid code retrieval, and a citation-backed chat interface. The source and live demo are linked below.",
      "tags": [
        "React",
        "TypeScript",
        "TanStack Start",
        "PostgreSQL",
        "pgvector",
        "Gemini",
        "Tree-sitter"
      ],
      "demo": "https://repository-intel.vercel.app/",
      "source": "https://github.com/PratikshaJ-16/repository-intel",
      "image": null
    },
    {
      "id": "cafe-hop-girlies",
      "title": "Cafe Hop Girlies",
      "category": "project",
      "categoryLabel": "Mobile · Discovery",
      "type": "Project",
      "date": "March 2026",
      "cover": "cafe",
      "subtitle": "Good coffee. Better company. One shared plan.",
      "description": "A cross-platform café discovery app with personalized recommendations, real-time location, and a collaborative group planner.",
      "challenge": "Make finding a café useful for individuals and groups with different preferences and locations.",
      "approach": "Built with React Native and Expo, using Firebase authentication, Cloud Firestore, Google Maps, and Gemini recommendations. The group planner combines friends’ preferences to suggest places together.",
      "outcome": "Implemented location-based discovery, authentication, cloud data management, AI-assisted recommendations, and collaborative café planning.",
      "tags": [
        "React Native",
        "Expo",
        "Firebase",
        "Google Maps",
        "Gemini"
      ],
      "demo": null,
      "source": "https://github.com/PratikshaJ-16/cafe-hop-girlies",
      "image": null
    },
    {
      "id": "neutralino",
      "title": "NeutralinoJS",
      "category": "opensource",
      "categoryLabel": "Open source · C/C++",
      "type": "Contribution",
      "date": "April — May 2026",
      "cover": "native",
      "subtitle": "Small checks. Safer native code.",
      "description": "Contributed memory-safety and stability improvements to the NeutralinoJS C/C++ core.",
      "challenge": "Address unsafe memory access in native components, including buffer overflows and out-of-bounds access.",
      "approach": "Implemented bounds checking and collaborated through maintainer review to refine fixes and enhancements in the core codebase.",
      "outcome": "Three pull requests merged after maintainer review.",
      "tags": [
        "C",
        "C++",
        "Memory safety",
        "Open source"
      ],
      "demo": null,
      "source": "https://github.com/neutralinojs",
      "image": null
    },
    {
      "id": "ocl",
      "title": "OpenConceptLab",
      "category": "opensource",
      "categoryLabel": "Open source · React",
      "type": "Contribution",
      "date": "March 2026",
      "cover": "mapping",
      "subtitle": "A smoother lifecycle, one component at a time.",
      "description": "Improved the component lifecycle in OCL Web’s MappingHome.jsx to reduce unnecessary re-renders.",
      "challenge": "Reduce redundant component work and improve frontend performance and stability in an existing application.",
      "approach": "Refined React lifecycle behavior in MappingHome.jsx and prepared the change for maintainer review.",
      "outcome": "A production-ready pull request merged after maintainer review. The specific pull request is linked below.",
      "tags": [
        "React",
        "JavaScript",
        "Component lifecycle",
        "Open source"
      ],
      "demo": null,
      "source": "https://github.com/OpenConceptLab/oclweb2/pull/27",
      "image": null
    }
  ],
  "experience": [
    {
      "period": "Apr — May 2026",
      "role": "Open Source Contributor",
      "organization": "NeutralinoJS",
      "detail": "C/C++ core fixes for memory safety and stability. Three pull requests merged after maintainer review.",
      "projectId": "neutralino"
    },
    {
      "period": "March 2026",
      "role": "Open Source Contributor",
      "organization": "OpenConceptLab",
      "detail": "React lifecycle improvements in MappingHome.jsx to reduce unnecessary re-renders.",
      "projectId": "ocl"
    }
  ],
  "achievements": [
    {
      "label": "practice.log",
      "title": "450+ problems",
      "detail": "Solved on LeetCode. One problem, one idea, one better approach at a time.",
      "url": "https://leetcode.com/u/janbandhupratiksha16/"
    },
    {
      "label": "a-small-milestone.txt",
      "title": "Flipkart GRiD 7.0",
      "detail": "National semi-finalist in the 2025 engineering challenge."
    },
    {
      "label": "beyond-the-code.txt",
      "title": "Student Gyan Movement",
      "detail": "Manager at ABV-IIITM: tutoring, mentorship, operations, and team coordination."
    }
  ]
};

