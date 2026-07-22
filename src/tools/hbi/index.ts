const WELL_BEING = [
  "Very well",
  "Slightly below par",
  "Poor",
  "Very poor",
  "Terrible",
];

const ABDOMINAL_PAIN = ["None", "Mild", "Moderate", "Severe"];

const ABDOMINAL_MASS = ["None", "Dubious", "Definite", "Definite and tender"];

const COMPLICATIONS = [
  "Arthralgia",
  "Uveitis",
  "Erythema nodosum",
  "Aphthous ulcers",
  "Pyoderma gangrenosum",
  "Anal fissure",
  "New fistula",
  "Abscess",
];

function band(score: number): { label: string; className: string } {
  if (score < 5) return { label: "Remission", className: "band-remission" };
  if (score <= 7) return { label: "Mild disease", className: "band-mild" };
  if (score <= 16) return { label: "Moderate disease", className: "band-moderate" };
  return { label: "Severe disease", className: "band-severe" };
}

function radioGroup(name: string, options: string[]): string {
  return options
    .map(
      (label, value) => `
        <label class="option">
          <input type="radio" name="${name}" value="${value}" ${value === 0 ? "checked" : ""} />
          <span>${label}</span>
        </label>
      `,
    )
    .join("");
}

export function renderHbi(container: HTMLElement): void {
  container.innerHTML = `
    <article class="tool-page">
      <a class="back-link" href="#/">&larr; All tools</a>
      <h1>Harvey-Bradshaw Index Calculator</h1>
      <p class="tool-intro">
        A simplified, clinically validated index of Crohn's disease activity based on the
        previous day's symptoms. Five questions and an instant score; nothing is stored.
      </p>

      <form class="hbi-form" id="hbi-form">
        <fieldset>
          <legend>1. General well-being (yesterday)</legend>
          <div class="option-group">${radioGroup("wellbeing", WELL_BEING)}</div>
        </fieldset>

        <fieldset>
          <legend>2. Abdominal pain (yesterday)</legend>
          <div class="option-group">${radioGroup("pain", ABDOMINAL_PAIN)}</div>
        </fieldset>

        <fieldset>
          <legend>3. Number of liquid or soft stools (yesterday)</legend>
          <div class="option-group">
            <label class="option option-number">
              <input type="number" id="stools" name="stools" value="0" min="0" step="1" inputmode="numeric" />
              <span>stools (1 point each)</span>
            </label>
          </div>
        </fieldset>

        <fieldset>
          <legend>4. Abdominal mass</legend>
          <div class="option-group">${radioGroup("mass", ABDOMINAL_MASS)}</div>
        </fieldset>

        <fieldset>
          <legend>5. Complications (check all that apply)</legend>
          <div class="option-group">
            ${COMPLICATIONS.map(
              (label, i) => `
                <label class="option">
                  <input type="checkbox" name="complication" value="${i}" />
                  <span>${label}</span>
                </label>
              `,
            ).join("")}
          </div>
        </fieldset>
      </form>

      <div class="hbi-result" id="hbi-result" aria-live="polite">
        <span class="hbi-score" id="hbi-score">0</span>
        <span class="hbi-band" id="hbi-band">Remission</span>
      </div>

      <details class="source-note">
        <summary>Source</summary>
        <p>
          Harvey RF, Bradshaw JM. "A simplified index of Crohn's disease activity."
          <em>Lancet.</em> 1980;315(8167):514.
          <a href="https://doi.org/10.1016/S0140-6736(80)92767-1" target="_blank" rel="noopener noreferrer">
            doi.org/10.1016/S0140-6736(80)92767-1
          </a>
        </p>
        <p>
          Score bands (&lt;5 remission, 5&ndash;7 mild, 8&ndash;16 moderate, &gt;16 severe) reflect
          common clinical usage of the index. This tool performs no diagnosis and offers no
          treatment recommendation. Share your score with your care team.
        </p>
        <p class="last-verified">Last verified: 2026-07-18</p>
      </details>
    </article>
  `;

  const form = container.querySelector<HTMLFormElement>("#hbi-form")!;
  const scoreEl = container.querySelector<HTMLElement>("#hbi-score")!;
  const bandEl = container.querySelector<HTMLElement>("#hbi-band")!;
  const resultEl = container.querySelector<HTMLElement>("#hbi-result")!;

  const compute = () => {
    const data = new FormData(form);
    const wellbeing = Number(data.get("wellbeing") ?? 0);
    const pain = Number(data.get("pain") ?? 0);
    const mass = Number(data.get("mass") ?? 0);
    const stoolsInput = form.querySelector<HTMLInputElement>("#stools")!;
    const stools = Math.max(0, Number(stoolsInput.value) || 0);
    const complications = data.getAll("complication").length;

    const score = wellbeing + pain + stools + mass + complications;
    const { label, className } = band(score);

    scoreEl.textContent = String(score);
    bandEl.textContent = label;
    resultEl.className = `hbi-result ${className}`;
  };

  form.addEventListener("input", compute);
  form.addEventListener("change", compute);
  compute();
}
