import { promises as fs } from "node:fs";
import path from "node:path";

const MAX_SKILL_LINES = 500;
const MAX_DESCRIPTION_LENGTH = 1024;
const NAME_PATTERN = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;
const SEMVER_PATTERN = /^[0-9]+\.[0-9]+\.[0-9]+$/;
const FRONTMATTER_PATTERN = /^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/;
const HIG_TITLE_PATTERN = /^#\s+Apple HIG:\s+/m;
const CONTEXT_HINT_PATTERN = /\.agents\/apple-design-context\.md/;
// Top-level frontmatter fields defined by https://agentskills.io/specification
const SPEC_FIELDS = new Set(["name", "description", "license", "compatibility", "metadata", "allowed-tools"]);
const MAX_COMPATIBILITY_LENGTH = 500;

const DEFAULT_PROFILE = {
  requiredSections: [
    "Key Principles",
    "Reference Index",
    "Check existing code",
    "Output Format",
    "Questions to Ask",
    "Related Skills"
  ],
  requiresReferencesDirectory: true,
  requiresReferenceIndexLinks: true
};

const SKILL_PROFILES = {
  "hig-project-context": {
    requiredSections: ["Gathering Context", "Context Document Template", "Related Skills"],
    requiresReferencesDirectory: false,
    requiresReferenceIndexLinks: false
  }
};

const stripQuotes = (value) => {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
};

const normalizeReferencePath = (referencePath) => referencePath
  .split(/[?#]/)[0]
  .replace(/\\/g, "/")
  .replace(/^\.\//, "");

const uniqueSorted = (values) => Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));

const fileExists = async (filePath) => {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
};

const parseFrontmatter = (frontmatter) => {
  const fields = {};
  const lines = frontmatter.split(/\r?\n/);

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const fieldMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!fieldMatch) continue;

    const key = fieldMatch[1];
    const rawValue = fieldMatch[2] ?? "";

    if (rawValue.trim() === "" && /^\s+\S/.test(lines[index + 1] ?? "")) {
      const map = {};
      let pointer = index + 1;
      for (; pointer < lines.length && /^\s+\S/.test(lines[pointer]); pointer += 1) {
        const entry = lines[pointer].match(/^\s+([A-Za-z0-9_-]+):\s*(.*)$/);
        if (entry) map[entry[1]] = stripQuotes(entry[2]);
      }
      fields[key] = map;
      index = pointer - 1;
      continue;
    }

    if (/^[>|]/.test(rawValue)) {
      const blockLines = [];
      let pointer = index + 1;
      while (pointer < lines.length) {
        const current = lines[pointer];
        if (/^[A-Za-z0-9_-]+:\s*/.test(current)) {
          break;
        }
        if (current.trim().length === 0) {
          blockLines.push("");
          pointer += 1;
          continue;
        }
        if (!/^\s+/.test(current)) {
          break;
        }
        blockLines.push(current.replace(/^\s+/, ""));
        pointer += 1;
      }

      fields[key] = blockLines.join(" ").replace(/\s+/g, " ").trim();
      index = pointer - 1;
      continue;
    }

    fields[key] = stripQuotes(rawValue);
  }

  return fields;
};

const getLineCount = (content) => {
  if (content.length === 0) return 0;
  const newlineMatches = content.match(/\r?\n/g);
  const newlineCount = newlineMatches ? newlineMatches.length : 0;
  return content.endsWith("\n") ? newlineCount : newlineCount + 1;
};

