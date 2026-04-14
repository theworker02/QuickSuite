const STOPWORDS = new Set([
  "a",
  "about",
  "above",
  "after",
  "again",
  "against",
  "all",
  "am",
  "an",
  "and",
  "any",
  "are",
  "as",
  "at",
  "be",
  "because",
  "been",
  "before",
  "being",
  "below",
  "between",
  "both",
  "but",
  "by",
  "can",
  "cannot",
  "could",
  "did",
  "do",
  "does",
  "doing",
  "down",
  "during",
  "each",
  "few",
  "for",
  "from",
  "further",
  "had",
  "has",
  "have",
  "having",
  "he",
  "her",
  "here",
  "hers",
  "herself",
  "him",
  "himself",
  "his",
  "how",
  "i",
  "if",
  "in",
  "into",
  "is",
  "it",
  "its",
  "itself",
  "just",
  "me",
  "more",
  "most",
  "my",
  "myself",
  "no",
  "nor",
  "not",
  "now",
  "of",
  "off",
  "on",
  "once",
  "only",
  "or",
  "other",
  "our",
  "ours",
  "ourselves",
  "out",
  "over",
  "own",
  "same",
  "she",
  "should",
  "so",
  "some",
  "such",
  "than",
  "that",
  "the",
  "their",
  "theirs",
  "them",
  "themselves",
  "then",
  "there",
  "these",
  "they",
  "this",
  "those",
  "through",
  "to",
  "too",
  "under",
  "until",
  "up",
  "us",
  "very",
  "was",
  "we",
  "were",
  "what",
  "when",
  "where",
  "which",
  "while",
  "who",
  "whom",
  "why",
  "will",
  "with",
  "would",
  "you",
  "your",
  "yours",
  "yourself",
  "yourselves"
]);

const ACTION_VERBS = [
  "ship",
  "deliver",
  "review",
  "confirm",
  "update",
  "fix",
  "implement",
  "draft",
  "prepare",
  "create",
  "send",
  "align",
  "validate",
  "investigate",
  "schedule",
  "publish",
  "test",
  "triage",
  "assign",
  "follow",
  "document",
  "finalize",
  "deploy",
  "measure",
  "analyze",
  "collect",
  "plan",
  "scope",
  "refine",
  "track"
];

const DECISION_TERMS = [
  "decision",
  "decide",
  "decided",
  "approved",
  "agreed",
  "agreement",
  "confirmed",
  "final",
  "finalized",
  "chosen",
  "selected",
  "resolved",
  "locked",
  "signed off",
  "go with",
  "ship now"
];

const RISK_TERMS = [
  "risk",
  "blocker",
  "blocked",
  "issue",
  "problem",
  "dependency",
  "delay",
  "slip",
  "concern",
  "failure",
  "regression",
  "unknown",
  "uncertain",
  "constraint",
  "escalation",
  "critical",
  "high impact"
];

const QUESTION_TERMS = [
  "question",
  "what",
  "why",
  "how",
  "when",
  "who",
  "where",
  "which",
  "should we",
  "can we",
  "do we need",
  "is there",
  "are we"
];

const PRIORITY_TERMS = {
  urgent: ["urgent", "asap", "immediately", "right away", "critical", "p0", "hotfix"],
  high: ["high priority", "important", "must", "required", "blocking", "p1"],
  medium: ["soon", "next", "follow up", "follow-up", "p2", "normal"],
  low: ["later", "nice to have", "optional", "backlog", "p3"]
};

const DOMAIN_LEXICONS = {
  product: [
    "roadmap",
    "onboarding",
    "feature",
    "retention",
    "adoption",
    "funnel",
    "launch",
    "user",
    "persona",
    "workflow",
    "ux",
    "ui",
    "copy",
    "messaging",
    "activation",
    "engagement",
    "pricing",
    "plan"
  ],
  engineering: [
    "service",
    "api",
    "backend",
    "frontend",
    "infrastructure",
    "database",
    "migration",
    "latency",
    "incident",
    "deploy",
    "release",
    "ci",
    "build",
    "refactor",
    "bug",
    "regression",
    "schema",
    "pipeline",
    "queue",
    "worker"
  ],
  operations: [
    "process",
    "handoff",
    "checklist",
    "documentation",
    "runbook",
    "approval",
    "ownership",
    "deadline",
    "coordination",
    "tracking",
    "timeline",
    "scheduling",
    "escalation",
    "coverage",
    "capacity",
    "staffing"
  ],
  finance: [
    "budget",
    "cost",
    "revenue",
    "margin",
    "pricing",
    "forecast",
    "invoice",
    "billing",
    "spend",
    "roi",
    "efficiency"
  ],
  legal: [
    "compliance",
    "contract",
    "policy",
    "terms",
    "consent",
    "privacy",
    "security",
    "audit",
    "legal",
    "risk",
    "regulatory"
  ]
};

const MONTH_NAMES = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december"
];

const RELATIVE_DATES = [
  "today",
  "tomorrow",
  "tonight",
  "this week",
  "next week",
  "this month",
  "next month",
  "by eod",
  "by end of day",
  "by friday",
  "by monday"
];

const CATEGORY_LABELS = {
  keyPoints: "Key points",
  actionItems: "Action items",
  decisions: "Decisions",
  risks: "Risks and blockers",
  openQuestions: "Open questions"
};

