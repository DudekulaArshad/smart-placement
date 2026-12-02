import { INTERVIEW_QUESTIONS, PREP_TOPICS, RESUME_CHECKLIST_ITEMS } from '@/data/mockData';
import {
  AiAssistantSettings,
  ApplicationRecord,
  AssistantMemory,
  ChatMessage,
  ChatSession,
  CompanyDrive,
  EligibilityResult,
  MemoryCategory,
  StudentProfile,
} from '@/types/placement';
import { daysUntil, formatReadableDate } from '@/utils/eligibility';

export interface AssistantContext {
  profile: StudentProfile;
  drivesWithEligibility: {
    drive: CompanyDrive;
    eligibility: EligibilityResult;
  }[];
  applications: ApplicationRecord[];
  completedTopics: string[];
  bookmarkedQuestions: string[];
  memories: AssistantMemory[];
  chatSessions: ChatSession[];
  currentChatMessages: ChatMessage[];
}

export interface AssistantReplyResult {
  reply: string;
  detectedMemory?: {
    content: string;
    category: MemoryCategory;
  };
  usedProvider: 'built-in' | 'openai' | 'gemini';
}

export function detectMemoryFromPrompt(
  prompt: string
): { content: string; category: MemoryCategory } | undefined {
  const trimmed = prompt.trim();
  if (!trimmed || trimmed.length > 260) return undefined;

  const patterns: { regex: RegExp; category: MemoryCategory }[] = [
    {
      regex: /^(?:please\s+)?(?:remember|keep in mind|note|save)(?:\s+that)?\s*[:,-]?\s+(.+)/i,
      category: 'Note',
    },
    {
      regex: /^(?:my\s+goal\s+is|i\s+aim\s+to|i\s+want\s+to\s+target|i\s+am\s+targeting)\s+(.+)/i,
      category: 'Goal',
    },
    {
      regex: /^(?:i\s+prefer|my\s+preference\s+is)\s+(.+)/i,
      category: 'Preference',
    },
    {
      regex: /^(?:i\s+am\s+weak\s+(?:at|in)|i\s+struggle\s+with|my\s+weakness\s+is)\s+(.+)/i,
      category: 'Weakness',
    },
    {
      regex: /^(?:i\s+cleared|i\s+got\s+shortlisted\s+for|i\s+completed|i\s+built)\s+(.+)/i,
      category: 'Achievement',
    },
  ];

  for (const { regex, category } of patterns) {
    const match = trimmed.match(regex);
    if (match?.[1]) {
      const value = match[1].replace(/[.?!]+$/, '').trim();
      if (value.length >= 4) {
        const prefix =
          category === 'Goal'
            ? 'Goal: '
            : category === 'Preference'
              ? 'Prefers '
              : category === 'Weakness'
                ? 'Needs practice in: '
                : category === 'Achievement'
                  ? 'Achievement: '
                  : '';
        return {
          content: `${prefix}${value.charAt(0).toUpperCase()}${value.slice(1)}`,
          category,
        };
      }
    }
  }

  return undefined;
}

function buildSystemContextSummary(ctx: AssistantContext): string {
  const eligible = ctx.drivesWithEligibility.filter((d) => d.eligibility.isEligible);
  const memoryLines =
    ctx.memories.length > 0
      ? ctx.memories.map((m) => `- [${m.category}] ${m.content}`).join('\n')
      : 'None saved yet.';

  const driveLines = ctx.drivesWithEligibility
    .map(
      ({ drive, eligibility }) =>
        `- ${drive.company} (${drive.role}, ${drive.packageLpa} LPA, deadline ${drive.deadlineDate}): ${
          eligibility.isEligible
            ? `Eligible (${eligibility.skillMatchPercent}% skill match)`
            : `Not eligible (${eligibility.reasons.join('; ')})`
        }`
    )
    .join('\n');

  return [
    `You are the Smart Placement AI Career Assistant inside a student placement portal.`,
    `Student Profile: ${ctx.profile.name}, ${ctx.profile.branch} (Class of ${ctx.profile.graduationYear}), CGPA ${ctx.profile.cgpa}, Backlogs: ${ctx.profile.activeBacklogs}, 10th: ${ctx.profile.tenthPercent}%, 12th: ${ctx.profile.twelfthPercent}%.`,
    `Skills: ${ctx.profile.skills.join(', ')}.`,
    `Target Roles: ${ctx.profile.targetRoles.join(', ')}.`,
    `Eligible Drives (${eligible.length}/${ctx.drivesWithEligibility.length}):`,
    driveLines,
    `Saved User Memories:`,
    memoryLines,
  ].join('\n');
}

