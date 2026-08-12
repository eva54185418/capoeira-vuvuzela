import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { contentItems, moduleConfig, getRelatedItems, searchItems } from "./data/content";
import { useTrainingLogs } from "./storage/trainingLogs";
import "./styles/app.css";

function App() {
  const [activeModule, setActiveModule] = useState("journal");
  const [selectedId, setSelectedId] = useState(contentItems.find((item) => item.type === "journal")?.id || contentItems[0]?.id);
  const [query, setQuery] = useState("");
  const [logs, logActions] = useTrainingLogs();

  const filteredItems = useMemo(() => searchItems(contentItems, query), [query]);
  const moduleItems = filteredItems.filter((item) => item.type === activeModule);
  const selectedItem = contentItems.find((item) => item.id === selectedId) || moduleItems[0] || contentItems[0];
  const relatedItems = selectedItem ? getRelatedItems(selectedItem, contentItems) : [];

  function selectItem(id) {
    const item = contentItems.find((candidate) => candidate.id === id);
    if (!item) return;
    setSelectedId(item.id);
    setActiveModule(item.type);
  }

  function chooseModule(type) {
    setActiveModule(type);
    const first = filteredItems.find((item) => item.type === type) || contentItems.find((item) => item.type === type);
    if (first) setSelectedId(first.id);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Roda Thinking Workbench</p>
          <h1>Capoeira Roda 工作台</h1>
        </div>
        <label className="search-box">
          <span>Search</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="中文 / English / Português"
          />
        </label>
      </header>

      <WorkbenchFocus items={contentItems} onSelect={selectItem} />
      <RecentUpdates items={contentItems} onSelect={selectItem} />

      <nav className="module-grid" aria-label="Content modules">
        {Object.entries(moduleConfig).filter(([, config]) => !config.hidden).map(([type, config]) => {
          const count = filteredItems.filter((item) => item.type === type).length;
          return (
            <button
              key={type}
              className={type === activeModule ? "module-card active" : "module-card"}
              onClick={() => chooseModule(type)}
            >
              <span className="module-icon">{config.icon}</span>
              <span>
                <strong>{config.labelZh}</strong>
                <small>{config.labelEn}</small>
              </span>
              <em>{count}</em>
            </button>
          );
        })}
      </nav>

      <section className="workspace">
        <aside className="item-list" aria-label="Module items">
          <div className="section-heading">
            <span>{moduleConfig[activeModule].labelZh}</span>
            <small>{moduleItems.length} items</small>
          </div>
          {moduleItems.map((item) => (
            <button
              key={item.id}
              className={item.id === selectedItem?.id ? "item-row active" : "item-row"}
              onClick={() => selectItem(item.id)}
            >
              <strong>{item.title.zh}</strong>
              <span>{item.title.en}</span>
              {item.term?.pt ? <em>{item.term.pt}</em> : null}
            </button>
          ))}
          <PracticeLogSummary logs={logs} items={contentItems} onSelect={selectItem} />
        </aside>

        <div className="content-column">
          {selectedItem ? <DetailView item={selectedItem} relatedItems={relatedItems} onSelect={selectItem} /> : null}
          <TrainingPanel
            logs={logs}
            logActions={logActions}
            focusItems={contentItems}
            selectedItem={selectedItem}
          />
        </div>
      </section>
    </main>
  );
}

function RecentUpdates({ items, onSelect }) {
  const recentItems = items
    .filter((item) => !moduleConfig[item.type]?.hidden)
    .slice()
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 4);

  return (
    <details className="recent-disclosure">
      <summary>
        <span>最近更新</span>
        <small>Recent updates</small>
      </summary>
      <div className="compact-list">
        {recentItems.map((item) => (
          <button key={item.id} onClick={() => onSelect(item.id)}>
            <strong>{item.title.zh}</strong>
            <span>{moduleConfig[item.type].labelEn}</span>
          </button>
        ))}
      </div>
    </details>
  );
}