const ENGINE_OPTIONS = [
  {
    id: "rust",
    label: "Rust ranking",
    description:
      "Deterministic weighted ranking using graph centrality and strict salience rules."
  },
  {
    id: "python",
    label: "Python clustering",
    description:
      "Semantic clustering with representative extraction and diversity-aware selection."
  }
];

const ENGINE_PROFILES = {
  rust: {
    salienceWeight: 1.28,
    centralityWeight: 1.08,
    intentWeight: 1.12,
    positionWeight: 0.92,
    contextWeight: 0.78,
    noveltyPenalty: 0.28,
    mmrLambda: 0.78,
    similarityNeighbors: 9
  },
  python: {
    salienceWeight: 1.04,
    centralityWeight: 0.86,
    intentWeight: 0.98,
    positionWeight: 0.7,
    contextWeight: 1.2,
    noveltyPenalty: 0.22,
    mmrLambda: 0.62,
    similarityNeighbors: 12
  }
};

const EMPTY_SUMMARY = {
  engineMode: "rust",
  compressionRatio: 0.45,
  headline: "Professional notes summary",
  executiveSummary:
    "Add notes in the input area, then generate a structured summary.",
  sectionOrder: Object.keys(CATEGORY_LABELS),
  sections: {
    keyPoints: [],
    actionItems: [],
    decisions: [],
    risks: [],
    openQuestions: []
  },
  keywords: [],
  sourceCount: 0,
  selectedCount: 0
};

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function normalizeSpacing(text) {
  return text.replace(/\s+/g, " ").trim();
}

function normalizeInput(rawText) {
  return (rawText || "")
    .replace(/\r\n/g, "\n")
    .replace(/\u00A0/g, " ")
    .replace(/\t/g, " ")
    .replace(/[“”]/g, "\"")
    .replace(/[‘’]/g, "'")
    .trim();
}

function splitIntoRawLines(text) {
  return text
    .split("\n")
    .map((line) => line.replace(/^\s*[-*•\d.)]+\s*/, "").trim())
    .filter(Boolean);
}

function splitLineIntoClauses(line) {
  const preliminary = line
    .split(/(?<=[.!?;])\s+(?=[A-Za-z0-9@])/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (!preliminary.length) {
    return [];
  }

  const merged = [];

  for (const segment of preliminary) {
    const cleaned = segment.replace(/\s+/g, " ").trim();
    if (!cleaned) {
      continue;
    }

    if (!merged.length) {
      merged.push(cleaned);
      continue;
    }

    const previous = merged[merged.length - 1];
    if (previous.split(" ").length < 4 || cleaned.split(" ").length < 4) {
      merged[merged.length - 1] = `${previous} ${cleaned}`.trim();
      continue;
    }

    merged.push(cleaned);
  }

  return merged;
}

function stemToken(token) {
  return token
    .replace(/(ing|edly|edly|ed|ly|ment|ments|s)$/i, "")
    .replace(/(tion|tions|ness|less)$/i, "")
    .trim();
}

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9@/\- ]/g, " ")
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token && token.length > 1);
}

function tokenizeForScoring(text) {
  return tokenize(text).filter(
    (token) =>
      token.length > 2 &&
      !STOPWORDS.has(token) &&
      !token.startsWith("@") &&
      !/^\d+$/.test(token)
  );
}

function buildBigrams(tokens) {
  const result = [];
  for (let i = 0; i < tokens.length - 1; i += 1) {
    result.push(`${tokens[i]} ${tokens[i + 1]}`);
  }
  return result;
}

function unique(array) {
  return [...new Set(array)];
}

function countMapIncrement(map, key, amount = 1) {
  map.set(key, (map.get(key) || 0) + amount);
}

function findRegexMatches(text, regex) {
  const matches = [];
  const flags = regex.flags.includes("g") ? regex.flags : `${regex.flags}g`;
  const globalRegex = new RegExp(regex.source, flags);
  let match = globalRegex.exec(text);

  while (match) {
    matches.push(match[0]);
    match = globalRegex.exec(text);
  }

  return matches;
}

function detectDateHints(text) {
  const lower = text.toLowerCase();
  const results = [];
  const monthRegex =
    /\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}(,\s*\d{4})?\b/gi;
  const dateRegex = /\b\d{1,2}\/\d{1,2}(\/\d{2,4})?\b/g;
  const isoRegex = /\b\d{4}-\d{2}-\d{2}\b/g;

  results.push(...findRegexMatches(text, monthRegex));
  results.push(...findRegexMatches(text, dateRegex));
  results.push(...findRegexMatches(text, isoRegex));

  for (const phrase of RELATIVE_DATES) {
    if (lower.includes(phrase)) {
      results.push(phrase);
    }
  }

  return unique(results);
}

function detectOwnerHints(text) {
  const owners = [];
  const mentionMatches = findRegexMatches(text, /@[a-z0-9._-]+/gi).map((token) =>
    token.replace(/^@/, "")
  );
  owners.push(...mentionMatches);

  const ownerPatterns = [
    /\bowner[:\s]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/g,
    /\bassigned to\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/g,
    /\b([A-Z][a-z]+)\s+owns\b/g
  ];

  for (const pattern of ownerPatterns) {
    const matches = findRegexMatches(text, pattern);
    for (const match of matches) {
      const cleaned = match
        .replace(/\b(owner|assigned to|owns)\b/gi, "")
        .replace(/[:]/g, "")
        .trim();
      if (cleaned) {
        owners.push(cleaned);
      }
    }
  }

  return unique(owners);
}

