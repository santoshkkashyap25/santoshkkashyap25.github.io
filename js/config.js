/**
 * Centralized Site Configuration & Data Store
 * Easily update your personal details, projects, skills, and blog posts here.
 */
const SITE_CONFIG = {
  profile: {
    name: "Santosh Kumar Kashyap",
    shortName: "Santosh K.",
    handle: "santoshkkashyap25",
    role: "AI / ML Engineer",
    bio: "AI & ML Engineer bridging deep learning research with production RAG, multi-agent runtimes, and MLOps.",
    location: "India",
    email: "santoshkkashyap25@gmail.com",
    github: "https://github.com/santoshkkashyap25",
    linkedin: "https://www.linkedin.com/in/santoshkkashyap25/",
    substack: "https://substack.com/@skknotes",
    portfolioApp: "https://santosh25.vercel.app/",
    website: "https://santoshkkashyap25.github.io"
  },

  skills: [
    {
      category: "Languages & Backend",
      skills: ["Python", "SQL", "FastAPI", "Django"]
    },
    {
      category: "GenAI & AI Agents",
      skills: ["LLMs", "RAG", "Multi-Agent Systems", "LangChain", "LangGraph", "LiteLLM", "MCP", "Tool Calling"]
    },
    {
      category: "Fine-Tuning & Evals",
      skills: ["SFT", "PEFT (LoRA/QLoRA)", "TRL", "Unsloth", "LLM-as-a-Judge", "Red-Teaming", "Safety Guardrails", "Privacy / MIA Audits", "HarmBench / IFEval"]
    },
    {
      category: "ML & Deep Learning",
      skills: ["PyTorch", "TensorFlow", "Hugging Face", "scikit-learn", "XGBoost", "GNNs (PyTorch Geometric)", "NLP", "spaCy", "Probability Calibration"]
    },
    {
      category: "MLOps & Testing",
      skills: ["ONNX (INT8)", "MLflow", "Drift Monitoring (KS)", "JSONL Telemetry", "Pytest"]
    },
    {
      category: "Databases & Search",
      skills: ["PostgreSQL", "MySQL", "Redis", "Elasticsearch", "MongoDB (HNSW)", "FAISS", "ChromaDB", "Weaviate", "BM25"]
    },
    {
      category: "Cloud & Tooling",
      skills: ["AWS", "Docker", "Linux", "Git", "GitHub Actions", "Claude Code"]
    }
  ],

  experience: [
    {
      role: "Professional Experience",
      company: "",
      location: "",
      period: "",
      type: "",
      highlights: [
        "Architected a multi-stage async FastAPI reasoning-synthesis pipeline converting unstructured domain documents into sanitized modular context schemas, pairing two-tier LLM routing (~70% API cost reduction) with prompt-versioned SHA-256 hierarchical caching and NetworkX AST/semantic knowledge graphs.",
        "Engineered an order-debiased LLM-as-a-Judge evaluation harness (Llama-3.3-70B) across synthetic test personas, achieving 98% blind identification, 100% inter-persona separability, 0.84 held-out stance alignment, and 1.0× MMLU / 1.10× IFEval capability retention.",
        "Implemented layered privacy and adversarial safety defenses—deterministic PII redaction, 8-gram Membership Inference Attack audits, and immutable safety guardrails—achieving 0% synthetic canary leakage, low source-overlap memorization (≤12 words), 100% HarmBench adversarial refusal, and 97.5% consultative-register compliance.",
        "Built a containerized multi-channel streaming agent runtime (WhatsApp, Telegram, Slack) with MCP tool integrations (Notion, Jira, Google Drive), LiteLLM provider fallback, modular context injection, and atomic SSE token metering on PostgreSQL.",
        "Reduced dual-source RAG latency by 50% (500ms to 250ms) via concurrent async MongoDB Atlas HNSW and FAISS retrieval using OpenAI text-embedding-3-large (1024-d MRL), PyMuPDF/Tesseract OCR ingestion, and similarity-threshold gating to curb ungrounded LLM calls.",
        "Designed a bounded (2-step) 4-action query-routing policy (rewriting, expansion, filtering, generation) using epsilon-greedy exploration (0.2) and softmax selection over student intent/confusion states with a DPO-inspired pairwise feedback loop.",
        "Orchestrated Groq (Llama 4) and Google Gemini via LangChain/LiteLLM for multilingual (English, Hindi, Hinglish) confusion diagnosis and retry-validated structured quizzes, accelerated by per-worker L1 TTL (<1ms hits), shared L2 Redis caching across 4 Uvicorn workers, and 5-dimension automated response auditing.",
        "Fine-tuned text-only MedGemma-4B via PEFT (LoRA/QLoRA), PyTorch, Hugging Face, TRL, and Unsloth for an internal domain-adaptation prototype, benchmarking adapted outputs against base behavior to evaluate alignment trade-offs.",
        "Developed conversational RAG workflows for BestViewsReviews (BVR) using LangChain, Elasticsearch, and LLMs across 18.6M+ product reviews spanning 1,500+ categories.",
        "Delivered multi-turn conversation memory, product recommendation workflows, and streaming responses for BVR to enable interactive real-time product discovery.",
        "Automated PDF ingestion, OCR text extraction, and metadata-parsing pipelines for PartsGenie to structure multi-hundred-page automotive and technical manuals for retrieval.",
        "Integrated Elasticsearch-backed retrieval with tool/function calling, structured prompting, and conversational context across PartsGenie to power grounded technical Q&A.",
        "Constructed statistical NLP text-processing, feature-extraction, and classification pipelines using Python and scikit-learn."
      ],
      stack: [
        "FastAPI", "LangChain", "LiteLLM", "MCP", "PEFT (LoRA/QLoRA)", "TRL & Unsloth",
        "PyTorch", "Hugging Face", "MongoDB Atlas (HNSW)", "Elasticsearch", "FAISS",
        "Redis", "PostgreSQL", "NetworkX", "Docker", "scikit-learn", "Python"
      ]
    }
  ],

  research: {
    title: "SafeCode: Enhancing Data Race Detection in OpenMP Through Hyperparameter-Optimised DCNN",
    publisher: "IEEE",
    badge: "IEEE PUBLICATION",
    citation: "IEEE Conference Proceedings (Co-Authored)",
    url: "https://ieeexplore.ieee.org/document/11398187/",
    summary: "A collaborative deep learning research framework for automated data race detection in OpenMP parallel computing programs using Abstract Syntax Trees (ASTs), text vectorization, neural embeddings, and a Deep Convolutional Neural Network (DCNN).",
    highlights: [
      "Developed a deep learning framework detecting data races in OpenMP programs using Abstract Syntax Trees (ASTs), text vectorization, embeddings, and a Deep Convolutional Neural Network (DCNN).",
      "Applied random-search hyperparameter optimization with Early Stopping, Model Checkpointing, and ReduceLROnPlateau to improve model performance.",
      "Achieved 89.60% accuracy and 89.60% F1-score on synchronization-based datasets, outperforming baseline CNN approaches."
    ],
    tags: ["Deep Learning", "AST Analysis", "OpenMP Concurrency", "DCNN", "Hyperparameter Optimization", "IEEE"]
  },

  education: [
    {
      institution: "Malaviya National Institute of Technology (MNIT), Jaipur",
      degree: "M.Tech in Computer Science and Engineering",
      period: "Aug 2022 – Jun 2024",
      grade: "CGPA: 8.47/10",
      details: "Coursework and research in High-Performance Computing (HPC), Distributed Systems, and Machine Learning."
    },
    {
      institution: "Himachal Pradesh Technical University, Hamirpur",
      degree: "B.Tech in Computer Science and Engineering",
      period: "Aug 2017 – Jun 2021",
      grade: "CGPA: 8.99/10 • University Gold Medalist",
      details: "Ranked 1st across all HPTU-affiliated engineering colleges."
    }
  ],

  projects: [
    {
      id: "live-rag-fact-checker",
      title: "FactGuard AI (Fact Verification Engine)",
      category: "rag",
      categoryName: "RAG & GenAI",
      badge: "RAG & AGENTS",
      stars: 1,
      shortDescription: "Real-time open-web RAG fact verification engine with live citation grounding, 4-tier domain-trust ranking, red-team hardened claim extraction, and SSE streaming.",
      highlights: [
        "Parallelized a concurrent open-web RAG pipeline across Wikipedia, DuckDuckGo, and Brave Search with Trafilatura article extraction, grounding citations to live sources without static pre-indexed corpora.",
        "Combined BM25Okapi phrase boosting with 4-tier domain-trust weighting, lifting N=300 held-out 4-class accuracy by +5.4 pts over raw search (p=0.0365) and cutting hypothesis hallucinations (69.3% vs. 44.0% abstention recall).",
        "Hardened spaCy claim extraction (homoglyph normalization, injection stripping) with Groq/Ollama/LiteLLM routing under 4-class epistemic rules, defending 28/28 red-team vectors with Pydantic and citation validation.",
        "Shipped a multi-stage Dockerized FastAPI service with SSE streaming, atomic disk-persisted TTL/FIFO caching, JSONL stage telemetry, and the factguard-ai PyPI SDK backed by GitHub Actions CI."
      ],
      technologies: ["FastAPI", "spaCy", "Groq", "Ollama", "LiteLLM", "Trafilatura", "BM25Okapi", "Docker", "PyPI SDK"],
      githubUrl: "https://github.com/santoshkkashyap25/live-rag-fact-checker",
      demoUrl: "https://factguard-1gge.onrender.com/",
      writeupUrl: "https://santosh25.vercel.app/projects/llm-fact-checker",
      pypiUrl: "https://pypi.org/project/factguard-ai/",
      isFeatured: true
    },
    {
      id: "ask-your-doc",
      title: "Ask Your Doc (PDF Chat via RAG)",
      category: "rag",
      categoryName: "RAG & GenAI",
      badge: "DOCUMENT AI",
      stars: 1,
      shortDescription: "Conversational document intelligence platform using dense retrieval. Query long PDF research papers with token streaming and exact page citations.",
      highlights: [
        "LangGraph stateful conversation graphs with memory retention",
        "Exact page-level citation extraction avoiding LLM hallucinations",
        "Vector indexing powered by ChromaDB & Sentence-Transformers"
      ],
      technologies: ["LangGraph", "FastAPI", "ChromaDB", "Sentence-Transformers", "Groq", "Python"],
      githubUrl: "https://github.com/santoshkkashyap25/ask-your-doc",
      demoUrl: "https://askyourdoc-s0p9.onrender.com",
      isFeatured: true
    },
    {
      id: "sentiment-analysis",
      title: "Sentiment Analysis & MLOps",
      category: "mlops",
      categoryName: "MLOps & Inference",
      badge: "INT8 ONNX",
      stars: 1,
      shortDescription: "Customer sentiment classification system powered by fine-tuned RoBERTa-base quantized to INT8 ONNX with threshold-calibrated churn-risk triage and sliding-window Kolmogorov–Smirnov drift monitoring.",
      highlights: [
        "Fine-tuned RoBERTa-base on 120K customer reviews (Cosine Annealing, SWA, FP16), achieving 85.28% accuracy (84.58% weighted F1) on a 12K held-out set and lifting Negative Recall from 85.22% to 90.34% (84.95% Negative F1)",
        "Quantized RoBERTa to INT8 ONNX, shrinking model size by 75% (477 MB to 120.6 MB) and runtime RAM by 50–74%; deployed via FastAPI with ONNX → PyTorch → GBDT fallback and Head/Tail truncation (+4.67% on long reviews)",
        "Built SQLite-backed MLOps monitoring with sliding-window Kolmogorov–Smirnov drift detection, Slack/HTTP webhook alerts, and a PyPI SDK/CLI backed by 297 automated tests and GitHub Actions CI"
      ],
      technologies: ["PyTorch", "RoBERTa", "INT8 ONNX", "FastAPI", "Docker", "Drift Detection", "PyPI SDK"],
      githubUrl: "https://github.com/santoshkkashyap25/sentiment-analysis",
      demoUrl: "https://sentipulse-q0mx.onrender.com/",
      writeupUrl: "https://santosh25.vercel.app/projects/sentiment-analysis",
      pypiUrl: "https://pypi.org/project/sentipulse/",
      isFeatured: true
    },
    {
      id: "fake-news-detection-gnn",
      title: "Social Misinformation Detection with GNNs",
      category: "deeplearning",
      categoryName: "Graph AI & Deep Learning",
      badge: "RESEARCH",
      stars: 1,
      shortDescription: "Graph Neural Network system detecting misinformation cascade propagation on social networks using GCN, GAT, GIN, and GraphSAGE with BERT textual embeddings, inspired by research on the UPFD benchmark.",
      highlights: [
        "Models propagation graph topology alongside linguistic news signals",
        "Automated Bayesian hyperparameter tuning with Optuna",
        "Comprehensive benchmark comparison against baseline NLP classifiers"
      ],
      technologies: ["PyTorch Geometric", "GNN / GAT", "BERT", "Optuna", "Python", "UPFD Benchmark"],
      githubUrl: "https://github.com/santoshkkashyap25/fake-news-detection-gnn",
      isFeatured: true
    },
    {
      id: "insurance-default-risk-profiler",
      title: "Insurance Premium Default Risk Profiler",
      category: "mlops",
      categoryName: "MLOps & Analytics",
      badge: "RISK MODEL",
      stars: 1,
      shortDescription: "End-to-end insurance premium default prediction system addressing severe class imbalance (94:6) with probability-calibrated XGBoost to maximize outreach retention ROI.",
      highlights: [
        "Cost-sensitive loss formulation balancing false positives vs lost policyholders",
        "Isotonic regression probability calibration ensuring realistic risk scoring",
        "Interactive decision-support dashboard built for policy operations"
      ],
      technologies: ["XGBoost", "Probability Calibration", "FastAPI", "Streamlit", "Cost-Sensitive Learning"],
      githubUrl: "https://github.com/santoshkkashyap25/insurance-default-risk-profiler",
      demoUrl: "https://insurance-default-risk-profiler.onrender.com/",
      isFeatured: false
    },
    {
      id: "iris-flower-classifier",
      title: "Iris Flower Classifier",
      category: "mlops",
      categoryName: "Machine Learning API",
      badge: "CLASSIFICATION",
      stars: 1,
      shortDescription: "Iris flower species classifier built with Flask, Scikit-Learn pipelines, confidence scoring, automated unit tests, and cloud deployment.",
      highlights: [
        "Scikit-Learn preprocessing and modeling pipeline serialization",
        "Confidence score thresholding for out-of-distribution inputs",
        "Automated unit testing suite"
      ],
      technologies: ["Flask", "Scikit-Learn", "Python", "API", "Docker"],
      githubUrl: "https://github.com/santoshkkashyap25/iris-flower-classifier",
      demoUrl: "https://flotect.onrender.com/",
      isFeatured: false
    }
  ],

  blogPosts: [
    {
      slug: "dspy-explained-from-first-principles",
      title: "DSPy Explained from First Principles: Stop Hand-Tuning Prompts",
      summary: "Why handcrafted prompt strings break when models or pipelines change, how DSPy separates what an LLM should do from how it is prompted, and how optimizers from BootstrapFewShot to GEPA compile better programs from data.",
      date: "December 2026",
      readTime: "6 min read",
      category: "AI Systems Engineering",
      tags: ["DSPy", "LLM Engineering", "Prompt Optimization", "AI Systems", "GenAI"],
      markdownFile: "posts/dspy-explained-from-first-principles.md"
    },
    {
      slug: "mcp-explained-from-first-principles",
      title: "Model Context Protocol (MCP) Explained from First Principles",
      summary: "A first-principles breakdown of Model Context Protocol (MCP): why agentic AI needs a universal standard instead of fragmented integrations, how MCP clients and servers talk over stdio and Streamable HTTP, and how MCP fits with skills and plugins.",
      date: "October 2026",
      readTime: "8 min read",
      category: "Agent Protocols & System Design",
      tags: ["MCP", "AI Agents", "Protocols", "Tool Calling", "System Design"],
      markdownFile: "posts/mcp-explained-from-first-principles.md"
    },
    {
      slug: "the-1-bit-revolution",
      title: "The 1-Bit Revolution: The AI That Runs on Just Three Numbers",
      summary: "What if we've been scaling the wrong thing in AI? How native 1.58-bit ternary architectures [-1, 0, +1] break the compute curve, cut memory by 80%, and challenge the assumption that intelligence requires floating-point precision.",
      date: "March 2026",
      readTime: "7 min read",
      category: "LLM Architecture & Efficiency",
      tags: ["BitNet", "Ternary Weights", "Quantization", "Efficiency", "Deep Learning"],
      markdownFile: "posts/the-1-bit-revolution.md"
    }
  ],

  terminalCommands: {
    help: "List available commands: `about`, `experience`, `projects`, `research`, `education`, `skills`, `blog`, `portfolio`, `resume`, `stats`, `contact`, `theme [system|dark|matrix|dracula|light]`, `clear`, `gui`",
    about: "Santosh Kumar Kashyap - AI & ML Engineer bridging deep learning research with production RAG, multi-agent runtimes, and MLOps.",
    experience: "Professional experience across multi-stage RAG, agentic runtimes, LLM evals & safety guardrails, PEFT fine-tuning, and production ML pipelines. Type `experience` in terminal.",
    research: "SafeCode: Enhancing Data Race Detection in OpenMP Through Hyperparameter-Optimised DCNN [IEEE Publication]: https://ieeexplore.ieee.org/document/11398187/",
    education: "M.Tech CSE from MNIT Jaipur (CGPA: 8.47/10), B.Tech CSE from HPTU (CGPA: 8.99/10, University Gold Medalist)",
    portfolio: "Portfolio Website: https://santosh25.vercel.app/",
    resume: "To get my latest comprehensive resume, send an email to santoshkkashyap25@gmail.com with subject 'Resume Request'.",
    stats: "Open-source repositories, technical articles, live visitor analytics, and primary stack (PyTorch, LangChain, LangGraph, FastAPI, ONNX Runtime).",
    skills: "Categories: Languages & Backend, GenAI & AI Agents, Fine-Tuning & Evals, ML & Deep Learning, MLOps & Testing, Databases & Search, Cloud & Tooling.",
    contact: "Email: santoshkkashyap25@gmail.com | Portfolio: https://santosh25.vercel.app/ | GitHub: https://github.com/santoshkkashyap25 | LinkedIn: https://www.linkedin.com/in/santoshkkashyap25/ | Substack: https://substack.com/@skknotes",
    clear: "Clear terminal buffer"
  }
};
