export const DEMO_START = "2026-11-10T04:32:00.000Z"; // 10:02 Asia/Kolkata
export const EXAMPLES = {
  arjun: {
    name: "Arjun",
    title: "A pause before the next trade",
    quote:
      "Chaar hazaar ka loss hua. I want to win it back. Start a ten-minute break.",
    help: "A fictional prop trader in Hyderabad. Speak the example or change it in your own words.",
  },
  meera: {
    name: "Meera",
    title: "A reason to wait",
    quote:
      "Price gir gaya, but I’ll wait for the quarterly results. I want to see whether sales recover.",
    help: "A fictional investor in Pune. Capture the reason behind a decision that creates no trade.",
  },
};
export function newDraft(example = null, now = new Date()) {
  return {
    id: crypto.randomUUID(),
    example,
    asset: null,
    checkIn: "",
    previousEntryId: null,
    transcript: "",
    decision: "",
    reason: "",
    duration: "",
    loss: "",
    attachments: [],
    createdAt: now.toISOString(),
    history: [],
  };
}
const NUMBERS = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  fifteen: 15,
  twenty: 20,
  thirty: 30,
  forty: 40,
  sixty: 60,
  ek: 1,
  do: 2,
  teen: 3,
  paanch: 5,
  panch: 5,
  das: 10,
  एक: 1,
  दो: 2,
  तीन: 3,
  पाँच: 5,
  पांच: 5,
  दस: 10,
  पंद्रह: 15,
  बीस: 20,
  पांच: 5,
};
export function normalized(text) {
  return text
    .toLocaleLowerCase()
    .replace(/[.,!?।]/g, "")
    .trim();
}
export function command(text) {
  const t = normalized(text);
  if (
    /^(yes[, ]*)?(save( it| this| my decision)?|confirm|confirmed|yes|हाँ|हां|सेव करो|सेव कर दो|सहेजें|सही है)$/.test(
      t,
    )
  )
    return "save";
  if (/^(did i wait|check my break|क्या मैंने इंतजार किया)$/.test(t))
    return "compare";
  if (
    /^(why did i wait|read my reason|what did i say|मैंने इंतजार क्यों किया)$/.test(
      t,
    )
  )
    return "recall";
  if (/^(review sample trades|load sample trades|show sample trades)$/.test(t))
    return "trades";
  if (/^(jump to results day|results day)$/.test(t)) return "results";
  return null;
}
function numeric(word) {
  const ascii = word.replace(/[०-९]/g, (c) => "०१२३४५६७८९".indexOf(c));
  return /^\d+$/.test(ascii) ? Number(ascii) : NUMBERS[word];
}
export function durationFrom(text) {
  const match = text
    .toLowerCase()
    .match(
      /(\d+|[०-९]+|one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|forty|sixty|paanch|panch|das|पाँच|पांच|दस|पंद्रह|बीस)[ -]*(?:minutes?|mins?|मिनट)/,
    );
  if (!match) return null;
  const value = numeric(match[1]);
  return Number.isFinite(value) && value > 0 && value <= 1440 ? value : null;
}
export function extract(text, previous = {}) {
  const duration = durationFrom(text);
  const correction = text.toLowerCase().match(/^(\w+),?\s+not\s+\w+[.!]?$/);
  const correctionDuration = correction ? numeric(correction[1]) : null;
  if (correctionDuration && previous.duration)
    return { ...previous, duration: String(correctionDuration) };
  const reasonMatch = text.match(/(?:because|क्योंकि)\s+(.+)/i);
  const sentences = text.split(/(?<=[.!?।])\s+/).filter(Boolean);
  const reasonSentence = sentences.find((s) =>
    /(?:i want|i feel|मुझे|चाहत)/i.test(s),
  );
  const decisionSentence = sentences.find((s) =>
    /(?:i[’']?ll|i will|i decided|start|take a|wait|decide|मैं.*(?:कर|रुक))/i.test(
      s,
    ),
  );
  const noDuration =
    /(?:no|without|cancel|remove) (?:the |a |my )?(?:break|timer)/i.test(text);
  const lossMatch = text.match(
    /(?:₹|rs\.?\s*|inr\s*)([\d,]+)|([\d,]+)\s*(?:rupees|रुपये)/i,
  );
  const isFourThousand =
    /(?:chaar|char|चार)\s*(?:hazaar|hazar|हजार|हज़ार)/i.test(text);
  return {
    ...previous,
    decision: decisionSentence || previous.decision || text,
    reason: reasonMatch?.[1] || reasonSentence || previous.reason || "",
    duration: noDuration
      ? ""
      : duration !== null
        ? String(duration)
        : previous.duration || "",
    loss: lossMatch
      ? String(Number((lossMatch[1] || lossMatch[2]).replaceAll(",", "")))
      : isFourThousand
        ? "4000"
        : previous.loss || "",
  };
}
export function validateDraft(draft) {
  if (!draft.transcript.trim()) return "Capture your words first.";
  if (!draft.decision.trim()) return "What have you decided?";
  if (!draft.reason.trim()) return "What made you decide that?";
  if (
    draft.duration !== "" &&
    (!Number.isFinite(Number(draft.duration)) ||
      Number(draft.duration) <= 0 ||
      Number(draft.duration) > 1440)
  )
    return "Use a break between 1 and 1,440 minutes, or leave it empty.";
  if (
    draft.loss !== "" &&
    (!Number.isFinite(Number(draft.loss)) || Number(draft.loss) < 0)
  )
    return "Enter a non-negative loss amount, or leave it empty.";
  return null;
}
export function confirmEntry(draft, now = new Date()) {
  const error = validateDraft(draft);
  if (error) throw new Error(error);
  const committedAt = draft.example ? DEMO_START : now.toISOString();
  return {
    ...draft,
    originalTranscript: draft.transcript,
    confirmedAt: now.toISOString(),
    committedAt,
    duration: draft.duration === "" ? null : Number(draft.duration),
    loss: draft.loss === "" ? null : Number(draft.loss),
    deadline: draft.duration
      ? new Date(
          Date.parse(committedAt) + Number(draft.duration) * 60000,
        ).toISOString()
      : null,
    clockAnchor: now.toISOString(),
    demoAdvanced: false,
    evidenceLoaded: false,
    reflections: [],
    revisions: [],
  };
}
export function demoNow(entry, wallNow = Date.now()) {
  if (!entry.example) return wallNow;
  if (entry.demoAdvanced)
    return Date.parse(
      entry.example === "arjun"
        ? "2026-11-10T04:38:00Z"
        : "2026-11-24T04:32:00Z",
    );
  return (
    Date.parse(entry.committedAt) +
    Math.max(0, wallNow - Date.parse(entry.clockAnchor))
  );
}
export function compareBreak(entry) {
  if (!entry.evidenceLoaded) return { kind: "missing" };
  if (!entry.duration) return { kind: "no-plan" };
  const waited =
    (Date.parse("2026-11-10T04:35:00Z") - Date.parse(entry.committedAt)) /
    60000;
  return {
    kind: "comparison",
    waited,
    early: Math.max(0, entry.duration - waited),
    planned: entry.duration,
  };
}
export function appendReflection(entry, reflection) {
  if (entry.reflections.some((r) => r.id === reflection.id)) return entry;
  return { ...entry, reflections: [...entry.reflections, reflection] };
}
export function reviseEntry(entry, decision, reason, now = new Date()) {
  return {
    ...entry,
    revisions: [
      ...entry.revisions,
      { id: crypto.randomUUID(), decision, reason, at: now.toISOString() },
    ],
  };
}
export function dateKey(entry) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: entry.example ? "Asia/Kolkata" : undefined,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(entry.committedAt));
}
export function formatDate(value, example = false) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: example ? "Asia/Kolkata" : undefined,
  }).format(new Date(value));
}