// Replace fenced code blocks with blank lines so that `##` lines *inside* an
// example (e.g. a "## Output Format" shown in a code sample) are not counted as
// real document sections. Preserves line count.
const stripFencedCode = (content) => {
  let inFence = false;
  let fenceChar = "";
  return content
    .split(/\r?\n/)
    .map((line) => {
      const m = line.match(/^\s*(```+|~~~+)/);
      if (m) {
        const ch = m[1][0];
        if (!inFence) {
          inFence = true;
          fenceChar = ch;
          return "";
        }
        if (ch === fenceChar) {
          inFence = false;
          return "";
        }
      }
      return inFence ? "" : line;
    })
    .join("\n");
};

const extractH2Headings = (skillContent) => {
  const headings = [];
  const stripped = stripFencedCode(skillContent);
  const regex = /^##\s+(.+?)\s*$/gm;
  let match = regex.exec(stripped);
  while (match !== null) {
    headings.push(match[1].trim());
    match = regex.exec(stripped);
  }
  return headings;
};

const extractReferenceLinks = (skillContent) => {
  const links = [];
  const referencePattern = /\((references\/[^)\s]+)\)/g;
  let match = referencePattern.exec(skillContent);
  while (match !== null) {
    links.push(normalizeReferencePath(match[1]));
    match = referencePattern.exec(skillContent);
  }
  return uniqueSorted(links);
};

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const extractSectionBody = (skillContent, heading) => {
  const headingRegex = new RegExp(`^##\\s+${escapeRegExp(heading)}\\s*$`, "m");
  const match = skillContent.match(headingRegex);
  if (!match || typeof match.index !== "number") {
    return "";
  }

  const start = match.index + match[0].length;
  const remaining = skillContent.slice(start);
  const nextHeadingMatch = remaining.match(/^##\s+/m);
  const end = nextHeadingMatch && typeof nextHeadingMatch.index === "number"
    ? start + nextHeadingMatch.index
    : skillContent.length;

  return skillContent.slice(start, end).trim();
};

const parseRelatedSkills = (skillContent) => {
  const relatedSection = extractSectionBody(skillContent, "Related Skills");
  if (!relatedSection) return [];
  const matches = relatedSection.match(/hig-[a-z0-9-]+\*?/g);
  return matches ? uniqueSorted(matches) : [];
};

const resolveSkillProfile = (skillName) => SKILL_PROFILES[skillName] ?? DEFAULT_PROFILE;

const addFinding = (collection, finding) => {
  collection.push({
    severity: finding.severity,
    ruleId: finding.ruleId,
    message: finding.message,
    file: finding.file ? path.resolve(finding.file) : null,
    skill: finding.skill ?? null
  });
};

const collectSkillDirectories = async (skillsRoot) => {
  const entries = await fs.readdir(skillsRoot, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
};

const collectReferenceFiles = async (referencesDirPath, relativePrefix = "") => {
  const entries = await fs.readdir(referencesDirPath, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const relativePath = relativePrefix ? `${relativePrefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      const childDirectoryPath = path.join(referencesDirPath, entry.name);
      files.push(...await collectReferenceFiles(childDirectoryPath, relativePath));
      continue;
    }

    if (entry.isFile() && entry.name.endsWith(".md")) {
      files.push(normalizeReferencePath(`references/${relativePath}`));
    }
  }

  return files;
};

const parseMarketplaceSkillNames = (marketplace) => {
  const names = [];
  const invalidEntries = [];

  const plugins = Array.isArray(marketplace.plugins) ? marketplace.plugins : [];
  for (const plugin of plugins) {
    const skills = Array.isArray(plugin.skills) ? plugin.skills : [];
    for (const skillPath of skills) {
      if (typeof skillPath !== "string") continue;
      const normalized = skillPath.replace(/^\.\//, "");
      const match = normalized.match(/^skills\/([^/]+)$/);
      if (!match) {
        invalidEntries.push(skillPath);
        continue;
      }
      names.push(match[1]);
    }
  }

  return {
    names: uniqueSorted(names),
    invalidEntries: uniqueSorted(invalidEntries)
  };
};

const parseReadmeSkillNames = (readmeContent) => {
  const names = [];
  const regex = /^\|\s*`(hig-[^`]+)`\s*\|/gm;
  let match = regex.exec(readmeContent);
  while (match !== null) {
    names.push(match[1]);
    match = regex.exec(readmeContent);
  }
  return uniqueSorted(names);
};

const setDifference = (left, right) => left.filter((value) => !right.includes(value));

const validateSkill = async ({
  rootDirectory,
  skillsRoot,
  skillName,
  knownSkillNames,
  findings
}) => {
  const skillPath = path.join(skillsRoot, skillName);
  const skillFilePath = path.join(skillPath, "SKILL.md");

  if (!(await fileExists(skillFilePath))) {
    addFinding(findings, {
      severity: "error",
      ruleId: "skill/skill-file-exists",
      message: `${skillName}: SKILL.md not found`,
      file: skillFilePath,
      skill: skillName
    });
    return;
  }

  const skillContent = await fs.readFile(skillFilePath, "utf8");
  const profile = resolveSkillProfile(skillName);
  const headings = extractH2Headings(skillContent);

  const lineCount = getLineCount(skillContent);
  if (lineCount > MAX_SKILL_LINES) {
    addFinding(findings, {
      severity: "error",
      ruleId: "skill/max-lines",
      message: `${skillName}: SKILL.md is ${lineCount} lines (max ${MAX_SKILL_LINES})`,
      file: skillFilePath,
      skill: skillName
    });
  }

  if (!HIG_TITLE_PATTERN.test(skillContent)) {
    addFinding(findings, {
      severity: "warning",
      ruleId: "skill/title-format",
      message: `${skillName}: expected top-level heading like '# Apple HIG: ...'`,
      file: skillFilePath,
      skill: skillName
    });
  }

  if (!CONTEXT_HINT_PATTERN.test(skillContent)) {
    addFinding(findings, {
      severity: "warning",
      ruleId: "skill/context-check-hint",
      message: `${skillName}: missing '.agents/apple-design-context.md' guidance`,
      file: skillFilePath,
      skill: skillName
    });
  }

  for (const requiredHeading of profile.requiredSections) {
    if (!headings.includes(requiredHeading)) {
      addFinding(findings, {
        severity: "error",
        ruleId: "skill/required-section",
        message: `${skillName}: missing required section '## ${requiredHeading}'`,
        file: skillFilePath,
        skill: skillName
      });
    }
  }

  const frontmatterMatch = skillContent.match(FRONTMATTER_PATTERN);
  if (!frontmatterMatch) {
    addFinding(findings, {
      severity: "error",
      ruleId: "skill/frontmatter-exists",
      message: `${skillName}: missing YAML frontmatter`,
      file: skillFilePath,
      skill: skillName
    });
    return;
  }

  const fields = parseFrontmatter(frontmatterMatch[1]);
  const name = fields.name ?? "";
  const metadata = typeof fields.metadata === "object" ? fields.metadata : {};
  const version = metadata.version ?? "";

  for (const key of Object.keys(fields)) {
    if (!SPEC_FIELDS.has(key)) {
      addFinding(findings, {
        severity: "error",
        ruleId: "skill/frontmatter-unknown-field",
        message: `${skillName}: '${key}' is not an Agent Skills frontmatter field (put custom data under 'metadata')`,
        file: skillFilePath,
        skill: skillName
      });
    }
  }

  if (fields.metadata !== undefined && typeof fields.metadata !== "object") {
    addFinding(findings, {
      severity: "error",
      ruleId: "skill/metadata-map",
      message: `${skillName}: 'metadata' must be a map of string keys to string values`,
      file: skillFilePath,
      skill: skillName
    });
  }

  if (typeof fields.compatibility === "string" && fields.compatibility.length > MAX_COMPATIBILITY_LENGTH) {
    addFinding(findings, {
      severity: "error",
      ruleId: "skill/compatibility-max-length",
      message: `${skillName}: compatibility is ${fields.compatibility.length} chars (max ${MAX_COMPATIBILITY_LENGTH})`,
      file: skillFilePath,
      skill: skillName
    });
  }
  const description = fields.description ?? "";

  if (!name) {
    addFinding(findings, {
      severity: "error",
      ruleId: "skill/name-required",
      message: `${skillName}: missing 'name' in frontmatter`,
      file: skillFilePath,
      skill: skillName
    });
  } else {
    if (name !== skillName) {
      addFinding(findings, {
        severity: "error",
        ruleId: "skill/name-matches-directory",
        message: `${skillName}: name '${name}' does not match directory name`,
        file: skillFilePath,
        skill: skillName
      });
    }

    if (!NAME_PATTERN.test(name)) {
      addFinding(findings, {
        severity: "error",
        ruleId: "skill/name-format",
        message: `${skillName}: name '${name}' must be lowercase alphanumeric with hyphens`,
        file: skillFilePath,
        skill: skillName
      });
    }

    if (name.includes("--")) {
      addFinding(findings, {
        severity: "error",
        ruleId: "skill/name-no-consecutive-hyphens",
        message: `${skillName}: name '${name}' contains consecutive hyphens`,
        file: skillFilePath,
        skill: skillName
      });
    }
  }

  if (!version) {
    addFinding(findings, {
      severity: "error",
      ruleId: "skill/version-required",
      message: `${skillName}: missing 'metadata.version' in frontmatter`,
      file: skillFilePath,
      skill: skillName
    });
  } else if (!SEMVER_PATTERN.test(version)) {
    addFinding(findings, {
      severity: "error",
      ruleId: "skill/version-semver",
      message: `${skillName}: metadata.version '${version}' is not valid semver`,
      file: skillFilePath,
      skill: skillName
    });
  }

  if (!description) {
    addFinding(findings, {
      severity: "error",
      ruleId: "skill/description-required",
      message: `${skillName}: missing 'description' in frontmatter`,
      file: skillFilePath,
      skill: skillName
    });
  } else {
    if (description.length > MAX_DESCRIPTION_LENGTH) {
      addFinding(findings, {
        severity: "error",
        ruleId: "skill/description-max-length",
        message: `${skillName}: description is ${description.length} chars (max ${MAX_DESCRIPTION_LENGTH})`,
        file: skillFilePath,
        skill: skillName
      });
    }

    if (!/(use this skill|use when|when asked|when the user)/i.test(description)) {
      addFinding(findings, {
        severity: "warning",
        ruleId: "skill/description-trigger-phrases",
        message: `${skillName}: description should include natural-language trigger phrases`,
        file: skillFilePath,
        skill: skillName
      });
    }
  }

  const referencesDirPath = path.join(skillPath, "references");
  const referencesDirExists = await fileExists(referencesDirPath);

  if (profile.requiresReferencesDirectory && !referencesDirExists) {
    addFinding(findings, {
      severity: "error",
      ruleId: "skill/references-directory-exists",
      message: `${skillName}: references/ directory is required`,
      file: referencesDirPath,
      skill: skillName
    });
  }

  let referenceFiles = [];
  if (referencesDirExists) {
    referenceFiles = uniqueSorted(await collectReferenceFiles(referencesDirPath));

    if (profile.requiresReferencesDirectory && referenceFiles.length === 0) {
      addFinding(findings, {
        severity: "warning",
        ruleId: "skill/references-directory-has-files",
        message: `${skillName}: references/ exists but has no markdown files`,
        file: referencesDirPath,
        skill: skillName
      });
    }
  }

  const referenceLinks = extractReferenceLinks(skillContent);

  if (profile.requiresReferenceIndexLinks && referenceLinks.length === 0) {
    addFinding(findings, {
      severity: "error",
      ruleId: "skill/reference-index-links",
      message: `${skillName}: no references/* links found in SKILL.md`,
      file: skillFilePath,
      skill: skillName
    });
  }

  for (const linkedReferencePath of referenceLinks) {
    const absoluteReferencePath = path.join(skillPath, linkedReferencePath);
    if (!(await fileExists(absoluteReferencePath))) {
      addFinding(findings, {
        severity: "error",
        ruleId: "skill/reference-file-exists",
        message: `${skillName}: referenced file '${linkedReferencePath}' does not exist`,
        file: skillFilePath,
        skill: skillName
      });
    }
  }

  if (referenceFiles.length > 0) {
    const unreferencedFiles = setDifference(referenceFiles, referenceLinks);
    for (const unreferencedFile of unreferencedFiles) {
      addFinding(findings, {
        severity: "warning",
        ruleId: "skill/reference-file-referenced",
        message: `${skillName}: '${unreferencedFile}' is not linked from SKILL.md`,
        file: skillFilePath,
        skill: skillName
      });
    }
  }

  const relatedSkills = parseRelatedSkills(skillContent);
  for (const relatedSkill of relatedSkills) {
    if (relatedSkill.endsWith("*")) {
      const prefix = relatedSkill.slice(0, -1);
      const hasMatch = knownSkillNames.some((knownSkillName) => knownSkillName.startsWith(prefix));
      if (!hasMatch) {
        addFinding(findings, {
          severity: "warning",
          ruleId: "skill/related-skill-wildcard-resolves",
          message: `${skillName}: related skill wildcard '${relatedSkill}' matches no skills`,
          file: skillFilePath,
          skill: skillName
        });
      }
      continue;
    }

    if (!knownSkillNames.includes(relatedSkill)) {
      addFinding(findings, {
        severity: "warning",
        ruleId: "skill/related-skill-exists",
        message: `${skillName}: related skill '${relatedSkill}' does not exist in skills/`,
        file: skillFilePath,
        skill: skillName
      });
    }
  }
};

export const diagnose = async (directory = ".", options = {}) => {
  const rootDirectory = path.resolve(directory);
  const findings = [];
  const strict = Boolean(options.strict);

  const skillsRoot = path.join(rootDirectory, "skills");
  const readmePath = path.join(rootDirectory, "README.md");
  const marketplacePath = path.join(rootDirectory, ".claude-plugin", "marketplace.json");

  if (!(await fileExists(skillsRoot))) {
    addFinding(findings, {
      severity: "error",
      ruleId: "repo/skills-directory-exists",
      message: "skills/ directory not found",
      file: skillsRoot
    });
  }

  const skillDirectories = (await fileExists(skillsRoot)) ? await collectSkillDirectories(skillsRoot) : [];

  if (skillDirectories.length === 0) {
    addFinding(findings, {
      severity: "error",
      ruleId: "repo/skills-directory-populated",
      message: "skills/ contains no skill directories",
      file: skillsRoot
    });
  }

  for (const skillName of skillDirectories) {
    await validateSkill({
      rootDirectory,
      skillsRoot,
      skillName,
      knownSkillNames: skillDirectories,
      findings
    });
  }

  if (!(await fileExists(marketplacePath))) {
    addFinding(findings, {
      severity: "error",
      ruleId: "repo/marketplace-file-exists",
      message: ".claude-plugin/marketplace.json not found",
      file: marketplacePath
    });
  } else {
    let marketplace;
    try {
      const marketplaceRaw = await fs.readFile(marketplacePath, "utf8");
      marketplace = JSON.parse(marketplaceRaw);
    } catch (error) {
      addFinding(findings, {
        severity: "error",
        ruleId: "repo/marketplace-json-valid",
        message: `.claude-plugin/marketplace.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
        file: marketplacePath
      });
      marketplace = null;
    }

    if (marketplace) {
      const parsedSkillNames = parseMarketplaceSkillNames(marketplace);

      for (const invalidEntry of parsedSkillNames.invalidEntries) {
        addFinding(findings, {
          severity: "error",
          ruleId: "repo/marketplace-skill-path-format",
          message: `marketplace skill path '${invalidEntry}' must match './skills/<name>'`,
          file: marketplacePath
        });
      }

      const missingFromMarketplace = setDifference(skillDirectories, parsedSkillNames.names);
      const missingFromSkills = setDifference(parsedSkillNames.names, skillDirectories);

      for (const missingSkill of missingFromMarketplace) {
        addFinding(findings, {
          severity: "error",
          ruleId: "repo/marketplace-includes-all-skills",
          message: `marketplace.json is missing skill '${missingSkill}'`,
          file: marketplacePath,
          skill: missingSkill
        });
      }

      for (const unknownSkill of missingFromSkills) {
        addFinding(findings, {
          severity: "error",
          ruleId: "repo/marketplace-skill-exists",
          message: `marketplace.json references unknown skill '${unknownSkill}'`,
          file: marketplacePath,
          skill: unknownSkill
        });
      }
    }
  }

  if (!(await fileExists(readmePath))) {
    addFinding(findings, {
      severity: "warning",
      ruleId: "repo/readme-exists",
      message: "README.md not found",
      file: readmePath
    });
  } else {
    const readmeContent = await fs.readFile(readmePath, "utf8");
    const readmeSkillNames = parseReadmeSkillNames(readmeContent);

    if (readmeSkillNames.length === 0) {
      addFinding(findings, {
        severity: "warning",
        ruleId: "repo/readme-skills-table-populated",
        message: "README.md has no '| `hig-*` |' skill table entries",
        file: readmePath
      });
    }

    const missingFromReadme = setDifference(skillDirectories, readmeSkillNames);
    const unknownInReadme = setDifference(readmeSkillNames, skillDirectories);

    for (const missingSkill of missingFromReadme) {
      addFinding(findings, {
        severity: "warning",
        ruleId: "repo/readme-includes-all-skills",
        message: `README.md skills table is missing '${missingSkill}'`,
        file: readmePath,
        skill: missingSkill
      });
    }

    for (const unknownSkill of unknownInReadme) {
      addFinding(findings, {
        severity: "warning",
        ruleId: "repo/readme-skill-exists",
        message: `README.md skills table references unknown skill '${unknownSkill}'`,
        file: readmePath,
        skill: unknownSkill
      });
    }
  }

  const errorCount = findings.filter((finding) => finding.severity === "error").length;
  const warningCount = findings.filter((finding) => finding.severity === "warning").length;
  const passed = errorCount === 0 && (!strict || warningCount === 0);

  return {
    directory: rootDirectory,
    checkedAt: new Date().toISOString(),
    strict,
    skillCount: skillDirectories.length,
    findings,
    summary: {
      errors: errorCount,
      warnings: warningCount,
      passed
    }
  };
};