function WorkbenchFocus({ items, onSelect }) {
  const focusCards = [
    {
      title: "复盘真实游戏",
      subtitle: "My roda / observed roda / video",
      target: items.find((item) => item.type === "journal"),
    },
    {
      title: "提炼反复局面",
      subtitle: "What situation keeps appearing?",
      target: items.find((item) => item.type === "situation"),
    },
    {
      title: "连接游戏概念",
      subtitle: "Malicia, distance, dialogue, rhythm",
      target: items.find((item) => item.type === "concept"),
    },
    {
      title: "设计身体实验",
      subtitle: "Movement entry, exit, flow",
      target: items.find((item) => item.type === "flow"),
    },
  ];

  return (
    <section className="focus-strip" aria-label="Roda learning workflow">
      {focusCards.map((card) => (
        <button
          key={card.title}
          type="button"
          onClick={() => card.target && onSelect(card.target.id)}
          disabled={!card.target}
        >
          <strong>{card.title}</strong>
          <span>{card.subtitle}</span>
        </button>
      ))}
    </section>
  );
}

function DetailView({ item, relatedItems, onSelect }) {
  return (
    <article className="detail-panel">
      <div className="detail-kicker">{moduleConfig[item.type].labelEn}</div>
      <h2>
        {item.title.zh}
        <span>{item.title.en}</span>
      </h2>
      {item.title.pt ? <p className="portuguese-term">{item.title.pt}</p> : null}
      <div className="bilingual-summary">
        <p>{item.summary.zh}</p>
        <p>{item.summary.en}</p>
      </div>
      {item.term?.pt ? (
        <dl className="term-card">
          <div>
            <dt>Português</dt>
            <dd>{item.term.pt}</dd>
          </div>
          <div>
            <dt>Pronunciation</dt>
            <dd>{item.term.pronunciation || "Add later"}</dd>
          </div>
        </dl>
      ) : null}
      <MarkdownBody body={item.body} />
      <MetaSection item={item} />
      <RelatedSection items={relatedItems} onSelect={onSelect} />
    </article>
  );
}

function MarkdownBody({ body }) {
  const blocks = body
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="markdown-body">
      {blocks.map((block) => {
        if (block.startsWith("## ")) return <h3 key={block}>{block.replace("## ", "")}</h3>;
        if (block.startsWith("- ")) {
          const lines = block.split("\n").map((line) => line.replace(/^- /, ""));
          return (
            <ul key={block}>
              {lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          );
        }
        return <p key={block}>{block}</p>;
      })}
    </div>
  );
}

function MetaSection({ item }) {
  const fields = [
    ["Level", item.level],
    ["Status", item.status],
    ["Updated", item.updatedAt],
  ];

  return (
    <section className="meta-section">
      {fields.map(([label, value]) => (
        <span key={label}>
          {label}: <strong>{value}</strong>
        </span>
      ))}
      <div className="tags">
        {item.tags.map((tag) => (
          <em key={tag}>{tag}</em>
        ))}
      </div>
    </section>
  );
}

function RelatedSection({ items, onSelect }) {
  if (!items.length) {
    return (
      <section className="related-section">
        <h3>Related</h3>
        <p className="muted">No linked entries yet.</p>
      </section>
    );
  }

  return (
    <section className="related-section">
      <h3>Related</h3>
      <div className="related-list">
        {items.map((item) => (
          <button key={item.id} className="related-card" type="button" onClick={() => onSelect(item.id)}>
            <span>{moduleConfig[item.type].labelEn}</span>
            <strong>{item.title.zh}</strong>
            <small>{item.title.en}</small>
          </button>
        ))}
      </div>
    </section>
  );
}

function PracticeLogSummary({ logs, items, onSelect }) {
  return (
    <details className="training-summary">
      <summary>
        <span>心得随记</span>
        <small>{logs.length} thoughts</small>
      </summary>
      <div className="side-note-list">
        {logs.length ? (
          logs.slice(0, 8).map((log) => (
            <button
              key={log.id}
              className="latest-log-card"
              type="button"
              onClick={() => {
                if (log.focusIds?.[0]) onSelect(log.focusIds[0]);
              }}
            >
              <strong>{log.date}</strong>
              <span>{latestFocusFor(log, items)}</span>
              <p>{log.notesZh}</p>
            </button>
          ))
        ) : (
          <p className="empty-state">还没有保存的心得随记。</p>
        )}
      </div>
    </details>
  );
}

