export const moduleConfig = {
  movement: { labelZh: "动作库", labelEn: "Movements", icon: "M" },
  sequence: { labelZh: "组合库", labelEn: "Sequences", icon: "S" },
  training: { labelZh: "训练计划", labelEn: "Training Plan", icon: "T" },
  context: { labelZh: "Roda 与语境", labelEn: "Roda & Context", icon: "R" },
  "music-language": { labelZh: "音乐与语言", labelEn: "Music & Language", icon: "L" },
  library: { labelZh: "资料库", labelEn: "Library", icon: "B" },
};

const modules = import.meta.glob("../../content/**/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});

export const contentItems = Object.entries(modules)
  .map(([path, raw]) => parseMarkdownItem(path, raw))
  .sort((a, b) => a.title.en.localeCompare(b.title.en));

export function searchItems(items, query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return items;

  return items.filter((item) => {
    const haystack = [
      item.id,
      item.type,
      item.title.zh,
      item.title.en,
      item.title.pt,
      item.summary.zh,
      item.summary.en,
      item.term?.pt,
      item.term?.pronunciation,
      item.body,
      ...(item.tags || []),
      ...(item.moves || []),
      ...(item.focusAreas || []),
      ...(item.commonMistakes || []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

export function getRelatedItems(item, allItems) {
  const relatedIds = Object.values(item.relatedIds || {}).flat();
  const sequenceMoveMatches =
    item.type === "movement"
      ? allItems.filter((candidate) => candidate.moves?.some((move) => move.toLowerCase().includes(item.id.replaceAll("-", " "))))
      : [];

  return allItems
    .filter((candidate) => candidate.id !== item.id)
    .filter((candidate) => relatedIds.includes(candidate.id) || sequenceMoveMatches.some((match) => match.id === candidate.id))
    .slice(0, 8);
}

function parseMarkdownItem(path, raw) {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const frontmatter = match ? parseYamlLike(match[1]) : {};
  const body = match ? match[2].trim() : raw.trim();

  return {
    path,
    body,
    id: frontmatter.id || path.split("/").pop().replace(".md", ""),
    type: frontmatter.type || "movement",
    title: frontmatter.title || { zh: "未命名", en: "Untitled" },
    summary: frontmatter.summary || { zh: "", en: "" },
    term: frontmatter.term || null,
    tags: frontmatter.tags || [],
    level: frontmatter.level || "unleveled",
    status: frontmatter.status || "draft",
    relatedIds: normalizeRelatedIds(frontmatter.relatedIds),
    moves: frontmatter.moves || [],
    focusAreas: frontmatter.focusAreas || [],
    commonMistakes: frontmatter.commonMistakes || [],
    createdAt: frontmatter.createdAt || "",
    updatedAt: frontmatter.updatedAt || "",
  };
}

function normalizeRelatedIds(relatedIds = {}) {
  return {
    movements: relatedIds.movements || [],
    sequences: relatedIds.sequences || [],
    training: relatedIds.training || [],
    context: relatedIds.context || [],
    musicLanguage: relatedIds.musicLanguage || [],
    library: relatedIds.library || [],
  };
}

function parseYamlLike(source) {
  const lines = source
    .split("\n")
    .map((raw) => ({
      indent: raw.match(/^ */)[0].length,
      text: raw.trim(),
    }))
    .filter((line) => line.text && !line.text.startsWith("#"));

  if (!lines.length) return {};

  function parseBlock(startIndex, blockIndent) {
    const isArray = lines[startIndex]?.indent === blockIndent && lines[startIndex].text.startsWith("- ");
    const value = isArray ? [] : {};
    let index = startIndex;

    while (index < lines.length) {
      const line = lines[index];
      if (line.indent < blockIndent) break;
      if (line.indent > blockIndent) {
        index += 1;
        continue;
      }

      if (isArray) {
        if (!line.text.startsWith("- ")) break;
        value.push(parseScalar(line.text.slice(2)));
        index += 1;
        continue;
      }

      const keyMatch = line.text.match(/^([^:]+):(.*)$/);
      if (!keyMatch) {
        index += 1;
        continue;
      }

      const key = keyMatch[1].trim();
      const rawValue = keyMatch[2].trim();

      if (rawValue === "[]") {
        value[key] = [];
        index += 1;
        continue;
      }

      if (rawValue !== "") {
        value[key] = parseScalar(rawValue);
        index += 1;
        continue;
      }

      const nextLine = lines[index + 1];
      if (!nextLine || nextLine.indent <= line.indent) {
        value[key] = {};
        index += 1;
        continue;
      }

      const child = parseBlock(index + 1, nextLine.indent);
      value[key] = child.value;
      index = child.index;
    }

    return { value, index };
  }

  return parseBlock(0, lines[0].indent).value;
}

function parseScalar(value) {
  if (value === "true") return true;
  if (value === "false") return false;
  return value.replace(/^["']|["']$/g, "");
}
