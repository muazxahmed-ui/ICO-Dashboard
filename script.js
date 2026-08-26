/* ============================================================
   IFAD TANZANIA — PROJECT PORTFOLIO COMMAND CENTRE
   CLEAN GOOGLE SHEETS CONNECTED VERSION

   IMPORTANT:
   Run index.html through VS Code Live Server.

   This file intentionally contains:
   - ONE CONFIG
   - ONE set of dashboard functions
   - ONE initializeDashboard()
   - ONE DOMContentLoaded listener
   ============================================================ */

/* ============================================================
   1. GOOGLE SHEETS CONFIGURATION
   ============================================================ */

const CONFIG = {
  KPI_CSV_URL:
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vRutNgZhOKTDMh98xxopabd4f-Eo683y-PHrEP-HvEA2DKqe8jCCNqElgH8zZK81A9zbkn7eHX_7sUK/pub?gid=0&single=true&output=csv",

  PROJECTS_CSV_URL:
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vRutNgZhOKTDMh98xxopabd4f-Eo683y-PHrEP-HvEA2DKqe8jCCNqElgH8zZK81A9zbkn7eHX_7sUK/pub?gid=1332765699&single=true&output=csv",

  MILESTONES_CSV_URL:
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vRutNgZhOKTDMh98xxopabd4f-Eo683y-PHrEP-HvEA2DKqe8jCCNqElgH8zZK81A9zbkn7eHX_7sUK/pub?gid=1467867682&single=true&output=csv",

  TIMELINE_CSV_URL:
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vRutNgZhOKTDMh98xxopabd4f-Eo683y-PHrEP-HvEA2DKqe8jCCNqElgH8zZK81A9zbkn7eHX_7sUK/pub?gid=996381250&single=true&output=csv",

  STAKEHOLDERS_CSV_URL:
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vRutNgZhOKTDMh98xxopabd4f-Eo683y-PHrEP-HvEA2DKqe8jCCNqElgH8zZK81A9zbkn7eHX_7sUK/pub?gid=793167100&single=true&output=csv",

  DISBURSEMENTS_CSV_URL:
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vRutNgZhOKTDMh98xxopabd4f-Eo683y-PHrEP-HvEA2DKqe8jCCNqElgH8zZK81A9zbkn7eHX_7sUK/pub?gid=1250461334&single=true&output=csv",

  ANNOUNCEMENTS_CSV_URL:
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vRutNgZhOKTDMh98xxopabd4f-Eo683y-PHrEP-HvEA2DKqe8jCCNqElgH8zZK81A9zbkn7eHX_7sUK/pub?gid=1917123801&single=true&output=csv",

  COSTAB_CSV_URL:
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vRutNgZhOKTDMh98xxopabd4f-Eo683y-PHrEP-HvEA2DKqe8jCCNqElgH8zZK81A9zbkn7eHX_7sUK/pub?gid=1865399191&single=true&output=csv",

  AWPB_CSV_URL:
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vRutNgZhOKTDMh98xxopabd4f-Eo683y-PHrEP-HvEA2DKqe8jCCNqElgH8zZK81A9zbkn7eHX_7sUK/pub?gid=1715315345&single=true&output=csv",

  FINANCING_CSV_URL:
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vRutNgZhOKTDMh98xxopabd4f-Eo683y-PHrEP-HvEA2DKqe8jCCNqElgH8zZK81A9zbkn7eHX_7sUK/pub?gid=60042670&single=true&output=csv",

  PROCUREMENT_CSV_URL:
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vRutNgZhOKTDMh98xxopabd4f-Eo683y-PHrEP-HvEA2DKqe8jCCNqElgH8zZK81A9zbkn7eHX_7sUK/pub?gid=1286712685&single=true&output=csv",

  GEOJSON_URL: "./tanzania-regions.geojson.json",

  SYNC_MINUTES: 5,

  ANNOUNCEMENT_SECONDS: 8,
};