function TrainingPanel({ logs, logActions, focusItems, selectedItem }) {
  const [notesZh, setNotesZh] = useState("");
  const [notesEn, setNotesEn] = useState("");
  const [nextAdjustments, setNextAdjustments] = useState("");
  const [focusId, setFocusId] = useState(selectedItem?.id || focusItems[0]?.id || "");
  const [editingId, setEditingId] = useState("");
  const pageLogs = logs.filter((log) => log.focusIds?.includes(selectedItem?.id));

  useEffect(() => {
    if (selectedItem?.id) setFocusId(selectedItem.id);
  }, [selectedItem?.id]);

  function submitLog(event) {
    event.preventDefault();
    if (!notesZh.trim()) return;
    const input = {
      date: new Date().toISOString().slice(0, 10),
      focusIds: focusId ? [focusId] : [],
      notesZh,
      notesEn,
      nextAdjustments: nextAdjustments
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    };
    if (editingId) {
      logActions.updateLog(editingId, input);
      setEditingId("");
    } else {
      logActions.addLog(input);
    }
    setNotesZh("");
    setNotesEn("");
    setNextAdjustments("");
  }

  function startEditing(log) {
    setEditingId(log.id);
    setFocusId(log.focusIds?.[0] || selectedItem?.id || focusItems[0]?.id || "");
    setNotesZh(log.notesZh);
    setNotesEn(log.notesEn || "");
    setNextAdjustments((log.nextAdjustments || []).join("\n"));
  }

  function cancelEditing() {
    setEditingId("");
    setFocusId(selectedItem?.id || focusItems[0]?.id || "");
    setNotesZh("");
    setNotesEn("");
    setNextAdjustments("");
  }

  return (
    <aside className="training-panel">
      <div className="section-heading">
        <span>心得随记</span>
        <small>Thinking notes</small>
      </div>
      <section className="saved-logs">
        <div className="section-heading">
          <span>当前页面随记</span>
          <small>{pageLogs.length}</small>
        </div>
        <div className="log-list">
          {pageLogs.length ? (
            pageLogs.map((log) => (
              <article key={log.id}>
                <div className="log-card-heading">
                  <strong>{log.date}</strong>
                  <span>{getLogFocusTitle(log, focusItems)}</span>
                </div>
                <p>{log.notesZh}</p>
                {log.notesEn ? <small>{log.notesEn}</small> : null}
                {log.nextAdjustments.length ? (
                  <ul>
                    {log.nextAdjustments.map((adjustment) => (
                      <li key={adjustment}>{adjustment}</li>
                    ))}
                  </ul>
                ) : null}
                <div className="log-actions">
                  <button type="button" onClick={() => startEditing(log)}>编辑</button>
                  <button type="button" onClick={() => logActions.deleteLog(log.id)}>删除</button>
                </div>
              </article>
            ))
          ) : (
            <p className="empty-state">这个页面还没有心得随记。</p>
          )}
        </div>
      </section>

      <section className="note-compose">
        <div className="section-heading">
          <span>{editingId ? "编辑随记" : "新增随记"}</span>
          <small>默认挂在当前页面</small>
        </div>
        <form onSubmit={submitLog} className="training-form">
          <label>
            关联当前页面
            <select value={focusId} onChange={(event) => setFocusId(event.target.value)}>
              {focusItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title.zh} / {item.title.en}
                </option>
              ))}
            </select>
          </label>
          <label>
            中文随记
            <textarea value={notesZh} onChange={(event) => setNotesZh(event.target.value)} rows="4" />
          </label>
          <label>
            English notes
            <textarea value={notesEn} onChange={(event) => setNotesEn(event.target.value)} rows="3" />
          </label>
          <label>
            下次想实验的地方
            <textarea value={nextAdjustments} onChange={(event) => setNextAdjustments(event.target.value)} rows="3" />
          </label>
          <div className="form-actions">
            <button className="primary-button" type="submit">{editingId ? "更新随记" : "保存随记"}</button>
            {editingId ? <button className="secondary-button" type="button" onClick={cancelEditing}>取消编辑</button> : null}
          </div>
        </form>
      </section>
    </aside>
  );
}

function getLogFocusTitle(log, items) {
  const focusItem = items.find((item) => item.id === log.focusIds?.[0]);
  if (!focusItem) return "No focus";
  return `${focusItem.title.zh} / ${focusItem.title.en}`;
}

function latestFocusFor(log, items) {
  return getLogFocusTitle(log, items);
}

const rootElement = document.getElementById("root");
if (!window.__capoeiraRoot) {
  rootElement.innerHTML = "";
  window.__capoeiraRoot = createRoot(rootElement);
}
const root = window.__capoeiraRoot;
root.render(<App />);
