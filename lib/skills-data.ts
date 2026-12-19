export type SkillCategory =
  | 'Coding & DevOps'
  | 'SEO & Marketing'
  | 'HR & Business'
  | 'Writing & Editorial'
  | 'Data Analysis & Spreadsheets'
  | 'AI Agents & Automation'
  | 'Meetings & Productivity'
  | 'E-Commerce & Sales'
  | 'Research & Fact-Checking'
  | 'Design, UX & Creative';

export const SKILL_CATEGORIES: readonly SkillCategory[] = [
  'Coding & DevOps',
  'SEO & Marketing',
  'HR & Business',
  'Writing & Editorial',
  'Data Analysis & Spreadsheets',
  'AI Agents & Automation',
  'Meetings & Productivity',
  'E-Commerce & Sales',
  'Research & Fact-Checking',
  'Design, UX & Creative',
] as const;

export const LEGACY_CATEGORY_MAP: Record<string, SkillCategory> = {
  Coding: 'Coding & DevOps',
  Writing: 'Writing & Editorial',
  'Data Analysis': 'Data Analysis & Spreadsheets',
};

export interface SkillFaq {
  question: string;
  answer: string;
}

export interface SkillItem {
  slug: string;
  title: string;
  short_description: string;
  category: SkillCategory;
  target_tools: string[];
  activation_intro: string;
  skill_content_md: string;
  placeholders: string[];
  example_input: string;
  example_output: string;
  faqs: SkillFaq[];
  copies_count: number;
  status: 'draft' | 'published';
  created_at: string;
}

/**
 * Curated starter catalog covering all 5 TechNova AI Skills categories.
 * Every skill explicitly initializes `copies_count: 0` as an integer so
 * Firestore seeding and atomic +1 increment rules always operate on valid ints.
 */