function detectEntities(text) {
  const entities = [];
  const acronymMatches = findRegexMatches(text, /\b[A-Z]{2,6}\b/g);
  entities.push(...acronymMatches);

  const quotedMatches = findRegexMatches(text, /"([^"]{2,60})"/g).map((match) =>
    match.replace(/^"|"$/g, "")
  );
  entities.push(...quotedMatches);

  const camelMatches = findRegexMatches(text, /\b[A-Z][a-z]+[A-Z][A-Za-z]+\b/g);
  entities.push(...camelMatches);

  const properNounMatches = findRegexMatches(
    text,
    /\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2}\b/g
  ).filter((candidate) => !MONTH_NAMES.includes(candidate.toLowerCase()));
  entities.push(...properNounMatches);

  return unique(entities.map((item) => item.trim()).filter(Boolean));
}

function detectNumericSignals(text) {
  return findRegexMatches(text, /\b\d+(\.\d+)?(%|ms|s|m|h|days?|weeks?|months?)?\b/g);
}

function detectPriorityWeight(text) {
  const lower = text.toLowerCase();

  for (const word of PRIORITY_TERMS.urgent) {
    if (lower.includes(word)) {
      return 1.28;
    }
  }

  for (const word of PRIORITY_TERMS.high) {
    if (lower.includes(word)) {
      return 1.16;
    }
  }

  for (const word of PRIORITY_TERMS.medium) {
    if (lower.includes(word)) {
      return 1.04;
    }
  }

  for (const word of PRIORITY_TERMS.low) {
    if (lower.includes(word)) {
      return 0.92;
    }
  }

  return 1;
}

function lexicalHitScore(text, terms) {
  const lower = text.toLowerCase();
  let score = 0;

  for (const term of terms) {
    if (lower.includes(term)) {
      score += term.includes(" ") ? 1.3 : 1;
    }
  }

  return score;
}

function detectCategoryScores(text, tokens) {
  const joined = text.toLowerCase();
  const actionScore = lexicalHitScore(joined, ACTION_VERBS);
  const decisionScore = lexicalHitScore(joined, DECISION_TERMS);
  const riskScore = lexicalHitScore(joined, RISK_TERMS);
  const questionScore =
    lexicalHitScore(joined, QUESTION_TERMS) + (joined.includes("?") ? 1.2 : 0);

  if (tokens[0] && ACTION_VERBS.includes(tokens[0])) {
    return {
      actionItems: actionScore + 1.1,
      decisions: decisionScore,
      risks: riskScore,
      openQuestions: questionScore,
      keyPoints: 1
    };
  }

  return {
    actionItems: actionScore,
    decisions: decisionScore,
    risks: riskScore,
    openQuestions: questionScore,
    keyPoints: 1
  };
}

function detectDomainScores(tokens, text) {
  const scores = {};

  for (const [domain, lexicon] of Object.entries(DOMAIN_LEXICONS)) {
    let score = 0;
    for (const term of lexicon) {
      if (term.includes(" ")) {
        if (text.toLowerCase().includes(term)) {
          score += 1.6;
        }
        continue;
      }

      if (tokens.includes(term)) {
        score += 1;
      }
    }
    scores[domain] = score;
  }

  return scores;
}

function parseDueHint(text) {
  const dates = detectDateHints(text);
  if (dates.length) {
    return dates[0];
  }

  const lower = text.toLowerCase();
  const simpleDueRegex = /\bby\s+([a-z0-9 ,/-]{2,24})\b/i;
  const match = simpleDueRegex.exec(lower);

  if (match && match[1]) {
    return normalizeSpacing(match[1]);
  }

  return "";
}

function classifyPrimaryCategory(categoryScores) {
  const entries = Object.entries(categoryScores);
  entries.sort((a, b) => b[1] - a[1]);

  if (!entries.length) {
    return "keyPoints";
  }

  const [topCategory, topScore] = entries[0];
  if (topCategory === "keyPoints") {
    return "keyPoints";
  }

  if (topScore < 1) {
    return "keyPoints";
  }

  return topCategory;
}

function formatActionLine(fragment) {
  const owner = fragment.ownerHints[0] ? `Owner: ${fragment.ownerHints[0]}. ` : "";
  const due = fragment.dueHint ? `Due: ${fragment.dueHint}. ` : "";
  const cleaned = fragment.text.replace(/^todo[:\s-]*/i, "").trim();
  return `${owner}${due}${cleaned}`.replace(/\s+/g, " ").trim();
}

function buildFragments(normalizedText) {
  const rawLines = splitIntoRawLines(normalizedText);
  const fragments = [];
  let idCounter = 1;

  for (let lineIndex = 0; lineIndex < rawLines.length; lineIndex += 1) {
    const line = rawLines[lineIndex];
    const clauses = splitLineIntoClauses(line);

    for (let clauseIndex = 0; clauseIndex < clauses.length; clauseIndex += 1) {
      const clause = normalizeSpacing(clauses[clauseIndex]);
      const tokens = tokenizeForScoring(clause);
      const stems = tokens.map(stemToken).filter(Boolean);
      const bigrams = buildBigrams(stems);
      const categoryScores = detectCategoryScores(clause, tokens);
      const domainScores = detectDomainScores(tokens, clause);
      const entities = detectEntities(clause);
      const ownerHints = detectOwnerHints(clause);
      const dueHint = parseDueHint(clause);
      const dateHints = detectDateHints(clause);
      const numericSignals = detectNumericSignals(clause);
      const primaryCategory = classifyPrimaryCategory(categoryScores);

      fragments.push({
        id: `${idCounter}`,
        idNumber: idCounter,
        lineIndex,
        clauseIndex,
        text: clause,
        tokens,
        stems,
        bigrams,
        entities,
        ownerHints,
        dueHint,
        dateHints,
        numericSignals,
        categoryScores,
        domainScores,
        primaryCategory,
        position: lineIndex + clauseIndex / 10,
        priorityWeight: detectPriorityWeight(clause),
        questionMark: clause.includes("?"),
        charLength: clause.length
      });
      idCounter += 1;
    }
  }

  return fragments;
}

