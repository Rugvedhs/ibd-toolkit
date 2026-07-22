import { escapeHtml } from "../../lib/html";

interface TaperStep {
  dose: number;
  start: Date;
  end: Date | null;
}

const MAX_STEPS = 260;

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function buildSchedule(
  startDate: Date,
  startingDose: number,
  stepDown: number,
  intervalDays: number,
  floorDose: number,
): TaperStep[] {
  const steps: TaperStep[] = [];
  let dose = startingDose;
  let cursor = new Date(startDate);

  while (dose > floorDose && steps.length < MAX_STEPS) {
    const start = new Date(cursor);
    const end = addDays(cursor, intervalDays - 1);
    steps.push({ dose: round2(dose), start, end });
    cursor = addDays(cursor, intervalDays);
    dose = round2(dose - stepDown);
  }

  if (floorDose > 0) {
    steps.push({ dose: round2(floorDose), start: new Date(cursor), end: null });
  }

  return steps;
}

const dateFmt = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function formatRange(step: TaperStep): string {
  if (step.end === null) {
    return `From ${dateFmt.format(step.start)}, continuing as directed`;
  }
  return `${dateFmt.format(step.start)} – ${dateFmt.format(step.end)}`;
}

function formatMg(n: number): string {
  return `${n % 1 === 0 ? n : n.toFixed(2)} mg`;
}

function todayISO(): string {
  const d = new Date();
  const tz = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 10);
}

export function renderTaper(container: HTMLElement): void {
  container.innerHTML = `
    <article class="tool-page">
      <a class="back-link" href="#/">&larr; All tools</a>
      <h1>Steroid Taper Calendar</h1>
      <p class="tool-intro">
        Enter your prescriber's taper instructions and receive an exact calendar of
        dates. This tool performs pure date arithmetic: it makes no clinical claim
        and offers no dosing advice. Always follow your prescriber's instructions;
        use this only to turn instructions you already have into a calendar.
      </p>

      <form class="taper-form" id="taper-form">
        <div class="field-row">
          <label class="field">
            <span>Medication (optional)</span>
            <input type="text" id="drug-name" placeholder="e.g. Prednisone" />
          </label>
          <label class="field">
            <span>Start date</span>
            <input type="date" id="start-date" value="${todayISO()}" />
          </label>
        </div>
        <div class="field-row">
          <label class="field">
            <span>Starting dose (mg)</span>
            <input type="number" id="starting-dose" value="40" min="0" step="0.5" />
          </label>
          <label class="field">
            <span>Step-down amount (mg)</span>
            <input type="number" id="step-down" value="5" min="0" step="0.5" />
          </label>
        </div>
        <div class="field-row">
          <label class="field">
            <span>Days at each dose</span>
            <input type="number" id="interval-days" value="7" min="1" step="1" />
          </label>
          <label class="field">
            <span>Stop / hold at (mg)</span>
            <input type="number" id="floor-dose" value="0" min="0" step="0.5" />
          </label>
        </div>
      </form>

      <p class="field-error" id="taper-error" role="alert"></p>

      <div class="taper-output" id="taper-output"></div>

      <button type="button" class="print-btn" id="taper-print">Print calendar</button>
    </article>
  `;

  const form = container.querySelector<HTMLFormElement>("#taper-form")!;
  const output = container.querySelector<HTMLElement>("#taper-output")!;
  const errorEl = container.querySelector<HTMLElement>("#taper-error")!;
  const printBtn = container.querySelector<HTMLButtonElement>("#taper-print")!;

  const drugInput = form.querySelector<HTMLInputElement>("#drug-name")!;
  const startInput = form.querySelector<HTMLInputElement>("#start-date")!;
  const startingDoseInput = form.querySelector<HTMLInputElement>("#starting-dose")!;
  const stepDownInput = form.querySelector<HTMLInputElement>("#step-down")!;
  const intervalInput = form.querySelector<HTMLInputElement>("#interval-days")!;
  const floorInput = form.querySelector<HTMLInputElement>("#floor-dose")!;

  const compute = () => {
    const startingDose = Number(startingDoseInput.value);
    const stepDown = Number(stepDownInput.value);
    const intervalDays = Number(intervalInput.value);
    const floorDose = Number(floorInput.value);
    const startDate = startInput.value ? new Date(`${startInput.value}T00:00:00`) : null;

    errorEl.textContent = "";
    output.innerHTML = "";

    if (!startDate || Number.isNaN(startDate.getTime())) {
      errorEl.textContent = "Enter a start date.";
      return;
    }
    if (!(startingDose > 0)) {
      errorEl.textContent = "Starting dose must be greater than 0.";
      return;
    }
    if (!(stepDown > 0)) {
      errorEl.textContent = "Step-down amount must be greater than 0.";
      return;
    }
    if (!(intervalDays >= 1)) {
      errorEl.textContent = "Days at each dose must be at least 1.";
      return;
    }
    if (floorDose < 0 || floorDose >= startingDose) {
      errorEl.textContent = "Stop dose must be less than the starting dose.";
      return;
    }

    const schedule = buildSchedule(startDate, startingDose, stepDown, intervalDays, floorDose);
    const drugLabel = drugInput.value.trim();

    output.innerHTML = `
      ${drugLabel ? `<h2 class="taper-drug-name">${escapeHtml(drugLabel)}</h2>` : ""}
      <ol class="taper-list">
        ${schedule
          .map(
            (step) => `
              <li class="taper-step ${step.end === null ? "taper-step-hold" : ""}">
                <span class="taper-dose">${formatMg(step.dose)}</span>
                <span class="taper-range">${formatRange(step)}</span>
              </li>
            `,
          )
          .join("")}
      </ol>
    `;
  };

  form.addEventListener("input", compute);
  printBtn.addEventListener("click", () => window.print());

  compute();
}
