import { useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_TEMPLATES } from "./templates.js";
import { api } from "./api.js";
import Editor from "./components/Editor.jsx";
import HeroArt from "./components/HeroArt.jsx";

const STORAGE_KEY = "recruiter-mailer:v2";
const MAX_RESUME_MB = 3; // Vercel request limit is 4.5 MB; base64 adds ~33%
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DOMAIN_TYPOS = {
  "gamil.com": "gmail.com", "gmial.com": "gmail.com", "gmai.com": "gmail.com",
  "gmail.co": "gmail.com", "gmail.con": "gmail.com", "gnail.com": "gmail.com",
  "yaho.com": "yahoo.com", "yahoo.co": "yahoo.com", "hotmial.com": "hotmail.com",
  "outlok.com": "outlook.com",
};
const typoOf = (e) => DOMAIN_TYPOS[e.split("@")[1]?.toLowerCase()];

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}
function save(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable */
  }
}
const parseEmails = (text) => text.split(/[\s,;]+/).map((e) => e.trim()).filter(Boolean);

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1]);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

export default function App() {
  const saved = load();
  const [templates, setTemplates] = useState(saved?.templates ?? DEFAULT_TEMPLATES);
  // Always open on the Full Stack template (falls back to the first one if it was deleted)
  const [category, setCategory] = useState(() => {
    const t = saved?.templates ?? DEFAULT_TEMPLATES;
    return t.fullstack ? "fullstack" : Object.keys(t)[0];
  });
  const [senderName, setSenderName] = useState(saved?.senderName ?? "");
  const [senderEmail, setSenderEmail] = useState(saved?.senderEmail ?? "");
  const [appPassword, setAppPassword] = useState(""); // never stored
  const [recipientsText, setRecipientsText] = useState("");
  const [cc, setCc] = useState("");
  const [sendSeparately, setSendSeparately] = useState(saved?.sendSeparately ?? true);
  const [resume, setResume] = useState(null);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);
  const resultRef = useRef(null);

  const current = templates[category] ?? Object.values(templates)[0];

  useEffect(() => {
    save({ templates, category, senderName, senderEmail, sendSeparately });
  }, [templates, category, senderName, senderEmail, sendSeparately]);

  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [result]);

  const recipients = useMemo(() => parseEmails(recipientsText), [recipientsText]);
  const ccList = useMemo(() => parseEmails(cc), [cc]);
  const invalid = [...recipients, ...ccList].filter((e) => !EMAIL_RE.test(e));

  const updateTemplate = (field, value) =>
    setTemplates((t) => ({ ...t, [category]: { ...t[category], [field]: value } }));

  function addTemplate() {
    const name = window.prompt("Name for the new template (e.g. Spring Boot Developer):");
    if (!name) return;
    const key = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || `t${Date.now()}`;
    setTemplates((t) => ({
      ...t,
      [key]: { label: name, subject: `Application for ${name} Position`, body: current.body },
    }));
    setCategory(key);
  }
  function deleteTemplate() {
    if (Object.keys(templates).length <= 1) return;
    if (!window.confirm(`Delete template "${current.label}"?`)) return;
    const { [category]: _removed, ...rest } = templates;
    setTemplates(rest);
    setCategory(Object.keys(rest)[0]);
  }

  function onResume(e) {
    const f = e.target.files?.[0];
    if (!f) return setResume(null);
    if (f.size > MAX_RESUME_MB * 1024 * 1024) {
      window.alert(`Resume must be under ${MAX_RESUME_MB} MB.`);
      e.target.value = "";
      return;
    }
    setResume(f);
  }

  async function send() {
    setResult(null);
    if (!EMAIL_RE.test(senderEmail.trim())) return setResult({ error: "Enter your Gmail address." });
    if (!appPassword.trim()) return setResult({ error: "Enter your Gmail App Password." });
    if (!recipients.length) return setResult({ error: "Add at least one recruiter email." });
    if (invalid.length) return setResult({ error: `Check these addresses: ${invalid.join(", ")}` });
    if (!current.subject.trim()) return setResult({ error: "Add a subject." });

    const typos = [...recipients, ...ccList].filter(typoOf);
    if (
      typos.length &&
      !window.confirm(
        `Possible typo:\n${typos.map((e) => `${e} → did you mean ${e.split("@")[0]}@${typoOf(e)}?`).join("\n")}\n\nSend anyway?`
      )
    )
      return;
    const leftover = (current.subject + current.body).match(/\[[^\]<>]{1,40}\]/g);
    if (leftover && !window.confirm(`Your email still has placeholders: ${[...new Set(leftover)].join(", ")}\n\nSend anyway?`))
      return;
    if (!resume && !window.confirm("No resume attached. Send anyway?")) return;

    setSending(true);
    try {
      const data = await api("send-mail", {
        body: {
          senderName,
          senderEmail: senderEmail.trim(),
          appPassword,
          recipients,
          cc: ccList,
          sendSeparately,
          subject: current.subject,
          bodyHtml: current.body,
          attachment: resume ? { filename: resume.name, contentBase64: await fileToBase64(resume) } : null,
        },
      });
      // Clear the To box after sending. Addresses that failed stay so you can retry them.
      const failed = data.results.filter((r) => !r.ok).flatMap((r) => r.to);
      setRecipientsText(failed.join(", "));
      setResult({ ...data, keptFailed: failed.length });
    } catch (err) {
      setResult({ error: err.message });
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <div className="airmail-band" aria-hidden="true" />
      <header className="site-header">
        <a className="brand" href="/">
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <rect x="2" y="7" width="28" height="19" rx="3" fill="#16264A" />
            <path d="M4 10l12 9 12-9" fill="none" stroke="#fff" strokeWidth="2.2" />
            <rect x="22" y="3" width="8" height="9" fill="#C8323C" />
          </svg>
          Recruiter Mailer
        </a>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <h1>Send your resume to recruiters from your own Gmail.</h1>
          <p className="lede">
            Write one polished application email, attach your resume and send it to every recruiter
            on your list. Each recruiter gets their own personal email, sent from your Gmail.
          </p>
          <ol className="steps">
            <li>
              <b>Connect Gmail</b> with an App Password
            </li>
            <li>
              <b>Write your email</b> by dragging in ready-made blocks
            </li>
            <li>
              <b>Add recruiters</b> and send
            </li>
          </ol>
        </div>
        <HeroArt />
      </section>

      <main className="workspace">
        <div className="composer">
          <section className="panel">
            <h2>Your Gmail</h2>
            <div className="grid3">
              <label>
                Your name
                <input placeholder="As recruiters should see it" value={senderName} onChange={(e) => setSenderName(e.target.value)} />
              </label>
              <label>
                Gmail address
                <input type="email" placeholder="you@gmail.com" value={senderEmail} onChange={(e) => setSenderEmail(e.target.value)} />
              </label>
              <label>
                Gmail App Password
                <input type="password" autoComplete="off" placeholder="xxxx xxxx xxxx xxxx" value={appPassword} onChange={(e) => setAppPassword(e.target.value)} />
              </label>
            </div>
            <p className="note">
              Use a Gmail App Password, not your normal password. Create one at{" "}
              <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer">
                myaccount.google.com/apppasswords
              </a>{" "}
              (2-Step Verification must be on). It is only used to send and is never saved.
            </p>
          </section>

          <section className="panel">
            <h2>Recruiters</h2>
            <label>
              To <span className="hint">separate addresses with commas, spaces or new lines</span>
              <textarea rows={3} placeholder="hr@company.com, talent@startup.in" value={recipientsText} onChange={(e) => setRecipientsText(e.target.value)} />
            </label>
            {(recipients.length > 0 || invalid.length > 0) && (
              <p className="meta">
                {recipients.length} recruiter{recipients.length === 1 ? "" : "s"}
                {invalid.length > 0 && <span className="bad">. Check: {invalid.join(", ")}</span>}
              </p>
            )}
            <label>
              CC <span className="hint">optional</span>
              <input value={cc} onChange={(e) => setCc(e.target.value)} placeholder="mentor@example.com" />
            </label>
            <label className="check">
              <input type="checkbox" checked={sendSeparately} onChange={(e) => setSendSeparately(e.target.checked)} />
              Send each recruiter their own email, so nobody sees the other addresses
            </label>
          </section>

          <section className="panel">
            <h2>Email</h2>
            <div className="template-row">
              <label className="grow">
                Template
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  {Object.entries(templates).map(([k, t]) => (
                    <option key={k} value={k}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" className="btn ghost" onClick={addTemplate}>
                New template
              </button>
              {DEFAULT_TEMPLATES[category] && (
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => setTemplates((t) => ({ ...t, [category]: DEFAULT_TEMPLATES[category] }))}
                >
                  Reset
                </button>
              )}
              <button type="button" className="btn ghost danger" onClick={deleteTemplate}>
                Delete
              </button>
            </div>
            <label>
              Subject
              <input value={current.subject} onChange={(e) => updateTemplate("subject", e.target.value)} />
            </label>
            <Editor value={current.body} onChange={(v) => updateTemplate("body", v)} />
          </section>
        </div>

        <aside className="outbox">
          <section className="panel">
            <h2>Resume</h2>
            <label className={`dropfile ${resume ? "has" : ""}`}>
              <input type="file" accept="application/pdf" onChange={onResume} />
              <span className="dropfile-title">{resume ? resume.name : "Choose your resume PDF"}</span>
              <span className="hint">{resume ? `${(resume.size / 1024).toFixed(0)} KB, click to change` : `PDF up to ${MAX_RESUME_MB} MB`}</span>
            </label>
          </section>

          <div className="send-bar">
            <button className="btn primary send" disabled={sending} onClick={send}>
              {sending ? "Sending…" : recipients.length ? `Send to ${recipients.length} recruiter${recipients.length > 1 ? "s" : ""}` : "Send"}
            </button>
          </div>
          {result && (
            <section ref={resultRef} className={`panel result ${result.error ? "err" : "ok"}`} role="status">
              {result.error ? (
                <p>{result.error}</p>
              ) : (
                <>
                  <p>
                    Sent {result.sent} of {result.total}.
                  </p>
                  <ul>
                    {result.results.map((r, i) => (
                      <li key={i} className={r.ok ? "" : "bad"}>
                        {r.to.join(", ")}: {r.ok ? "sent" : r.error}
                      </li>
                    ))}
                  </ul>
                  <p className="result-note">
                    {result.keptFailed
                      ? `The ${result.keptFailed} address${result.keptFailed > 1 ? "es" : ""} that failed ${result.keptFailed > 1 ? "are" : "is"} still in the To box so you can try again.`
                      : "The To box is cleared and ready for the next recruiters."}
                  </p>
                </>
              )}
            </section>
          )}
        </aside>
      </main>

      <footer className="site-footer">
        <p>
          Emails go out from your own Gmail account. Your App Password is only used to send and is never
          stored. Your templates are saved in this browser only.
        </p>
      </footer>

    </>
  );
}