function buildCorpusStatistics(fragments) {
  const termFreq = new Map();
  const docFreq = new Map();
  const bigramFreq = new Map();
  const entityFreq = new Map();
  const domainTotals = new Map();

  for (const fragment of fragments) {
    const seenInFragment = new Set();

    for (const stem of fragment.stems) {
      countMapIncrement(termFreq, stem, 1);
      if (!seenInFragment.has(stem)) {
        countMapIncrement(docFreq, stem, 1);
        seenInFragment.add(stem);
      }
    }

    for (const bigram of fragment.bigrams) {
      countMapIncrement(bigramFreq, bigram, 1);
    }

    for (const entity of fragment.entities) {
      const key = entity.toLowerCase();
      countMapIncrement(entityFreq, key, 1);
    }

    for (const [domain, score] of Object.entries(fragment.domainScores)) {
      countMapIncrement(domainTotals, domain, score);
    }
  }

  return {
    documentCount: Math.max(1, fragments.length),
    termFreq,
    docFreq,
    bigramFreq,
    entityFreq,
    domainTotals
  };
}

function idfValue(docFreq, totalDocuments, key) {
  const df = docFreq.get(key) || 0;
  return Math.log((totalDocuments + 1) / (df + 1)) + 1;
}

function buildSparseVector(fragment, stats) {
  const vector = new Map();
  const localCounts = new Map();

  for (const stem of fragment.stems) {
    countMapIncrement(localCounts, stem, 1);
  }

  for (const [stem, count] of localCounts.entries()) {
    const tf = 1 + Math.log(count);
    const idf = idfValue(stats.docFreq, stats.documentCount, stem);
    vector.set(`term:${stem}`, tf * idf);
  }

  for (const bigram of fragment.bigrams) {
    const globalCount = stats.bigramFreq.get(bigram) || 0;
    if (globalCount < 2) {
      continue;
    }
    const weight = 0.8 + Math.log(1 + globalCount) * 0.15;
    vector.set(`bigram:${bigram}`, Math.max(vector.get(`bigram:${bigram}`) || 0, weight));
  }

  for (const entity of fragment.entities) {
    const key = entity.toLowerCase();
    const weight = 1 + Math.log(1 + (stats.entityFreq.get(key) || 0));
    vector.set(`entity:${key}`, weight);
  }

  for (const [domain, score] of Object.entries(fragment.domainScores)) {
    if (score <= 0) {
      continue;
    }
    vector.set(`domain:${domain}`, score * 0.65);
  }

  return vector;
}

function sparseDotProduct(a, b) {
  const [smaller, larger] = a.size < b.size ? [a, b] : [b, a];
  let sum = 0;

  for (const [key, value] of smaller.entries()) {
    sum += value * (larger.get(key) || 0);
  }

  return sum;
}

function sparseMagnitude(vector) {
  let sum = 0;
  for (const value of vector.values()) {
    sum += value * value;
  }
  return Math.sqrt(sum);
}

function cosineSimilaritySparse(a, b, aMag, bMag) {
  if (!aMag || !bMag) {
    return 0;
  }
  return sparseDotProduct(a, b) / (aMag * bMag);
}

function hashString(value) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return Math.abs(hash >>> 0);
}

function buildDenseEmbedding(fragment, stats, dimension = 128) {
  const embedding = new Array(dimension).fill(0);

  for (const stem of fragment.stems) {
    const index = hashString(`t:${stem}`) % dimension;
    const idf = idfValue(stats.docFreq, stats.documentCount, stem);
    embedding[index] += 0.7 * idf;
  }

  for (const bigram of fragment.bigrams) {
    const index = hashString(`b:${bigram}`) % dimension;
    embedding[index] += 0.45;
  }

  for (const entity of fragment.entities) {
    const index = hashString(`e:${entity.toLowerCase()}`) % dimension;
    embedding[index] += 0.95;
  }

  for (const [domain, score] of Object.entries(fragment.domainScores)) {
    if (score <= 0) {
      continue;
    }
    const index = hashString(`d:${domain}`) % dimension;
    embedding[index] += score * 0.55;
  }

  if (fragment.questionMark) {
    embedding[dimension - 1] += 0.6;
  }

  const magnitude = Math.sqrt(embedding.reduce((sum, value) => sum + value * value, 0));
  if (!magnitude) {
    return embedding;
  }

  return embedding.map((value) => value / magnitude);
}

function cosineSimilarityDense(a, b) {
  let sum = 0;
  let aMag = 0;
  let bMag = 0;

  for (let i = 0; i < a.length; i += 1) {
    sum += a[i] * b[i];
    aMag += a[i] * a[i];
    bMag += b[i] * b[i];
  }

  if (!aMag || !bMag) {
    return 0;
  }
  return sum / (Math.sqrt(aMag) * Math.sqrt(bMag));
}

