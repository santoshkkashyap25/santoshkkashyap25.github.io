/**
 * Client-Side BM25 Portfolio RAG Inspector
 * Indexes SITE_CONFIG into structured chunks and runs deterministic Okapi BM25
 * retrieval with synonym expansion and relevance-threshold gating (zero-LLM).
 */
class PortfolioRAG {
  constructor(options = {}) {
    this.config = options.config || (typeof SITE_CONFIG !== "undefined" ? SITE_CONFIG : null);
    this.k1 = 1.5;
    this.b = 0.75;
    this.scoreThreshold = 1.5;
    this.topK = 3;

    this.stopwords = new Set([
      "a", "an", "and", "are", "as", "at", "be", "been", "by", "can", "could",
      "did", "do", "does", "for", "from", "had", "has", "have", "he", "her",
      "here", "him", "his", "how", "i", "in", "into", "is", "it", "its", "me",
      "my", "of", "on", "or", "our", "santosh", "she", "show", "tell", "that",
      "the", "their", "them", "there", "these", "they", "this", "to", "us",
      "was", "we", "were", "what", "when", "where", "which", "who", "why",
      "will", "with", "would", "you", "your"
    ]);

    this.synonyms = {
      "mtech": ["m.tech", "mnit", "jaipur", "education", "8.47", "hpc"],
      "m.tech": ["mtech", "mnit", "jaipur", "education", "8.47", "hpc"],
      "masters": ["m.tech", "mtech", "mnit", "jaipur", "education", "8.47"],
      "master": ["m.tech", "mtech", "mnit", "jaipur", "education", "8.47"],
      "btech": ["b.tech", "hptu", "hamirpur", "gold", "medalist", "8.99"],
      "b.tech": ["btech", "hptu", "hamirpur", "gold", "medalist", "8.99"],
      "bachelors": ["b.tech", "btech", "hptu", "hamirpur", "gold", "medalist", "8.99"],
      "bachelor": ["b.tech", "btech", "hptu", "hamirpur", "gold", "medalist", "8.99"],
      "undergrad": ["b.tech", "btech", "hptu", "hamirpur", "8.99"],
      "mnit": ["m.tech", "mtech", "jaipur", "8.47", "education"],
      "hptu": ["b.tech", "btech", "hamirpur", "8.99", "gold", "medalist"],
      "college": ["mnit", "hptu", "m.tech", "b.tech", "education", "cgpa", "university"],
      "degree": ["m.tech", "b.tech", "mnit", "hptu", "cgpa", "education"],
      "degrees": ["m.tech", "b.tech", "mnit", "hptu", "cgpa", "education"],
      "education": ["mnit", "hptu", "m.tech", "b.tech", "cgpa", "gold", "medalist"],
      "cgpa": ["8.47", "8.99", "mnit", "hptu", "education"],
      "gpa": ["8.47", "8.99", "cgpa", "mnit", "hptu", "education"],
      "university": ["mnit", "hptu", "jaipur", "hamirpur", "m.tech", "b.tech"],
      "finetune": ["peft", "lora", "qlora", "sft", "trl", "unsloth", "medgemma"],
      "finetuning": ["peft", "lora", "qlora", "sft", "trl", "unsloth", "medgemma"],
      "fine-tuning": ["peft", "lora", "qlora", "sft", "trl", "unsloth", "medgemma"],
      "lora": ["peft", "qlora", "medgemma", "trl", "unsloth"],
      "qlora": ["peft", "lora", "medgemma", "trl", "unsloth"],
      "eval": ["evaluation", "judge", "harmbench", "ifeval", "mmlu", "benchmark", "auditing"],
      "evals": ["evaluation", "judge", "harmbench", "ifeval", "mmlu", "benchmark", "auditing"],
      "evaluation": ["judge", "harmbench", "ifeval", "mmlu", "benchmark", "persona"],
      "benchmark": ["benchmarks", "eval", "harmbench", "ifeval", "mmlu", "accuracy", "f1"],
      "benchmarks": ["benchmark", "eval", "harmbench", "ifeval", "mmlu", "accuracy", "f1"],
      "safety": ["guardrails", "harmbench", "pii", "mia", "canary", "refusal", "red-team", "red-teaming", "jailbreak"],
      "guardrail": ["guardrails", "safety", "harmbench", "pii", "refusal", "consultative"],
      "guardrails": ["safety", "harmbench", "pii", "refusal", "consultative"],
      "privacy": ["pii", "redaction", "mia", "membership", "canary", "memorization"],
      "prompt": ["prompting", "guardrails", "harmbench", "red-team", "injection", "canary"],
      "injection": ["homoglyph", "guardrails", "harmbench", "red-team", "spacy"],
      "jailbreak": ["guardrails", "harmbench", "adversarial", "refusal", "safety"],
      "quantization": ["int8", "onnx", "roberta", "477", "120.6", "bitnet", "ternary", "1.58-bit"],
      "quantize": ["int8", "onnx", "roberta", "quantized", "bitnet"],
      "onnx": ["int8", "quantized", "roberta", "sentiment", "sentipulse"],
      "drift": ["kolmogorov", "smirnov", "ks", "monitoring", "sqlite"],
      "mlops": ["onnx", "mlflow", "drift", "kolmogorov", "smirnov", "docker", "github", "pytest"],
      "calibration": ["calibrated", "isotonic", "threshold", "churn", "negative", "recall", "imbalance"],
      "imbalance": ["94:6", "cost-sensitive", "calibration", "isotonic", "xgboost", "insurance"],
      "rag": ["retrieval", "bm25", "bm25okapi", "hnsw", "faiss", "elasticsearch", "mongodb", "chromadb", "trafilatura", "grounding"],
      "retrieval": ["rag", "bm25", "hnsw", "faiss", "elasticsearch", "mongodb", "chromadb"],
      "vector": ["hnsw", "faiss", "chromadb", "weaviate", "mongodb", "embedding", "embeddings"],
      "vectordb": ["hnsw", "faiss", "chromadb", "weaviate", "mongodb"],
      "embedding": ["text-embedding-3-large", "sentence-transformers", "bert", "embeddings", "hnsw", "faiss"],
      "embeddings": ["text-embedding-3-large", "sentence-transformers", "bert", "embedding", "hnsw", "faiss"],
      "caching": ["cache", "redis", "ttl", "sha-256", "<1ms"],
      "cache": ["caching", "redis", "ttl", "sha-256", "<1ms"],
      "latency": ["500ms", "250ms", "<1ms", "redis", "ttl", "hnsw", "faiss", "streaming"],
      "gnn": ["gnns", "graph", "gat", "gcn", "graphsage", "upfd", "misinformation"],
      "gnns": ["gnn", "graph", "gat", "gcn", "graphsage", "upfd", "misinformation"],
      "graph": ["gnn", "gnns", "gat", "gcn", "graphsage", "networkx", "knowledge"],
      "agent": ["agents", "agentic", "mcp", "tool", "litellm", "langgraph", "langchain", "routing"],
      "agents": ["agent", "agentic", "mcp", "tool", "litellm", "langgraph", "langchain", "routing"],
      "agentic": ["agent", "agents", "mcp", "langgraph", "langchain", "routing"],
      "genai": ["llms", "rag", "langchain", "langgraph", "litellm", "peft", "mcp"],
      "llm": ["llms", "rag", "langchain", "langgraph", "litellm", "peft", "judge", "guardrails"],
      "nlp": ["spacy", "roberta", "sentiment", "bert", "scikit-learn", "statistical"],
      "ocr": ["pymupdf", "tesseract", "pdf", "ingestion", "partsgenie", "manuals"],
      "pdf": ["ask", "pymupdf", "tesseract", "ocr", "chromadb", "langgraph", "manuals"],
      "document": ["ask", "pdf", "ocr", "pymupdf", "partsgenie", "ingestion"],
      "documents": ["ask", "pdf", "ocr", "pymupdf", "schemas", "ingestion"],
      "factguard": ["factguard-ai", "fact", "verification", "bm25okapi", "trafilatura", "spacy"],
      "sentipulse": ["sentiment", "roberta", "int8", "onnx", "drift", "churn"],
      "askyourdoc": ["ask", "pdf", "chromadb", "langgraph", "sentence-transformers"],
      "bvr": ["bestviewsreviews", "reviews", "18.6m", "elasticsearch", "langchain"],
      "partsgenie": ["automotive", "manuals", "ocr", "elasticsearch", "pdf"],
      "pytorch": ["torch", "geometric", "gnn", "roberta", "peft", "medgemma", "dcnn"],
      "torch": ["pytorch", "geometric", "gnn", "roberta", "peft", "medgemma"],
      "huggingface": ["hugging", "face", "roberta", "medgemma", "trl", "transformers"],
      "hf": ["hugging", "face", "roberta", "medgemma", "trl", "transformers"],
      "sklearn": ["scikit-learn", "scikit", "nlp", "classification", "iris"],
      "fastapi": ["uvicorn", "sse", "async", "django", "docker", "api"],
      "api": ["fastapi", "django", "flask", "sse", "uvicorn", "rest"],
      "backend": ["fastapi", "django", "python", "postgresql", "redis", "docker", "uvicorn"],
      "database": ["postgresql", "mysql", "sqlite", "redis", "mongodb", "elasticsearch"],
      "databases": ["postgresql", "mysql", "sqlite", "redis", "mongodb", "elasticsearch"],
      "db": ["postgresql", "mysql", "sqlite", "redis", "mongodb", "elasticsearch"],
      "docker": ["dockerized", "containerized", "container", "fastapi", "aws"],
      "deployment": ["docker", "dockerized", "aws", "fastapi", "uvicorn", "github"],
      "cloud": ["aws", "docker", "linux", "github", "actions"],
      "bitnet": ["1-bit", "1.58-bit", "ternary", "quantization", "revolution"],
      "1-bit": ["bitnet", "1.58-bit", "ternary", "revolution"],
      "1bit": ["bitnet", "1-bit", "1.58-bit", "ternary"],
      "ternary": ["bitnet", "1-bit", "1.58-bit", "revolution"],
      "paper": ["ieee", "safecode", "openmp", "dcnn", "ast", "publication", "research"],
      "publication": ["ieee", "safecode", "openmp", "dcnn", "research"],
      "research": ["ieee", "safecode", "dcnn", "gnn", "upfd", "paper"],
      "blog": ["article", "articles", "dspy", "mcp", "bitnet", "ternary", "substack"],
      "article": ["blog", "dspy", "mcp", "bitnet", "ternary", "1-bit"],
      "articles": ["blog", "dspy", "mcp", "bitnet", "ternary", "substack"],
      "dspy": ["prompt", "optimization", "gepa", "miprov2", "bootstrapfewshot", "signature"],
      "contact": ["email", "github", "linkedin", "substack", "portfolio", "resume"],
      "email": ["santoshkkashyap25@gmail.com", "contact", "resume"],
      "linkedin": ["contact", "email", "github", "portfolio"],
      "substack": ["skknotes", "blog", "articles", "contact"],
      "resume": ["email", "contact", "experience", "education"],
      "cv": ["resume", "experience", "education", "projects"],
      "experience": ["professional", "rag", "fastapi", "langchain", "elasticsearch", "peft"],
      "work": ["experience", "professional", "projects", "rag", "fastapi"],
      "career": ["experience", "professional", "education", "research"],
      "projects": ["factguard", "sentipulse", "ask", "gnn", "insurance", "iris"],
      "project": ["factguard", "sentipulse", "ask", "gnn", "insurance", "iris"],
      "github": ["factguard", "sentipulse", "ask", "gnn", "insurance", "iris", "contact"],
      "repo": ["github", "factguard", "sentipulse", "ask", "gnn", "insurance"],
      "repos": ["github", "factguard", "sentipulse", "ask", "gnn", "insurance"],
      "stack": ["skills", "pytorch", "fastapi", "docker", "python", "langchain", "langgraph"],
      "skills": ["pytorch", "fastapi", "docker", "python", "langchain", "langgraph", "peft"],
      "profile": ["overview", "bio", "engineer", "email", "github"],
      "about": ["overview", "profile", "bio", "experience", "education"]
    };

    this.chunks = [];
    this.df = new Map();
    this.avgDocLen = 0;

    if (this.config) {
      this.chunks = this.buildCorpus(this.config);
      this.buildIndex();
    }
  }

