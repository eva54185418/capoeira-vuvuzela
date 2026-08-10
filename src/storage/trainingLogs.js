import { useEffect, useState } from "react";

const STORAGE_KEY = "capoeira.trainingLogs.v1";

export function useTrainingLogs() {
  const [logs, setLogs] = useState(() => readLogs());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
  }, [logs]);

  function addLog(input) {
    const log = {
      id: crypto.randomUUID(),
      date: input.date,
      focusIds: input.focusIds,
      notesZh: input.notesZh.trim(),
      notesEn: input.notesEn?.trim() || "",
      nextAdjustments: input.nextAdjustments || [],
    };
    setLogs((current) => [log, ...current]);
  }

  function updateLog(id, input) {
    setLogs((current) =>
      current.map((log) =>
        log.id === id
          ? {
              ...log,
              focusIds: input.focusIds,
              notesZh: input.notesZh.trim(),
              notesEn: input.notesEn?.trim() || "",
              nextAdjustments: input.nextAdjustments || [],
            }
          : log,
      ),
    );
  }

  function deleteLog(id) {
    setLogs((current) => current.filter((log) => log.id !== id));
  }

  return [logs, { addLog, updateLog, deleteLog }];
}

function readLogs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