function buildSimilarityGraph(fragments, vectors, profile) {
  const magnitudes = vectors.map((vector) => sparseMagnitude(vector));
  const graph = new Map();

  for (let i = 0; i < fragments.length; i += 1) {
    const neighbors = [];

    for (let j = 0; j < fragments.length; j += 1) {
      if (i === j) {
        continue;
      }

      const similarity = cosineSimilaritySparse(
        vectors[i],
        vectors[j],
        magnitudes[i],
        magnitudes[j]
      );

      if (similarity <= 0.03) {
        continue;
      }

      neighbors.push({ id: fragments[j].id, similarity, index: j });
    }

    neighbors.sort((a, b) => b.similarity - a.similarity);
    graph.set(fragments[i].id, neighbors.slice(0, profile.similarityNeighbors));
  }

  return graph;
}

function computeCentrality(fragments, graph, iterations = 20, damping = 0.85) {
  const ids = fragments.map((fragment) => fragment.id);
  const nodeCount = Math.max(1, ids.length);
  let ranks = new Map(ids.map((id) => [id, 1 / nodeCount]));

  for (let iteration = 0; iteration < iterations; iteration += 1) {
    const nextRanks = new Map(ids.map((id) => [id, (1 - damping) / nodeCount]));

    for (const id of ids) {
      const neighbors = graph.get(id) || [];
      if (!neighbors.length) {
        continue;
      }

      const sourceRank = ranks.get(id) || 0;
      const totalWeight = neighbors.reduce((sum, item) => sum + item.similarity, 0) || 1;

      for (const neighbor of neighbors) {
        const share = (sourceRank * neighbor.similarity) / totalWeight;
        nextRanks.set(
          neighbor.id,
          (nextRanks.get(neighbor.id) || 0) + damping * share
        );
      }
    }

    ranks = nextRanks;
  }

  return ranks;
}

function computeKeywordSalience(fragment, stats) {
  if (!fragment.stems.length) {
    return 0;
  }

  let score = 0;
  for (const stem of fragment.stems) {
    const tf = stats.termFreq.get(stem) || 1;
    const idf = idfValue(stats.docFreq, stats.documentCount, stem);
    score += Math.sqrt(tf) * idf;
  }

  const bigramBoost = fragment.bigrams.reduce((sum, bigram) => {
    const freq = stats.bigramFreq.get(bigram) || 0;
    return sum + (freq > 1 ? Math.log(freq + 1) * 0.35 : 0);
  }, 0);

  return score / fragment.stems.length + bigramBoost;
}

function computeDomainFocus(fragment) {
  const values = Object.values(fragment.domainScores);
  const total = values.reduce((sum, value) => sum + value, 0);
  if (!total) {
    return 0;
  }
  const max = Math.max(...values);
  return max / total;
}

function computeIntentScore(fragment) {
  const category = fragment.categoryScores;
  return (
    category.actionItems * 1.16 +
    category.decisions * 1.08 +
    category.risks * 1.12 +
    category.openQuestions * 0.95 +
    category.keyPoints * 0.15
  );
}

function computePositionScore(fragment, totalCount) {
  if (totalCount <= 1) {
    return 1;
  }
  const normalized = fragment.position / (totalCount - 1);
  return 1.08 - normalized * 0.5;
}

function computeContextRichness(fragment) {
  const entityPart = Math.min(fragment.entities.length, 3) * 0.35;
  const numericPart = Math.min(fragment.numericSignals.length, 3) * 0.18;
  const datePart = fragment.dateHints.length ? 0.34 : 0;
  const ownerPart = fragment.ownerHints.length ? 0.3 : 0;
  const lengthPart = clamp(1 - Math.abs(fragment.charLength - 120) / 160, 0.4, 1.1);
  return entityPart + numericPart + datePart + ownerPart + lengthPart;
}

function computePenalty(fragment) {
  let penalty = 0;
  if (fragment.charLength < 24) {
    penalty += 0.5;
  }
  if (fragment.tokens.length < 4) {
    penalty += 0.35;
  }
  if (fragment.tokens.length > 42) {
    penalty += 0.28;
  }
  return penalty;
}

function computeRustScores(fragments, stats, centrality, profile) {
  return fragments.map((fragment, index) => {
    const keywordSalience = computeKeywordSalience(fragment, stats);
    const intentScore = computeIntentScore(fragment);
    const positionScore = computePositionScore(fragment, fragments.length);
    const contextRichness = computeContextRichness(fragment);
    const centralityScore = centrality.get(fragment.id) || 0;
    const domainFocus = computeDomainFocus(fragment);
    const dateUrgency = fragment.dateHints.length ? 0.45 : 0;
    const penalty = computePenalty(fragment);

    const totalScore =
      keywordSalience * profile.salienceWeight +
      centralityScore * profile.centralityWeight * 10 +
      intentScore * profile.intentWeight +
      positionScore * profile.positionWeight +
      contextRichness * profile.contextWeight +
      domainFocus * 0.38 +
      dateUrgency * 0.3 +
      fragment.priorityWeight -
      penalty;

    return {
      ...fragment,
      rankIndex: index,
      keywordSalience,
      intentScore,
      positionScore,
      contextRichness,
      centralityScore,
      totalScore
    };
  });
}

