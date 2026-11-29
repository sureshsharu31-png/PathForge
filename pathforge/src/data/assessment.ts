import type { DomainId } from "./catalog";

export type Question = {
  id: string;
  domain: DomainId;
  prompt: string;
  options: string[];
  answer: number;
  explain: string;
};

export const QUESTIONS: Question[] = [
  // ---------- programming ----------
  {
    id: "q1",
    domain: "programming",
    prompt: "What is the time complexity of looking up a key in a Python dictionary (average case)?",
    options: ["O(n)", "O(log n)", "O(1)", "O(n log n)"],
    answer: 2,
    explain: "Hash tables give average O(1) lookup.",
  },
  {
    id: "q2",
    domain: "programming",
    prompt: "Which data structure is best for a 'first in, first out' queue?",
    options: ["Stack", "Deque / linked list", "Binary heap", "Hash map"],
    answer: 1,
    explain: "A deque or linked list gives O(1) enqueue and dequeue.",
  },
  {
    id: "q3",
    domain: "programming",
    prompt: "In Python, what does `list[1:3]` return?",
    options: ["Elements at index 1 and 2", "Elements at index 1, 2 and 3", "The first three elements", "An error"],
    answer: 0,
    explain: "Slices are end-exclusive, so you get index 1 and 2.",
  },
  {
    id: "q4",
    domain: "programming",
    prompt: "What is the main benefit of writing small, pure functions?",
    options: [
      "They always run faster",
      "They are easy to test and reason about",
      "They use less memory",
      "They avoid the need for comments",
    ],
    answer: 1,
    explain: "Pure functions have no hidden state, so they are predictable and testable.",
  },

  // ---------- frontend ----------
  {
    id: "q5",
    domain: "frontend",
    prompt: "Which CSS property creates a flexible one-dimensional layout?",
    options: ["display: grid", "display: flex", "position: absolute", "float: left"],
    answer: 1,
    explain: "Flexbox is one-dimensional; Grid is two-dimensional.",
  },
  {
    id: "q6",
    domain: "frontend",
    prompt: "In React, what is the purpose of the `key` prop in a list?",
    options: [
      "It styles each item",
      "It gives list items a stable identity for reconciliation",
      "It sorts the list",
      "It is required for accessibility only",
    ],
    answer: 1,
    explain: "Keys let React match items between renders, preventing state bugs.",
  },
  {
    id: "q7",
    domain: "frontend",
    prompt: "What does `useEffect(() => {...}, [])` do?",
    options: [
      "Runs after every render",
      "Runs once after the first render",
      "Runs before the first render",
      "Never runs",
    ],
    answer: 1,
    explain: "An empty dependency array means the effect runs once on mount.",
  },
  {
    id: "q8",
    domain: "frontend",
    prompt: "Which unit scales with the root font size?",
    options: ["px", "vh", "rem", "pt"],
    answer: 2,
    explain: "rem is relative to the root font size, which helps accessibility.",
  },

  // ---------- backend ----------
  {
    id: "q9",
    domain: "backend",
    prompt: "Which HTTP status code means 'created successfully'?",
    options: ["200", "201", "204", "301"],
    answer: 1,
    explain: "201 Created is the right response after a successful POST that creates a resource.",
  },
  {
    id: "q10",
    domain: "backend",
    prompt: "What does a database index primarily speed up?",
    options: ["Writes", "Reads / lookups", "Backups", "Schema migrations"],
    answer: 1,
    explain: "Indexes speed up reads, usually at the cost of slightly slower writes.",
  },
  {
    id: "q11",
    domain: "backend",
    prompt: "Where should you store a user's password?",
    options: [
      "Plain text, encrypted at rest",
      "Hashed with a slow salted algorithm like bcrypt/argon2",
      "Base64 encoded",
      "In a JWT",
    ],
    answer: 1,
    explain: "Slow salted hashes (bcrypt, argon2) make brute-forcing impractical.",
  },
  {
    id: "q12",
    domain: "backend",
    prompt: "What is the N+1 query problem?",
    options: [
      "A query returning one extra row",
      "One query for a list plus one query per item",
      "A missing index",
      "A transaction deadlock",
    ],
    answer: 1,
    explain: "Fetching 50 posts plus 50 author queries is the classic N+1. Fix with joins or batching.",
  },

  // ---------- data ----------
  {
    id: "q13",
    domain: "data",
    prompt: "Which SQL clause filters groups after aggregation?",
    options: ["WHERE", "HAVING", "ORDER BY", "LIMIT"],
    answer: 1,
    explain: "WHERE filters rows before grouping; HAVING filters after.",
  },
  {
    id: "q14",
    domain: "data",
    prompt: "A dataset has a mean of 50 and standard deviation of 5. A value of 65 is how many standard deviations above the mean?",
    options: ["1.5", "3", "5", "15"],
    answer: 1,
    explain: "(65 − 50) / 5 = 3 standard deviations.",
  },
  {
    id: "q15",
    domain: "data",
    prompt: "Which chart best shows a trend over time?",
    options: ["Pie chart", "Line chart", "Scatter plot", "Treemap"],
    answer: 1,
    explain: "Line charts encode time on one axis and make trends easy to read.",
  },
  {
    id: "q16",
    domain: "data",
    prompt: "Your data has 30% missing values in an important column. What is the best first step?",
    options: [
      "Delete the column immediately",
      "Fill every value with zero",
      "Investigate why the values are missing before deciding",
      "Ignore it — most models handle missing data",
    ],
    answer: 2,
    explain: "Missingness itself is information. Understand the pattern before choosing a strategy.",
  },

  // ---------- ml ----------
  {
    id: "q17",
    domain: "ml",
    prompt: "Your model gets 99% training accuracy and 62% test accuracy. What is happening?",
    options: ["Underfitting", "Overfitting", "Data leakage", "Bad loss function"],
    answer: 1,
    explain: "A large train/test gap is the signature of overfitting.",
  },
  {
    id: "q18",
    domain: "ml",
    prompt: "What does a train/test split protect against?",
    options: [
      "Slow training",
      "Evaluating on data the model has already seen",
      "Missing values",
      "Class imbalance",
    ],
    answer: 1,
    explain: "Holding out data gives an honest estimate of generalisation.",
  },
  {
    id: "q19",
    domain: "ml",
    prompt: "In linear regression, what does the learning rate control?",
    options: [
      "The number of features",
      "How large each gradient step is",
      "The model's accuracy ceiling",
      "The size of the dataset",
    ],
    answer: 1,
    explain: "Too high diverges, too low is painfully slow.",
  },
  {
    id: "q20",
    domain: "ml",
    prompt: "Which task is supervised learning?",
    options: [
      "Clustering customers into segments",
      "Predicting house prices from labelled sales data",
      "Reducing dimensions with PCA",
      "Finding frequent itemsets",
    ],
    answer: 1,
    explain: "Labelled targets mean supervised learning.",
  },

  // ---------- cloud ----------
  {
    id: "q21",
    domain: "cloud",
    prompt: "What command shows the current Git branch?",
    options: ["git status --short", "git branch", "git remote -v", "git log --oneline"],
    answer: 1,
    explain: "`git branch` lists branches and stars the current one.",
  },
  {
    id: "q22",
    domain: "cloud",
    prompt: "What problem do containers mainly solve?",
    options: [
      "Making code run faster",
      "Making environments reproducible across machines",
      "Replacing databases",
      "Compiling TypeScript",
    ],
    answer: 1,
    explain: "Containers package the app with its dependencies so it behaves the same everywhere.",
  },
  {
    id: "q23",
    domain: "cloud",
    prompt: "What does CI (continuous integration) typically run on every push?",
    options: ["Nothing", "Automated build and tests", "A production deploy", "A database backup"],
    answer: 1,
    explain: "CI builds and tests each change so breakage is caught early.",
  },
  {
    id: "q24",
    domain: "cloud",
    prompt: "Which Linux command shows running processes?",
    options: ["ls -la", "ps aux", "chmod 755", "df -h"],
    answer: 1,
    explain: "`ps aux` lists processes with their owners and commands.",
  },

  // ---------- product ----------
  {
    id: "q25",
    domain: "product",
    prompt: "You have limited time. Which task should you do first?",
    options: [
      "The one with the lowest effort",
      "The one with the highest impact-to-effort ratio",
      "The one you enjoy most",
      "The one your friend suggested",
    ],
    answer: 1,
    explain: "Impact per unit of effort is the core prioritisation heuristic.",
  },
  {
    id: "q26",
    domain: "product",
    prompt: "A user says 'I want a faster horse'. What is the underlying need?",
    options: ["A horse", "Getting somewhere faster", "Cheaper hay", "Better saddle"],
    answer: 1,
    explain: "Users describe solutions; your job is to find the need underneath.",
  },
  {
    id: "q27",
    domain: "product",
    prompt: "What is the best definition of a good success metric?",
    options: [
      "Any number that goes up",
      "A specific, measurable signal tied to user value",
      "Page views",
      "The number of features shipped",
    ],
    answer: 1,
    explain: "Good metrics are specific, measurable and connected to real user value.",
  },
  {
    id: "q28",
    domain: "product",
    prompt: "How should you decide what to build in a 24-hour hackathon?",
    options: [
      "Everything in the brief",
      "One core flow that works end to end",
      "The hardest technical piece",
      "A landing page",
    ],
    answer: 1,
    explain: "A working end-to-end slice beats five half-features.",
  },
];

export const QUESTIONS_BY_DOMAIN = QUESTIONS.reduce<Record<string, Question[]>>((acc, q) => {
  (acc[q.domain] ||= []).push(q);
  return acc;
}, {});