  /**
   * Normalizes text into clean indexable tokens while preserving domain symbols.
   */
  tokenize(text, splitCompound = false) {
    if (!text) return [];
    const normalized = text
      .toLowerCase()
      .replace(/[→↔•›|()[\]{},;:"'!?/\\]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    const tokens = [];
    normalized.split(" ").forEach(raw => {
      const token = raw.replace(/^\.+|\.+$/g, "");
      if (token.length <= 1 || this.stopwords.has(token)) return;
      tokens.push(token);

      // Normalize dotted abbreviations like m.tech -> mtech and compound terms in corpus
      if (/[a-z]/.test(token) && token.includes(".")) {
        const collapsed = token.replace(/\./g, "");
        if (collapsed.length > 1 && !this.stopwords.has(collapsed)) {
          tokens.push(collapsed);
        }
      }
      if (splitCompound && /[a-z]/.test(token) && (token.includes("-") || token.includes("."))) {
        token.split(/[-.]/).forEach(part => {
          if (part.length > 1 && !this.stopwords.has(part)) {
            tokens.push(part);
          }
        });
      }
    });

    return tokens;
  }

  /**
   * Computes bounded Damerau-Levenshtein distance (handles adjacent transpositions).
   */
  editDistance(a, b, maxDist) {
    if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
    const rows = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = 0; i <= a.length; i++) rows[i][0] = i;
    for (let j = 0; j <= b.length; j++) rows[0][j] = j;

    for (let i = 1; i <= a.length; i++) {
      let rowMin = rows[i][0];
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let val = Math.min(
          rows[i - 1][j] + 1,
          rows[i][j - 1] + 1,
          rows[i - 1][j - 1] + cost
        );
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          val = Math.min(val, rows[i - 2][j - 2] + 1);
        }
        rows[i][j] = val;
        if (val < rowMin) rowMin = val;
      }
      if (rowMin > maxDist) return maxDist + 1;
    }
    return rows[a.length][b.length];
  }

  /**
   * Finds the closest indexed or synonym term for typos of length >= 6.
   */
  findFuzzyMatch(token) {
    if (token.length < 6) return null;
    const maxDist = token.length >= 9 ? 2 : 1;
    let bestTerm = null;
    let bestDist = maxDist + 1;
    let bestIdf = -1;

    const consider = (candidate) => {
      if (candidate.length < 4 || Math.abs(candidate.length - token.length) > maxDist) return;
      const dist = this.editDistance(token, candidate, maxDist);
      if (dist <= maxDist) {
        const idfVal = this.df.has(candidate) ? this.idf(candidate) : 2.0;
        if (dist < bestDist || (dist === bestDist && idfVal > bestIdf)) {
          bestDist = dist;
          bestIdf = idfVal;
          bestTerm = candidate;
        }
      }
    };

    this.df.forEach((_, vocabTerm) => consider(vocabTerm));
    Object.keys(this.synonyms).forEach(synKey => consider(synKey));

    return bestTerm;
  }

  /**
   * Builds structured chunks dynamically from SITE_CONFIG.
   */
  buildCorpus(cfg) {
    const chunks = [];

    if (cfg.profile) {
      chunks.push({
        id: "profile-overview",
        source: "Overview",
        title: `${cfg.profile.name} — ${cfg.profile.role}`,
        text: `${cfg.profile.bio} Based in ${cfg.profile.location}. Email: ${cfg.profile.email}. GitHub, LinkedIn, Substack (@skknotes), and portfolio at ${cfg.profile.portfolioApp}.`,
        searchableExtra: "overview profile contact email github linkedin substack resume portfolio",
        actionLabel: "Jump to Contact",
        actionType: "section",
        actionTarget: "contact"
      });
    }

    if (Array.isArray(cfg.experience)) {
      cfg.experience.forEach(exp => {
        exp.highlights.forEach((bullet, idx) => {
          chunks.push({
            id: `exp-${idx + 1}`,
            source: "Experience",
            title: `${exp.role} · Highlight #${idx + 1}`,
            text: bullet,
            searchableExtra: exp.role,
            actionLabel: "View Experience",
            actionType: "section",
            actionTarget: "experience"
          });
        });
      });
    }

    if (Array.isArray(cfg.projects)) {
      cfg.projects.forEach(proj => {
        const highlightsText = Array.isArray(proj.highlights) ? proj.highlights.join(" ") : "";
        const techText = Array.isArray(proj.technologies) ? proj.technologies.join(" ") : "";
        chunks.push({
          id: `proj-${proj.id}`,
          source: "Project",
          title: proj.title,
          text: `${proj.shortDescription} ${highlightsText}`,
          searchableExtra: `${proj.categoryName} ${proj.badge} ${techText}`,
          priorityBoost: proj.isFeatured ? 1.0 : 0,
          actionLabel: proj.demoUrl ? "Open Live Demo" : "Open GitHub Repo",
          actionType: "url",
          actionTarget: proj.demoUrl || proj.githubUrl,
          secondaryLabel: "Jump to Projects",
          secondaryTarget: "projects"
        });
      });
    }

    if (cfg.research) {
      const res = cfg.research;
      chunks.push({
        id: "research-ieee",
        source: "Research",
        title: res.title,
        text: `${res.summary} ${res.highlights.join(" ")}`,
        searchableExtra: `${res.publisher} ${res.citation} ${res.tags.join(" ")}`,
        actionLabel: res.url ? "View IEEE Paper" : "View Research",
        actionType: res.url ? "url" : "section",
        actionTarget: res.url || "research"
      });
    }

    if (Array.isArray(cfg.education)) {
      cfg.education.forEach((edu, idx) => {
        chunks.push({
          id: `edu-${idx + 1}`,
          source: "Education",
          title: `${edu.degree} — ${edu.institution}`,
          text: `${edu.period}. ${edu.grade}. ${edu.details}`,
          searchableExtra: "education academic degree university college cgpa",
          actionLabel: "View Education",
          actionType: "section",
          actionTarget: "research"
        });
      });
    }

    if (Array.isArray(cfg.skills)) {
      cfg.skills.forEach((cat, idx) => {
        const names = cat.skills.map(s => (typeof s === "string" ? s : s.name));
        chunks.push({
          id: `skills-${idx + 1}`,
          source: "Skills",
          title: `Skills · ${cat.category}`,
          text: names.join(", "),
          searchableExtra: `skills tech stack ${cat.category}`,
          actionLabel: "View Skills Matrix",
          actionType: "section",
          actionTarget: "skills"
        });
      });
    }

    if (Array.isArray(cfg.blogPosts)) {
      cfg.blogPosts.slice(0, 3).forEach(post => {
        chunks.push({
          id: `blog-${post.slug}`,
          source: "Article",
          title: post.title,
          text: `${post.summary} (${post.date}, ${post.readTime})`,
          searchableExtra: `blog article writing ${post.category} ${post.tags.join(" ")}`,
          actionLabel: "Read Article",
          actionType: "article",
          actionTarget: post.slug
        });
      });
    }

    return chunks;
  }

  /**
   * Builds term frequencies and inverse document frequencies for Okapi BM25.
   */
  buildIndex() {
    this.df.clear();
    let totalLen = 0;

    this.chunks.forEach(chunk => {
      const fullText = `${chunk.title} ${chunk.text} ${chunk.searchableExtra || ""}`;
      const tokens = this.tokenize(fullText, true);
      const tf = new Map();
      tokens.forEach(t => tf.set(t, (tf.get(t) || 0) + 1));

      chunk._tf = tf;
      chunk._len = tokens.length;
      chunk._titleLower = chunk.title.toLowerCase();
      chunk._fullLower = fullText.toLowerCase();
      totalLen += tokens.length;

      tf.forEach((_, term) => {
        this.df.set(term, (this.df.get(term) || 0) + 1);
      });
    });

    this.avgDocLen = this.chunks.length > 0 ? totalLen / this.chunks.length : 1;
  }

  /**
   * Computes non-negative Robertson-Sparck Jones IDF.
   */
  idf(term) {
    const N = this.chunks.length;
    const n = this.df.get(term) || 0;
    if (n === 0) return 0;
    return Math.log(1 + (N - n + 0.5) / (n + 0.5));
  }

  /**
   * Expands tokenized query terms with weighted domain synonyms.
   */
  expandQuery(rawQuery) {
    const baseTokens = this.tokenize(rawQuery);
    const termWeights = new Map();
    const expandedTerms = [];
    const fuzzyFixes = [];

    baseTokens.forEach(token => {
      termWeights.set(token, 1.0);
      const syns = this.synonyms[token];
      if (syns) {
        syns.forEach(syn => {
          if (!termWeights.has(syn)) {
            termWeights.set(syn, 0.4);
            expandedTerms.push(syn);
          }
        });
      } else if (!this.df.has(token)) {
        const fuzzy = this.findFuzzyMatch(token);
        if (fuzzy && !termWeights.has(fuzzy)) {
          termWeights.set(fuzzy, 0.75);
          fuzzyFixes.push({ from: token, to: fuzzy });
          const fuzzySyns = this.synonyms[fuzzy];
          if (fuzzySyns) {
            fuzzySyns.forEach(syn => {
              if (!termWeights.has(syn)) {
                termWeights.set(syn, 0.35);
                expandedTerms.push(syn);
              }
            });
          }
        }
      }
    });

    return { baseTokens, expandedTerms, fuzzyFixes, termWeights };
  }

  /**
   * Handles conversational greetings, theme commands, and ML/RAG easter eggs.
   */
  matchPlayfulIntent(rawQuery) {
    const q = (rawQuery || "").trim();
    if (!q) return null;

    const themeMatch = q.match(/^(?:theme\s+)?(system|dark|matrix|dracula|light)$/i);
    if (themeMatch) {
      const theme = themeMatch[1].toLowerCase();
      const note = theme === "matrix"
        ? "Phosphor green activated — follow the white rabbit."
        : `Switched UI palette to ${theme}.`;
      return {
        status: "playful",
        badge: `THEME: ${theme.toUpperCase()}`,
        title: `Palette Updated -> ${theme}`,
        message: note,
        themeAction: theme
      };
    }

    if (/^(hi|hello|hey|yo|hola|namaste|sup|greetings)[!.?]*$/i.test(q)) {
      return {
        status: "playful",
        badge: "ONLINE",
        title: "Hey there",
        message: "Ask about Santosh's RAG pipelines, LLM evals, PEFT fine-tuning, FactGuard AI, or MTech/BTech background. Hidden prompts to try: \"joke\", \"sudo\", \"coffee\", or \"matrix\"."
      };
    }

    if (/\b(sudo|hire)\b/i.test(q)) {
      return {
        status: "playful",
        badge: "ACCESS GRANTED",
        title: "[SUDO] Credentials Summary",
        message: "50% RAG latency cut, ~70% LLM cost reduction, 100% HarmBench refusal, PEFT fine-tuning, INT8 ONNX compression, IEEE publication, and University Gold Medalist.",
        actionLabel: "Jump to Contact",
        actionType: "section",
        actionTarget: "contact"
      };
    }

    if (/(\bwho are you\b|\bwhat are you\b|\bare you (?:an )?(?:llm|ai|gpt|bot|claude)\b|^\s*(?:gpt|claude|chatgpt|gemini)\s*\??$)/i.test(q)) {
      return {
        status: "playful",
        badge: "BM25 ENGINE",
        title: "No GPU Cluster Required",
        message: "Running deterministic Okapi BM25 retrieval + relevance gating right in your browser in <1ms — zero API tokens burned and zero hallucinated claims."
      };
    }

    if (/\b(joke|funny|humor|easter\s*egg|secret)\b/i.test(q)) {
      const jokes = [
        "Why did the RAG pipeline pass the similarity gate? Because its cosine score cleared 0.3 — otherwise it would have politely abstained.",
        "A prompt injection walked into Santosh's eval harness. 198 HarmBench vectors later, it walked right back out with a 100% refusal."
      ];
      return {
        status: "playful",
        badge: "EASTER EGG",
        title: "ML Systems Humor",
        message: jokes[Math.floor(Math.random() * jokes.length)]
      };
    }

    if (/\b(coffee|chai|tea|caffeine|fuel)\b/i.test(q)) {
      return {
        status: "playful",
        badge: "FUEL: NOMINAL",
        title: "Caffeine & Tensor Status",
        message: "Powered by strong coffee, PyTorch tensors, and deterministic eval harnesses. Ask about \"FactGuard AI\" or \"PEFT\" to see what shipped."
      };
    }

    if (/^(42|meaning of life)\??$/i.test(q)) {
      return {
        status: "playful",
        badge: "1.58-BIT",
        title: "42 — Or Just Three Numbers: [-1, 0, +1]",
        message: "In native 1.58-bit ternary LLMs, three discrete weights carry the intelligence without floating-point bloat.",
        actionLabel: "Read BitNet Article",
        actionType: "article",
        actionTarget: "the-1-bit-revolution"
      };
    }

    return null;
  }

  /**
   * Scores all chunks with Okapi BM25 and applies relevance-threshold gating.
   */
  query(rawQuery) {
    const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
    const cleaned = (rawQuery || "").trim();

    const playful = this.matchPlayfulIntent(cleaned);
    if (playful) {
      const t1 = typeof performance !== "undefined" ? performance.now() : Date.now();
      return {
        ...playful,
        query: cleaned,
        latencyMs: Math.max(0.1, Number((t1 - t0).toFixed(2))),
        chunks: []
      };
    }

    const { baseTokens, expandedTerms, fuzzyFixes, termWeights } = this.expandQuery(cleaned);

    if (baseTokens.length === 0) {
      return {
        status: "empty",
        query: cleaned,
        baseTokens: [],
        expandedTerms: [],
        topScore: 0,
        threshold: this.scoreThreshold,
        latencyMs: 0,
        chunks: []
      };
    }

    const phraseLower = cleaned.toLowerCase();
    const scored = [];

    this.chunks.forEach(chunk => {
      let score = 0;
      let directMatches = 0;
      let maxMatchedIdf = 0;
      const matchedTerms = [];

      termWeights.forEach((weight, term) => {
        const tf = chunk._tf.get(term) || 0;
        if (tf === 0) return;

        const idfVal = this.idf(term);
        const norm = tf * (this.k1 + 1) / (tf + this.k1 * (1 - this.b + this.b * (chunk._len / this.avgDocLen)));
        score += weight * idfVal * norm;

        if (weight >= 1.0) {
          directMatches += 1;
          if (idfVal > maxMatchedIdf) maxMatchedIdf = idfVal;
        }
        matchedTerms.push(term);
      });

      // Exact phrase/title bonus only when the chunk already matched a query token
      if (score > 0 && baseTokens.length > 0) {
        if (chunk._titleLower.includes(phraseLower) && phraseLower.length >= 3) {
          score += 2.0;
        } else {
          baseTokens.forEach(t => {
            if (t.length >= 4 && chunk._titleLower.includes(t)) {
              score += 1.2 * this.idf(t);
            }
          });
        }
      }

      if (score > 0) {
        if (chunk.priorityBoost) {
          score += chunk.priorityBoost;
        }
        scored.push({
          ...chunk,
          score,
          directMatches,
          maxMatchedIdf,
          matchedTerms
        });
      }
    });

    scored.sort((a, b) => b.score - a.score);
    const topChunks = scored.slice(0, this.topK);
    const topScore = topChunks.length > 0 ? topChunks[0].score : 0;
    const t1 = typeof performance !== "undefined" ? performance.now() : Date.now();
    const latencyMs = Math.max(0.1, Number((t1 - t0).toFixed(2)));

    const topChunk = topChunks[0];
    const hasSpecificity = topChunk
      ? (baseTokens.length <= 2 || topChunk.directMatches >= 2 || topChunk.maxMatchedIdf >= 1.5)
      : false;
    const passedGate = topScore >= this.scoreThreshold
      && hasSpecificity
      && topChunks.some(c => c.directMatches > 0 || expandedTerms.length > 0 || fuzzyFixes.length > 0);

    let abstainReason = null;
    if (!passedGate) {
      abstainReason = topScore < this.scoreThreshold ? "below_threshold" : "low_specificity";
    }

    return {
      status: passedGate ? "grounded" : "abstained",
      abstainReason,
      query: cleaned,
      baseTokens,
      expandedTerms,
      fuzzyFixes,
      topScore: Number(topScore.toFixed(2)),
      threshold: this.scoreThreshold,
      latencyMs,
      chunks: passedGate ? topChunks : []
    };
  }
}