function estimateClusterCount(count) {
  if (count <= 8) {
    return 2;
  }
  if (count <= 16) {
    return 3;
  }
  if (count <= 30) {
    return 4;
  }
  return 5;
}

function initializeCentroids(vectors, clusterCount) {
  const centroids = [];
  if (!vectors.length) {
    return centroids;
  }

  centroids.push(vectors[0].slice());

  while (centroids.length < clusterCount) {
    let bestIndex = 0;
    let bestDistance = -1;

    for (let i = 0; i < vectors.length; i += 1) {
      const vector = vectors[i];
      let closestSimilarity = 1;

      for (const centroid of centroids) {
        const similarity = cosineSimilarityDense(vector, centroid);
        if (similarity < closestSimilarity) {
          closestSimilarity = similarity;
        }
      }

      const distance = 1 - closestSimilarity;
      if (distance > bestDistance) {
        bestDistance = distance;
        bestIndex = i;
      }
    }

    centroids.push(vectors[bestIndex].slice());
  }

  return centroids;
}

function assignClusters(vectors, centroids) {
  return vectors.map((vector) => {
    let bestIndex = 0;
    let bestSimilarity = -Infinity;

    for (let i = 0; i < centroids.length; i += 1) {
      const similarity = cosineSimilarityDense(vector, centroids[i]);
      if (similarity > bestSimilarity) {
        bestSimilarity = similarity;
        bestIndex = i;
      }
    }

    return bestIndex;
  });
}

function recomputeCentroids(vectors, assignments, clusterCount, dimension) {
  const sums = Array.from({ length: clusterCount }, () => new Array(dimension).fill(0));
  const counts = new Array(clusterCount).fill(0);

  for (let i = 0; i < vectors.length; i += 1) {
    const cluster = assignments[i];
    counts[cluster] += 1;

    for (let d = 0; d < dimension; d += 1) {
      sums[cluster][d] += vectors[i][d];
    }
  }

  return sums.map((sumVector, clusterIndex) => {
    const count = counts[clusterIndex];
    if (!count) {
      return sumVector;
    }

    const centroid = sumVector.map((value) => value / count);
    const magnitude = Math.sqrt(
      centroid.reduce((accumulator, value) => accumulator + value * value, 0)
    );

    if (!magnitude) {
      return centroid;
    }

    return centroid.map((value) => value / magnitude);
  });
}

function runDeterministicKMeans(vectors, clusterCount, maxIterations = 14) {
  if (!vectors.length) {
    return { assignments: [], centroids: [] };
  }

  const dimension = vectors[0].length;
  let centroids = initializeCentroids(vectors, clusterCount);
  let assignments = assignClusters(vectors, centroids);

  for (let iteration = 0; iteration < maxIterations; iteration += 1) {
    const nextCentroids = recomputeCentroids(
      vectors,
      assignments,
      clusterCount,
      dimension
    );
    const nextAssignments = assignClusters(vectors, nextCentroids);

    const stable = nextAssignments.every(
      (assignment, index) => assignment === assignments[index]
    );
    centroids = nextCentroids;
    assignments = nextAssignments;

    if (stable) {
      break;
    }
  }

  return { assignments, centroids };
}

function buildClusterRepresentatives(
  fragments,
  embeddings,
  assignments,
  centroids,
  stats,
  centrality,
  profile
) {
  const grouped = new Map();
  for (let i = 0; i < assignments.length; i += 1) {
    const clusterId = assignments[i];
    if (!grouped.has(clusterId)) {
      grouped.set(clusterId, []);
    }
    grouped.get(clusterId).push(i);
  }

  const enriched = [];

  for (const [clusterId, indices] of grouped.entries()) {
    for (const index of indices) {
      const fragment = fragments[index];
      const embedding = embeddings[index];
      const centroid = centroids[clusterId];
      const representativeScore = cosineSimilarityDense(embedding, centroid);
      const keywordSalience = computeKeywordSalience(fragment, stats);
      const intentScore = computeIntentScore(fragment);
      const centralityScore = centrality.get(fragment.id) || 0;
      const contextRichness = computeContextRichness(fragment);
      const positionScore = computePositionScore(fragment, fragments.length);
      const penalty = computePenalty(fragment);

      const totalScore =
        representativeScore * 3.1 +
        keywordSalience * profile.salienceWeight +
        intentScore * profile.intentWeight +
        centralityScore * profile.centralityWeight * 9 +
        contextRichness * profile.contextWeight +
        positionScore * profile.positionWeight +
        fragment.priorityWeight -
        penalty;

      enriched.push({
        ...fragment,
        rankIndex: index,
        clusterId,
        representativeScore,
        keywordSalience,
        intentScore,
        centralityScore,
        contextRichness,
        positionScore,
        totalScore
      });
    }
  }

  return enriched;
}

function similarityForCandidate(a, b) {
  const aSet = new Set(a.stems);
  const bSet = new Set(b.stems);
  let overlap = 0;

  for (const token of aSet) {
    if (bSet.has(token)) {
      overlap += 1;
    }
  }

  const lexicalJaccard = overlap / Math.max(1, aSet.size + bSet.size - overlap);
  const categoryBonus = a.primaryCategory === b.primaryCategory ? 0.08 : 0;
  const bEntities = b.entities.map((item) => item.toLowerCase());
  const entityOverlap = a.entities.filter((entity) =>
    bEntities.includes(entity.toLowerCase())
  ).length;
  const entityBonus = Math.min(entityOverlap, 2) * 0.05;

  return lexicalJaccard + categoryBonus + entityBonus;
}

