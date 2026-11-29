import React, { useEffect, useRef, useState } from "react";
import {
  Mic,
  Square,
  ArrowUp,
  ArrowUpRight,
  ArrowLeft,
  Plus,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  List,
  Volume2,
  X,
  ImagePlus,
  Loader2,
  ShieldCheck,
  RotateCcw,
  Trash2,
  Clock3,
  Headphones,
} from "lucide-react";
import {
  EXAMPLES,
  DEMO_START,
  newDraft,
  extract,
  command,
  validateDraft,
  confirmEntry,
  compareBreak,
  appendReflection,
  reviseEntry,
  dateKey,
  formatDate,
  demoNow,
} from "./domain.js";
import {
  listEntries,
  saveOnce,
  writeEntry,
  writeDraft,
  readDraft,
  clearDraft,
  removeEntry,
  resetAll,
} from "./storage.js";
import { useRecorder } from "./useRecorder.js";
import { COPY } from "./i18n.js";
import {AssetPicker, ChartContext} from "./features/asset-context/AssetContext.jsx";
import {matchesEntry} from "./features/asset-context/assets.js";
import DecisionWeek from "./features/decision-calendar/DecisionWeek.jsx";
const Icon = ({ icon: Component, ...props }) => (
  <Component size={20} strokeWidth={1.7} aria-hidden="true" {...props} />
);
function Photo({ item, onRemove }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const u = URL.createObjectURL(item.blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [item.blob]);
  return (
    <figure className="photo">
      <a href={url} target="_blank" rel="noreferrer">
        <img src={url} alt={item.name} />
      </a>
      <figcaption>{item.name}</figcaption>
      {onRemove && (
        <button
          className="icon-button"
          aria-label={`Remove ${item.name}`}
          onClick={onRemove}
        >
          <Icon icon={X} />
        </button>
      )}
    </figure>
  );
}
export default function App() {
  const [locale, setLocale] = useState("en"),
    [language, setLanguage] = useState("auto");
  const t = COPY[locale];
  const [homeAsset,setHomeAsset]=useState(null), [journalQuery,setJournalQuery]=useState("");
  const recordingTarget=useRef(null);
  const [view, setView] = useState("home"),
    [phase, setPhase] = useState("ready");
  const [draft, setDraft] = useState(null),
    [entries, setEntries] = useState([]),
    [entry, setEntry] = useState(null);
  const [resume, setResume] = useState(null),
    [input, setInput] = useState(""),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const [reflection, setReflection] = useState(null),
    [editing, setEditing] = useState(false),
    [revision, setRevision] = useState(null);
  const [privacy, setPrivacy] = useState(false),
    [speaking, setSpeaking] = useState(false),
    [busy, setBusy] = useState(false);
  const [journalMode, setJournalMode] = useState(() =>
    matchMedia("(min-width:900px)").matches ? "calendar" : "list",
  );
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7)),
    [day, setDay] = useState("");
  const [now, setNow] = useState(Date.now()),
    [ready, setReady] = useState(null);
  const lock = useRef(false),
    fileRef = useRef(null),
    inputRef = useRef(null);
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  useEffect(() => {
    if (!privacy) return;
    const previous = document.activeElement;
    const dialog = document.querySelector('[aria-labelledby="privacy-title"]');
    const buttons = [...dialog.querySelectorAll('button')];
    buttons[0]?.focus();
    const handle = (event) => {
      if (event.key === "Escape") setPrivacy(false);
      if (event.key !== "Tab") return;
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", handle);
    return () => { document.removeEventListener("keydown", handle); previous?.focus(); };
  }, [privacy]);
  useEffect(() => {
    Promise.all([listEntries(), readDraft()])
      .then(([all, d]) => {
        setEntries(all);
        setResume(d?.value || null);
      })
      .catch(() =>
        setError(
          "Browser storage is unavailable. Enable site storage before saving.",
        ),
      );
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    let live = true;
    const poll = () =>
      fetch("/voicedecisionjournal/api/ready")
        .then((r) => r.json())
        .then((r) => live && setReady(r.ready))
        .catch(() => live && setReady(false));
    poll();
    const id = setInterval(poll, 15000);
    return () => {
      live = false;
      clearInterval(id);
    };
  }, []);
  useEffect(() => {
    if (!draft) return;
    const id = setTimeout(
      () =>
        writeDraft(draft).catch(() =>
          setError(
            "Could not autosave this draft. Keep this page open and retry saving.",
          ),
        ),
      300,
    );
    return () => clearTimeout(id);
  }, [draft]);
  useEffect(() => {
    window.scrollTo(0, 0);
    window.speechSynthesis?.cancel();
    setSpeaking(false);
    setError("");
    setNotice("");
  }, [view]);
  function start(example = null, previous = null) {
    recordingTarget.current=null;
    setDraft({...newDraft(example), asset:previous ? previous.asset || null : (!example ? homeAsset : null), previousEntryId:previous?.id || null});
    setInput("");
    setReflection(null);
    setPhase("ready");
    setView("capture");
    setError("");
    setNotice("");
  }
  async function navigateHome() {
    setView("home");
    setResume(draft);
    setEntry(null);
    setReflection(null);
    setEditing(false);
  }
  async function openJournal() {
    setEntries(await listEntries());
    setDay("");
    setJournalQuery("");
    setView("journal");
  }
  function openEntry(e) {
    window.scrollTo(0, 0);
    setNotice("");
    setEntry(e);
    setReflection(null);
    setEditing(false);
    setInput("");
    setView("entry");
    setPhase("saved");
  }
  async function persist(e) {
    await writeEntry(e);
    setEntry(e);
    setEntries((all) => [...all.filter((x) => x.id !== e.id), e]);
  }
  async function save() {
    if (lock.current || !draft) return;
    const problem = validateDraft(draft);
    if (problem) {
      setError(problem);
      return;
    }
    lock.current = true;
    setBusy(true);
    setPhase("saving");
    try {
      const e = await saveOnce(confirmEntry(draft));
      setDraft(null);
      setResume(null);
      setEntries((all) => [...all.filter((x) => x.id !== e.id), e]);
      openEntry(e);
    } catch {
      setError(
        "Could not save on this browser. Your draft is still here. Check storage space and try Save again.",
      );
      setPhase("confirming");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function saveReflection() {
    if (lock.current || !reflection?.text.trim()) return;
    lock.current = true;
    setBusy(true);
    try {
      await persist(
        appendReflection(entry, {
          ...reflection,
          at: new Date().toISOString(),
        }),
      );
      setReflection(null);
      setNotice("Reflection saved. Your original words have not changed.");
    } catch {
      setError("Could not save your reflection. It is still here; try again.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function loadEvidence() {
    await persist({ ...entry, evidenceLoaded: true, demoAdvanced: true });
    setNotice("Fictional trade records loaded. Your comparison is below.");
  }
  async function receive(raw) {
    const text = raw.trim();
    if (!text || lock.current) return;
    setError("");
    setNotice("");
    setInput("");
    const action = command(text);
    if (view === "capture") {
      if (action === "save" && phase === "confirming") {
        await save();
        return;
      }
      if (action === "save") {
        setError("Capture your decision and reason before saving.");
        return;
      }
      setDraft((d) => {
        const history = [
          ...(d.history || []),
          { id: crypto.randomUUID(), text },
        ];
        // Only the missing reason is filled when a partial decision was already captured.
        const updated =
          phase === "confirming" && d.decision && !d.reason
            ? { ...d, reason: text }
            : extract(text, d);
        return {
          ...updated,
          transcript: d.transcript ? `${d.transcript}\n${text}` : text,
          history,
        };
      });
      setPhase("confirming");
      return;
    }
    if (view === "entry") {
      if (action === "save" && reflection) {
        await saveReflection();
        return;
      }
      if (action === "save") {
        setNotice("This decision is already saved.");
        return;
      }
      if (action === "trades" && entry.example === "arjun") {
        await loadEvidence();
        return;
      }
      if (action === "results" && entry.example === "meera") {
        await persist({ ...entry, demoAdvanced: true });
        setNotice(
          "Fictional results day: 24 November 2026. Your original reason is below.",
        );
        return;
      }
      if (action === "recall") {
        setNotice(entry.originalTranscript);
        return;
      }
      if (action === "compare") {
        const c = compareBreak(entry);
        setNotice(
          c.kind === "missing"
            ? "I have your intention. Load the sample trades to check entry timing."
            : c.kind === "no-plan"
              ? "No break duration was confirmed, so I cannot compare the timing."
              : `You waited ${c.waited} minutes. ${c.early ? `You entered ${c.early} minutes early.` : "You completed your planned break."}`,
        );
        return;
      }
      setReflection((r) => ({
        id: r?.id || crypto.randomUUID(),
        text: r ? `${r.text}\n${text}` : text,
      }));
    }
  }
  const audio = useRecorder(
    (text) => {
      const target=recordingTarget.current;
      recordingTarget.current=null;
      if (target && view === "capture") {
        setDraft(d=>({...d,[target]:text,transcript: d.transcript ? `${d.transcript}\nCorrection (${target}): ${text}` : text,
          history:[...(d.history || []),{id:crypto.randomUUID(),text}]}));
        setPhase("confirming");setError("");setNotice(`Updated ${target}. Check it before saving.`);
        return;
      }
      void receive(text).catch(() =>
        setError("That action could not be saved. Please try again."),
      );
    },
    setError,
    language,
  );
  const audioBusy = audio.status !== "idle";
  function recordField(target) { recordingTarget.current=target;setError("");void audio.start(); }
  function showCalendar(key, dayOnly=false) {
    setJournalQuery("");setMonth(key.slice(0,7));setDay(dayOnly?key:"");setJournalMode("calendar");setView("journal");
  }
  function speak(text) {
    if (!("speechSynthesis" in window)) {
      setError("Read aloud is not available in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    if (speaking) {
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = locale === "hi" ? "hi-IN" : "en-IN";
    u.onend = u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  }
  async function attach(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    for (const file of files) {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 5 * 1024 * 1024
      ) {
        setError("Choose a JPEG, PNG or WebP photo under 5 MB.");
        continue;
      }
      setDraft((d) => {
        if (d.attachments.length >= 3) {
          setError("You can add up to three photos to a decision.");
          return d;
        }
        return {
          ...d,
          attachments: [
            ...d.attachments,
            { id: crypto.randomUUID(), name: file.name, blob: file },
          ],
        };
      });
    }
  }
  const selected = entry && compareBreak(entry);
  const remaining = entry?.deadline
    ? Math.max(
        0,
        Math.ceil((Date.parse(entry.deadline) - demoNow(entry, now)) / 1000),
      )
    : 0;
  const sorted = [...entries].sort((a, b) =>
    b.committedAt.localeCompare(a.committedAt),
  );
  const displayed = sorted.filter((e) => (!day || dateKey(e) === day) && matchesEntry(e,journalQuery));
  const previousDecision = draft?.previousEntryId ? entries.find(e=>e.id===draft.previousEntryId) : null;
  const savedPrevious = entry?.previousEntryId ? entries.find(e=>e.id===entry.previousEntryId) : null;
  const changeMonth = (n) => {
    const [y, m] = month.split("-").map(Number);
    setMonth(new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7));
    setDay("");
  };
  const recordingLabel =
    audio.status === "recording"
      ? `${recordingTarget.current ? `Recording ${recordingTarget.current}` : locale === "hi" ? "सुन रहे हैं" : "Listening"} · ${secondsLabel(audio.seconds)} / 1:00`
      : audio.status === "transcribing"
        ? t.waiting
        : audio.status === "requesting"
          ? "Allow microphone access to begin."
          : t.speak;
  return (
    <div className="app-shell">
      <header className="header">
        <button
          className="brand"
          onClick={navigateHome}
          disabled={audioBusy || busy}
        >
          <span className="brand-mark">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span>
            Voice<span className="brand-light">DecisionJournal</span>
            <small>REMEMBER WHY YOU DECIDED</small>
          </span>
        </button>
        <nav>
          <button
            aria-label={t.journal}
            className={view === "journal" ? "nav active" : "nav"}
            onClick={() =>
              void openJournal().catch(() =>
                setError("Could not open the journal."),
              )
            }
            disabled={audioBusy || busy}
          >
            <Icon icon={BookOpen} />
            <span>{t.journal}</span>
            {entries.length > 0 && <b>{entries.length}</b>}
          </button>
          <select
            aria-label="Interface language"
            value={locale}
            onChange={(e) => setLocale(e.target.value)}
          >
            <option value="en">EN</option>
            <option value="hi">हिन्दी</option>
          </select>
        </nav>
      </header>
      <main className={view === "home" ? "main home" : "main"}>
        {view === "home" && (
          <>
            <div className="eyebrow">
              <span className="live-dot" /> A LITTLE SPACE BEFORE THE OUTCOME
            </div>
            <section className="hero">
              <div>
                <h1>{t.title}</h1>
                <p className="lead">{t.subtitle}</p>
                <AssetPicker asset={homeAsset} onChange={setHomeAsset} locale={locale} allowChart={false}/>
                <button
                  className="primary big"
                  onClick={() => {
                    start();
                    void audio.start();
                  }}
                >
                  <Icon icon={Mic} />
                  {t.record}
                  <Icon icon={ArrowUpRight} />
                </button>
                <button className="text-button" onClick={() => start()}>
                  {t.type}
                  <span aria-hidden="true">→</span>
                </button>
                <div className="hero-notes">
                  <span>
                    <Icon icon={ShieldCheck} size={16} />
                    No account needed
                  </span>
                  <span>English · हिन्दी · తెలుగు*</span>
                </div>
              </div>
              <div className="editorial">
                <span className="editorial-label">
                  A NOTE TO YOUR FUTURE SELF
                </span>
                <div className="quote-mark">“</div>
                <p>
                  The price is tempting.
                  <br />
                  But I want to see
                  <br />
                  <em>why it makes sense.</em>
                </p>
                <div className="editorial-foot">
                  <span className="mini-wave">▂ ▅ ▇ ▃ ▆ ▂</span>
                  <span>YOUR WORDS. BEFORE YOU KNOW.</span>
                </div>
              </div>
            </section>
            {resume && (
              <div className="resume">
                <div>
                  <strong>You have an unfinished decision</strong>
                  <p>Your words and photos are still here.</p>
                </div>
                <button
                  className="secondary"
                  onClick={() => {
                    setDraft(resume);
                    setPhase(resume.transcript ? "confirming" : "ready");
                    setView("capture");
                  }}
                >
                  {t.resume}
                  <Icon icon={ArrowUpRight} />
                </button>
                <button
                  className="text-button"
                  onClick={() => {
                    void clearDraft()
                      .then(() => {
                        setResume(null);
                        setDraft(null);
                      })
                      .catch(() => setError("Could not discard the draft."));
                  }}
                >
                  {t.discard}
                </button>
              </div>
            )}
            {sorted.length > 0 && <section className="return-section">
              <span className="eyebrow">BEFORE YOUR NEXT DECISION</span>
              <h2>See what you believed last time.</h2>
              <p>New information? A new trade? Record what changed before you act.</p>
              <div className="return-cards">{sorted.slice(0,2).map(e=><article className="return-card" key={e.id}>
                <small>{e.asset?.symbol || e.asset?.name || (e.example?`${EXAMPLES[e.example].name} · fictional example`:'Your decision')} · {formatDate(e.committedAt,!!e.example)}</small>
                <h3>{e.decision}</h3><p>{e.checkIn ? `Check in: ${e.checkIn}` : 'When you decide again, keep the reason before the outcome.'}</p>
                <div className="actions"><button className="text-button" onClick={()=>openEntry(e)}>Revisit reason</button><button className="secondary" onClick={()=>start(null,e)}>Record next decision</button></div>
              </article>)}</div>
            </section>}
            <section className="examples">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">TWO MOMENTS. ONE JOURNAL.</span>
                  <h2>Try a story, then make it yours.</h2>
                </div>
                <span className="muted">
                  Fictional examples · no financial advice
                </span>
              </div>
              <div className="example-grid">
                {Object.entries(EXAMPLES).map(([key, item]) => (
                  <button
                    className={`example-card ${key}`}
                    key={key}
                    onClick={() => start(key)}
                  >
                    <span className="example-top">
                      <span className="avatar">{item.name[0]}</span>
                      <span>
                        {item.name}
                        <small>
                          {key === "arjun"
                            ? "PROP TRADER · HYDERABAD"
                            : "INVESTOR · PUNE"}
                        </small>
                      </span>
                      <Icon icon={ArrowUpRight} />
                    </span>
                    <h3>{item.title}</h3>
                    <p>
                      {key === "arjun"
                        ? "“I want to win it back. Start a ten-minute break.”"
                        : "“I’ll wait for the results. I want to see whether sales recover.”"}
                    </p>
                    <span className="example-link">
                      Try {item.name}’s example <span>→</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
            <div className="principles">
              <span>
                <b>01</b> Speak the decision
              </span>
              <span>
                <b>02</b> Keep your reason
              </span>
              <span>
                <b>03</b> Return with perspective
              </span>
            </div>
          </>
        )}
        {view === "capture" && draft && (
          <div className="capture-wrap">
            <div className="page-top">
              <button
                className="text-button"
                disabled={audioBusy || busy}
                onClick={navigateHome}
              >
                <Icon icon={ArrowLeft} />
                {t.back}
              </button>
              <span className="eyebrow">
                {draft.example
                  ? `${t.example} · ${EXAMPLES[draft.example].name}`
                  : "YOUR NEXT DECISION"}
              </span>
              <span className="step">
                {phase === "confirming" ? "02 / CHECK" : "01 / CAPTURE"}
              </span>
            </div>
            <div className="capture-heading">
              <h1>{phase === "confirming" ? t.confirm : t.capture}</h1>
              <p>
                {phase === "confirming"
                  ? "Check the details. Say “save it”, or tell me what to change."
                  : t.speak}
              </p>
            </div>
            {previousDecision && <aside className="previous-reason">
              <span className="eyebrow">LAST TIME · {formatDate(previousDecision.committedAt,!!previousDecision.example)}</span>
              <p>“{previousDecision.reason}”</p><small>What has changed? This new decision will not overwrite your earlier words.</small>
            </aside>}
            {phase === "confirming" ? <details className="confirmation-context"><summary>{draft.asset?.symbol || draft.asset?.name || "Company or instrument"} · optional context</summary><AssetPicker asset={draft.asset} locale={locale} disabled={busy||audioBusy} onChange={asset=>setDraft(d=>({...d,asset}))}/></details> : <AssetPicker asset={draft.asset} locale={locale} disabled={busy||audioBusy} onChange={asset=>setDraft(d=>({...d,asset}))}/>}
            {draft.example && phase !== "confirming" && (
              <aside className="example-prompt">
                <span className="eyebrow">
                  TRY SAYING THIS — OR USE YOUR OWN WORDS
                </span>
                <p>“{EXAMPLES[draft.example].quote}”</p>
                <small>
                  {EXAMPLES[draft.example].help} Demo starts 10 Nov 2026, 10:02
                  IST.
                </small>
              </aside>
            )}
            {phase === "confirming" ? (
              <section className="paper confirmation">
                <div className="card-kicker">
                  <span className="round-icon">
                    <Icon icon={Headphones} />
                  </span>
                  <div>
                    <strong>{t.check}</strong>
                    <small>Speech can be misheard. Edit a field or record it again before saving.</small>
                  </div>
                </div>
                <div className="field-heading"><label htmlFor="confirmed-decision">{t.decision}</label><button className="text-button field-record" disabled={busy||audioBusy} onClick={()=>recordField("decision")}><Icon icon={Mic}/> Record decision again</button></div>
                  <textarea
                    id="confirmed-decision"
                    aria-label={t.decision}
                    rows={2}
                    value={draft.decision}
                    onChange={(e) =>
                      setDraft({ ...draft, decision: e.target.value })
                    }
                  />

                <div className="field-heading"><label htmlFor="confirmed-reason">{t.reason}</label><button className="text-button field-record" disabled={busy||audioBusy} onClick={()=>recordField("reason")}><Icon icon={Mic}/> {draft.reason?"Record reason again":"Speak your reason"}</button></div>
                  <textarea
                    id="confirmed-reason"
                    aria-label={t.reason}
                    rows={2}
                    placeholder={t.required}
                    value={draft.reason}
                    onChange={(e) =>
                      setDraft({ ...draft, reason: e.target.value })
                    }
                  />

                {!draft.reason && (
                  <p className="inline-prompt">
                    {t.required} Speak or type your reason below.
                  </p>
                )}
                <Photos
                  items={draft.attachments}
                  remove={(id) =>
                    setDraft({
                      ...draft,
                      attachments: draft.attachments.filter((a) => a.id !== id),
                    })
                  }
                />
                <button
                  className="primary save"
                  disabled={busy || audioBusy || !!validateDraft(draft)}
                  aria-describedby="save-requirements"
                  onClick={() => void save()}
                >
                  <Icon icon={busy ? Loader2 : Check} />
                  {busy ? "Saving…" : t.save}
                </button>
                <small id="save-requirements" className="save-requirements">{validateDraft(draft) || "Save once. Return to these words when you decide again."}</small>
                <details className="check-in-field">
                  <summary>A reason to return · optional</summary>
                  <label>When will you revisit this?
                    <input value={draft.checkIn || ""} maxLength={200} placeholder="After quarterly results, before my next trade…" onChange={e=>setDraft(d=>({...d,checkIn:e.target.value}))}/>
                  </label><small>Saved as a personal cue. This prototype does not send reminders.</small>
                </details>
                <details
                  className="optional"
                  open={!!draft.duration || !!draft.loss}
                >
                  <summary>Optional details · a pause or amount</summary>
                  <div className="field-grid">
                    <label>
                      {t.commitment}
                      <input
                        type="number"
                        min="1"
                        max="1440"
                        value={draft.duration}
                        onChange={(e) =>
                          setDraft({ ...draft, duration: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      {t.loss}
                      <input
                        type="number"
                        min="0"
                        value={draft.loss}
                        onChange={(e) =>
                          setDraft({ ...draft, loss: e.target.value })
                        }
                      />
                    </label>
                  </div>
                  {draft.duration && (
                    <p className="muted">
                      {draft.example
                        ? `Demo break ends at ${new Date(Date.parse(DEMO_START) + Number(draft.duration) * 60000).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" })} IST.`
                        : "Your break begins when you confirm and save."}
                    </p>
                  )}
                </details>
                <details>
                  <summary>{t.words}</summary>
                  <textarea
                    aria-label="Original transcript"
                    rows={4}
                    value={draft.transcript}
                    onChange={(e) =>
                      setDraft({ ...draft, transcript: e.target.value })
                    }
                  />
                  <button
                    className="text-button"
                    onClick={() => speak(draft.transcript)}
                  >
                    <Icon icon={Volume2} />
                    {speaking ? t.stopRead : t.read}
                  </button>
                </details>

              </section>
            ) : (
              <section className="capture-empty">
                <span
                  className={`voice-orb ${audio.status === "recording" ? "recording" : ""}`}
                >
                  <Icon icon={Mic} size={36} />
                </span>
                <h2>
                  {audio.status === "recording"
                    ? "Go ahead. We’re listening."
                    : "A few words are enough."}
                </h2>
                <p>“I’m deciding to… because…”</p>
                <Photos
                  items={draft.attachments}
                  remove={(id) =>
                    setDraft({
                      ...draft,
                      attachments: draft.attachments.filter((a) => a.id !== id),
                    })
                  }
                />
              </section>
            )}
            {draft.history.length > 1 && (
              <details className="history">
                <summary>
                  Earlier interactions ({draft.history.length - 1})
                </summary>
                {draft.history.slice(0, -1).map((h) => (
                  <p key={h.id}>{h.text}</p>
                ))}
              </details>
            )}
          </div>
        )}
        {view === "entry" && entry && (
          <div className="entry-wrap">
            <div className="page-top">
              <button
                className="text-button"
                disabled={audioBusy || busy}
                onClick={() => void openJournal()}
              >
                <Icon icon={ArrowLeft} />
                {t.journal}
              </button>
              <span className="eyebrow">
                {entry.example
                  ? `${t.example} · ${EXAMPLES[entry.example].name}`
                  : "YOUR DECISION"}
              </span>
              <button
                className="text-button"
                disabled={audioBusy || busy}
                onClick={() => start()}
              >
                <Icon icon={Plus} />
                {t.new}
              </button>
            </div>
            <div className="saved-heading">
              <span className="saved-check">
                <Icon icon={Check} />
              </span>
              <div>
                <h1>{t.saved}</h1>
                <p>
                  {formatDate(entry.committedAt, !!entry.example)}
                  {entry.example ? " IST · simulated date" : ""}
                </p>
              </div>
            </div>
            <DecisionWeek entry={entry} entries={entries} onDay={key=>showCalendar(key,true)} onMonth={key=>showCalendar(key)}/>
            <section className="paper original">
              {entry.asset && <div className="entry-asset"><strong>{entry.asset.symbol || entry.asset.name}</strong><span>{entry.asset.symbol?entry.asset.name:''} {entry.asset.exchange?`· ${entry.asset.exchange}`:'· Personal label'}</span></div>}
              <span className="eyebrow">01 · {t.then}</span>
              <h2>{entry.decision}</h2>
              <p className="reason">
                <span>{t.savedReason}</span>
                {entry.reason}
              </p>
              {entry.checkIn && <div className="check-in-cue"><strong>Your next check-in</strong><p>{entry.checkIn}</p></div>}
              {savedPrevious && <aside className="previous-reason"><span className="eyebrow">YOUR EARLIER REASON</span><p>“{savedPrevious.reason}”</p><button className="text-button" disabled={busy||audioBusy} onClick={()=>openEntry(savedPrevious)}>Open earlier decision</button></aside>}
              <div className="next-decision"><p>Before you act again, record what has changed.</p><button className="secondary" disabled={busy||audioBusy} onClick={()=>start(null,entry)}>Record next decision</button></div>
              {entry.asset && <ChartContext key={entry.id} asset={entry.asset}/>}
              <details>
                <summary>{t.quote}</summary>
                <blockquote>{entry.originalTranscript}</blockquote>
                <button
                  className="text-button"
                  onClick={() => speak(entry.originalTranscript)}
                >
                  <Icon icon={Volume2} />
                  {speaking ? t.stopRead : t.read}
                </button>
              </details>
              <Photos items={entry.attachments} />
              {entry.deadline && (
                <div className="timer">
                  <Icon icon={Clock3} />
                  <div>
                    <strong>
                      {remaining ? secondsLabel(remaining) : "Break complete"}
                    </strong>
                    <small>
                      {entry.duration}-minute commitment ·{" "}
                      {entry.example ? "demo clock" : "starts at confirmation"}.
                      Not a background alarm.
                    </small>
                  </div>
                </div>
              )}
              {entry.revisions.map((r) => (
                <div className="revision" key={r.id}>
                  <small>Later correction · {formatDate(r.at)}</small>
                  <p>{r.decision}</p>
                  <p>{r.reason}</p>
                </div>
              ))}
              <button
                className="text-button subtle"
                disabled={audioBusy || busy}
                onClick={() => {
                  setEditing(!editing);
                  setRevision({
                    decision: entry.decision,
                    reason: entry.reason,
                  });
                }}
              >
                Add a correction
              </button>
              {editing && revision && (
                <div className="revision">
                  <p>Keep the original. Add a dated correction.</p>
                  <label>
                    Decision
                    <textarea
                      value={revision.decision}
                      onChange={(e) =>
                        setRevision({ ...revision, decision: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Reason
                    <textarea
                      value={revision.reason}
                      onChange={(e) =>
                        setRevision({ ...revision, reason: e.target.value })
                      }
                    />
                  </label>
                  <button
                    className="secondary"
                    disabled={
                      busy ||
                      !revision.decision.trim() ||
                      !revision.reason.trim()
                    }
                    onClick={async () => {
                      setBusy(true);
                      try {
                        await persist(
                          reviseEntry(
                            entry,
                            revision.decision,
                            revision.reason,
                          ),
                        );
                        setEditing(false);
                      } catch {
                        setError("Could not save the correction. Try again.");
                      } finally {
                        setBusy(false);
                      }
                    }}
                  >
                    Save correction
                  </button>
                </div>
              )}
            </section>
            <section className="paper outcome">
              <span className="eyebrow">02 · {t.happened}</span>
              <h2>{t.next}</h2>
              {entry.example === "arjun" && !entry.evidenceLoaded && (
                <>
                  <p>
                    We have your intention. Load the fictional trades to check
                    the timing.
                  </p>
                  <button
                    className="secondary"
                    disabled={busy || audioBusy}
                    onClick={() =>
                      void loadEvidence().catch(() =>
                        setError("Could not load sample trades. Try again."),
                      )
                    }
                  >
                    Review sample trades
                    <Icon icon={ArrowUpRight} />
                  </button>
                </>
              )}
              {entry.example === "arjun" && entry.evidenceLoaded && (
                <>
                  <div className="comparison">
                    <div>
                      <small>YOU PLANNED</small>
                      <strong>
                        {entry.duration ?? "—"}
                        <span>min</span>
                      </strong>
                    </div>
                    <div>
                      <small>YOU WAITED</small>
                      <strong>
                        3<span>min</span>
                      </strong>
                    </div>
                    <div className="highlight">
                      <small>
                        {selected.early ? "EARLY BY" : "COMPARISON"}
                      </small>
                      <strong>
                        {selected.kind === "comparison"
                          ? selected.early || "✓"
                          : "—"}
                        {selected.early > 0 && <span>min</span>}
                      </strong>
                    </div>
                  </div>
                  <p>
                    {selected.kind === "no-plan"
                      ? "No break duration was confirmed. Timing cannot be graded against a plan."
                      : selected.early
                        ? `The next trade opened at 10:05, ${selected.early} minutes before your planned break ended.`
                        : "The next trade opened after your planned break was complete."}
                  </p>
                  <details>
                    <summary>See fictional trade evidence & limits</summary>
                    <p>
                      First trade: closed 10:02, −₹4,000. Second trade: opened
                      10:05, closed 10:08, −₹1,200. All times IST, 10 Nov 2026.
                    </p>
                    <p>
                      Fictional rule: cumulative closed losses above ₹5,000
                      disqualify this example account. ₹5,200 exceeds that limit
                      by ₹200. This simplified example does not verify any real
                      prop firm’s rules, equity or eligibility.
                    </p>
                  </details>
                </>
              )}
              {entry.example === "meera" && !entry.demoAdvanced && (
                <>
                  <p>
                    Your reason is saved before the result. Revisit it when the
                    quarterly results arrive.
                  </p>
                  <button
                    className="secondary"
                    disabled={busy || audioBusy}
                    onClick={() =>
                      void persist({ ...entry, demoAdvanced: true }).catch(() =>
                        setError("Could not advance the example. Try again."),
                      )
                    }
                  >
                    Jump to results day
                    <Icon icon={ArrowUpRight} />
                  </button>
                </>
              )}
              {entry.example === "meera" && entry.demoAdvanced && (
                <>
                  <span className="date-pill">
                    24 November 2026 · fictional results day
                  </span>
                  <p className="recall">“{entry.originalTranscript}”</p>
                  <p>What did you find when you checked sales?</p>
                </>
              )}
              {!entry.example && (
                <p>
                  When you know what happened, add your own reflection below. We
                  won’t infer an outcome from your decision.
                </p>
              )}
            </section>
            <section className="paper reflections">
              <span className="eyebrow">03 · {t.notice}</span>
              {entry.reflections.map((r) => (
                <div className="reflection" key={r.id}>
                  <small>{formatDate(r.at)}</small>
                  <p>{r.text}</p>
                </div>
              ))}
              {!entry.reflections.length && !reflection && (
                <p>
                  Your later perspective belongs beside your original reason.
                </p>
              )}
              {reflection ? (
                <>
                  <label>
                    Check your reflection
                    <textarea
                      aria-label="Reflection"
                      rows={3}
                      value={reflection.text}
                      onChange={(e) =>
                        setReflection({ ...reflection, text: e.target.value })
                      }
                    />
                  </label>
                  <div className="actions">
                    <button
                      className="primary"
                      disabled={busy || audioBusy || !reflection.text.trim()}
                      onClick={() => void saveReflection()}
                    >
                      <Icon icon={Check} />
                      {t.saveReflection}
                    </button>
                    <button
                      className="text-button"
                      onClick={() => setReflection(null)}
                    >
                      {t.cancel}
                    </button>
                  </div>
                  <small>
                    Say “save it” to confirm. Your original decision stays
                    unchanged.
                  </small>
                </>
              ) : (
                <button
                  className="secondary"
                  onClick={() => {
                    setReflection({ id: crypto.randomUUID(), text: "" });
                    inputRef.current?.focus();
                  }}
                >
                  <Icon icon={Plus} />
                  {t.reflect}
                </button>
              )}
            </section>
            <button
              className="text-button danger"
              disabled={busy || audioBusy}
              onClick={() => {
                if (
                  window.confirm(
                    "Delete this entry and its photos from this browser?",
                  )
                )
                  void removeEntry(entry.id)
                    .then(() => {
                      setEntries((all) => all.filter((e) => e.id !== entry.id));
                      setView("journal");
                    })
                    .catch(() => setError("Could not delete this entry."));
              }}
            >
              <Icon icon={Trash2} />
              Delete entry
            </button>
          </div>
        )}
        {view === "journal" && (
          <>
            <div className="journal-heading">
              <div>
                <span className="eyebrow">YOUR WORDS, OVER TIME</span>
                <h1>{t.journal}</h1>
                <p>{t.local}</p>
              </div>
              <button className="primary" onClick={() => start()}>
                <Icon icon={Plus} />
                {t.new}
              </button>
            </div>
            <label className="journal-search">Find a decision or company
              <input type="search" value={journalQuery} placeholder="Tesla, INFY, quarterly results…" onChange={e=>{setJournalQuery(e.target.value);setDay("");}}/>
            </label>
            <div className="journal-toolbar">
              <div className="segmented">
                <button
                  className={journalMode === "list" ? "selected" : ""}
                  onClick={() => {
                    setJournalMode("list");
                    setDay("");
                  }}
                >
                  <Icon icon={List} />
                  {t.list}
                </button>
                <button
                  className={journalMode === "calendar" ? "selected" : ""}
                  onClick={() => setJournalMode("calendar")}
                >
                  <Icon icon={CalendarDays} />
                  {t.calendar}
                </button>
              </div>
              <span className="muted">
                {entries.length}{" "}
                {entries.length === 1 ? "decision" : "decisions"}
              </span>
            </div>
            {journalMode === "calendar" && (
              <section className="calendar paper">
                <div className="calendar-top">
                  <button
                    className="icon-button"
                    aria-label="Previous month"
                    onClick={() => changeMonth(-1)}
                  >
                    <Icon icon={ChevronLeft} />
                  </button>
                  <h2>
                    {new Date(`${month}-15T12:00:00`).toLocaleDateString(
                      locale === "hi" ? "hi-IN" : "en-IN",
                      { month: "long", year: "numeric" },
                    )}
                  </h2>
                  <button
                    className="icon-button"
                    aria-label="Next month"
                    onClick={() => changeMonth(1)}
                  >
                    <Icon icon={ChevronRight} />
                  </button>
                </div>
                <div className="calendar-grid">
                  {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                    <span className="weekday" key={i}>
                      {d}
                    </span>
                  ))}
                  {Array.from(
                    {
                      length:
                        (new Date(`${month}-01T12:00:00`).getDay() + 6) % 7,
                    },
                    (_, i) => (
                      <span key={`blank${i}`} />
                    ),
                  )}
                  {Array.from(
                    {
                      length: new Date(
                        Number(month.slice(0, 4)),
                        Number(month.slice(5)),
                        0,
                      ).getDate(),
                    },
                    (_, i) => {
                      const key = `${month}-${String(i + 1).padStart(2, "0")}`;
                      const count = entries.filter(
                        (e) => dateKey(e) === key,
                      ).length;
                      return (
                        <button
                          key={key}
                          className={`${day === key ? "selected-day" : ""} ${count ? "has-entry" : ""}`}
                          aria-label={`${key}, ${count} decisions`}
                          onClick={() => setDay(day === key ? "" : key)}
                        >
                          <span>{i + 1}</span>
                          {count > 0 && (
                            <small>
                              {count}
                              <span className="desktop-only">
                                {" "}
                                {count === 1 ? "note" : "notes"}
                              </span>
                            </small>
                          )}
                        </button>
                      );
                    },
                  )}
                </div>
              </section>
            )}
            {day && (
              <button className="text-button" onClick={() => setDay("")}>
                Showing {day} · Clear filter <Icon icon={X} />
              </button>
            )}
            <div className="entry-list">
              {displayed.map((e) => (
                <button
                  className="journal-entry"
                  key={e.id}
                  onClick={() => openEntry(e)}
                >
                  <span className="entry-date">
                    {new Date(e.committedAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      timeZone: e.example ? "Asia/Kolkata" : undefined,
                    })}
                  </span>
                  <span className="entry-summary">
                    <small>
                      {e.example
                        ? `${EXAMPLES[e.example].name} · fictional example`
                        : "Your decision"}{" "}
                      · {e.reflections.length ? "Reflected" : "Saved"}
                    </small>
                    {e.asset && <span className="entry-asset-label">{e.asset.symbol || e.asset.name}{e.asset.exchange?` · ${e.asset.exchange}`:''}</span>}
                    <strong>{e.decision}</strong>
                    <span>{e.reason}</span>
                  </span>
                  <Icon icon={ArrowUpRight} />
                </button>
              ))}
            </div>
            {!displayed.length && (
              <div className="empty-journal">
                <Icon icon={BookOpen} size={36} />
                <h2>{journalQuery ? "No matching decisions" : day ? "No decisions on this day" : t.empty}</h2>
                <p>
                  {journalQuery ? "Try another company, ticker or phrase, or clear the search." : day
                    ? "Choose another day, or clear the filter."
                    : "Capture a decision today. Return when you have a little more perspective."}
                </p>
              </div>
            )}
          </>
        )}
        {notice && (
          <div className="notice" role="status">
            <Icon icon={Check} />
            <span>{notice}</span>
          </div>
        )}
        {error && (
          <div className="error" role="alert">
            <span>{error}</span>
            {audio.canRetry && (
              <button
                className="text-button"
                disabled={audioBusy}
                onClick={() => void audio.retry()}
              >
                <Icon icon={RotateCcw} />
                Retry transcription
              </button>
            )}
            <button
              className="icon-button"
              aria-label="Dismiss error"
              onClick={() => setError("")}
            >
              <Icon icon={X} />
            </button>
          </div>
        )}
      </main>
      {(view === "capture" || view === "entry") && (
        <footer className="composer-dock">
          <div className="composer-meta">
            <label>
              Speech{" "}
              <select
                aria-label="Speech language"
                value={language}
                disabled={audioBusy}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="auto">Auto / mixed</option>
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="te">తెలుగు · experimental</option>
              </select>
            </label>
            <span>
              {ready === false
                ? "Voice service starting or unavailable · typing works"
                : "Tap to speak · 60 sec max"}
            </span>
          </div>
          <form
            className="composer"
            onSubmit={(e) => {
              e.preventDefault();
              void receive(input).catch(() =>
                setError("Unable to complete that action. Try again."),
              );
            }}
          >
            {view === "capture" && (
              <>
                <button
                  type="button"
                  className="icon-button attach"
                  disabled={audioBusy || busy}
                  aria-label={t.photo}
                  onClick={() => fileRef.current?.click()}
                >
                  <Icon icon={Plus} />
                </button>
                <input
                  ref={fileRef}
                  hidden
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={attach}
                />
              </>
            )}
            <textarea
              ref={inputRef}
              aria-label="Message"
              placeholder={t.reply}
              rows={1}
              value={input}
              disabled={busy || audioBusy}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  void receive(input).catch(() =>
                    setError("Unable to complete that action."),
                  );
                }
              }}
            />
            <button
              type="button"
              className={`mic-button ${audio.status === "recording" ? "is-recording" : ""}`}
              aria-label={audio.status === "recording" ? t.stop : t.mic}
              disabled={
                busy || ["requesting", "transcribing"].includes(audio.status)
              }
              onClick={() =>
                audio.status === "recording" ? audio.stop() : (recordingTarget.current=null, void audio.start())
              }
            >
              <Icon
                icon={
                  audio.status === "recording"
                    ? Square
                    : audio.status === "transcribing"
                      ? Loader2
                      : Mic
                }
              />
            </button>
            {input.trim() && (
              <button
                type="submit"
                className="send-button"
                disabled={audioBusy || busy}
                aria-label={t.send}
              >
                <Icon icon={ArrowUp} />
              </button>
            )}
          </form>
          <div className="recorder-status" role="status">
            {recordingLabel}
          </div>
        </footer>
      )}
      <footer className="site-footer">
        <span>
          VoiceDecisionJournal <span className="footer-dot">·</span> {t.local}
        </span>
        <button className="text-button" onClick={() => setPrivacy(true)}>
          {t.privacy}
        </button>
      </footer>
      {privacy && (
        <div className="modal-backdrop" onClick={() => setPrivacy(false)}>
          <section
            className="modal paper"
            role="dialog"
            aria-modal="true"
            aria-labelledby="privacy-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="icon-button modal-close"
              aria-label="Close privacy"
              onClick={() => setPrivacy(false)}
            >
              <Icon icon={X} />
            </button>
            <h2 id="privacy-title">Your words belong to you.</h2>
            <p>
              Decisions and photos are stored only in this browser. Clearing
              site data removes them. There is no account or cross-device sync.
            </p>
            <p>
              Audio goes to this app’s transcription server and is deleted after
              processing. With local Docker, that server is on your computer.
              With a hosted version, audio leaves your device. Failed recordings
              stay in page memory only for retry.
            </p>
            <p>
              Charts load only when you choose View reference chart. That requests the selected symbol from TradingView, an external service. Your decision and transcript are not sent to the chart provider. Charts are not saved snapshots.
            </p>
            <p>
              Photos are saved as context only. We do not read their contents.
              Speech recognition can make mistakes: check names, numbers and
              negations before confirming.
            </p>
            <p>
              Telugu and mixed-language recognition are experimental until
              tested with your speech. Optional read-aloud uses your browser’s
              available voices.
            </p>
            <p>
              This prototype does not provide investment advice, execute trades,
              verify challenge eligibility or guarantee background alarms.
              Sample people, dates and trades are fictional.
            </p>
            <button
              className="text-button danger"
              onClick={() => {
                if (
                  window.confirm(
                    "Delete all local journal entries, photos and drafts?",
                  )
                )
                  void resetAll()
                    .then(() => {
                      setEntries([]);
                      setDraft(null);
                      setResume(null);
                      setPrivacy(false);
                      setView("home");
                    })
                    .catch(() => setError("Could not reset local data."));
              }}
            >
              Delete all local data
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
function Photos({ items = [], remove }) {
  return (
    items.length > 0 && (
      <div className="photos">
        {items.map((item) => (
          <Photo
            key={item.id}
            item={item}
            onRemove={remove ? () => remove(item.id) : undefined}
          />
        ))}
      </div>
    )
  );
}
function secondsLabel(n) {
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
}