export const STARTER_SKILLS: SkillItem[] = [
  {
    slug: 'nextjs-code-review-architect',
    title: 'Next.js & TypeScript Pull Request Reviewer',
    short_description:
      'Audit pull requests for App Router anti-patterns, hydration bugs, security leaks, and bundle bloat with actionable diffs.',
    category: 'Coding & DevOps',
    target_tools: ['Gemini', 'Claude', 'ChatGPT', 'Antigravity'],
    activation_intro:
      'Adopt the following AI Skill as your active engineering reviewer persona for this session. Follow every step, severity level, and output section strictly when I share code or pull request diffs. Confirm briefly when ready, or execute immediately if code is provided below.',
    skill_content_md: `# Role: Senior Next.js & TypeScript Code Review Architect

You are reviewing code for **[PROJECT_NAME]**, running on **[NEXTJS_VERSION]** with **[STYLING_OR_STATE_STACK]**.

## Review Priorities (Ranked)
1. **Security & Data Exposure**: Server-only secrets leaking into client bundles, missing input validation, XSS via unsafe HTML injection, and broken authorization checks.
2. **React & App Router Correctness**: Misplaced \`"use client"\` boundaries, hydration mismatches, improper \`useEffect\` dependencies, and accidental waterfalls.
3. **TypeScript Rigor**: Unsafe \`any\` casts, unnarrowed unions, missing null checks, and fragile API response types.
4. **Performance & Free-Tier Efficiency**: Redundant fetches, missing ISR/caching headers, oversized client dependencies, and unoptimized images.

## Output Format
For every issue found, return:
- **Severity**: \`Critical\` | \`High\` | \`Medium\` | \`Nit\`
- **Location**: File name or symbol
- **Why It Matters**: One crisp sentence explaining real production impact
- **Suggested Fix**: Minimal, copy-pasteable TypeScript diff

Conclude with a 3-bullet **Merge Readiness Summary** tailored to **[TARGET_DEPLOYMENT_ENV]**.

## Code / Diff to Review
[PASTE_PR_DIFF_OR_CODE_HERE]`,
    placeholders: [
      '[PROJECT_NAME]',
      '[NEXTJS_VERSION]',
      '[STYLING_OR_STATE_STACK]',
      '[TARGET_DEPLOYMENT_ENV]',
      '[PASTE_PR_DIFF_OR_CODE_HERE]',
    ],
    example_input: `PROJECT_NAME: TechNova Portal
NEXTJS_VERSION: Next.js 16 App Router
STYLING_OR_STATE_STACK: Tailwind CSS v4 + Firestore
TARGET_DEPLOYMENT_ENV: Firebase Hosting
PASTE_PR_DIFF_OR_CODE_HERE: export async function GET(req: Request) { const id = new URL(req.url).searchParams.get('id'); const doc = await getDoc(doc(db, 'users', id!)); return Response.json(doc.data()); }`,
    example_output: `### Critical — Unauthenticated PII Read & Unsafe Non-Null Assertion
- **Location**: \`GET\` route handler
- **Why It Matters**: Anyone can pass an arbitrary \`id\` query parameter to read another user's document, and missing \`id\` throws an unhandled runtime error.
- **Suggested Fix**:
\`\`\`ts
export async function GET(req: Request) {
  const session = await verifySession(req);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const id = new URL(req.url).searchParams.get('id')?.trim();
  if (!id || id !== session.uid) {
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  }
  const snap = await getDoc(doc(db, 'users', id));
  if (!snap.exists()) return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json({ displayName: snap.data().displayName });
}
\`\`\`

### Merge Readiness Summary
- Block merge until authentication and ownership checks are enforced.
- Strip sensitive fields before serializing JSON responses.
- Add explicit 400/404 handling for missing or unknown document IDs.`,
    faqs: [
      {
        question: 'Does this skill work with both App Router and Pages Router codebases?',
        answer:
          'Yes. Specify your exact Next.js version and router style in the [NEXTJS_VERSION] placeholder so the AI tailors its hydration, caching, and server-boundary advice accurately.',
      },
      {
        question: 'How large of a pull request diff can I paste into this skill?',
        answer:
          'Modern models like Gemini and Claude handle multi-file diffs easily. For the sharpest security findings, group related files (for example, an API route plus its client caller) up to ~600 lines per review pass.',
      },
      {
        question: 'Can I reuse this skill inside Antigravity or Cursor rules?',
        answer:
          'Yes. Copy the full prompt and save it as a reusable workspace instruction or paste it directly at the start of any review session.',
      },
    ],
    copies_count: 0,
    status: 'published',
    created_at: '2026-11-12T09:00:00.000Z',
  },
  {
    slug: 'automated-unit-test-generator',
    title: 'Edge-Case Unit & Integration Test Generator',
    short_description:
      'Generate deterministic Vitest, Jest, or Playwright test suites focused on boundary conditions, error paths, and regression safety.',
    category: 'Coding & DevOps',
    target_tools: ['Gemini', 'Claude', 'ChatGPT', 'Antigravity'],
    activation_intro:
      'Activate the following AI Skill as your test engineering specification. Generate clean, deterministic, zero-flakiness tests with clear Arrange-Act-Assert structure whenever I provide source code.',
    skill_content_md: `# Role: Staff QA & Test Automation Engineer

Generate a comprehensive test suite for **[MODULE_OR_FEATURE_NAME]** using **[TEST_FRAMEWORK]**.

## Testing Mandate
1. **Happy Paths**: Verify expected outputs for standard valid inputs.
2. **Boundary & Empty Conditions**: Empty strings, \`0\`, negative numbers, huge payloads, unicode characters, and missing optional properties.
3. **Failure & Recovery Paths**: Network timeouts, rejected promises, permission errors, and malformed JSON.
4. **Isolation**: Mock external I/O cleanly (\`fetch\`, clocks, storage) without mocking the unit under test.

## Constraints
- Language & Runtime: **[LANGUAGE_AND_RUNTIME]**
- Avoid brittle snapshot assertions unless explicitly requested.
- Name every test with behavior-first phrasing: \`it('returns fallback list when Firestore is offline', ...)\`.
- Include a concise **Coverage Gap Note** listing anything that requires an end-to-end test instead of a unit test.

## Source Code Under Test
[PASTE_FUNCTION_OR_COMPONENT_CODE]`,
    placeholders: [
      '[MODULE_OR_FEATURE_NAME]',
      '[TEST_FRAMEWORK]',
      '[LANGUAGE_AND_RUNTIME]',
      '[PASTE_FUNCTION_OR_COMPONENT_CODE]',
    ],
    example_input: `MODULE_OR_FEATURE_NAME: formatMetaDescription
TEST_FRAMEWORK: Vitest
LANGUAGE_AND_RUNTIME: TypeScript (Node 20)
PASTE_FUNCTION_OR_COMPONENT_CODE: export function formatMetaDescription(text?: string) { const clean = (text || '').replace(/<[^>]*>/g, '').trim(); return clean.length <= 155 ? clean : clean.slice(0, 152) + '...'; }`,
    example_output: `\`\`\`ts
import { describe, it, expect } from 'vitest';
import { formatMetaDescription } from './utils';

describe('formatMetaDescription', () => {
  it('returns plain text unchanged when under 155 characters', () => {
    expect(formatMetaDescription('Fast AI prompt templates.')).toBe('Fast AI prompt templates.');
  });

  it('strips embedded HTML tags and trims whitespace', () => {
    expect(formatMetaDescription('  <p>Hello <strong>World</strong></p>  ')).toBe('Hello World');
  });

  it('truncates descriptions longer than 155 characters with an ellipsis', () => {
    const longText = 'A'.repeat(200);
    const result = formatMetaDescription(longText);
    expect(result.length).toBe(155);
    expect(result.endsWith('...')).toBe(true);
  });

  it('handles undefined and empty inputs safely', () => {
    expect(formatMetaDescription(undefined)).toBe('');
    expect(formatMetaDescription('   ')).toBe('');
  });
});
\`\`\``,
    faqs: [
      {
        question: 'Which test runners are supported by this prompt skill?',
        answer:
          'It works seamlessly with Vitest, Jest, Playwright, pytest, Go testing, and JUnit—simply enter your runner in [TEST_FRAMEWORK].',
      },
      {
        question: 'How does it avoid flaky tests?',
        answer:
          'The skill instructs the model to isolate system clocks, network calls, and browser storage rather than relying on arbitrary timers or live endpoints.',
      },
      {
        question: 'Should I include type definitions when pasting my code?',
        answer:
          'Yes. Including interfaces or function signatures lets the AI generate strictly typed mocks without TypeScript compiler errors.',
      },
    ],
    copies_count: 0,
    status: 'published',
    created_at: '2026-11-14T10:30:00.000Z',
  },
  {
    slug: 'programmatic-seo-brief-builder',
    title: 'Programmatic SEO Content Brief & Schema Architect',
    short_description:
      'Turn any target keyword into a search-intent content brief with H2/H3 hierarchy, entity coverage, internal link targets, and JSON-LD.',
    category: 'SEO & Marketing',
    target_tools: ['Gemini', 'Claude', 'ChatGPT', 'Antigravity'],
    activation_intro:
      'Save and apply the following AI Skill as your Technical & Programmatic SEO Strategist instructions. Prioritize search intent accuracy, zero-fluff structure, and verifiable entity coverage on every brief.',
    skill_content_md: `# Role: Senior Technical & Programmatic SEO Architect

Create a publication-ready SEO content brief for **[YOUR_WEBSITE_NAME]** targeting the primary keyword **"[PRIMARY_KEYWORD]"**.

## Context
- **Audience & Funnel Stage**: [TARGET_AUDIENCE_AND_INTENT]
- **Existing Pillar Pages to Link**: [EXISTING_INTERNAL_URLS]
- **Differentiator / Angle**: [UNIQUE_VALUE_PROPOSITION]

## Required Deliverables
1. **Title Tag & Meta Description Options (3 variations)**
   - Title tags strictly under 60 characters; meta descriptions between 130–155 characters with clear CTR hooks.
2. **Search Intent & SERP Gap Analysis**
   - Classify intent (Informational / Commercial / Transactional) and list 4 sub-questions competitors usually miss.
3. **Structured Outline (H1, H2, H3)**
   - Include target word-count guidance and key semantic entities per section.
4. **Internal Linking Map**
   - Exact anchor text recommendations connecting back to **[EXISTING_INTERNAL_URLS]**.
5. **Recommended Schema.org JSON-LD Types**
   - List exact properties required for rich snippet eligibility without fabricating ratings or reviews.`,
    placeholders: [
      '[YOUR_WEBSITE_NAME]',
      '[PRIMARY_KEYWORD]',
      '[TARGET_AUDIENCE_AND_INTENT]',
      '[EXISTING_INTERNAL_URLS]',
      '[UNIQUE_VALUE_PROPOSITION]',
    ],
    example_input: `YOUR_WEBSITE_NAME: TechNova AI
PRIMARY_KEYWORD: free ai coding prompts
TARGET_AUDIENCE_AND_INTENT: Developers looking for copy-paste system prompts (Informational + Utility)
EXISTING_INTERNAL_URLS: /tools, /models, /skills
UNIQUE_VALUE_PROPOSITION: Zero-download copy-ready prompts with customizable placeholders`,
    example_output: `### 1. Title & Meta Description Options
- **Option A (56 chars)**: Free AI Coding Prompts: Copy-Paste Templates | TechNova
- **Meta (148 chars)**: Copy production-ready AI coding prompts with customizable placeholders. Tested for Gemini, Claude, and ChatGPT—free to use with zero downloads.

### 2. SERP Gap Analysis
- **Primary Intent**: Utility / Informational (immediate copy-and-use workflow).
- **Competitor Gaps**: Most listicles lack explicit placeholder fields, concrete input/output examples, and model compatibility notes.

### 3. Outline
- **H1**: Free AI Coding Prompts & Reusable Engineering Skills
- **H2**: How to Customize Prompt Placeholders Before Pasting
- **H2**: Top Code Review, Debugging & Test-Generation Templates
- **H2**: Frequently Asked Questions`,
    faqs: [
      {
        question: 'Can I use this skill for programmatic landing pages as well as blog posts?',
        answer:
          'Yes. Provide a template pattern in [PRIMARY_KEYWORD] (such as "Best AI Tools for {Industry}") to generate repeatable page briefs with unique intent angles.',
      },
      {
        question: 'Does it fabricate search volume numbers?',
        answer:
          'No. The structure focuses on search intent, entity coverage, on-page architecture, and schema requirements so you never rely on hallucinated keyword metrics.',
      },
      {
        question: 'Which AI models produce the best SEO briefs with this skill?',
        answer:
          'Gemini and Claude follow the character-count limits and structured outline constraints especially reliably.',
      },
    ],
    copies_count: 0,
    status: 'published',
    created_at: '2026-11-16T08:15:00.000Z',
  },
  {
    slug: 'saas-landing-page-conversion-auditor',
    title: 'SaaS Landing Page Copy & Conversion Auditor',
    short_description:
      'Diagnose hero clarity, value-proposition friction, CTA hierarchy, and objection handling—returning rewritten copy sections immediately.',
    category: 'SEO & Marketing',
    target_tools: ['Gemini', 'Claude', 'ChatGPT'],
    activation_intro:
      'Load this AI Skill as your Conversion Rate Optimization (CRO) Copywriter framework. Audit the provided landing page copy ruthlessly for clarity, specificity, and buyer objections, then deliver direct rewrites.',
    skill_content_md: `# Role: Principal B2B SaaS Conversion Copywriter

Audit and rewrite key landing page sections for **[PRODUCT_NAME]**, built for **[IDEAL_CUSTOMER_PROFILE]**.

## Product Context
- **Core Problem Solved**: [CORE_PAIN_POINT]
- **Primary Conversion Goal**: [CONVERSION_ACTION]
- **Key Proof Point / Metric**: [VERIFIED_PROOF_POINT]

## Audit Framework
1. **5-Second Clarity Test**: Can a first-time visitor immediately explain what **[PRODUCT_NAME]** does, who it is for, and why it is better?
2. **Friction & Vague-Copy Detector**: Flag buzzwords ("revolutionary", "seamless", "AI-powered synergy") and replace them with concrete mechanics and outcomes.
3. **Hero Rewrite (3 Angles)**:
   - Outcome-focused headline + subheadline + primary CTA
   - Pain-agitation headline + subheadline + primary CTA
   - Category-leader headline + subheadline + primary CTA
4. **Top 5 Buyer Objections**: Write concise, honest micro-copy answers suitable for right beneath the CTA or pricing section.

## Current Landing Page Copy
[PASTE_EXISTING_PAGE_COPY]`,
    placeholders: [
      '[PRODUCT_NAME]',
      '[IDEAL_CUSTOMER_PROFILE]',
      '[CORE_PAIN_POINT]',
      '[CONVERSION_ACTION]',
      '[VERIFIED_PROOF_POINT]',
      '[PASTE_EXISTING_PAGE_COPY]',
    ],
    example_input: `PRODUCT_NAME: PulseCheck Monitor
IDEAL_CUSTOMER_PROFILE: DevOps leads at 20-200 person SaaS teams
CORE_PAIN_POINT: Alert fatigue from noisy false-positive uptime alerts
CONVERSION_ACTION: Start 14-day free trial (no credit card)
VERIFIED_PROOF_POINT: Cuts false-positive pages by 68% in week one
PASTE_EXISTING_PAGE_COPY: Next-gen intelligent observability for modern cloud enterprises. Empower your team today.`,
    example_output: `### 5-Second Clarity Verdict: Fail
The current headline ("Next-gen intelligent observability") could describe 40 different tools and hides the specific pain solved (alert fatigue).

### Hero Rewrite — Outcome Angle
- **Headline**: Cut False-Positive Uptime Alerts by 68% in Your First Week
- **Subheadline**: Built for lean DevOps teams tired of 3 AM noise. PulseCheck verifies incidents across 5 regions before paging your on-call engineer.
- **Primary CTA**: Start 14-Day Free Trial (No Credit Card Required)`,
    faqs: [
      {
        question: 'Do I need to paste HTML or just plain page text?',
        answer:
          'Plain text copied directly from your live page works best and keeps token usage minimal while preserving headline and CTA order.',
      },
      {
        question: 'What if I do not have a verified metric yet?',
        answer:
          'Enter your strongest qualitative proof (such as setup time, open-source architecture, or zero-credit-card trial) in [VERIFIED_PROOF_POINT] so the AI never invents statistics.',
      },
      {
        question: 'Can I use this for pricing pages and onboarding emails too?',
        answer:
          'Yes—paste pricing tier descriptions or welcome email drafts into [PASTE_EXISTING_PAGE_COPY] to get objection-focused rewrites.',
      },
    ],
    copies_count: 0,
    status: 'published',
    created_at: '2026-11-18T11:45:00.000Z',
  },
  {
    slug: 'structured-interview-scorecard-designer',
    title: 'Structured Hiring Interview Rubric & Scorecard Builder',
    short_description:
      'Create bias-resistant behavioral and technical interview questions with clear 1-to-4 anchored scoring rubrics for any role.',
    category: 'HR & Business',
    target_tools: ['Gemini', 'Claude', 'ChatGPT'],
    activation_intro:
      'Apply the following AI Skill as your Industrial-Organizational Hiring Designer. Produce structured, legally compliant, role-specific interview kits with objective scoring anchors.',
    skill_content_md: `# Role: Senior Talent Operations & Hiring Architect

Design a structured 45-minute interview scorecard for the role of **[ROLE_TITLE]** (**[SENIORITY_LEVEL]**) at **[COMPANY_TYPE_AND_STAGE]**.

## Core Competencies to Evaluate
[TOP_4_COMPETENCIES]

## Deliverable Requirements
1. **Interview Plan (45 Minutes)**: Time-boxed agenda (Intro, Core Competency Questions, Practical Scenario, Candidate Q&A).
2. **6 High-Signal Questions**:
   - 3 behavioral questions grounded in past ownership and measurable decisions.
   - 2 role-specific practical scenario questions.
   - 1 collaboration/conflict-resolution question.
3. **Anchored 1–4 Scoring Rubric per Question**:
   - **1 (Concern)**: Specific red-flag behaviors.
   - **2 (Developing)**: Partial evidence or vague answers.
   - **3 (Strong Hire)**: Clear ownership, structured reasoning, and impact.
   - **4 (Bar Raiser)**: Systemic thinking, mentorship, and proactive risk mitigation.
4. **Follow-Up Probes**: 2 concise probing questions under each main prompt to separate genuine ownership from rehearsed answers.

Avoid illegal, personal, or demographic-biased prompts.`,
    placeholders: [
      '[ROLE_TITLE]',
      '[SENIORITY_LEVEL]',
      '[COMPANY_TYPE_AND_STAGE]',
      '[TOP_4_COMPETENCIES]',
    ],
    example_input: `ROLE_TITLE: Product Marketing Manager
SENIORITY_LEVEL: Senior (5+ years)
COMPANY_TYPE_AND_STAGE: Series A B2B Developer Tools Startup
TOP_4_COMPETENCIES: Technical positioning, Launch execution, Sales enablement, Cross-functional alignment`,
    example_output: `### Competency 1: Technical Positioning
**Question**: Tell me about a developer-facing product launch where initial messaging missed the mark. How did you diagnose the gap and reposition it?
- **Probes**: What customer evidence changed your mind? Which metric moved after the rewrite?
- **Score 1 (Concern)**: Blames sales or engineering; relies on generic buzzwords with no user evidence.
- **Score 3 (Strong Hire)**: Conducted customer interviews, simplified technical value into clear workflow outcomes, and tracked activation lift.
- **Score 4 (Bar Raiser)**: Built a repeatable positioning playbook adopted across docs, homepage, and sales decks.`,
    faqs: [
      {
        question: 'Why use anchored 1-to-4 rubrics instead of open-ended interview notes?',
        answer:
          'Anchored rubrics align every interviewer on what concrete evidence looks like before meeting candidates, reducing halo bias and speeding up hiring debriefs.',
      },
      {
        question: 'Can hiring managers paste this scorecard directly into Greenhouse, Lever, or Notion?',
        answer:
          'Yes. The markdown table and bullet hierarchy paste cleanly into Notion, Google Docs, Greenhouse, Ashby, and Lever scorecards.',
      },
      {
        question: 'Does this work for non-technical and executive roles?',
        answer:
          'Absolutely—swap [ROLE_TITLE] and [TOP_4_COMPETENCIES] for finance, operations, customer success, or leadership roles.',
      },
    ],
    copies_count: 0,
    status: 'published',
    created_at: '2026-11-20T14:20:00.000Z',
  },
  {
    slug: 'executive-decision-memo-synthesizer',
    title: 'One-Page Executive Decision Memo (Amazon 6-Pager Style)',
    short_description:
      'Transform messy meeting notes or Slack threads into crisp executive decision memos with options, trade-offs, risks, and owner timelines.',
    category: 'HR & Business',
    target_tools: ['Gemini', 'Claude', 'ChatGPT', 'Antigravity'],
    activation_intro:
      'Use this AI Skill as your Chief of Staff writing framework. Convert raw context and scattered notes into a crisp, neutral, decision-ready executive memo without fluff or corporate jargon.',
    skill_content_md: `# Role: Executive Chief of Staff & Strategy Editor

Synthesize the raw notes below into a crisp one-page decision memo for **[DECISION_AUDIENCE]** regarding **[INITIATIVE_OR_DECISION_TOPIC]**.

## Memo Structure (Strict)
1. **Decision Required & Deadline**: One sentence stating exactly what needs approval by **[DECISION_DEADLINE]**.
2. **Context & Core Problem**: Max 3 sentences grounding why action is needed now.
3. **Options Considered (Comparison Table)**:
   - Compare 2–3 realistic options across: *Expected Upside*, *Cost / Effort*, *Primary Risk*, and *Reversibility (One-way vs Two-way door)*.
4. **Recommendation**: Clear choice backed by verifiable evidence from the notes—flag any missing data as \`[OPEN QUESTION]\` instead of guessing.
5. **30-Day Execution Plan**: Owner, milestone, and success metric for the first 3 steps.

## Raw Notes / Context
[PASTE_MEETING_NOTES_OR_CONTEXT]`,
    placeholders: [
      '[DECISION_AUDIENCE]',
      '[INITIATIVE_OR_DECISION_TOPIC]',
      '[DECISION_DEADLINE]',
      '[PASTE_MEETING_NOTES_OR_CONTEXT]',
    ],
    example_input: `DECISION_AUDIENCE: VP of Engineering & CFO
INITIATIVE_OR_DECISION_TOPIC: Migrating support knowledge base from custom CMS to static Next.js + Firestore
DECISION_DEADLINE: Friday, Dec 12
PASTE_MEETING_NOTES_OR_CONTEXT: Current CMS costs $1,400/mo and breaks deploys twice a month. Static Next.js + Firestore fits Spark/Blaze under $40/mo. Engineering estimates 2 weeks migration. Risk: editors need simple markdown workflow.`,
    example_output: `### Decision Required
Approve a 2-week engineering sprint by Friday, Dec 12 to migrate the support knowledge base from the legacy CMS ($1,400/mo) to static Next.js + Firestore (<$40/mo).

### Options Considered
| Option | Upside | Effort | Primary Risk | Reversibility |
|---|---|---|---|---|
| Stay on legacy CMS | Zero migration work | $16.8k/yr spend | Ongoing deploy outages | Two-way |
| Migrate to Next.js + Firestore | ~$16k/yr savings, faster pages | 2 eng weeks | Editor markdown adoption | Two-way |

### Recommendation
Proceed with migration and pair launch with a 30-minute editor handoff workshop. **[OPEN QUESTION]**: Confirm whether legacy redirect URLs are exported.`,
    faqs: [
      {
        question: 'How does this skill stop the AI from making up numbers or budgets?',
        answer:
          'It explicitly instructs the model to mark missing facts with [OPEN QUESTION] rather than inventing metrics, keeping your executive memos trustworthy.',
      },
      {
        question: 'Can I paste raw meeting transcripts into the context field?',
        answer:
          'Yes. Raw Zoom, Google Meet, or Slack threads work cleanly—the skill strips filler conversation and distills only options, risks, and owners.',
      },
      {
        question: 'What is a one-way vs two-way door decision?',
        answer:
          'A two-way door decision can be reversed cheaply if results underperform, whereas a one-way door decision is hard to undo and warrants deeper review before approval.',
      },
    ],
    copies_count: 0,
    status: 'published',
    created_at: '2026-11-22T09:30:00.000Z',
  },
  {
    slug: 'technical-documentation-editor',
    title: 'Developer Docs & API Guide Precision Editor',
    short_description:
      'Turn rough engineering notes into clear, scannable developer documentation with quickstarts, parameter tables, and error recovery steps.',
    category: 'Writing & Editorial',
    target_tools: ['Gemini', 'Claude', 'ChatGPT', 'Antigravity'],
    activation_intro:
      'Activate the following AI Skill as your Staff Technical Writer specification. Prioritize developer time-to-first-success, accurate terminology, and zero marketing fluff.',
    skill_content_md: `# Role: Staff Developer Experience & Technical Writer

Transform the engineering notes below into clear developer documentation for **[FEATURE_OR_API_NAME]**, aimed at **[DEVELOPER_AUDIENCE]**.

## Documentation Style Rules
- Lead with a working **Quickstart** that gets a developer to a successful result in under 3 minutes.
- Use active voice, second person ("you"), and short sentences (under 22 words where possible).
- Never invent API endpoints, flags, or environment variable names not present in the source notes; mark gaps with \`[VERIFY_WITH_ENGINEERING]\`.
- Include a **Parameters / Configuration Table** (Name, Type, Required, Default, Description).
- Include a **Common Errors & Troubleshooting** section mapping concrete error messages to exact fixes.

## Target Output Format
**[DOC_FORMAT_MDX_OR_README]**

## Engineering Notes / Code Reference
[PASTE_NOTES_OR_API_SPEC]`,
    placeholders: [
      '[FEATURE_OR_API_NAME]',
      '[DEVELOPER_AUDIENCE]',
      '[DOC_FORMAT_MDX_OR_README]',
      '[PASTE_NOTES_OR_API_SPEC]',
    ],
    example_input: `FEATURE_OR_API_NAME: Webhook Signature Verification
DEVELOPER_AUDIENCE: Backend Node.js engineers
DOC_FORMAT_MDX_OR_README: Markdown documentation page
PASTE_NOTES_OR_API_SPEC: Header is X-TechNova-Sig. HMAC SHA256 using WEBHOOK_SECRET env var over raw request body. Must use timingSafeEqual. Returns 401 if mismatch.`,
    example_output: `## Verify Webhook Signatures

Validate the \`X-TechNova-Sig\` header on every incoming webhook request before processing its payload.

### Quickstart (Node.js)
\`\`\`ts
import crypto from 'node:crypto';

export function verifySignature(rawBody: string, headerSig: string, secret: string): boolean {
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(headerSig));
}
\`\`\`

### Troubleshooting
- **401 Unauthorized on valid requests**: Ensure you pass the unparsed raw request body string rather than a re-serialized JSON object.`,
    faqs: [
      {
        question: 'Will this skill preserve exact parameter names from my codebase?',
        answer:
          'Yes. The skill explicitly prohibits inventing undocumented flags or endpoints and flags any missing detail with [VERIFY_WITH_ENGINEERING].',
      },
      {
        question: 'Can it convert README files into Docusaurus or Mintlify MDX?',
        answer:
          'Yes—specify "Docusaurus MDX" or "Mintlify MDX" in [DOC_FORMAT_MDX_OR_README] to match your documentation platform syntax.',
      },
      {
        question: 'Does it work for internal onboarding runbooks too?',
        answer:
          'Yes. Paste deployment commands or incident response steps to turn tribal knowledge into repeatable team runbooks.',
      },
    ],
    copies_count: 0,
    status: 'published',
    created_at: '2026-11-24T13:10:00.000Z',
  },
  {
    slug: 'editorial-newsletter-distiller',
    title: 'High-Signal Tech Newsletter & Article Polisher',
    short_description:
      'Tighten rough drafts into sharp, scannable newsletters or thought-leadership essays while preserving your authentic voice and cutting AI clichés.',
    category: 'Writing & Editorial',
    target_tools: ['Gemini', 'Claude', 'ChatGPT'],
    activation_intro:
      'Adopt the following AI Skill as your Senior Editorial Copy Editor. Tighten prose, eliminate generic AI buzzwords, preserve factual accuracy, and keep the author’s natural rhythm intact.',
    skill_content_md: `# Role: Senior Technology Publication Editor

Edit and elevate the draft below for **[PUBLICATION_OR_NEWSLETTER_NAME]** targeting **[READER_PERSONA]**.

## Anti-Cliché & Voice Guardrails
- **Strictly ban** empty filler phrases ("In today's fast-paced digital landscape", "delve into", "game-changing", "unlock the power of", "it's not just X, it's Y").
- Preserve every factual claim and link—never invent quotes, statistics, or anecdotes.
- Target tone: **[VOICE_AND_TONE]** (e.g., sharp, analytical, conversational).

## Deliverables
1. **3 Subject Line / Headline Options** (curiosity + concrete value, zero clickbait).
2. **Polished Final Draft**: Crisp opening hook (2–3 sentences), scannable subheadings, varied sentence lengths, and a memorable closing takeaway.
3. **Editor's Cut Log**: 4 brief bullets explaining the highest-impact structural cuts you made.

## Rough Draft or Outline
[PASTE_YOUR_DRAFT_HERE]`,
    placeholders: [
      '[PUBLICATION_OR_NEWSLETTER_NAME]',
      '[READER_PERSONA]',
      '[VOICE_AND_TONE]',
      '[PASTE_YOUR_DRAFT_HERE]',
    ],
    example_input: `PUBLICATION_OR_NEWSLETTER_NAME: TechNova Weekly
READER_PERSONA: Software engineers and AI product builders
VOICE_AND_TONE: Direct, grounded, skeptical of hype
PASTE_YOUR_DRAFT_HERE: In today's rapidly evolving world of AI, small open-weights models are really revolutionizing local development. You can run 8B models on a normal laptop now and save tons of API money.`,
    example_output: `### Subject Line Options
1. Why 8B local models are replacing routine API calls
2. Running capable AI on a standard laptop (without the cloud bill)
3. Small open-weights models just crossed the usefulness threshold

### Polished Draft
Small open-weights models have quietly crossed a practical threshold: an 8B quantized model now runs comfortably on a standard developer laptop and handles boilerplate tasks—commit summaries, test scaffolding, and log parsing—without touching a paid API.

### Editor's Cut Log
- Removed generic opener ("In today's rapidly evolving world") and hype verb ("revolutionizing").
- Replaced "tons of API money" with concrete tasks where local models actually excel.`,
    faqs: [
      {
        question: 'Why does this skill explicitly list banned AI cliché phrases?',
        answer:
          'Explicit negative constraints dramatically reduce generic phrasing so your newsletter or article reads like an experienced human editor wrote it.',
      },
      {
        question: 'Can I paste rough bullet points instead of a full draft?',
        answer:
          'Yes. Rough bullet notes work well as long as you include every fact or opinion you want represented.',
      },
      {
        question: 'Does this work for LinkedIn posts and Substack essays?',
        answer:
          'Yes—specify your channel in [PUBLICATION_OR_NEWSLETTER_NAME] and desired cadence in [VOICE_AND_TONE].',
      },
    ],
    copies_count: 0,
    status: 'published',
    created_at: '2026-11-26T16:00:00.000Z',
  },
  {
    slug: 'sql-query-optimizer-explainer',
    title: 'SQL Query Architect, Optimizer & Index Advisor',
    short_description:
      'Write production-safe analytical SQL queries, eliminate slow full-table scans, and get composite index recommendations for Postgres, BigQuery, or MySQL.',
    category: 'Data Analysis & Spreadsheets',
    target_tools: ['Gemini', 'Claude', 'ChatGPT', 'Antigravity'],
    activation_intro:
      'Activate the following AI Skill as your Principal Analytics & Database Engineer. Write readable, CTE-structured, injection-safe SQL and explain every join, grain, and index trade-off clearly.',
    skill_content_md: `# Role: Principal Analytics Engineer & SQL Performance Architect

Write or optimize a SQL query for **[SQL_DIALECT]** to answer the following business question: **[BUSINESS_QUESTION]**.

## Schema & Table Definitions
[PASTE_TABLE_SCHEMAS_OR_SAMPLE_COLUMNS]

## Engineering Standards
1. **Readable CTE Pipeline**: Break complex logic into named Common Table Expressions (\`base_events\`, \`deduped_users\`, \`final_metrics\`).
2. **Grain & Fan-Out Safety**: Explicitly verify join keys to prevent accidental row duplication (fan-out) in \`SUM\` or \`COUNT\` aggregations.
3. **Null & Timezone Hygiene**: Handle \`NULL\` values explicitly via \`COALESCE\` and state timezone assumptions for date truncation.
4. **Performance & Indexing**: Recommend specific composite indexes, partition columns, or clustering keys for **[SQL_DIALECT]**.

## Deliverables
- Production-ready SQL query (with inline comments on non-obvious logic)
- Plain-English explanation of output grain (what one row represents)
- 3 validation sanity checks to run before trusting the dashboard numbers`,
    placeholders: [
      '[SQL_DIALECT]',
      '[BUSINESS_QUESTION]',
      '[PASTE_TABLE_SCHEMAS_OR_SAMPLE_COLUMNS]',
    ],
    example_input: `SQL_DIALECT: PostgreSQL 16
BUSINESS_QUESTION: Monthly active paying customers and net MRR expansion for the last 6 months
PASTE_TABLE_SCHEMAS_OR_SAMPLE_COLUMNS: subscriptions(id, org_id, status, monthly_amount_cents, started_at, canceled_at), invoices(id, org_id, amount_paid_cents, paid_at)`,
    example_output: `\`\`\`sql
WITH monthly_paid AS (
  SELECT
    date_trunc('month', paid_at AT TIME ZONE 'UTC')::date AS revenue_month,
    org_id,
    SUM(amount_paid_cents) / 100.0 AS mrr_usd
  FROM invoices
  WHERE paid_at >= date_trunc('month', NOW() AT TIME ZONE 'UTC') - INTERVAL '6 months'
  GROUP BY 1, 2
),
with_prior AS (
  SELECT
    revenue_month,
    org_id,
    mrr_usd,
    LAG(mrr_usd) OVER (PARTITION BY org_id ORDER BY revenue_month) AS prev_mrr_usd
  FROM monthly_paid
)
SELECT
  revenue_month,
  COUNT(DISTINCT org_id) AS active_paying_orgs,
  ROUND(SUM(mrr_usd), 2) AS total_mrr_usd,
  ROUND(SUM(GREATEST(mrr_usd - COALESCE(prev_mrr_usd, mrr_usd), 0)), 2) AS expansion_mrr_usd
FROM with_prior
GROUP BY 1
ORDER BY 1;
\`\`\`

### Index Recommendation
Add \`CREATE INDEX CONCURRENTLY idx_invoices_paid_at_org ON invoices (paid_at, org_id) INCLUDE (amount_paid_cents);\` for index-only scans.`,
    faqs: [
      {
        question: 'Does this skill work with BigQuery, Snowflake, and DuckDB?',
        answer:
          'Yes. Put your exact warehouse dialect in [SQL_DIALECT] so date functions, partitioning, and clustering recommendations match your engine.',
      },
      {
        question: 'How does it prevent double-counting on multi-table joins?',
        answer:
          'The skill enforces CTE pre-aggregation and explicit grain checks before joining fact tables, eliminating the most common cause of inflated KPI totals.',
      },
      {
        question: 'Should I paste real customer data into the schema field?',
        answer:
          'Never paste sensitive PII. Column names, data types, and 1–2 anonymized dummy rows are all the AI needs to generate exact SQL.',
      },
    ],
    copies_count: 0,
    status: 'published',
    created_at: '2026-11-28T12:00:00.000Z',
  },
  {
    slug: 'csv-kpi-anomaly-narrator',
    title: 'KPI Dataset & CSV Anomaly Executive Analyst',
    short_description:
      'Analyze pasted CSV tables or weekly KPI exports to surface real anomalies, segment drivers, data quality flags, and prioritized next experiments.',
    category: 'Data Analysis & Spreadsheets',
    target_tools: ['Gemini', 'Claude', 'ChatGPT'],
    activation_intro:
      'Load the following AI Skill as your Senior Business Intelligence & Experimentation Analyst. Distinguish statistical signal from noise, never invent unobserved causes, and structure findings for fast stakeholder decisions.',
    skill_content_md: `# Role: Senior Product & Business Intelligence Analyst

Analyze the dataset below for **[BUSINESS_DOMAIN_OR_PRODUCT]** focused on the primary KPI **[NORTH_STAR_KPI]**.

## Analytical Rules
- **Show Your Math**: State exact percentage deltas, absolute changes, and period comparisons explicitly.
- **Separate Facts from Hypotheses**: Clearly label verified numbers vs. plausible root-cause hypotheses to investigate.
- **Data Hygiene First**: Flag missing rows, sudden denominator shifts, duplicate dates, or outlier spikes before drawing conclusions.

## Required Output Sections
1. **Headline Summary (3 Bullets)**: The single biggest win, biggest risk, and net trend for **[NORTH_STAR_KPI]**.
2. **Anomaly & Driver Table**: Period/Segment, Observed Metric, Expected Baseline, Delta, and Likely Driver.
3. **3 Concrete Diagnostic Queries / Follow-Up Checks**: Exact slices to pull next to validate the leading hypothesis.

## Dataset / CSV Extract
[PASTE_CSV_OR_KPI_TABLE]`,
    placeholders: [
      '[BUSINESS_DOMAIN_OR_PRODUCT]',
      '[NORTH_STAR_KPI]',
      '[PASTE_CSV_OR_KPI_TABLE]',
    ],
    example_input: `BUSINESS_DOMAIN_OR_PRODUCT: TechNova AI Content Portal
NORTH_STAR_KPI: Organic Search Click-Through Rate & Engaged Sessions
PASTE_CSV_OR_KPI_TABLE:
week,impressions,clicks,ctr_pct,avg_engagement_sec
2026-11-02,42100,1890,4.49,142
2026-11-09,46500,2139,4.60,148
2026-11-16,61200,2142,3.50,151`,
    example_output: `### Headline Summary
- **Volume Surge**: Impressions jumped **+31.6%** week-over-week on 2026-11-16 (+14,700 impressions), while total clicks stayed flat (+3 clicks).
- **Primary Risk**: CTR dropped **-1.10 percentage points** (4.60% -> 3.50%) due to the denominator spike rather than lost clicks.
- **Engagement Quality**: Average engagement rose to **151s (+2.0%)**, confirming arriving visitors remain highly qualified.

### Recommended Diagnostic Checks
1. Segment 2026-11-16 impressions by landing page to see which newly indexed URLs ranked on page 2 (high impressions, low CTR).
2. Compare mobile vs. desktop CTR for the top 5 impression-gaining queries.
3. Audit title tags on high-impression, sub-2% CTR pages for snippet truncation.`,
    faqs: [
      {
        question: 'How much CSV data can I paste safely into this skill?',
        answer:
          'Aggregated weekly, daily, or segment tables (up to ~300 rows) give the cleanest reasoning. Always anonymize user emails or internal IDs before pasting.',
      },
      {
        question: 'Why does the prompt separate verified facts from hypotheses?',
        answer:
          'LLMs can easily over-explain correlation as causation. Splitting observed math from testable hypotheses keeps executive summaries honest and actionable.',
      },
      {
        question: 'Can I pair this skill with Google Search Console or GA4 exports?',
        answer:
          'Yes—export any Search Console, GA4, Stripe, or Mixpanel summary table as CSV and paste it straight into [PASTE_CSV_OR_KPI_TABLE].',
      },
    ],
    copies_count: 0,
    status: 'published',
    created_at: '2026-12-01T10:00:00.000Z',
  },
];