function selectWithMMR(candidates, targetCount, lambdaValue) {
  if (!candidates.length || targetCount <= 0) {
    return [];
  }

  const selected = [];
  const remaining = [...candidates];

  while (selected.length < targetCount && remaining.length) {
    let bestIndex = 0;
    let bestScore = -Infinity;

    for (let i = 0; i < remaining.length; i += 1) {
      const candidate = remaining[i];
      const relevance = candidate.totalScore;
      let redundancy = 0;

      for (const existing of selected) {
        redundancy = Math.max(redundancy, similarityForCandidate(candidate, existing));
      }

      const mmrScore = lambdaValue * relevance - (1 - lambdaValue) * redundancy * 10;

      if (mmrScore > bestScore) {
        bestScore = mmrScore;
        bestIndex = i;
      }
    }

    selected.push(remaining[bestIndex]);
    remaining.splice(bestIndex, 1);
  }

  return selected;
}

function buildCoverageCandidates(rankedCandidates) {
  const buckets = {
    actionItems: null,
    decisions: null,
    risks: null,
    openQuestions: null
  };

  for (const candidate of rankedCandidates) {
    const category = candidate.primaryCategory;
    if (category in buckets && !buckets[category]) {
      buckets[category] = candidate;
    }
  }

  return Object.values(buckets).filter(Boolean);
}

function mergeCoverageSelection(selected, coverageCandidates, targetCount) {
  const selectedById = new Map(selected.map((item) => [item.id, item]));

  for (const candidate of coverageCandidates) {
    if (selectedById.has(candidate.id)) {
      continue;
    }

    if (selected.length < targetCount) {
      selected.push(candidate);
      selectedById.set(candidate.id, candidate);
      continue;
    }

    let replaceIndex = -1;
    let lowestScore = Infinity;

    for (let index = 0; index < selected.length; index += 1) {
      const existing = selected[index];
      if (coverageCandidates.some((coverage) => coverage.id === existing.id)) {
        continue;
      }

      if (existing.totalScore < lowestScore) {
        replaceIndex = index;
        lowestScore = existing.totalScore;
      }
    }

    if (replaceIndex >= 0) {
      selectedById.delete(selected[replaceIndex].id);
      selected[replaceIndex] = candidate;
      selectedById.set(candidate.id, candidate);
    }
  }

  return selected;
}

function runRustEngine(fragments, stats, profile) {
  const sparseVectors = fragments.map((fragment) => buildSparseVector(fragment, stats));
  const graph = buildSimilarityGraph(fragments, sparseVectors, profile);
  const centrality = computeCentrality(fragments, graph);
  const scored = computeRustScores(fragments, stats, centrality, profile);
  scored.sort((a, b) => b.totalScore - a.totalScore);
  return scored;
}

function runPythonEngine(fragments, stats, profile) {
  const sparseVectors = fragments.map((fragment) => buildSparseVector(fragment, stats));
  const graph = buildSimilarityGraph(fragments, sparseVectors, profile);
  const centrality = computeCentrality(fragments, graph);
  const embeddings = fragments.map((fragment) => buildDenseEmbedding(fragment, stats, 128));
  const clusterCount = clamp(
    estimateClusterCount(fragments.length),
    2,
    Math.min(8, fragments.length)
  );
  const { assignments, centroids } = runDeterministicKMeans(embeddings, clusterCount);
  const scored = buildClusterRepresentatives(
    fragments,
    embeddings,
    assignments,
    centroids,
    stats,
    centrality,
    profile
  );
  scored.sort((a, b) => b.totalScore - a.totalScore);
  return scored;
}

function dedupeSelected(items) {
  const seen = new Set();
  const result = [];

  for (const item of items) {
    const signature = item.text.toLowerCase().replace(/[^a-z0-9]+/g, "");
    if (!signature || seen.has(signature)) {
      continue;
    }
    seen.add(signature);
    result.push(item);
  }

  return result;
}

function deriveDominantDomains(stats) {
  return [...stats.domainTotals.entries()]
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([domain]) => domain);
}

function keywordCandidatesFromSelection(selected, stats) {
  const scores = new Map();

  for (const fragment of selected) {
    for (const stem of fragment.stems) {
      if (!stem || stem.length < 3 || STOPWORDS.has(stem)) {
        continue;
      }

      const idf = idfValue(stats.docFreq, stats.documentCount, stem);
      const base =
        (scores.get(stem) || 0) + idf * 0.9 + fragment.totalScore * 0.02;
      scores.set(stem, base);
    }

    for (const bigram of fragment.bigrams) {
      const freq = stats.bigramFreq.get(bigram) || 0;
      if (freq < 2) {
        continue;
      }
      const base = (scores.get(bigram) || 0) + 0.8 + Math.log(freq + 1);
      scores.set(bigram, base);
    }
  }

  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([token]) => token)
    .filter((token) => token.length >= 3);
}

function buildHeadline(dominantDomains, keywords) {
  const prettyDomains = dominantDomains.map(
    (domain) => domain.charAt(0).toUpperCase() + domain.slice(1)
  );

  if (prettyDomains.length >= 2) {
    return `Priority summary: ${prettyDomains.join(", ")}`;
  }

  if (prettyDomains.length === 1 && keywords.length >= 2) {
    return `Focus area: ${prettyDomains[0]} (${keywords
      .slice(0, 2)
      .join(" • ")})`;
  }

  if (keywords.length >= 3) {
    return `Summary focus: ${keywords.slice(0, 3).join(" • ")}`;
  }

  return "Professional notes summary";
}

