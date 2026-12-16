import { useRef, useState } from "react";
import useMediaQuery from "../useMediaQuery.js";

// Building blocks that can be dragged into the email body (or clicked to insert at the cursor)
export const BLOCKS = [
  { name: "Greeting", html: "<p>Dear Hiring Manager,</p>\n" },
  { name: "Paragraph", html: "<p>Write your paragraph here.</p>\n" },
  { name: "Heading", html: "<h3>Section heading</h3>\n" },
  { name: "Bullet list", html: "<ul>\n  <li>First point</li>\n  <li>Second point</li>\n</ul>\n" },
  { name: "Numbered list", html: "<ol>\n  <li>First step</li>\n  <li>Second step</li>\n</ol>\n" },
  { name: "Bold text", html: "<b>bold text</b>" },
  { name: "Link", html: '<a href="https://">link text</a>' },
  {
    name: "Button",
    html:
      '<p><a href="https://" style="display:inline-block;padding:10px 18px;background:#2457A6;color:#ffffff;border-radius:6px;text-decoration:none;font-weight:600">View my portfolio</a></p>\n',
  },
  {
    name: "Details table",
    html:
      '<table cellpadding="6" style="border-collapse:collapse;font-size:14px">\n  <tr><td style="color:#5B6677">Total experience</td><td><b>[X years]</b></td></tr>\n  <tr><td style="color:#5B6677">Notice period</td><td><b>[Notice period]</b></td></tr>\n  <tr><td style="color:#5B6677">Location</td><td><b>[City]</b></td></tr>\n</table>\n',
  },
  { name: "Divider", html: '<hr style="border:none;border-top:1px solid #D5DCE6;margin:16px 0">\n' },
  { name: "Line break", html: "<br>\n" },
  {
    name: "Signature",
    html: "<p>Kind regards,<br><b>[Your Name]</b><br>[Phone number]<br>[LinkedIn URL]</p>\n",
  },
];

const WRAPS = [
  { label: "B", title: "Bold", open: "<b>", close: "</b>", cls: "w-b" },
  { label: "I", title: "Italic", open: "<i>", close: "</i>", cls: "w-i" },
  { label: "U", title: "Underline", open: "<u>", close: "</u>", cls: "w-u" },
];

export default function Editor({ value, onChange }) {
  const ta = useRef(null);
  const [over, setOver] = useState(false);
  const [view, setView] = useState("split"); // split | html | preview
  const isPhone = useMediaQuery("(max-width: 720px)");
  const isTouch = useMediaQuery("(pointer: coarse)");
  // Phones have no room for side by side: show Edit / Preview tabs instead
  const shown = isPhone && view === "split" ? "html" : view;
  const views = isPhone
    ? [["html", "Edit"], ["preview", "Preview"]]
    : [["split", "Side by side"], ["html", "HTML"], ["preview", "Preview"]];

  function replaceSelection(make) {
    const el = ta.current;
    if (!el) {
      // Preview-only view: add to the end
      onChange(value + make("").text);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const { text, caret } = make(value.slice(start, end));
    const next = value.slice(0, start) + text + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + (caret ?? text.length);
      el.setSelectionRange(pos, pos);
    });
  }

  const insert = (html) => replaceSelection(() => ({ text: html }));

  function wrap(open, close) {
    replaceSelection((sel) => ({
      text: open + (sel || "text") + close,
      caret: open.length + (sel || "text").length + close.length,
    }));
  }

  function link() {
    const url = window.prompt("Link address (https://…)", "https://");
    if (!url) return;
    wrap(`<a href="${url.replace(/"/g, "&quot;")}">`, "</a>");
  }

  return (
    <div className="editor">
      <aside className="palette" aria-label="Email blocks">
        <p className="palette-hint">
          {isTouch
            ? "Tap a block to add it where your cursor is in the email."
            : "Drag a block into the email, or click to add it at the cursor."}
        </p>
        <ul>
          {BLOCKS.map((b) => (
            <li key={b.name}>
              <button
                type="button"
                className="block-chip"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/plain", b.html);
                  e.dataTransfer.effectAllowed = "copy";
                }}
                onClick={() => insert(b.html)}
                title={b.html}
              >
                <span className="grip" aria-hidden="true">⠿</span>
                {b.name}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <div className="editor-main">
        <div className="toolbar">
          <div className="tool-group" role="group" aria-label="Format selected text">
            {WRAPS.map((w) => (
              <button key={w.label} type="button" className={`tool ${w.cls}`} title={w.title} onClick={() => wrap(w.open, w.close)}>
                {w.label}
              </button>
            ))}
            <button type="button" className="tool" title="Add link to selected text" onClick={link}>
              Link
            </button>
          </div>
          <div className="tool-group seg" role="tablist" aria-label="Editor view">
            {views.map(([k, label]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={shown === k}
                className={shown === k ? "on" : ""}
                onClick={() => setView(k)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className={`panes ${shown}`}>
          {shown !== "preview" && (
            <textarea
              ref={ta}
              className={`code ${over ? "drop-over" : ""}`}
              spellCheck={false}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onDragEnter={() => setOver(true)}
              onDragLeave={() => setOver(false)}
              onDrop={() => setOver(false)}
              aria-label="Email body HTML"
            />
          )}
          {shown !== "html" && (
            <iframe
              className="preview"
              title="Email preview"
              sandbox=""
              srcDoc={`<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.55;color:#1d2733;padding:14px 18px">${value}</div>`}
            />
          )}
        </div>
      </div>
    </div>
  );
}