/* ============================================================
   2. GENERAL HELPERS
   ============================================================ */

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function normalizeHeader(value) {
  return String(value || "")
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function getRowValue(row, aliases) {
  if (!row) {
    return "";
  }

  const wanted = aliases.map(normalizeHeader);

  for (const [key, value] of Object.entries(row)) {
    if (wanted.includes(normalizeHeader(key))) {
      return String(value ?? "").trim();
    }
  }

  return "";
}

function cleanName(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function normalizeProjectKey(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function toStatusClass(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function setText(id, value) {
  const element = document.getElementById(id);

  if (element) {
    element.textContent = value;
  }
}

function parseNumber(value) {
  if (value === null || value === undefined || value === "") {
    return 0;
  }

  let text = String(value)
    .replace(/[$€£,\s]/g, "")
    .replace(/%/g, "")
    .trim();

  let negative = false;

  if (text.startsWith("(") && text.endsWith(")")) {
    negative = true;
    text = text.slice(1, -1);
  }

  const suffix = (text.match(/[kmb]$/i) || [""])[0].toUpperCase();

  if (suffix) {
    text = text.slice(0, -1);
  }

  let number = parseFloat(text);

  if (!Number.isFinite(number)) {
    return 0;
  }

  const multiplier =
    {
      K: 1_000,
      M: 1_000_000,
      B: 1_000_000_000,
    }[suffix] || 1;

  number *= multiplier;

  return negative ? -number : number;
}

function formatShortDate(value) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString([], {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function setHTML(id, value) {
  const element = document.getElementById(id);

  if (element) {
    element.innerHTML = value;
  }
}

function getProjectLabelFromRow(row) {
  return (
    getRowValue(row, [
      "Project Code",
      "ProjectCode",
      "Project",
      "Project Name",
      "ProjectName",
      "Programme",
      "Program",
      "Name",
    ]) || ""
  );
}

function buildEmptyState(message) {
  return `
    <div class="empty-state">
      ${escapeHtml(message)}
    </div>
  `;
}

/* ============================================================
   3. CLOCK
   ============================================================ */

function updateClock() {
  const now = new Date();

  setText("clock", now.toLocaleTimeString());

  setText("date", now.toDateString());
}

function markSynced() {
  const now = new Date();

  setText(
    "lastSync",
    now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  );
}

/* ============================================================
   4. CSV PARSER
   ============================================================ */

function parseCSV(text) {
  const source = String(text || "").replace(/^\uFEFF/, "");

  if (!source.trim()) {
    return [];
  }

  const rows = [];

  let row = [];

  let cell = "";

  let insideQuotes = false;

  for (let i = 0; i < source.length; i++) {
    const character = source[i];

    if (character === '"') {
      if (insideQuotes && source[i + 1] === '"') {
        cell += '"';

        i++;
      } else {
        insideQuotes = !insideQuotes;
      }

      continue;
    }

    if (character === "," && !insideQuotes) {
      row.push(cell.trim());

      cell = "";

      continue;
    }

    if ((character === "\n" || character === "\r") && !insideQuotes) {
      if (character === "\r" && source[i + 1] === "\n") {
        i++;
      }

      row.push(cell.trim());

      cell = "";

      if (row.some((value) => String(value).trim() !== "")) {
        rows.push(row);
      }

      row = [];

      continue;
    }

    cell += character;
  }

  row.push(cell.trim());

  if (row.some((value) => String(value).trim() !== "")) {
    rows.push(row);
  }

  if (!rows.length) {
    return [];
  }

  const headers = rows[0].map((header) =>
    String(header || "")
      .replace(/^\uFEFF/, "")
      .trim(),
  );

  return rows
    .slice(1)
    .filter((values) => values.some((value) => String(value).trim() !== ""))
    .map((values) => {
      const object = {};

      headers.forEach((header, index) => {
        object[header] = values[index] ?? "";
      });

      return object;
    });
}

/* ============================================================
   5. GOOGLE SHEETS FETCH
   ============================================================ */

async function fetchCSV(url) {
  if (!url) {
    throw new Error("No Google Sheet URL supplied");
  }

  const separator = url.includes("?") ? "&" : "?";

  const finalURL = `${url}${separator}_=${Date.now()}`;

  const response = await fetch(finalURL, {
    method: "GET",
    cache: "no-store",
    redirect: "follow",
  });

  if (!response.ok) {
    throw new Error(`Google Sheets HTTP ${response.status}`);
  }

  const text = await response.text();

  if (/^\s*<!doctype html/i.test(text) || /^\s*<html/i.test(text)) {
    throw new Error(
      "Google returned HTML instead of CSV. Make sure this tab is Published to the web.",
    );
  }

  return text;
}

async function fetchWithRetry(url, attempts = 3) {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fetchCSV(url);
    } catch (error) {
      console.warn(
        `Google Sheet fetch failed - attempt ${attempt}/${attempts}`,
        error,
      );

      if (attempt === attempts) {
        throw error;
      }

      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    }
  }
}

async function getSheetRows(url) {
  const text = await fetchWithRetry(url);

  return parseCSV(text);
}

/* ============================================================
   6. KPI CARDS
   ============================================================ */

function findKPIElement(label) {
  const cards = document.querySelectorAll(".kpi-card");

  for (const card of cards) {
    const labelElement = card.querySelector("span");

    if (normalizeHeader(labelElement?.textContent) === normalizeHeader(label)) {
      return card.querySelector("h2");
    }
  }

  return null;
}

function setKPI(id, label, value) {
  const element = document.getElementById(id);

  if (element) {
    element.textContent = value;

    return;
  }

  const fallback = findKPIElement(label);

  if (fallback) {
    fallback.textContent = value;
  }
}

async function refreshKPIs() {
  try {
    const rows = await getSheetRows(CONFIG.KPI_CSV_URL);

    const kpi = rows[0];

    if (!kpi) {
      throw new Error("KPI tab contains no data");
    }

    console.log("📊 KPI DATA FROM GOOGLE:", kpi);

    const totalInvestment =
      getRowValue(kpi, ["TotalInvestment", "Total Investment"]) || "—";

    const totalProjects =
      getRowValue(kpi, ["TotalProjects", "Total Projects", "Projects"]) || "—";

    const activeProjects =
      getRowValue(kpi, ["ActiveProjects", "Active Projects"]) || "—";

    const beneficiaries =
      getRowValue(kpi, ["Beneficiaries", "Total Beneficiaries"]) || "—";

    const districts = getRowValue(kpi, ["Districts", "Total Districts"]) || "—";

    const jobs = getRowValue(kpi, ["Jobs", "Total Jobs"]) || "—";

    const progressRaw =
      getRowValue(kpi, [
        "PortfolioProgress",
        "Portfolio Progress",
        "Progress",
      ]) || "0";

    const progress = Math.max(
      0,
      Math.min(100, parseFloat(progressRaw.replace("%", "")) || 0),
    );

    setKPI("kpi-investment", "Total Investment", totalInvestment);

    setKPI("kpi-projects", "Projects", totalProjects);

    setKPI("kpi-active", "Active Projects", activeProjects);

    setKPI("kpi-beneficiaries", "Beneficiaries", beneficiaries);

    setKPI("kpi-districts", "Districts", districts);

    setKPI("kpi-jobs", "Jobs", jobs);

    const progressValue =
      document.getElementById("kpi-progress-value") ||
      findKPIElement("Portfolio Progress");

    if (progressValue) {
      progressValue.textContent = `${progress}%`;
    }

    const progressFill =
      document.getElementById("kpi-progress-fill") ||
      document.querySelector(".progress-fill");

    if (progressFill) {
      progressFill.style.width = `${progress}%`;
    }

    const portfolioCount = document.getElementById("portfolio-count");

    if (portfolioCount) {
      portfolioCount.textContent = `${activeProjects} Active Projects`;
    }

    markSynced();

    console.log("✅ KPI tab loaded successfully");
  } catch (error) {
    console.error("❌ KPI SHEET ERROR:", error);
  }
}

/* ============================================================
   7. PROJECT DEFINITIONS
   ============================================================ */

const DEFAULT_PROJECT_COLORS = [
  "#4f7942",
  "#f7c948",
  "#ef7d2d",
  "#3b82f6",
  "#8b5cf6",
];

const PROJECT_ALIASES = {
  csdtp: "csdtp",

  csdp: "csdtp",

  climatesmartdairytransformationprogramme: "csdtp",

  climatesmartdairytransformationprogram: "csdtp",

  climatesmartdairytransformationproject: "csdtp",

  climatesmartsmallholderdairytransformationproject: "csdtp",

  afdp: "afdp",

  agriculturefisheriesdevelopment: "afdp",

  agricultureandfisheriesdevelopment: "afdp",

  agricultureandfooddevelopmentproject: "afdp",

  agriculturefisheriesdevelopmentprogramme: "afdp",

  bbt: "bbt",

  bbtcoffee: "bbt",

  buildingabettertomorrow: "bbt",

  buildingabettertomorrowprogramme: "bbt",

  buildingabettertomorrowprogram: "bbt",

  tfsrph: "tfsrph",

  tfsrp: "tfsrph",

  trsp: "tfsrph",

  tfsrphorticulture: "tfsrph",

  foodsystemsresilience: "tfsrph",

  foodsystemresilience: "tfsrph",

  tanzaniafoodsystemsresilienceproject: "tfsrph",

  tanzaniafoodsystemsresilienceprojecth: "tfsrph",
};

const PROJECT_COVERAGE_OVERRIDES = {
  csdtp: {
    displayName: "C-SDTP",

    color: "#4f7942",

    description: "Climate Smart Smallholder Dairy Transformation Project",

    regions: [
      "Kagera",
      "Kigoma",
      "Katavi",
      "Rukwa",
      "Songwe",
      "Mbeya",
      "Njombe",
      "Ruvuma",
      "Morogoro",
      "Pwani",
      "Tanga",
      "Manyara",
      "Arusha",
      "Kilimanjaro",
      "Dar es Salaam",
      "Lindi",
    ],
  },

  afdp: {
    displayName: "AFDP",

    color: "#f7c948",

    description: "Agriculture & Fisheries Development Programme",

    regions: [
      "Geita",
      "Mwanza",
      "Shinyanga",
      "Tabora",
      "Singida",
      "Dodoma",
      "Morogoro",
      "Pwani",
      "Dar es Salaam",
      "Lindi",
      "Tanga",
      "Kilimanjaro",
      "Manyara",
      "Ruvuma",
      "Pemba",
      "Unguja",
    ],
  },

  bbt: {
    displayName: "BBT Coffee",

    color: "#ef7d2d",

    description: "Building a Better Tomorrow Programme",

    regions: ["Kagera", "Kigoma", "Rukwa"],
  },

  tfsrph: {
    displayName: "Food Systems Resilience",

    color: "#3b82f6",

    description: "Tanzania Food Systems Resilience Project",

    regions: [
      "Kagera",
      "Kigoma",
      "Katavi",
      "Rukwa",
      "Songwe",
      "Mbeya",
      "Iringa",
      "Ruvuma",
      "Arusha",
      "Kilimanjaro",
      "Manyara",
      "Tanga",
      "Pwani",
      "Dar es Salaam",
      "Mwanza",
      "Morogoro",
      "Dodoma",
      "Pemba",
      "Unguja",
    ],
  },
};

const PROJECT_ORDER = [
  "C-SDTP",
  "Food Systems Resilience",
  "BBT Coffee",
  "AFDP",
];

function getProjectOverride(projectName) {
  const normalized = normalizeProjectKey(projectName);

  const alias = PROJECT_ALIASES[normalized] || normalized;

  return PROJECT_COVERAGE_OVERRIDES[alias];
}

function getProjectColor(projectName) {
  const override = getProjectOverride(projectName);

  return override?.color || "#0b6e4f";
}

function getProjectName(project) {
  return getRowValue(project, [
    "Name",
    "Project",
    "ProjectName",
    "Project Name",
    "Title",
    "Short Name",
    "Project Short Name",
  ]);
}

function getProjectRegions(project) {
  return getRowValue(project, [
    "Regions",
    "Region",
    "Coverage",
    "Areas",
    "Project Regions",
    "Project Coverage",
  ]);
}

function buildDefaultProjectData() {
  const result = {};

  Object.values(PROJECT_COVERAGE_OVERRIDES).forEach((project) => {
    result[project.displayName] = {
      color: project.color,

      description: project.description,

      regions: [...project.regions],
    };
  });

  return result;
}

let projectData = buildDefaultProjectData();

let projectRows = [];

/* ============================================================
   8. PROJECT CARDS
   ============================================================ */

function buildProjectCard(project, index) {
  const projectName = getProjectName(project) || `Project ${index + 1}`;

  const override = getProjectOverride(projectName);

  const color =
    getRowValue(project, ["Color", "Colour"]) ||
    override?.color ||
    DEFAULT_PROJECT_COLORS[index % DEFAULT_PROJECT_COLORS.length];

  const description =
    getRowValue(project, ["Description", "Summary", "Project Description"]) ||
    override?.description ||
    "";

  const status = getRowValue(project, [
    "StatusLabel",
    "Status Label",
    "Status",
  ]);

  const progress = Math.max(
    0,
    Math.min(
      100,
      parseFloat(
        getRowValue(project, [
          "Progress",
          "Percent",
          "% Progress",
          "Progress %",
        ]),
      ) || 0,
    ),
  );

  const investment =
    getRowValue(project, [
      "Investment",
      "Funding",
      "Project Investment",
      "Total Investment",
    ]) || "—";

  const duration =
    getRowValue(project, ["Duration", "Timeline", "Project Duration"]) || "—";

  const beneficiaries =
    getRowValue(project, [
      "Beneficiaries",
      "Beneficiary",
      "Target",
      "Target Beneficiaries",
    ]) || "—";

  const projectStatus =
    getRowValue(project, ["Status", "Status Label", "Project Status"]) || "—";

  return `
    <div
      class="project-card compact-project-card"
      style="border-top-color: ${escapeHtml(color)}"
    >
      <div class="project-card-topline">
        ${
          status
            ? `
              <div
                class="status"
                style="background: ${escapeHtml(color)}"
              >
                ${escapeHtml(status.toUpperCase())}
              </div>
            `
            : ""
        }
      </div>

      <h3>
        ${escapeHtml(projectName)}
      </h3>

      <p class="project-subtitle">
        ${escapeHtml(description)}
      </p>

      <div
        class="progress-header compact-progress-header"
      >
        <span>
          Progress
        </span>

        <strong>
          ${progress}%
        </strong>
      </div>

      <div
        class="progress compact-progress"
      >
        <div
          class="fill"
          style="
            width: ${progress}%;
            background: ${escapeHtml(color)}
          "
        ></div>
      </div>

      <div
        class="project-details compact-project-details"
      >
        <div>
          <small>Invest.</small>
          <strong>
            ${escapeHtml(investment)}
          </strong>
        </div>

        <div>
          <small>Duration</small>
          <strong>
            ${escapeHtml(duration)}
          </strong>
        </div>

        <div>
          <small>Beneficiaries</small>
          <strong>
            ${escapeHtml(beneficiaries)}
          </strong>
        </div>

        <div>
          <small>Status</small>
          <strong>
            ${escapeHtml(projectStatus)}
          </strong>
        </div>
      </div>
    </div>
  `;
}

/* ============================================================
   9. PROJECTS — GOOGLE SHEET CONNECTION
   ============================================================ */

async function refreshProjects() {
  try {
    const rows = await getSheetRows(CONFIG.PROJECTS_CSV_URL);

    console.log("📁 PROJECT DATA FROM GOOGLE:", rows);

    console.log("📁 PROJECT HEADERS:", rows.length ? Object.keys(rows[0]) : []);

    if (!rows.length) {
      console.warn("Projects sheet returned no rows. Using fallback coverage.");

      projectRows = [];

      projectData = buildDefaultProjectData();

      renderMapAndLegend();

      if (document.getElementById("controlsProjectTabs")) {
        buildControlsProjectTabs();
        renderProjectDeliveryControls();
      }

      return;
    }

    const rowsWithColor = rows.map((project, index) => {
      const projectName = getProjectName(project);

      const override = getProjectOverride(projectName);

      return {
        ...project,

        __dashboardColor:
          getRowValue(project, ["Color", "Colour"]) ||
          override?.color ||
          DEFAULT_PROJECT_COLORS[index % DEFAULT_PROJECT_COLORS.length],
      };
    });

    projectRows = rowsWithColor;

    const portfolioGrid =
      document.getElementById("portfolioGrid") ||
      document.querySelector(".portfolio-grid");

    if (portfolioGrid) {
      portfolioGrid.innerHTML = rowsWithColor
        .map((row, index) => buildProjectCard(row, index))
        .join("");
    }

    const newProjectData = buildDefaultProjectData();

    rowsWithColor.forEach((project) => {
      const projectName = getProjectName(project);

      if (!projectName) {
        return;
      }

      const override = getProjectOverride(projectName);

      const sheetRegions = getProjectRegions(project)
        .split(/[,;|]/)
        .map((region) => region.trim())
        .filter(Boolean);

      const regions = sheetRegions.length
        ? sheetRegions
        : override?.regions || [];

      const displayName = override?.displayName || projectName;

      newProjectData[displayName] = {
        color: project.__dashboardColor,

        regions,

        description:
          getRowValue(project, [
            "Description",
            "Summary",
            "Project Description",
          ]) ||
          override?.description ||
          "Project coverage",
      };
    });

    projectData = newProjectData;

    renderMapAndLegend();

    if (document.getElementById("controlsProjectTabs")) {
      buildControlsProjectTabs();
      renderProjectDeliveryControls();
    }

    const portfolioCount = document.getElementById("portfolio-count");

    if (portfolioCount) {
      portfolioCount.textContent = `${rows.length} Active Projects`;
    }

    markSynced();

    console.log("✅ Projects tab loaded successfully");

    console.log("🗺️ MAP PROJECT DATA:", projectData);
  } catch (error) {
    console.error("❌ PROJECT SHEET ERROR:", error);

    projectRows = [];

    projectData = buildDefaultProjectData();

    renderMapAndLegend();

    if (document.getElementById("controlsProjectTabs")) {
      buildControlsProjectTabs();
      renderProjectDeliveryControls();
    }
  }
}

/* ============================================================
   10. TANZANIA MAP
   ============================================================ */

function regionMatchesCoverage(mapRegion, coverageRegion) {
  const mapName = cleanName(mapRegion);

  const coverageName = cleanName(coverageRegion);

  if (mapName === coverageName) {
    return true;
  }

  if (coverageName === "pemba" && mapName.includes("pemba")) {
    return true;
  }

  if (coverageName === "unguja") {
    if (mapName.includes("unguja")) {
      return true;
    }

    if (mapName === "mjini magharibi") {
      return true;
    }
  }

  if (
    coverageName.replace(/\s/g, "") === "daressalaam" &&
    mapName.replace(/\s/g, "") === "daressalaam"
  ) {
    return true;
  }

  return false;
}

function getProjectsForRegion(regionName) {
  const projects = [];

  Object.entries(projectData).forEach(([projectName, project]) => {
    const match = project.regions.some((region) =>
      regionMatchesCoverage(regionName, region),
    );

    if (match) {
      projects.push({
        name: projectName,
        ...project,
      });
    }
  });

  return projects;
}

function getRegionName(feature) {
  const properties = feature?.properties || {};

  return (
    properties.NAME_1 ||
    properties.name ||
    properties.NAME ||
    properties.Region ||
    properties.region ||
    properties.shapeName ||
    properties.ADM1_EN ||
    properties.admin1Name ||
    "Unknown Region"
  );
}

/* ============================================================
   11. MAP COLORS
   ============================================================ */

function hexToRgb(hex) {
  const value = String(hex || "#999999")
    .replace("#", "")
    .trim();

  const full =
    value.length === 3
      ? value
          .split("")
          .map((character) => character + character)
          .join("")
      : value;

  const integer = parseInt(full, 16);

  if (Number.isNaN(integer)) {
    return {
      r: 153,
      g: 153,
      b: 153,
    };
  }

  return {
    r: (integer >> 16) & 255,

    g: (integer >> 8) & 255,

    b: integer & 255,
  };
}

function blendHexColors(colors) {
  if (!colors.length) {
    return "#e5e7eb";
  }

  if (colors.length === 1) {
    return colors[0];
  }

  const rgb = colors.map(hexToRgb);

  const count = rgb.length;

  const r = Math.round(rgb.reduce((sum, color) => sum + color.r, 0) / count);

  const g = Math.round(rgb.reduce((sum, color) => sum + color.g, 0) / count);

  const b = Math.round(rgb.reduce((sum, color) => sum + color.b, 0) / count);

  return `rgb(${r}, ${g}, ${b})`;
}

const MAJOR_REGION_LABELS = new Set([
  "mwanza",
  "arusha",
  "dodoma",
  "dar es salaam",
  "mbeya",
  "kigoma",
  "morogoro",
  "tanga",
  "mtwara",
]);

function shouldLabelRegion(regionName) {
  return MAJOR_REGION_LABELS.has(cleanName(regionName));
}
function getPrimaryProjectColor(projects) {
  if (!projects || !projects.length) {
    return "#e5e7eb";
  }

  return projects[0].color || "#4f7942";
}

function buildProjectChips(projects) {
  if (!projects.length) {
    return `<span class="map-project-chip empty">No active project</span>`;
  }

  return projects
    .map(
      (project) => `
        <span class="map-project-chip">
          <span
            class="map-project-chip-dot"
            style="background:${escapeHtml(project.color)}"
          ></span>
          ${escapeHtml(project.name)}
        </span>
      `,
    )
    .join("");
}

function addMultiProjectBadge(layer, regionName, projects) {
  if (!map || !multiProjectBadgeLayer || projects.length < 2) {
    return;
  }

  const center = layer.getBounds().getCenter();

  const badge = L.marker(center, {
    interactive: false,
    icon: L.divIcon({
      className: "multi-project-count-badge-wrap",
      html: `
        <div class="multi-project-count-badge" title="${escapeHtml(regionName)}: ${projects.length} projects">
          ${projects.length}
        </div>
      `,
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    }),
  });

  multiProjectBadgeLayer.addLayer(badge);
}
/* ============================================================
   12. MAP STYLING
   ============================================================ */

function getRegionStyle(feature) {
  const regionName = getRegionName(feature);

  const projects = getProjectsForRegion(regionName);

  /* No project */
  if (!projects.length) {
    return {
      fillColor: "#e9ecef",
      color: "#d5dde3",
      weight: 1,
      dashArray: "4 4",
      fillOpacity: 0.35,
    };
  }

  /* One project */
  if (projects.length === 1) {
    return {
      fillColor: projects[0].color,
      color: "#ffffff",
      weight: 1.5,
      dashArray: null,
      fillOpacity: 0.9,
    };
  }

  /*
     Multiple projects.

     This temporary white fill is replaced
     with a multi-colour SVG stripe pattern
     after Leaflet creates the region path.
  */
  return {
    fillColor: "#ffffff",
    color: "#ffffff",
    weight: 1.8,
    dashArray: null,
    fillOpacity: 1,
  };
}
/* ============================================================
   MULTI-PROJECT REGION STRIPES
   ============================================================ */

function makeMapPatternId(regionName, projects) {
  const regionKey = String(regionName)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

  const projectKey = projects
    .map((project) =>
      String(project.name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-"),
    )
    .join("-");

  return `map-pattern-${regionKey}-${projectKey}`;
}

function createMultiProjectPattern(layer, regionName, projects) {
  if (!layer || !layer._path || projects.length < 2) {
    return;
  }

  const path = layer._path;

  const svg = path.ownerSVGElement;

  if (!svg) {
    return;
  }

  const SVG_NS = "http://www.w3.org/2000/svg";

  let defs = svg.querySelector("defs");

  if (!defs) {
    defs = document.createElementNS(SVG_NS, "defs");

    svg.insertBefore(defs, svg.firstChild);
  }

  const patternId = makeMapPatternId(regionName, projects);

  let pattern = svg.querySelector(`#${patternId}`);

  if (!pattern) {
    pattern = document.createElementNS(SVG_NS, "pattern");

    const stripeWidth = 9;

    const patternWidth = stripeWidth * projects.length;

    pattern.setAttribute("id", patternId);

    pattern.setAttribute("patternUnits", "userSpaceOnUse");

    pattern.setAttribute("width", patternWidth);

    pattern.setAttribute("height", patternWidth);

    pattern.setAttribute("patternTransform", "rotate(35)");

    projects.forEach((project, index) => {
      const stripe = document.createElementNS(SVG_NS, "rect");

      stripe.setAttribute("x", index * stripeWidth);

      stripe.setAttribute("y", 0);

      stripe.setAttribute("width", stripeWidth);

      stripe.setAttribute("height", patternWidth);

      stripe.setAttribute("fill", project.color);

      pattern.appendChild(stripe);
    });

    defs.appendChild(pattern);
  }

  path.setAttribute("fill", `url(#${patternId})`);

  path.setAttribute("fill-opacity", "0.95");
}
/* ============================================================
   13. LEAFLET MAP
   ============================================================ */

let map = null;

let geojsonData = null;

let geojsonLayer = null;

let multiProjectBadgeLayer = null;

function initializeMap() {
  if (typeof L === "undefined") {
    console.error("Leaflet is not loaded.");

    return;
  }

  const mapElement = document.getElementById("tanzaniaMap");

  if (!mapElement) {
    console.warn("Could not find #tanzaniaMap");

    return;
  }

  if (map) {
    return;
  }

  map = L.map("tanzaniaMap", {
    zoomControl: false,
    dragging: false,
    scrollWheelZoom: false,
    doubleClickZoom: false,
    boxZoom: false,
    keyboard: false,
    touchZoom: false,
    tap: false,
    attributionControl: false,
  });
}

async function loadGeoJSON() {
  const mapElement = document.getElementById("tanzaniaMap");

  if (!mapElement || typeof L === "undefined") {
    return;
  }

  try {
    const response = await fetch(`${CONFIG.GEOJSON_URL}?_=${Date.now()}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`GeoJSON HTTP ${response.status}`);
    }

    geojsonData = await response.json();

    console.log(
      "✅ Tanzania GeoJSON loaded:",
      geojsonData.features?.length,
      "regions",
    );

    renderMapAndLegend();
  } catch (error) {
    console.error("❌ TANZANIA GEOJSON ERROR:", error);

    mapElement.innerHTML = `
      <div
        style="
          height:100%;
          display:flex;
          justify-content:center;
          align-items:center;
          text-align:center;
          color:#64748b;
          padding:20px;
        "
      >
        Tanzania map file could not be loaded.
        Check that
        <strong>
          tanzania-regions.geojson.json
        </strong>
        is in the same folder as index.html.
      </div>
    `;
  }
}

function renderMapAndLegend() {
  renderLegend();

  if (!geojsonData) {
    return;
  }

  initializeMap();

  if (!map) {
    return;
  }

  if (geojsonLayer) {
    map.removeLayer(geojsonLayer);
  }

  geojsonLayer = L.geoJSON(geojsonData, {
    style: getRegionStyle,

    onEachFeature(feature, layer) {
      const regionName = getRegionName(feature);

      const projects = getProjectsForRegion(regionName);

      /* --------------------------------
             APPLY MULTI-COLOUR STRIPES
             -------------------------------- */

      layer.on("add", () => {
        if (projects.length > 1) {
          requestAnimationFrame(() => {
            createMultiProjectPattern(layer, regionName, projects);
          });
        }
      });

      /* --------------------------------
             REGION LABELS
             -------------------------------- */

      if (shouldLabelRegion(regionName)) {
        const tooltipClass = projects.length
          ? "region-label active-label"
          : "region-label";

        layer.bindTooltip(regionName, {
          permanent: true,

          direction: "center",

          className: tooltipClass,
        });
      }

      /* --------------------------------
             POPUP
             -------------------------------- */

      const projectNames = projects.length
        ? projects.map((project) => project.name).join(" + ")
        : "No Active Project";

      layer.bindPopup(`
            <div class="map-popup">

              <strong>
                ${escapeHtml(regionName)}
              </strong>


              ${
                projects.length > 1
                  ? `
                    <p>
                      ${projects.length}
                      active projects
                    </p>

                    <div
                      class="map-project-list"
                    >

                      ${projects
                        .map(
                          (project) => `
                            <div
                              class="map-project-row"
                            >

                              <span
                                class="map-project-dot"
                                style="
                                  background:
                                  ${escapeHtml(project.color)}
                                "
                              ></span>

                              <span>
                                ${escapeHtml(project.name)}
                              </span>

                            </div>
                          `,
                        )
                        .join("")}

                    </div>
                  `
                  : `
                    <p>
                      ${escapeHtml(projectNames)}
                    </p>
                  `
              }

            </div>
          `);

      /* --------------------------------
             HOVER
             -------------------------------- */

      layer.on({
        mouseover(event) {
          event.target.setStyle({
            weight: 3,

            color: "#0f172a",

            fillOpacity: 1,
          });

          /*
                 Leaflet setStyle() resets
                 the SVG fill, so restore
                 stripes immediately.
              */

          if (projects.length > 1) {
            requestAnimationFrame(() => {
              createMultiProjectPattern(layer, regionName, projects);
            });
          }

          if (event.target.bringToFront) {
            event.target.bringToFront();
          }
        },

        mouseout(event) {
          if (geojsonLayer) {
            geojsonLayer.resetStyle(event.target);
          }

          /*
                 Restore stripe pattern
                 after Leaflet resets style.
              */

          if (projects.length > 1) {
            requestAnimationFrame(() => {
              createMultiProjectPattern(layer, regionName, projects);
            });
          }
        },

        click() {
          layer.openPopup();
        },
      });
    },
  }).addTo(map);

  /* --------------------------------
     APPLY PATTERNS AGAIN AFTER
     ALL REGIONS EXIST
     -------------------------------- */

  requestAnimationFrame(() => {
    geojsonLayer.eachLayer((layer) => {
      const feature = layer.feature;

      if (!feature) {
        return;
      }

      const regionName = getRegionName(feature);

      const projects = getProjectsForRegion(regionName);

      if (projects.length > 1) {
        createMultiProjectPattern(layer, regionName, projects);
      }
    });
  });

  /* --------------------------------
     FIT MAP
     -------------------------------- */

  const bounds = geojsonLayer.getBounds();

  if (bounds.isValid()) {
    map.fitBounds(bounds, {
      padding: [10, 10],
    });
  }

  setTimeout(() => {
    if (!map) {
      return;
    }

    map.invalidateSize();

    if (geojsonLayer) {
      const refreshedBounds = geojsonLayer.getBounds();

      if (refreshedBounds.isValid()) {
        map.fitBounds(refreshedBounds, {
          padding: [10, 10],
        });
      }
    }
  }, 300);
}
/* ============================================================
   14. MAP LEGEND
   ============================================================ */

function renderLegend() {
  const element = document.getElementById("projectLegend");

  if (!element) {
    return;
  }

  const projects = Object.entries(projectData);

  const projectItems = projects
    .map(([name, project]) => {
      const regionCount = project.regions.length;

      return `
            <div class="legend-item">

              <span
                class="legend-color"
                style="
                  background:
                  ${escapeHtml(project.color)};
                "
              ></span>

              <div
                class="legend-text"
              >

                <strong>
                  ${escapeHtml(name)}
                </strong>

                <p>
                  ${regionCount}
                  region${regionCount === 1 ? "" : "s"}
                </p>

                ${
                  project.description
                    ? `
                      <small>
                        ${escapeHtml(project.description)}
                      </small>
                    `
                    : ""
                }

              </div>

            </div>
          `;
    })
    .join("");

  element.innerHTML =
    projectItems +
    `
      <div
        class="
          legend-item
          no-project
        "
      >

        <span
          class="legend-color"
          style="
            background:
            #e5e7eb;
          "
        ></span>

        <div class="legend-text">
          <strong>
            Not Covered
          </strong>

          <p>
            Remaining regions
          </p>
        </div>

      </div>
    `;
}

/* ============================================================
   15. PORTFOLIO TIMELINE
   ============================================================ */

async function refreshTimeline() {
  const element = document.getElementById("timeline");

  if (!element) {
    return;
  }

  try {
    const rows = await getSheetRows(CONFIG.TIMELINE_CSV_URL);

    console.log("📅 TIMELINE DATA:", rows);

    console.log(
      "📅 TIMELINE HEADERS:",
      rows.length ? Object.keys(rows[0]) : [],
    );

    if (!rows.length) {
      element.innerHTML = `
        <div class="empty-state">
          No timeline data available.
        </div>
      `;

      return;
    }

    element.innerHTML = rows
      .map((row) => {
        const project =
          getRowValue(row, [
            "Project",
            "Project Name",
            "ProjectName",
            "Programme",
            "Program",
            "Project Short Name",
          ]) || "Portfolio";

        const title =
          getRowValue(row, [
            "Milestone",
            "Milestone Name",
            "Activity",
            "Activity Name",
            "Event",
            "Event Name",
            "Title",
            "Task",
            "Description",
            "Name",
          ]) || "Portfolio activity";

        const date = getRowValue(row, [
          "Date",
          "Milestone Date",
          "Event Date",
          "Start Date",
          "Target Date",
          "Deadline",
          "Due Date",
        ]);

        const status = getRowValue(row, [
          "Status",
          "Status Label",
          "Phase",
          "Progress Status",
        ]);

        const color = getProjectColor(project);

        return `
            <div
              class="timeline-item"
              style="
                --timeline-color:
                ${escapeHtml(color)}
              "
            >

              <span
                class="timeline-project"
              >
                ${escapeHtml(project)}
              </span>

              <div
                class="timeline-body"
              >
                <strong>
                  ${escapeHtml(title)}
                </strong>

                <div
                  class="timeline-meta"
                >
                  ${
                    date
                      ? `
                        <span>
                          📅
                          ${escapeHtml(date)}
                        </span>
                      `
                      : ""
                  }

                  ${
                    status
                      ? `
                        <span>
                          ${escapeHtml(status)}
                        </span>
                      `
                      : ""
                  }

                </div>

              </div>

            </div>
          `;
      })
      .join("");

    element.classList.add("populated");

    console.log("✅ Timeline loaded:", rows.length);
  } catch (error) {
    console.error("❌ TIMELINE ERROR:", error);

    element.innerHTML = `
      <div class="empty-state">
        Timeline data could not be loaded.
      </div>
    `;
  }
}

/* ============================================================
   16. UPCOMING MISSIONS
   ============================================================ */

async function refreshMilestones() {
  const element = document.getElementById("milestones");

  if (!element) {
    return;
  }

  try {
    const rows = await getSheetRows(CONFIG.MILESTONES_CSV_URL);

    console.log("✈️ MISSIONS DATA:", rows);

    console.log(
      "✈️ MISSIONS HEADERS:",
      rows.length ? Object.keys(rows[0]) : [],
    );

    if (!rows.length) {
      element.innerHTML = `
        <div class="empty-state">
          No upcoming missions available.
        </div>
      `;

      return;
    }

    element.innerHTML = rows
      .map((row) => {
        const project =
          getRowValue(row, [
            "Project",
            "Project Name",
            "ProjectName",
            "Programme",
            "Program",
            "Project Short Name",
          ]) || "Portfolio";

        const title =
          getRowValue(row, [
            "Mission",
            "Mission Name",
            "Mission Title",
            "Mission Activity",
            "Milestone",
            "Milestone Name",
            "Activity",
            "Activity Name",
            "Event",
            "Event Name",
            "Title",
            "Description",
            "Name",
          ]) || "Upcoming mission";

        const date = getRowValue(row, [
          "Date",
          "Mission Date",
          "Start Date",
          "End Date",
          "Target Date",
          "Deadline",
          "Due Date",
        ]);

        const status =
          getRowValue(row, [
            "Status",
            "Status Label",
            "Phase",
            "Mission Status",
          ]) || "Planned";

        const color = getProjectColor(project);

        const statusClass = toStatusClass(status) || "planned";

        return `
            <div
              class="mission-item"
              style="
                --mission-color:
                ${escapeHtml(color)}
              "
            >

              <div
                class="mission-top"
              >
                <span
                  class="mission-project"
                >
                  ${escapeHtml(project)}
                </span>

                <span
                  class="
                    mission-status
                    mission-${escapeHtml(statusClass)}
                  "
                >
                  ${escapeHtml(status)}
                </span>
              </div>

              <strong
                class="mission-title"
              >
                ${escapeHtml(title)}
              </strong>

              ${
                date
                  ? `
                    <div
                      class="mission-date"
                    >
                      📅
                      ${escapeHtml(date)}
                    </div>
                  `
                  : ""
              }

            </div>
          `;
      })
      .join("");

    element.classList.add("populated");

    console.log("✅ Missions loaded:", rows.length);
  } catch (error) {
    console.error("❌ MISSIONS ERROR:", error);

    element.innerHTML = `
      <div class="empty-state">
        Mission data could not be loaded.
      </div>
    `;
  }
}

/* ============================================================
   17. PROJECT STAKEHOLDERS — ROTATING PROJECT CARDS
   ============================================================ */

let stakeholderRows = [];

let stakeholderRotationTimer = null;

const STAKEHOLDER_ROTATION_MS = 4500;

function stopStakeholderRotation() {
  if (stakeholderRotationTimer) {
    clearInterval(stakeholderRotationTimer);

    stakeholderRotationTimer = null;
  }
}

function getStakeholderProject(row) {
  return (
    getRowValue(row, [
      "Project",
      "Project Name",
      "ProjectName",
      "Programme",
      "Program",
    ]) || "Portfolio"
  );
}

function buildStakeholderSlide(row, index, total) {
  const stakeholder =
    getRowValue(row, [
      "Stakeholder",
      "Stakeholder Name",
      "Organisation",
      "Organization",
      "Institution",
      "Partner",
      "Partner Name",
      "Name",
    ]) || "Unnamed stakeholder";

  const role = getRowValue(row, [
    "Role",
    "Responsibility",
    "Description",
    "Function",
  ]);

  const category =
    getRowValue(row, [
      "Category",
      "Stakeholder Category",
      "Type",
      "Stakeholder Type",
      "Partner Type",
    ]) || "Partner";

  const engagement = getRowValue(row, ["Engagement", "Engagement Level"]);

  const influence = getRowValue(row, ["Influence", "Influence Level"]);

  const status = getRowValue(row, ["Status", "Status Label"]);

  const nextAction = getRowValue(row, [
    "Next Action",
    "NextAction",
    "Next Step",
    "NextStep",
    "Action",
  ]);

  return `
    <div
      class="stakeholder-slide"
    >

      <div
        class="stakeholder-slide-top"
      >

        <div
          class="stakeholder-identity"
        >

          <strong
            class="stakeholder-name"
          >
            ${escapeHtml(stakeholder)}
          </strong>

          ${
            role
              ? `
                <span
                  class="stakeholder-role-new"
                >
                  ${escapeHtml(role)}
                </span>
              `
              : ""
          }

        </div>

        <span
          class="stakeholder-counter"
        >
          ${index + 1} / ${total}
        </span>

      </div>

      <div
        class="stakeholder-chip-row"
      >

        ${
          category
            ? `
              <span
                class="stakeholder-chip category-chip"
              >
                ${escapeHtml(category)}
              </span>
            `
            : ""
        }

        ${
          engagement
            ? `
              <span
                class="stakeholder-chip"
              >
                <small>
                  Engagement
                </small>

                ${escapeHtml(engagement)}
              </span>
            `
            : ""
        }

        ${
          influence
            ? `
              <span
                class="stakeholder-chip"
              >
                <small>
                  Influence
                </small>

                ${escapeHtml(influence)}
              </span>
            `
            : ""
        }

        ${
          status
            ? `
              <span
                class="
                  stakeholder-chip
                  stakeholder-status-chip
                  status-${escapeHtml(toStatusClass(status))}
                "
              >
                ${escapeHtml(status)}
              </span>
            `
            : ""
        }

      </div>

      ${
        nextAction
          ? `
            <div
              class="stakeholder-action"
            >
              <span>
                Next Action
              </span>

              <strong>
                ${escapeHtml(nextAction)}
              </strong>
            </div>
          `
          : ""
      }

    </div>
  `;
}

async function refreshStakeholders() {
  const element = document.getElementById("stakeholders");

  if (!element) {
    return;
  }

  try {
    stakeholderRows = await getSheetRows(CONFIG.STAKEHOLDERS_CSV_URL);

    console.log("🤝 STAKEHOLDER DATA:", stakeholderRows);

    console.log(
      "🤝 STAKEHOLDER HEADERS:",
      stakeholderRows.length ? Object.keys(stakeholderRows[0]) : [],
    );

    if (!stakeholderRows.length) {
      stopStakeholderRotation();

      element.innerHTML = `
        <div class="empty-state">
          No stakeholder data available.
        </div>
      `;

      return;
    }

    const select = document.getElementById("stakeholderProjectSelect");

    const projects = [
      ...new Set(
        stakeholderRows
          .map((row) => getStakeholderProject(row))
          .filter(Boolean),
      ),
    ];

    if (select) {
      select.innerHTML = `
        <option value="ALL">
          All Projects
        </option>
      `;

      projects.forEach((project) => {
        const option = document.createElement("option");

        option.value = project;

        option.textContent = project;

        select.appendChild(option);
      });

      select.onchange = function () {
        renderStakeholders(this.value);
      };
    }

    renderStakeholders("ALL");

    console.log("✅ Stakeholders loaded:", stakeholderRows.length);
  } catch (error) {
    stopStakeholderRotation();

    console.error("❌ STAKEHOLDERS ERROR:", error);

    element.innerHTML = `
      <div class="empty-state">
        Stakeholder data could not be loaded.
      </div>
    `;
  }
}

function renderStakeholders(filter = "ALL") {
  const element = document.getElementById("stakeholders");

  if (!element) {
    return;
  }

  stopStakeholderRotation();

  let rows = stakeholderRows;

  if (filter !== "ALL") {
    rows = rows.filter((row) => {
      const project = getStakeholderProject(row);

      return normalizeProjectKey(project) === normalizeProjectKey(filter);
    });
  }

  if (!rows.length) {
    element.innerHTML = `
      <div class="empty-state">
        No stakeholders found.
      </div>
    `;

    return;
  }

  const groupedProjects = new Map();

  rows.forEach((row) => {
    const project = getStakeholderProject(row);

    if (!groupedProjects.has(project)) {
      groupedProjects.set(project, []);
    }

    groupedProjects.get(project).push(row);
  });

  const groups = Array.from(groupedProjects.entries());

  const indexes = groups.map(() => 0);

  element.innerHTML = `
    <div
      class="
        stakeholder-project-grid
        ${groups.length === 1 ? "single-project" : ""}
      "
    >

      ${groups
        .map(([project, projectRows], groupIndex) => {
          const color = getProjectColor(project);

          return `
              <div
                class="stakeholder-project-card"
                style="
                  --project-color:
                  ${escapeHtml(color)};
                "
              >

                <div
                  class="stakeholder-project-title"
                >

                  <div
                    class="stakeholder-project-name"
                  >
                    <span
                      class="stakeholder-project-dot"
                    ></span>

                    <h3>
                      ${escapeHtml(project)}
                    </h3>
                  </div>

                  <span
                    class="stakeholder-count"
                  >
                    ${projectRows.length}
                    stakeholder${projectRows.length === 1 ? "" : "s"}
                  </span>

                </div>

                <div
                  class="stakeholder-rotating-slot"
                  data-group-index="${groupIndex}"
                >
                  ${buildStakeholderSlide(
                    projectRows[0],
                    0,
                    projectRows.length,
                  )}
                </div>

                ${
                  projectRows.length > 1
                    ? `
                      <div
                        class="stakeholder-rotation-track"
                      >
                        <span
                          class="
                            stakeholder-rotation-progress
                            running
                          "
                          data-progress-index="${groupIndex}"
                        ></span>
                      </div>
                    `
                    : ""
                }

              </div>
            `;
        })
        .join("")}

    </div>
  `;

  element.classList.add("populated");

  const hasRotatingProjects = groups.some(
    ([, projectRows]) => projectRows.length > 1,
  );

  if (!hasRotatingProjects) {
    return;
  }

  stakeholderRotationTimer = setInterval(() => {
    if (element.matches(":hover")) {
      return;
    }

    groups.forEach(([project, projectRows], groupIndex) => {
      if (projectRows.length <= 1) {
        return;
      }

      indexes[groupIndex] = (indexes[groupIndex] + 1) % projectRows.length;

      const slot = element.querySelector(`[data-group-index="${groupIndex}"]`);

      if (!slot) {
        return;
      }

      slot.classList.add("is-changing");

      setTimeout(() => {
        if (!slot.isConnected) {
          return;
        }

        slot.innerHTML = buildStakeholderSlide(
          projectRows[indexes[groupIndex]],
          indexes[groupIndex],
          projectRows.length,
        );

        requestAnimationFrame(() => {
          slot.classList.remove("is-changing");
        });

        const progress = element.querySelector(
          `[data-progress-index="${groupIndex}"]`,
        );

        if (progress) {
          progress.classList.remove("running");

          void progress.offsetWidth;

          progress.classList.add("running");
        }
      }, 180);
    });
  }, STAKEHOLDER_ROTATION_MS);
}

/* ============================================================
   18. DISBURSEMENTS
   ============================================================ */

let disbursementRows = [];

let disbursementChart = null;

async function refreshDisbursements() {
  try {
    disbursementRows = await getSheetRows(CONFIG.DISBURSEMENTS_CSV_URL);

    console.log("💰 DISBURSEMENT DATA:", disbursementRows);

    console.log(
      "💰 DISBURSEMENT HEADERS:",
      disbursementRows.length ? Object.keys(disbursementRows[0]) : [],
    );

    const select = document.getElementById("disbursementProjectSelect");

    const projects = [
      ...new Set(
        disbursementRows
          .map((row) =>
            getRowValue(row, [
              "Project",
              "Project Name",
              "ProjectName",
              "Programme",
              "Program",
            ]),
          )
          .filter(Boolean),
      ),
    ];

    if (select) {
      select.innerHTML = `
        <option value="PORTFOLIO">
          Portfolio
        </option>
      `;

      projects.forEach((project) => {
        const option = document.createElement("option");

        option.value = project;

        option.textContent = project;

        select.appendChild(option);
      });

      select.onchange = function () {
        renderDisbursement(this.value);
      };
    }

    renderDisbursement("PORTFOLIO");

    console.log("✅ Disbursements loaded:", disbursementRows.length);
  } catch (error) {
    console.error("❌ DISBURSEMENT ERROR:", error);

    setText("disb-current", "—");

    setText("disb-cumulative", "—");

    setText("disb-remaining", "—");

    setText("disb-rate", "—");
  }
}

function formatDashboardMoney(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return "—";
  }

  if (Math.abs(number) >= 1000000) {
    return `$${(number / 1000000).toFixed(2)}M`;
  }

  if (Math.abs(number) >= 1000) {
    return `$${(number / 1000).toFixed(1)}K`;
  }

  return `$${number.toLocaleString()}`;
}

function renderDisbursement(projectFilter = "PORTFOLIO") {
  let rows = disbursementRows;

  if (projectFilter !== "PORTFOLIO") {
    rows = rows.filter((row) => {
      const project = getRowValue(row, [
        "Project",
        "Project Name",
        "ProjectName",
        "Programme",
        "Program",
      ]);

      return (
        normalizeProjectKey(project) === normalizeProjectKey(projectFilter)
      );
    });
  }

  if (!rows.length) {
    console.warn("No disbursement rows found.");

    setText("disb-current", "—");

    setText("disb-cumulative", "—");

    setText("disb-remaining", "—");

    setText("disb-rate", "—");

    setText("disb-envelope", "—");

    setText("disb-ytd", "—");

    setText("disb-contracts", "—");

    setText("disb-contract-value", "—");

    setText("disb-planned", "—");

    return;
  }

  let current = 0;
  let cumulative = 0;
  let remaining = 0;
  let yearly = 0;
  let ytd = 0;
  let contracts = 0;
  let contractValue = 0;
  let planned = 0;

  rows.forEach((row) => {
    current += parseNumber(
      getRowValue(row, [
        "Current IFAD Amount",
        "Current IFAD",
        "IFAD Amount",
        "Current Amount",
        "Approved Amount",
        "Financing Amount",
        "Total Financing",
        "IFAD Financing",
      ]),
    );

    cumulative += parseNumber(
      getRowValue(row, [
        "Cumulative Disbursed",
        "Cumulative Disbursement",
        "Cumulative",
        "Disbursed",
        "Disbursed Amount",
        "Total Disbursed",
      ]),
    );

    remaining += parseNumber(
      getRowValue(row, [
        "Remaining Balance",
        "Remaining",
        "Balance",
        "Undisbursed",
        "Undisbursed Balance",
      ]),
    );

    yearly += parseNumber(
      getRowValue(row, [
        "Yearly Envelope",
        "Annual Envelope",
        "Annual Allocation",
        "Yearly Allocation",
        "Yearly",
      ]),
    );

    ytd += parseNumber(
      getRowValue(row, [
        "Disbursed YTD",
        "YTD Disbursed",
        "YTD",
        "Disbursement YTD",
      ]),
    );

    contracts += parseNumber(
      getRowValue(row, [
        "Open Contracts",
        "Contracts",
        "Number of Contracts",
        "Active Contracts",
      ]),
    );

    contractValue += parseNumber(
      getRowValue(row, [
        "Contracts Value",
        "Contract Value",
        "Total Contract Value",
      ]),
    );

    planned += parseNumber(
      getRowValue(row, [
        "Planned Contract Payments",
        "Planned Payments",
        "Planned Payment",
        "Planned",
      ]),
    );
  });

  if (remaining === 0 && current > cumulative) {
    remaining = current - cumulative;
  }

  const rate = current > 0 ? (cumulative / current) * 100 : 0;

  setText("disb-current", current ? formatDashboardMoney(current) : "—");

  setText(
    "disb-cumulative",
    cumulative ? formatDashboardMoney(cumulative) : "—",
  );

  setText("disb-remaining", remaining ? formatDashboardMoney(remaining) : "—");

  setText("disb-rate", current ? `${rate.toFixed(1)}%` : "—");

  setText("disb-envelope", yearly ? formatDashboardMoney(yearly) : "—");

  setText("disb-ytd", ytd ? formatDashboardMoney(ytd) : "—");

  setText("disb-contracts", contracts ? contracts.toLocaleString() : "—");

  setText(
    "disb-contract-value",
    contractValue ? formatDashboardMoney(contractValue) : "—",
  );

  setText("disb-planned", planned ? formatDashboardMoney(planned) : "—");

  const canvas = document.getElementById("disbursementChart");

  if (canvas && typeof Chart !== "undefined") {
    const ctx = canvas.getContext("2d");

    if (disbursementChart) {
      disbursementChart.destroy();
    }

    disbursementChart = new Chart(ctx, {
      type: "doughnut",

      data: {
        labels: ["Cumulative Disbursed", "Remaining Balance"],

        datasets: [
          {
            data: [cumulative, Math.max(remaining, 0)],

            backgroundColor: ["#0b6e4f", "#dfe7e3"],

            borderWidth: 0,
          },
        ],
      },

      options: {
        responsive: true,

        maintainAspectRatio: false,

        cutout: "68%",

        plugins: {
          legend: {
            position: "bottom",
          },
        },
      },
    });
  }
}

/* ============================================================
   19. PROJECT DELIVERY & CONTROLS
   ============================================================ */

let costabRows = [];

let awpbRows = [];

let financingRows = [];

let procurementRows = [];

let selectedControlsProject = "";

let costabChart = null;

let awpbChart = null;

let financingChart = null;

/* ============================================================
   FINANCING LEGEND ROTATION
   ============================================================ */

let financingLegendTimer = null;
let financingLegendPage = 0;

const FINANCING_LEGEND_PAGE_SIZE = 4;
const FINANCING_LEGEND_ROTATION_MS = 3000;

function stopFinancingLegendRotation() {
  if (financingLegendTimer) {
    clearInterval(financingLegendTimer);
    financingLegendTimer = null;
  }
}

function buildFinancingLegendPage(items, pageIndex) {
  const pageCount = Math.max(
    1,
    Math.ceil(items.length / FINANCING_LEGEND_PAGE_SIZE),
  );

  const safePage = pageIndex % pageCount;

  const start = safePage * FINANCING_LEGEND_PAGE_SIZE;

  const pageItems = items.slice(start, start + FINANCING_LEGEND_PAGE_SIZE);

  return `
    <div class="financing-legend-grid">

      ${pageItems
        .map(
          (item) => `
            <div class="financing-legend-item">

              <div class="financing-legend-name">

                <span
                  class="financing-legend-dot"
                  style="background:${item.color}"
                ></span>

                <span class="financing-legend-label">
                  ${escapeHtml(item.label)}
                </span>

              </div>

              <div class="financing-legend-value">

                <strong>
                  ${formatDashboardMoney(item.amount)}
                </strong>

                <span>
                  ${item.percent.toFixed(1)}%
                </span>

              </div>

            </div>
          `,
        )
        .join("")}

    </div>
  `;
}

function updateFinancingLegendPage(items, animate = true) {
  const rotator = document.getElementById("financingLegendRotator");

  const pager = document.getElementById("financingLegendPager");

  if (!rotator) {
    return;
  }

  const pageCount = Math.max(
    1,
    Math.ceil(items.length / FINANCING_LEGEND_PAGE_SIZE),
  );

  financingLegendPage = financingLegendPage % pageCount;

  const renderPage = () => {
    rotator.innerHTML = buildFinancingLegendPage(items, financingLegendPage);

    if (pager) {
      pager.innerHTML = Array.from(
        { length: pageCount },
        (_, index) => `
          <span
            class="financing-pager-dot ${
              index === financingLegendPage ? "active" : ""
            }"
          ></span>
        `,
      ).join("");
    }

    requestAnimationFrame(() => {
      rotator.classList.remove("is-changing");
    });
  };

  if (!animate) {
    renderPage();
    return;
  }

  rotator.classList.add("is-changing");

  setTimeout(renderPage, 170);
}

function startFinancingLegendRotation(items) {
  stopFinancingLegendRotation();

  financingLegendPage = 0;

  updateFinancingLegendPage(items, false);

  const pageCount = Math.ceil(items.length / FINANCING_LEGEND_PAGE_SIZE);

  if (pageCount <= 1) {
    return;
  }

  financingLegendTimer = setInterval(() => {
    financingLegendPage = (financingLegendPage + 1) % pageCount;

    updateFinancingLegendPage(items, true);
  }, FINANCING_LEGEND_ROTATION_MS);
}
async function getSheetRowsOptional(url) {
  if (!url) {
    return [];
  }

  try {
    return await getSheetRows(url);
  } catch (error) {
    console.warn("Optional sheet could not be loaded:", url, error);

    return [];
  }
}

function getAvailableControlProjects() {
  const names = new Map();

  projectRows.forEach((row) => {
    const name = getProjectName(row);

    if (name) {
      names.set(normalizeProjectKey(name), name);
    }
  });

  [costabRows, awpbRows, financingRows, procurementRows].forEach((rows) => {
    rows.forEach((row) => {
      const project = getProjectLabelFromRow(row);

      if (project) {
        const key = normalizeProjectKey(project);

        if (!names.has(key)) {
          names.set(key, project);
        }
      }
    });
  });

  return Array.from(names.values());
}

function buildControlsProjectTabs() {
  const container = document.getElementById("controlsProjectTabs");

  if (!container) {
    return;
  }

  const projects = getAvailableControlProjects();

  if (!projects.length) {
    container.innerHTML =
      '<span class="project-tabs-empty">No project data</span>';

    return;
  }

  if (
    !selectedControlsProject ||
    !projects.some(
      (item) =>
        normalizeProjectKey(item) ===
        normalizeProjectKey(selectedControlsProject),
    )
  ) {
    selectedControlsProject = projects[0];
  }

  container.innerHTML = projects
    .map((project) => {
      const active =
        normalizeProjectKey(project) ===
        normalizeProjectKey(selectedControlsProject);

      const color = getProjectColor(project);

      return `
          <button
            type="button"
            class="project-tab ${active ? "active" : ""}"
            data-project="${escapeHtml(project)}"
            style="
              --tab-color:
              ${escapeHtml(color)}
            "
          >
            ${escapeHtml(project)}
          </button>
        `;
    })
    .join("");

  container.querySelectorAll(".project-tab").forEach((button) => {
    button.addEventListener("click", () => {
      selectedControlsProject = button.dataset.project || "";

      buildControlsProjectTabs();

      renderProjectDeliveryControls();
    });
  });
}

function filterRowsBySelectedProject(rows) {
  if (!selectedControlsProject) {
    return rows;
  }

  return rows.filter((row) => {
    const project = getProjectLabelFromRow(row);

    return (
      normalizeProjectKey(project) ===
      normalizeProjectKey(selectedControlsProject)
    );
  });
}

function destroyChartSafely(chart) {
  if (chart) {
    chart.destroy();
  }
}

function renderDoughnutChart(canvasId, existingChart, labels, data, colors) {
  const canvas = document.getElementById(canvasId);

  destroyChartSafely(existingChart);

  if (!canvas || typeof Chart === "undefined" || !data.length) {
    return null;
  }

  const ctx = canvas.getContext("2d");

  return new Chart(ctx, {
    type: "doughnut",

    data: {
      labels,

      datasets: [
        {
          data,

          backgroundColor: colors,

          borderWidth: 0,
        },
      ],
    },

    options: {
      responsive: true,

      maintainAspectRatio: false,

      cutout: "66%",

      plugins: {
        legend: {
          display: false,
        },
      },
    },
  });
}

/* ============================================================
   FINANCING PIE CHART — FIXED
   ============================================================ */

function renderPieChart(canvasId, existingChart, labels, data, colors) {
  const canvas = document.getElementById(canvasId);

  destroyChartSafely(existingChart);

  if (!canvas || typeof Chart === "undefined" || !data.length) {
    return null;
  }

  const ctx = canvas.getContext("2d");

  const total = data.reduce((sum, value) => sum + value, 0);

  return new Chart(ctx, {
    type: "pie",

    data: {
      labels,

      datasets: [
        {
          data,

          backgroundColor: colors,

          borderColor: "#ffffff",

          borderWidth: 2,

          hoverOffset: 6,
        },
      ],
    },

    options: {
      responsive: true,

      maintainAspectRatio: false,

      plugins: {
        legend: {
          display: false,
        },

        tooltip: {
          callbacks: {
            label(context) {
              const value = Number(context.raw) || 0;

              const percent = total > 0 ? (value / total) * 100 : 0;

              return `${context.label}: ${formatDashboardMoney(
                value,
              )} (${percent.toFixed(1)}%)`;
            },
          },
        },
      },
    },
  });
}

function buildBreakdownRows(rows, labelAliases, amountAliases, colors) {
  const amounts = rows.map((row) =>
    parseNumber(getRowValue(row, amountAliases)),
  );

  const total = amounts.reduce((sum, value) => sum + value, 0);

  return rows.map((row, index) => {
    const amount = amounts[index];

    const percentRaw = getRowValue(row, [
      "Percent",
      "%",
      "Percentage",
      "Share",
    ]);

    const percent =
      parseNumber(percentRaw) || (total > 0 ? (amount / total) * 100 : 0);

    return {
      label: getRowValue(row, labelAliases) || `Item ${index + 1}`,

      amount,

      percent,

      color: colors[index % colors.length],
    };
  });
}

function renderCostabPanel() {
  const rows = filterRowsBySelectedProject(costabRows);

  const breakdownElement = document.getElementById("costabBreakdown");

  if (!rows.length) {
    costabChart = renderDoughnutChart("costabChart", costabChart, [], [], []);

    if (breakdownElement) {
      breakdownElement.innerHTML = buildEmptyState("No COSTAB data available.");
    }

    setText(
      "costabUpdated",
      CONFIG.COSTAB_CSV_URL
        ? "No rows found for selected project."
        : "Add COSTAB_CSV_URL in script.js and publish the sheet tab as CSV.",
    );

    return;
  }

  const palette = [
    "#4f83f1",
    "#f7c948",
    "#45c486",
    "#8ab4f8",
    "#ef7d2d",
    "#94a3b8",
    "#38bdf8",
    "#c084fc",
  ];

  const items = buildBreakdownRows(
    rows,
    ["Component", "Category", "Line Item", "Item"],
    ["Budget", "Amount", "Value", "Total"],
    palette,
  );

  costabChart = renderDoughnutChart(
    "costabChart",
    costabChart,
    items.map((item) => item.label),
    items.map((item) => item.amount),
    items.map((item) => item.color),
  );

  if (breakdownElement) {
    const total = items.reduce((sum, item) => sum + item.amount, 0);

    breakdownElement.innerHTML = `
      <div class="breakdown-total">

        <strong>
          ${formatDashboardMoney(total)}
        </strong>

        <span>
          Total Investment
        </span>

      </div>

      <div class="breakdown-items">

        ${items
          .map(
            (item) => `
              <div class="breakdown-item">

                <div class="breakdown-label-wrap">

                  <span
                    class="legend-swatch"
                    style="background:${item.color}"
                  ></span>

                  <span class="breakdown-label">
                    ${escapeHtml(item.label)}
                  </span>

                </div>

                <div class="breakdown-values">

                  <strong>
                    ${formatDashboardMoney(item.amount)}
                  </strong>

                  <span>
                    ${item.percent.toFixed(1)}%
                  </span>

                </div>

              </div>
            `,
          )
          .join("")}

      </div>
    `;
  }

  const latestDate = rows.reduce(
    (latest, row) =>
      getRowValue(row, ["Last Updated", "Updated", "Date", "Report Date"]) ||
      latest,
    "",
  );

  setText(
    "costabUpdated",
    `Last updated: ${formatShortDate(latestDate || new Date())}`,
  );
}

function renderAwpbPanel() {
  const rows = filterRowsBySelectedProject(awpbRows);

  destroyChartSafely(awpbChart);

  awpbChart = null;

  if (!rows.length) {
    setText("awpbPlan", "—");

    setText("awpbActual", "—");

    setText("awpbPercent", "—");

    setText("awpbVariance", "—");

    setText(
      "awpbUpdated",
      CONFIG.AWPB_CSV_URL
        ? "No rows found for selected project."
        : "Add AWPB_CSV_URL in script.js and publish the sheet tab as CSV.",
    );

    return;
  }

  const labels = rows.map(
    (row, index) =>
      getRowValue(row, ["Quarter", "Period", "Label", "Month"]) ||
      `Period ${index + 1}`,
  );

  const planned = rows.map((row) =>
    parseNumber(getRowValue(row, ["Planned", "Budget", "Plan", "FY Plan"])),
  );

  const actual = rows.map((row) =>
    parseNumber(
      getRowValue(row, ["Actual", "YTD Actual", "Spent", "Expenditure"]),
    ),
  );

  const canvas = document.getElementById("awpbChart");

  if (canvas && typeof Chart !== "undefined") {
    awpbChart = new Chart(canvas.getContext("2d"), {
      type: "bar",

      data: {
        labels,

        datasets: [
          {
            label: "Planned",

            data: planned,

            backgroundColor: "#d9e1de",

            borderRadius: 8,
          },

          {
            label: "Actual",

            data: actual,

            backgroundColor: "#0b6e4f",

            borderRadius: 8,
          },
        ],
      },

      options: {
        responsive: true,

        maintainAspectRatio: false,

        scales: {
          y: {
            beginAtZero: true,

            grid: {
              color: "rgba(148, 163, 184, 0.18)",
            },
          },

          x: {
            grid: {
              display: false,
            },
          },
        },

        plugins: {
          legend: {
            position: "top",

            labels: {
              boxWidth: 12,

              usePointStyle: true,
            },
          },
        },
      },
    });
  }

  const planTotal = planned.reduce((sum, value) => sum + value, 0);

  const actualTotal = actual.reduce((sum, value) => sum + value, 0);

  const variance = planTotal - actualTotal;

  const percent = planTotal > 0 ? (actualTotal / planTotal) * 100 : 0;

  setText("awpbPlan", formatDashboardMoney(planTotal));

  setText("awpbActual", formatDashboardMoney(actualTotal));

  setText("awpbPercent", `${percent.toFixed(1)}%`);

  setText("awpbVariance", formatDashboardMoney(variance));

  const latestDate = rows.reduce(
    (latest, row) =>
      getRowValue(row, ["Last Updated", "Updated", "Date", "Report Date"]) ||
      latest,

    "",
  );

  setText(
    "awpbUpdated",

    `Last updated: ${formatShortDate(latestDate || new Date())}`,
  );
}

/* ============================================================
   FINANCING BREAKDOWN — FIXED
   ============================================================ */

function renderFinancingPanel() {
  const rows = filterRowsBySelectedProject(financingRows);

  const breakdownElement = document.getElementById("financingBreakdown");

  /* ============================================================
     EMPTY STATE
     ============================================================ */

  if (!rows.length) {
    stopFinancingLegendRotation();

    financingChart = renderPieChart(
      "financingChart",
      financingChart,
      [],
      [],
      [],
    );

    if (breakdownElement) {
      breakdownElement.innerHTML = buildEmptyState(
        "No financing data available.",
      );
    }

    setText(
      "financingUpdated",
      CONFIG.FINANCING_CSV_URL
        ? "No rows found for selected project."
        : "Add FINANCING_CSV_URL in script.js and publish the sheet tab as CSV.",
    );

    return;
  }

  /* ============================================================
     GROUP FACILITIES BY FINANCIER
     ============================================================ */

  const grouped = new Map();

  rows.forEach((row) => {
    const financier =
      getRowValue(row, [
        "Financier",
        "Financing Partner",
        "Partner",
        "Source",
        "Contributor",
      ]) || "Other";

    const amount = parseNumber(
      getRowValue(row, [
        "Amount (USD)",
        "Amount USD",
        "USD Amount",
        "Amount",
        "Budget",
        "Value",
        "Contribution",
      ]),
    );

    const key = cleanName(financier);

    if (!grouped.has(key)) {
      grouped.set(key, {
        label: financier,
        amount: 0,
      });
    }

    grouped.get(key).amount += amount;
  });

  /* ============================================================
     COLORS
     ============================================================ */

  const financierColors = {
    ifad: "#20a77a",
    gcf: "#5a971d",
    afd: "#3f8fd8",
    "opec fund": "#c97b0b",
    "government of tanzania": "#858580",
    tadb: "#e35d3b",
    "heifer international": "#d64f7d",
    beneficiaries: "#7567d8",
  };

  const fallbackColors = [
    "#20a77a",
    "#5a971d",
    "#3f8fd8",
    "#c97b0b",
    "#858580",
    "#e35d3b",
    "#d64f7d",
    "#7567d8",
    "#4f83f1",
    "#f7c948",
  ];

  const items = Array.from(grouped.values())
    .filter((item) => item.amount > 0)
    .map((item, index) => ({
      ...item,

      color:
        financierColors[cleanName(item.label)] ||
        fallbackColors[index % fallbackColors.length],
    }));

  /* ============================================================
     TOTAL + PERCENTAGES
     ============================================================ */

  const total = items.reduce((sum, item) => sum + item.amount, 0);

  items.forEach((item) => {
    item.percent = total > 0 ? (item.amount / total) * 100 : 0;
  });

  /* ============================================================
     PIE
     ============================================================ */

  financingChart = renderPieChart(
    "financingChart",
    financingChart,
    items.map((item) => item.label),
    items.map((item) => item.amount),
    items.map((item) => item.color),
  );

  /* ============================================================
     ROTATING 2 x 2 LEGEND
     ============================================================ */

  if (breakdownElement) {
    breakdownElement.innerHTML = `
      <div class="financing-compact-total">

        <strong>
          ${formatDashboardMoney(total)}
        </strong>

        <span>
          Total Financing
        </span>

      </div>

      <div
        id="financingLegendRotator"
        class="financing-legend-rotator"
      ></div>

      <div
        id="financingLegendPager"
        class="financing-legend-pager"
      ></div>
    `;

    startFinancingLegendRotation(items);
  }

  /* ============================================================
     LAST UPDATED
     ============================================================ */

  const latestDate = rows.reduce(
    (latest, row) =>
      getRowValue(row, ["Last Updated", "Updated", "Date", "Report Date"]) ||
      latest,
    "",
  );

  setText(
    "financingUpdated",
    `Last updated: ${formatShortDate(latestDate || new Date())}`,
  );
}

function renderProcurementPanel() {
  const rows = filterRowsBySelectedProject(procurementRows);

  const body = document.getElementById("procurementTableBody");

  if (!body) {
    return;
  }

  if (!rows.length) {
    body.innerHTML = `
      <tr>
        <td
          colspan="4"
          class="table-empty-cell"
        >
          ${escapeHtml(
            CONFIG.PROCUREMENT_CSV_URL
              ? "No procurement rows found for selected project."
              : "Add PROCUREMENT_CSV_URL in script.js and publish the sheet tab as CSV.",
          )}
        </td>
      </tr>
    `;

    setText("procurementUpdated", "");

    return;
  }

  body.innerHTML = rows
    .map((row) => {
      const description =
        getRowValue(row, [
          "Package",
          "Package / Description",
          "Description",
          "Title",
        ]) || "—";

      const method = getRowValue(row, ["Method", "Procurement Method"]) || "—";

      const stage =
        getRowValue(row, ["Stage", "Status", "Stage / Status"]) || "—";

      const dueDate =
        getRowValue(row, ["Due Date", "Deadline", "Target Date"]) || "—";

      return `
          <tr>

            <td>
              ${escapeHtml(description)}
            </td>

            <td>
              ${escapeHtml(method)}
            </td>

            <td>
              <span
                class="
                  table-status
                  status-${escapeHtml(toStatusClass(stage))}
                "
              >
                ${escapeHtml(stage)}
              </span>
            </td>

            <td>
              ${escapeHtml(formatShortDate(dueDate))}
            </td>

          </tr>
        `;
    })
    .join("");

  const latestDate = rows.reduce(
    (latest, row) =>
      getRowValue(row, ["Last Updated", "Updated", "Date", "Report Date"]) ||
      latest,

    "",
  );

  setText(
    "procurementUpdated",

    `Last updated: ${formatShortDate(latestDate || new Date())}`,
  );
}

function renderProjectDeliveryControls() {
  buildControlsProjectTabs();

  renderCostabPanel();

  renderAwpbPanel();

  renderFinancingPanel();

  renderProcurementPanel();
}

async function refreshProjectDeliveryControls() {
  [costabRows, awpbRows, financingRows, procurementRows] = await Promise.all([
    getSheetRowsOptional(CONFIG.COSTAB_CSV_URL),

    getSheetRowsOptional(CONFIG.AWPB_CSV_URL),

    getSheetRowsOptional(CONFIG.FINANCING_CSV_URL),

    getSheetRowsOptional(CONFIG.PROCUREMENT_CSV_URL),
  ]);

  buildControlsProjectTabs();

  renderProjectDeliveryControls();
}

/* ============================================================
   20. ANNOUNCEMENTS
   ============================================================ */

let announcementTimer = null;

async function refreshAnnouncements() {
  const element = document.getElementById("announcements");

  if (!element) {
    return;
  }

  try {
    const rows = await getSheetRows(CONFIG.ANNOUNCEMENTS_CSV_URL);

    console.log("📢 ANNOUNCEMENT DATA:", rows);

    const messages = rows
      .map((row) =>
        getRowValue(row, [
          "Announcement",
          "Message",
          "Text",
          "Title",
          "Update",
          "Description",
        ]),
      )
      .filter(Boolean);

    if (!messages.length) {
      element.textContent = "No announcements available.";

      return;
    }

    let index = 0;

    function showAnnouncement() {
      element.classList.remove("scrolling");

      element.textContent = messages[index % messages.length];

      index++;

      void element.offsetWidth;

      element.classList.add("scrolling");
    }

    showAnnouncement();

    if (announcementTimer) {
      clearInterval(announcementTimer);
    }

    announcementTimer = setInterval(
      showAnnouncement,

      CONFIG.ANNOUNCEMENT_SECONDS * 1000,
    );

    console.log("✅ Announcements loaded:", messages.length);
  } catch (error) {
    console.error("❌ ANNOUNCEMENTS ERROR:", error);
  }
}

/* ============================================================
   20. AUTO REFRESH
   ============================================================ */

let dashboardRefreshTimer = null;

function startAutoRefresh() {
  if (dashboardRefreshTimer) {
    clearInterval(dashboardRefreshTimer);
  }

  dashboardRefreshTimer = setInterval(
    () => {
      console.log("🔄 Automatic dashboard refresh...");

      refreshDashboardData();
    },

    CONFIG.SYNC_MINUTES * 60 * 1000,
  );
}

async function refreshDashboardData() {
  await Promise.allSettled([
    refreshKPIs(),

    refreshProjects(),

    refreshTimeline(),

    refreshMilestones(),

    refreshStakeholders(),

    refreshDisbursements(),

    refreshProjectDeliveryControls(),

    refreshAnnouncements(),
  ]);

  markSynced();

  console.log("✅ Dashboard data refreshed.");
}

/* ============================================================
   21. SINGLE DASHBOARD INITIALIZATION
   ============================================================ */

async function initializeDashboard() {
  console.log("🚀 IFAD Portfolio Command Centre starting...");

  updateClock();

  setInterval(updateClock, 1000);

  renderLegend();

  loadGeoJSON();

  await Promise.allSettled([
    refreshKPIs(),

    refreshProjects(),

    refreshTimeline(),

    refreshMilestones(),

    refreshStakeholders(),

    refreshDisbursements(),

    refreshProjectDeliveryControls(),

    refreshAnnouncements(),
  ]);

  renderMapAndLegend();

  markSynced();

  startAutoRefresh();

  console.log("✅ Dashboard fully initialized.");
}

/* ============================================================
   22. START AFTER HTML LOAD
   ============================================================ */

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeDashboard);
} else {
  initializeDashboard();
}