function sanitizeTextLine(text) {
  return normalizeSpacing(text).replace(/\s*[:;,-]\s*$/, "").trim();
}

function buildSections(selected, rankedCandidates) {
  const selectedByCategory = {
    keyPoints: [],
    actionItems: [],
    decisions: [],
    risks: [],
    openQuestions: []
  };

  for (const fragment of selected) {
    switch (fragment.primaryCategory) {
      case "actionItems":
        selectedByCategory.actionItems.push(fragment);
        break;
      case "decisions":
        selectedByCategory.decisions.push(fragment);
        break;
      case "risks":
        selectedByCategory.risks.push(fragment);
        break;
      case "openQuestions":
        selectedByCategory.openQuestions.push(fragment);
        break;
      default:
        selectedByCategory.keyPoints.push(fragment);
    }
  }

  if (selectedByCategory.keyPoints.length < 4) {
    for (const candidate of rankedCandidates) {
      if (selectedByCategory.keyPoints.length >= 4) {
        break;
      }
      if (selectedByCategory.keyPoints.some((item) => item.id === candidate.id)) {
        continue;
      }
      selectedByCategory.keyPoints.push(candidate);
    }
  }

  const sections = {
    keyPoints: selectedByCategory.keyPoints
      .slice(0, 10)
      .map((item) => sanitizeTextLine(item.text)),
    actionItems: selectedByCategory.actionItems
      .slice(0, 10)
      .map((item) => formatActionLine(item)),
    decisions: selectedByCategory.decisions
      .slice(0, 8)
      .map((item) => sanitizeTextLine(item.text)),
    risks: selectedByCategory.risks
      .slice(0, 8)
      .map((item) => sanitizeTextLine(item.text)),
    openQuestions: selectedByCategory.openQuestions
      .slice(0, 8)
      .map((item) => sanitizeTextLine(item.text))
  };

  for (const key of Object.keys(sections)) {
    sections[key] = unique(sections[key]).filter(Boolean);
  }

  return sections;
}

function buildExecutiveSummary(selected, sections) {
  const topKeyPoint = sections.keyPoints[0] || "";
  const topDecision = sections.decisions[0] || "";
  const topAction = sections.actionItems[0] || "";
  const topRisk = sections.risks[0] || "";
  const pieces = [];

  if (topKeyPoint) {
    pieces.push(topKeyPoint);
  }

  if (topDecision) {
    pieces.push(`Decision captured: ${topDecision}`);
  }

  if (topAction) {
    pieces.push(`Primary action: ${topAction}`);
  }

  if (topRisk) {
    pieces.push(`Key risk: ${topRisk}`);
  }

  if (!pieces.length && selected.length) {
    pieces.push(selected[0].text);
  }

  if (!pieces.length) {
    return "Top points were extracted and organized into structured sections.";
  }

  return pieces.join(" ");
}

function runAnalysisEngine(fragments, stats, engineMode, compressionRatio) {
  const profile = ENGINE_PROFILES[engineMode] || ENGINE_PROFILES.rust;
  const baseRanking =
    engineMode === "python"
      ? runPythonEngine(fragments, stats, profile)
      : runRustEngine(fragments, stats, profile);

  const targetCount = clamp(
    Math.round(baseRanking.length * compressionRatio),
    6,
    Math.min(28, baseRanking.length)
  );
  const mmrSelected = selectWithMMR(baseRanking, targetCount, profile.mmrLambda);
  const coverageCandidates = buildCoverageCandidates(baseRanking);
  const coveredSelection = mergeCoverageSelection(
    [...mmrSelected],
    coverageCandidates,
    targetCount
  );
  const deduped = dedupeSelected(coveredSelection);
  deduped.sort((a, b) => a.position - b.position);

  return {
    ranked: baseRanking,
    selected: deduped
  };
}

export function summarizeMessyNotes(
  text,
  { engineMode = "rust", compressionRatio = 0.45 } = {}
) {
  const normalizedText = normalizeInput(text);

  if (!normalizedText) {
    return {
      ...EMPTY_SUMMARY,
      engineMode,
      compressionRatio
    };
  }

  const fragments = buildFragments(normalizedText);

  if (!fragments.length) {
    return {
      ...EMPTY_SUMMARY,
      engineMode,
      compressionRatio
    };
  }

  const stats = buildCorpusStatistics(fragments);
  const boundedCompression = clamp(compressionRatio || 0.45, 0.25, 0.9);
  const { ranked, selected } = runAnalysisEngine(
    fragments,
    stats,
    engineMode,
    boundedCompression
  );
  const sections = buildSections(selected, ranked);
  const keywords = keywordCandidatesFromSelection(selected, stats).slice(0, 14);
  const dominantDomains = deriveDominantDomains(stats);
  const headline = buildHeadline(dominantDomains, keywords);
  const executiveSummary = buildExecutiveSummary(selected, sections);

  return {
    engineMode,
    compressionRatio: boundedCompression,
    headline,
    executiveSummary,
    sectionOrder: Object.keys(CATEGORY_LABELS),
    sections,
    keywords,
    sourceCount: fragments.length,
    selectedCount: selected.length
  };
}

export { CATEGORY_LABELS, ENGINE_OPTIONS };