/**
 * UI Controller for the Portfolio RAG Inspector widget.
 */
class PortfolioRAGUI {
  constructor() {
    this.engine = new PortfolioRAG();
    this.input = document.getElementById("rag-input");
    this.form = document.getElementById("rag-form");
    this.resultsEl = document.getElementById("rag-results");
    this.traceEl = document.getElementById("rag-trace");
    this.clearBtn = document.getElementById("rag-clear-btn");
    this.surpriseBtn = document.getElementById("rag-surprise-btn");
    this.chipButtons = document.querySelectorAll(".rag-chip[data-query]");
    this.currentChunks = [];
    this.playfulAction = null;
    this.history = [];
    this.historyIndex = -1;
    this.surprisePool = [
      "How did you cut RAG latency by 50%?",
      "What LLM evaluation & safety guardrails did you build?",
      "Tell me about PEFT fine-tuning & DPO routing",
      "mtech",
      "SentiPulse ONNX",
      "IEEE SafeCode research",
      "joke",
      "sudo hire",
      "42"
    ];

    this.initEvents();
    this.renderIdleState();
  }

  initEvents() {
    if (this.form) {
      this.form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (this.input) {
          this.runQuery(this.input.value);
        }
      });
    }

    if (this.input) {
      this.input.addEventListener("keydown", (e) => {
        if (e.key === "ArrowUp" && this.history.length > 0 && this.historyIndex > 0) {
          e.preventDefault();
          this.historyIndex -= 1;
          this.input.value = this.history[this.historyIndex];
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          if (this.historyIndex < this.history.length - 1) {
            this.historyIndex += 1;
            this.input.value = this.history[this.historyIndex];
          } else {
            this.historyIndex = this.history.length;
            this.input.value = "";
          }
        } else if (e.key === "Escape") {
          this.input.value = "";
          this.renderIdleState();
        }
      });
    }

    this.chipButtons.forEach(chip => {
      chip.addEventListener("click", () => {
        const q = chip.dataset.query || "";
        this.runQuery(q);
      });
    });

    if (this.surpriseBtn) {
      this.surpriseBtn.addEventListener("click", () => {
        const current = this.input ? this.input.value.trim() : "";
        const candidates = this.surprisePool.filter(q => q !== current);
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        this.runQuery(pick);
      });
    }

    if (this.clearBtn) {
      this.clearBtn.addEventListener("click", () => {
        if (this.input) this.input.value = "";
        this.renderIdleState();
      });
    }

    if (this.resultsEl) {
      this.resultsEl.addEventListener("click", (e) => {
        const starter = e.target.closest(".rag-starter-btn");
        if (starter) {
          this.runQuery(starter.dataset.query || "");
          return;
        }
        const playfulBtn = e.target.closest(".rag-playful-btn");
        if (playfulBtn && this.playfulAction) {
          this.triggerChunkAction(this.playfulAction.type, this.playfulAction.target);
          return;
        }
        const btn = e.target.closest(".rag-jump-btn");
        if (!btn) return;
        const idx = parseInt(btn.dataset.chunkIdx, 10);
        const chunk = this.currentChunks[idx];
        if (chunk) {
          this.triggerChunkAction(chunk.actionType, chunk.actionTarget);
        }
      });
    }
  }

  renderIdleState() {
    this.currentChunks = [];
    if (this.traceEl) {
      this.traceEl.style.display = "none";
      this.traceEl.innerHTML = "";
    }
    if (!this.resultsEl) return;

    const starters = [
      "How did you cut RAG latency by 50%?",
      "What LLM evaluation & safety guardrails did you build?",
      "Tell me about PEFT fine-tuning & DPO routing",
      "What is FactGuard AI and its benchmark results?"
    ];

    this.resultsEl.innerHTML = `
      <div class="rag-welcome-card">
        <div class="rag-section-label">ASK ABOUT MY WORK</div>
        <p class="rag-welcome-text">
          Search across experience, projects, IEEE research, education, and skills — answers stay grounded in verified portfolio entries.
        </p>
        <div class="rag-starter-list">
          ${starters.map(q => `
            <button type="button" class="rag-starter-btn" data-query="${this.escapeHtml(q)}">
              <span class="rag-starter-glyph">›</span>
              <span>${this.escapeHtml(q)}</span>
            </button>
          `).join("")}
        </div>
      </div>
    `;
  }

  runQuery(queryText, syncInput = true) {
    const trimmed = (queryText || "").trim();
    if (trimmed && this.history[this.history.length - 1] !== trimmed) {
      this.history.push(trimmed);
    }
    this.historyIndex = this.history.length;

    if (syncInput && this.input) {
      this.input.value = queryText;
    }

    const result = this.engine.query(queryText);
    if (result.themeAction && window.app) {
      window.app.setTheme(result.themeAction);
    }
    this.renderResult(result);
  }

  triggerChunkAction(type, target) {
    if (type === "section" && window.app) {
      window.app.scrollToSection(target);
    } else if (type === "article" && window.app) {
      window.app.openArticle(target);
    } else if (type === "url") {
      window.open(target, "_blank", "noopener,noreferrer");
    }
  }

  escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  highlightTerms(text, terms) {
    const unique = Array.from(new Set((terms || []).filter(t => t && t.length >= 3)));
    if (unique.length === 0) return this.escapeHtml(text);

    unique.sort((a, b) => b.length - a.length);
    const pattern = unique
      .slice(0, 8)
      .map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|");
    if (!pattern) return this.escapeHtml(text);

    const regex = new RegExp(`(${pattern})`, "gi");
    return String(text)
      .split(regex)
      .map((part, i) => (i % 2 === 1 ? `<mark class="rag-hl">${this.escapeHtml(part)}</mark>` : this.escapeHtml(part)))
      .join("");
  }

  renderResult(result) {
    if (!this.resultsEl || !this.traceEl) return;
    this.currentChunks = result.chunks || [];
    this.playfulAction = null;

    if (result.status === "empty") {
      this.renderIdleState();
      return;
    }

    this.traceEl.style.display = "flex";

    if (result.status === "playful") {
      if (result.actionType && result.actionTarget) {
        this.playfulAction = { type: result.actionType, target: result.actionTarget };
      }
      this.traceEl.innerHTML = `
        <span class="rag-gate-pill rag-gate-playful">${this.escapeHtml(result.badge)}</span>
        <span class="rag-trace-meta">${result.latencyMs}ms</span>
      `;
      this.resultsEl.innerHTML = `
        <div class="rag-playful-box rag-fade-in">
          <div class="rag-playful-title">${this.escapeHtml(result.title)}</div>
          <p class="rag-playful-desc">${this.escapeHtml(result.message)}</p>
          ${this.playfulAction ? `
            <button type="button" class="rag-playful-btn">
              ${this.escapeHtml(result.actionLabel)} →
            </button>
          ` : ""}
        </div>
      `;
      return;
    }

    if (result.status === "abstained") {
      const wittyLines = [
        "Relevance gate blocked a potential hallucination — nothing in Santosh's CV covers that.",
        "Similarity score didn't clear the bar. Better to abstain cleanly than guess.",
        "404 in the portfolio index — refusing out-of-scope query cleanly."
      ];
      const quip = wittyLines[Math.abs(result.query.length) % wittyLines.length];

      this.traceEl.innerHTML = `
        <span class="rag-gate-pill rag-gate-abstain">OUT OF SCOPE</span>
        <span class="rag-trace-meta">Score ${result.topScore.toFixed(2)} · ${result.latencyMs}ms</span>
      `;
      this.resultsEl.innerHTML = `
        <div class="rag-abstain-box rag-fade-in">
          <div class="rag-abstain-title">Out of Scope — Abstaining</div>
          <p class="rag-abstain-desc">
            ${quip} Try <strong>mtech</strong>, <strong>PEFT</strong>, <strong>FactGuard AI</strong>, <strong>SentiPulse</strong>, or <strong>joke</strong>.
          </p>
        </div>
      `;
      return;
    }

    const confidencePct = Math.min(100, Math.max(22, Math.round((result.topScore / 12) * 100)));
    const typoNote = result.fuzzyFixes && result.fuzzyFixes.length > 0
      ? ` · typo fix: ${result.fuzzyFixes.map(f => `${f.from}→${f.to}`).join(", ")}`
      : "";

    this.traceEl.innerHTML = `
      <span class="rag-gate-pill rag-gate-pass">GROUNDED (${result.chunks.length} sources)</span>
      <div class="rag-trace-right">
        <span class="rag-conf-bar" title="Relevance strength"><span class="rag-conf-fill" style="width: ${confidencePct}%"></span></span>
        <span class="rag-trace-meta">Score ${result.topScore.toFixed(2)} · ${result.latencyMs}ms${this.escapeHtml(typoNote)}</span>
      </div>
    `;

    const summaryItems = result.chunks.map((c, idx) => `
      <li>
        <span class="rag-cite-tag">[${idx + 1}]</span>
        <span>${this.highlightTerms(c.text, c.matchedTerms)}</span>
      </li>
    `).join("");

    const chunkCards = result.chunks.map((c, idx) => `
        <div class="rag-chunk-card">
          <div class="rag-chunk-top">
            <div class="rag-chunk-meta">
              <span class="rag-cite-tag">[${idx + 1}]</span>
              <span class="rag-source-badge">${this.escapeHtml(c.source)}</span>
              <span class="rag-chunk-title">${this.escapeHtml(c.title)}</span>
            </div>
            <span class="rag-score-badge">BM25 ${c.score.toFixed(2)}</span>
          </div>
          <div class="rag-chunk-footer">
            <span class="rag-matched-terms">matched: ${this.escapeHtml(c.matchedTerms.slice(0, 5).join(", "))}</span>
            <button type="button" class="rag-jump-btn" data-chunk-idx="${idx}">
              ${this.escapeHtml(c.actionLabel)} →
            </button>
          </div>
        </div>
      `).join("");

    this.resultsEl.innerHTML = `
      <div class="rag-answer-card rag-fade-in">
        <div class="rag-section-label">GROUNDED ANSWER</div>
        <ul class="rag-answer-list">
          ${summaryItems}
        </ul>
      </div>
      <div class="rag-chunks-wrap rag-fade-in">
        <div class="rag-section-label">RETRIEVED SOURCES</div>
        ${chunkCards}
      </div>
    `;
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { PortfolioRAG };
}