function buildBuiltInReply(
  prompt: string,
  ctx: AssistantContext,
  detectedMemory?: { content: string; category: MemoryCategory }
): string {
  const q = prompt.toLowerCase();
  const eligible = ctx.drivesWithEligibility.filter((d) => d.eligibility.isEligible);
  const ineligible = ctx.drivesWithEligibility.filter((d) => !d.eligibility.isEligible);

  // 1. Explicit memory confirmation
  if (detectedMemory && /^(?:please\s+)?(?:remember|keep in mind|note|save)\b/i.test(prompt.trim())) {
    const totalMem = ctx.memories.length + 1;
    return [
      `Got it — I've saved that to your **Memory** so it stays stored across chats:`,
      ``,
      `> **${detectedMemory.category}:** ${detectedMemory.content}`,
      ``,
      `You now have **${totalMem}** saved ${totalMem === 1 ? 'memory' : 'memories'}. You can view, edit, or delete any saved memory anytime from the **Memory** panel in the sidebar.`,
    ].join('\n');
  }

  // 2. Recall stored chats or memories
  if (
    /\b(what do you remember|my memories|saved notes|stored data|chat history|what did i (?:say|ask|tell|type))\b/i.test(
      q
    )
  ) {
    const pastUserMessages = ctx.chatSessions
      .flatMap((s) =>
        s.messages
          .filter((m) => m.role === 'user')
          .map((m) => ({ sessionTitle: s.title, content: m.content, createdAt: m.createdAt }))
      )
      .slice(-6)
      .reverse();

    const memBlock =
      ctx.memories.length > 0
        ? ctx.memories.map((m) => `- **[${m.category}]** ${m.content}`).join('\n')
        : '_No saved memories yet. Try saying: "Remember that I prefer backend roles in Bengaluru."_';

    const historyBlock =
      pastUserMessages.length > 0
        ? pastUserMessages
            .map((item) => `- _(${item.sessionTitle})_ "${item.content}"`)
            .join('\n')
        : '_No prior prompts stored yet._';

    return [
      `Here is what I currently have stored for you in **Smart Placement**:`,
      ``,
      `### Saved Memories (${ctx.memories.length})`,
      memBlock,
      ``,
      `### Recent Prompts You Typed (${ctx.chatSessions.length} ${ctx.chatSessions.length === 1 ? 'chat' : 'chats'})`,
      historyBlock,
      ``,
      `Everything you type here is automatically saved locally in your browser so you can search, revisit, or continue any conversation later.`,
    ].join('\n');
  }

  // 3. Specific company drive inquiry
  const matchedDriveEntry = ctx.drivesWithEligibility.find(({ drive }) =>
    q.includes(drive.company.toLowerCase())
  );
  if (matchedDriveEntry) {
    const { drive, eligibility } = matchedDriveEntry;
    const app = ctx.applications.find((a) => a.companyId === drive.id);
    const days = daysUntil(drive.deadlineDate);
    const roundsText = drive.rounds
      .map((r, i) => `${i + 1}. **${r.name}** (${r.duration}) — ${r.focus}`)
      .join('\n');

    const companyQuestions = INTERVIEW_QUESTIONS.filter(
      (iq) => iq.companyTag.toLowerCase() === drive.company.toLowerCase()
    );

    const lines = [
      `### ${drive.company} — ${drive.role}`,
      `- **Package:** ${drive.packageLpa} LPA (${drive.tier}) • **Location:** ${drive.location} (${drive.workMode})`,
      `- **Deadline:** ${formatReadableDate(drive.deadlineDate)} (${days >= 0 ? `${days} days left` : 'Closed'})`,
      `- **Your Eligibility:** ${
        eligibility.isEligible
          ? `**Eligible** (${eligibility.readinessLabel}, ${eligibility.skillMatchPercent}% skill match)`
          : `**Not Eligible** — ${eligibility.reasons.join('; ')}`
      }`,
      `- **Application Status:** ${app ? `**${app.status}**` : 'Not tracked yet'}`,
      ``,
      `**Skill Breakdown**`,
      `- Matched: ${eligibility.matchedSkills.length > 0 ? eligibility.matchedSkills.join(', ') : 'None yet'}`,
      `- Missing: ${eligibility.missingSkills.length > 0 ? eligibility.missingSkills.join(', ') : 'None — you cover all required skills!'}`,
      ``,
      `**Selection Rounds**`,
      roundsText,
    ];

    if (companyQuestions.length > 0) {
      lines.push(
        '',
        `**Practice Questions Tagged ${drive.company}**`,
        ...companyQuestions.map((iq) => `- **(${iq.difficulty})** ${iq.question}`)
      );
    }

    return lines.join('\n');
  }

  // 4. Eligibility & companies list
  if (/\b(eligib|companies|drives|apply|qualify|shortlist)\b/i.test(q)) {
    const sortedEligible = [...eligible].sort(
      (a, b) => b.drive.packageLpa - a.drive.packageLpa
    );
    const eligibleLines = sortedEligible
      .map(
        ({ drive, eligibility }) =>
          `- **${drive.company}** — ${drive.role} (${drive.packageLpa} LPA) • ${eligibility.skillMatchPercent}% skill match • Deadline: ${formatReadableDate(drive.deadlineDate)}`
      )
      .join('\n');

    const ineligibleLines = ineligible
      .map(
        ({ drive, eligibility }) =>
          `- **${drive.company}** (${drive.packageLpa} LPA): ${eligibility.reasons.join('; ')}`
      )
      .join('\n');

    return [
      `Based on your profile (**${ctx.profile.branch}**, **${ctx.profile.cgpa.toFixed(2)} CGPA**, **${ctx.profile.activeBacklogs} backlogs**), you are eligible for **${eligible.length} of ${ctx.drivesWithEligibility.length}** campus drives:`,
      ``,
      `### Eligible Drives`,
      eligibleLines || '_No eligible drives match your current criteria._',
      ``,
      ineligible.length > 0 ? `### Currently Ineligible\n${ineligibleLines}` : '',
      ``,
      `Ask me about any specific company (for example, *"How do I prepare for Atlassian?"*) for a round-by-round breakdown.`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  // 5. Deadlines & application tracker
  if (/\b(deadline|application|tracker|status|interview date|applied)\b/i.test(q)) {
    const activeApps = ctx.applications.filter((a) => a.status !== 'Rejected');
    const appLines = activeApps
      .map((app) => {
        const drive = ctx.drivesWithEligibility.find((d) => d.drive.id === app.companyId)?.drive;
        if (!drive) return null;
        return `- **${drive.company}** (${drive.role}): **${app.status}**${
          app.nextRound ? ` — Next: ${app.nextRound}` : ''
        }${app.interviewDate ? ` on ${formatReadableDate(app.interviewDate)}` : ''}`;
      })
      .filter(Boolean)
      .join('\n');

    const urgentDrives = eligible
      .filter(({ drive }) => {
        const days = daysUntil(drive.deadlineDate);
        return days >= 0 && days <= 14;
      })
      .sort((a, b) => daysUntil(a.drive.deadlineDate) - daysUntil(b.drive.deadlineDate))
      .map(
        ({ drive }) =>
          `- **${drive.company}** — closes in **${daysUntil(drive.deadlineDate)} days** (${formatReadableDate(drive.deadlineDate)})`
      )
      .join('\n');

    return [
      `### Your Active Applications (${activeApps.length})`,
      appLines || '_No active applications tracked yet._',
      ``,
      `### Upcoming Eligible Deadlines (Next 14 Days)`,
      urgentDrives || '_No urgent deadlines in the next 14 days._',
    ].join('\n');
  }

  // 6. Skill gap, study plan, or prep topics
  if (/\b(skill|gap|missing|prepare|prep|study|plan|roadmap|weak)\b/i.test(q)) {
    const missingFreq = new Map<string, number>();
    eligible.forEach(({ eligibility }) => {
      eligibility.missingSkills.forEach((skill) => {
        missingFreq.set(skill, (missingFreq.get(skill) ?? 0) + 1);
      });
    });

    const topMissing = [...missingFreq.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([skill, count]) => `- **${skill}** (needed by ${count} eligible ${count === 1 ? 'drive' : 'drives'})`);

    const remainingTopics = PREP_TOPICS.filter(
      (t) => !ctx.completedTopics.includes(t.id)
    ).slice(0, 4);

    const memoryHint =
      ctx.memories.length > 0
        ? `\n\n**Taking your saved memories into account:**\n${ctx.memories
            .slice(0, 3)
            .map((m) => `- ${m.content}`)
            .join('\n')}`
        : '';

    return [
      `### Personalized Prep & Skill Gap Analysis`,
      `You have completed **${ctx.completedTopics.length} of ${PREP_TOPICS.length}** prep modules.`,
      ``,
      `**High-Impact Missing Skills**`,
      topMissing.length > 0
        ? topMissing.join('\n')
        : '- None! You already match all required skills across your eligible drives.',
      ``,
      `**Recommended Next Topics**`,
      ...remainingTopics.map(
        (t) => `- **${t.title}** (${t.category} • ${t.difficulty} • ~${t.estimatedMins} mins) — ${t.summary}`
      ),
      memoryHint,
    ]
      .filter(Boolean)
      .join('\n');
  }

  // 7. Mock interview / practice questions
  if (/\b(mock|question|quiz|practice|dsa|hr|system design|behavioral)\b/i.test(q)) {
    const categoryFilter = /\bhr|behavioral\b/i.test(q)
      ? 'HR & Behavioral'
      : /\bsystem design\b/i.test(q)
        ? 'System Design'
        : /\bdsa\b/i.test(q)
          ? 'DSA'
          : undefined;

    const pool = categoryFilter
      ? INTERVIEW_QUESTIONS.filter((item) => item.category === categoryFilter)
      : INTERVIEW_QUESTIONS;
    const picked = pool[ctx.currentChatMessages.length % pool.length] ?? INTERVIEW_QUESTIONS[0];

    return [
      `### Mock Interview Question (${picked.category} • ${picked.difficulty})`,
      `**Asked at ${picked.companyTag}:**`,
      `> ${picked.question}`,
      ``,
      `**Hint:** ${picked.hint}`,
      ``,
      `Type your answer right here in the chat — I'll store your response in this thread and remember any preferences or weak areas you mention!`,
    ].join('\n');
  }

  // 8. Resume checklist
  if (/\b(resume|cv|ats)\b/i.test(q)) {
    const pending = RESUME_CHECKLIST_ITEMS.filter(
      (item) => !ctx.profile.resumeChecklist.includes(item.id)
    );
    const pct = Math.round(
      (ctx.profile.resumeChecklist.length / RESUME_CHECKLIST_ITEMS.length) * 100
    );

    return [
      `### Resume Readiness: ${pct}% (${ctx.profile.resumeChecklist.length}/${RESUME_CHECKLIST_ITEMS.length} complete)`,
      pending.length > 0
        ? `**Remaining items to fix:**\n${pending.map((p) => `- ${p.label}`).join('\n')}`
        : `All resume checklist items are complete! Make sure your bullet points align with your target roles: **${ctx.profile.targetRoles.join(', ')}**.`,
    ].join('\n');
  }

  // 9. General conversational response grounded in student profile & memories
  const memoryNote = detectedMemory
    ? `\n\n_I also saved this to your Memory: **${detectedMemory.content}**_`
    : '';

  return [
    `I've logged your message in this chat for **${ctx.profile.name}** (${ctx.profile.branch}, ${ctx.profile.cgpa.toFixed(2)} CGPA).`,
    ``,
    `Here is a quick snapshot of where you stand right now:`,
    `- **Eligible Drives:** ${eligible.length} of ${ctx.drivesWithEligibility.length} active drives`,
    `- **Tracked Applications:** ${ctx.applications.length}`,
    `- **Saved Memories:** ${ctx.memories.length}`,
    ``,
    `You can ask me things like:`,
    `- *"Which companies am I eligible for?"*`,
    `- *"Break down Atlassian rounds and skills"*`,
    `- *"What skills am I missing and what should I study next?"*`,
    `- *"Give me a mock interview question"*`,
    `- *"Remember that I prefer backend roles in Bengaluru"* (saved permanently to Memory!)`,
    memoryNote,
  ]
    .filter(Boolean)
    .join('\n');
}

async function callOpenAi(
  settings: AiAssistantSettings,
  systemPrompt: string,
  history: ChatMessage[],
  latestPrompt: string
): Promise<string> {
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-14).map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: latestPrompt },
  ];

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: settings.model.trim() || 'gpt-4o-mini',
      messages,
      temperature: 0.6,
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenAI API returned ${res.status}`);
  }
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error('Empty response from OpenAI');
  return text;
}

async function callGemini(
  settings: AiAssistantSettings,
  systemPrompt: string,
  history: ChatMessage[],
  latestPrompt: string
): Promise<string> {
  const model = settings.model.trim() || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(settings.apiKey.trim())}`;

  const contents = [
    ...history.slice(-14).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    })),
    { role: 'user', parts: [{ text: latestPrompt }] },
  ];

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini API returned ${res.status}`);
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? '')
    .join('')
    .trim();
  if (!text) throw new Error('Empty response from Gemini');
  return text;
}

export async function generateAssistantReply(
  prompt: string,
  ctx: AssistantContext,
  settings: AiAssistantSettings
): Promise<AssistantReplyResult> {
  const detectedMemory = settings.autoSaveMemories
    ? detectMemoryFromPrompt(prompt)
    : undefined;

  if (settings.provider !== 'built-in' && settings.apiKey.trim()) {
    const systemPrompt = buildSystemContextSummary(ctx);
    try {
      const reply =
        settings.provider === 'openai'
          ? await callOpenAi(settings, systemPrompt, ctx.currentChatMessages, prompt)
          : await callGemini(settings, systemPrompt, ctx.currentChatMessages, prompt);
      return { reply, detectedMemory, usedProvider: settings.provider };
    } catch (err) {
      const fallback = buildBuiltInReply(prompt, ctx, detectedMemory);
      const msg = err instanceof Error ? err.message : 'Network error';
      return {
        reply: `> **Note:** Live ${settings.provider.toUpperCase()} request failed (${msg}). Falling back to Smart Placement Built-in Engine.\n\n${fallback}`,
        detectedMemory,
        usedProvider: 'built-in',
      };
    }
  }

  return {
    reply: buildBuiltInReply(prompt, ctx, detectedMemory),
    detectedMemory,
    usedProvider: 'built-in',
  };
}
