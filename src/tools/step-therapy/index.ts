import { US_STATES } from "../../data/us-states";
import stepTherapyData from "../../data/step-therapy.json";
import { escapeHtml } from "../../lib/html";
import { renderNotResearchedNote, renderStatePicker, type LegalEntry } from "../../lib/legal-lookup";

type StepTherapyEntry = LegalEntry<{
  citation: string;
  standardResponseHours: number;
  standardResponseNote: string;
  urgentResponseHours: number;
  autoGrantOnMissedDeadline: boolean | null;
  exceptionCriteria: string[];
  planTypesCovered: string;
  planTypesExcluded: string;
}>;

const DATA = stepTherapyData as StepTherapyEntry[];
const byCode = new Map(DATA.map((entry) => [entry.code, entry]));

export function renderStepTherapy(container: HTMLElement): void {
  container.innerHTML = `
    <article class="tool-page">
      <a class="back-link" href="#/">&larr; All tools</a>
      <h1>Step Therapy / Insurance Rights Lookup</h1>
      <p class="tool-intro">
        Many states require insurers to grant a step therapy override when the drug your
        plan requires you to try first is not appropriate for you. Select your state to see
        the actual statute, the required response time, and the criteria an exception must
        meet, cited rather than paraphrased. This tool does not cover federal or self-funded
        employer plans governed by ERISA, which follow different rules.
      </p>

      ${renderStatePicker(DATA)}

      <div id="step-output"></div>
    </article>
  `;

  const select = container.querySelector<HTMLSelectElement>("#state-select")!;
  const output = container.querySelector<HTMLElement>("#step-output")!;

  const renderResult = () => {
    const code = select.value;
    if (!code) {
      output.innerHTML = "";
      return;
    }

    const entry = byCode.get(code);
    const stateName = US_STATES.find((s) => s.code === code)?.name ?? code;

    if (!entry) {
      output.innerHTML = renderNotResearchedNote(stateName, DATA);
      return;
    }

    if (!entry.hasLaw) {
      output.innerHTML = `
        <p class="no-data-note">
          No step therapy override statute was found for ${escapeHtml(entry.name)} as of
          ${entry.lastVerified}. Without a state law, any step therapy exception process
          depends on your specific plan's own policy. ${escapeHtml(entry.notes)}
          <a href="${entry.sourceUrl}" target="_blank" rel="noopener noreferrer">Source</a>.
        </p>
      `;
      return;
    }

    output.innerHTML = `
      <section class="result-card">
        <h2>${escapeHtml(entry.name)}</h2>
        <dl>
          <dt>Statute</dt>
          <dd>${escapeHtml(entry.citation)}</dd>
          <dt>Standard response time</dt>
          <dd>${escapeHtml(entry.standardResponseNote)}</dd>
          <dt>Urgent / exigent response time</dt>
          <dd>${entry.urgentResponseHours} hours</dd>
          <dt>If the insurer misses the deadline</dt>
          <dd>${
            entry.autoGrantOnMissedDeadline === true
              ? "The exception is automatically granted."
              : entry.autoGrantOnMissedDeadline === false
                ? "Not automatically granted; the statute does not provide for this."
                : "Not specified in the statute text reviewed."
          }</dd>
          <dt>Exception is granted if</dt>
          <dd>
            <ul class="criteria-list">
              ${entry.exceptionCriteria.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}
            </ul>
          </dd>
          <dt>Plan types covered</dt>
          <dd>${escapeHtml(entry.planTypesCovered)}</dd>
          <dt>Plan types NOT covered</dt>
          <dd>${escapeHtml(entry.planTypesExcluded)}</dd>
          ${entry.notes ? `<dt>Other notes</dt><dd>${escapeHtml(entry.notes)}</dd>` : ""}
        </dl>
        <p class="citation">
          Source: <a href="${entry.sourceUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(entry.citation)}</a>
          &middot; Last verified: ${entry.lastVerified}
        </p>
      </section>

      <section class="letter-builder">
        <h2>Build an exception-request letter</h2>
        <p class="tool-intro">
          Select whichever reasons apply to your situation. The letter below is assembled
          from templates matched to ${escapeHtml(entry.name)}'s statute: your selections
          are stitched into a fixed template, not generated text.
        </p>

        <div class="field-row">
          <label class="field">
            <span>Your name</span>
            <input type="text" id="patient-name" placeholder="Jane Doe" />
          </label>
          <label class="field">
            <span>Prescriber's name</span>
            <input type="text" id="prescriber-name" placeholder="Dr. Smith" />
          </label>
        </div>
        <div class="field-row">
          <label class="field">
            <span>Drug your plan requires first</span>
            <input type="text" id="required-drug" placeholder="e.g. Drug A" />
          </label>
          <label class="field">
            <span>Drug being requested</span>
            <input type="text" id="requested-drug" placeholder="e.g. Drug B" />
          </label>
        </div>

        <div class="option-group" id="criteria-checks">
          ${entry.exceptionCriteria
            .map(
              (c, i) => `
                <label class="option">
                  <input type="checkbox" name="criterion" value="${i}" />
                  <span>${escapeHtml(c)}</span>
                </label>
              `,
            )
            .join("")}
        </div>

        <div class="exception-letter" id="letter-text"></div>
        <button type="button" class="copy-btn" id="copy-letter">Copy letter</button>
        <button type="button" class="print-btn" id="print-letter">Print letter</button>
      </section>
    `;

    const patientInput = output.querySelector<HTMLInputElement>("#patient-name")!;
    const prescriberInput = output.querySelector<HTMLInputElement>("#prescriber-name")!;
    const requiredDrugInput = output.querySelector<HTMLInputElement>("#required-drug")!;
    const requestedDrugInput = output.querySelector<HTMLInputElement>("#requested-drug")!;
    const criteriaBox = output.querySelector<HTMLElement>("#criteria-checks")!;
    const letterEl = output.querySelector<HTMLElement>("#letter-text")!;
    const copyBtn = output.querySelector<HTMLButtonElement>("#copy-letter")!;
    const printBtn = output.querySelector<HTMLButtonElement>("#print-letter")!;

    const buildLetter = (): string => {
      const patient = patientInput.value.trim() || "[Your name]";
      const prescriber = prescriberInput.value.trim() || "[Prescriber's name]";
      const requiredDrug = requiredDrugInput.value.trim() || "[drug required by step therapy protocol]";
      const requestedDrug = requestedDrugInput.value.trim() || "[requested drug]";

      const checked = Array.from(
        criteriaBox.querySelectorAll<HTMLInputElement>('input[name="criterion"]:checked'),
      ).map((input) => entry.exceptionCriteria[Number(input.value)]);

      const reasonsText =
        checked.length > 0
          ? checked.map((r) => `- ${r}`).join("\n")
          : "[Select at least one reason above]";

      return [
        `To Whom It May Concern:`,
        ``,
        `I am writing on behalf of ${patient} to request a step therapy protocol exception under ${entry.citation}.`,
        ``,
        `${patient}'s prescriber, ${prescriber}, has determined that ${requestedDrug} is medically necessary in place of ${requiredDrug}, which this plan's step therapy protocol would otherwise require first, for the following reason(s) recognized under ${entry.citation}:`,
        ``,
        reasonsText,
        ``,
        `Under ${entry.citation}, this plan is required to grant or deny this request within ${entry.standardResponseNote} (or within ${entry.urgentResponseHours} hours if delay would risk serious harm).${
          entry.autoGrantOnMissedDeadline
            ? " If no determination is made within that time, the exception is automatically granted."
            : ""
        }`,
        ``,
        `Please contact ${prescriber}'s office with any questions or to request additional clinical documentation.`,
        ``,
        `Sincerely,`,
        patient,
      ].join("\n");
    };

    const update = () => {
      letterEl.textContent = buildLetter();
    };

    [patientInput, prescriberInput, requiredDrugInput, requestedDrugInput].forEach((el) =>
      el.addEventListener("input", update),
    );
    criteriaBox.addEventListener("change", update);

    copyBtn.addEventListener("click", async () => {
      const text = letterEl.textContent ?? "";
      let copied = false;
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        try {
          copied = document.execCommand("copy");
        } catch {
          copied = false;
        }
        document.body.removeChild(textarea);
      }
      copyBtn.textContent = copied ? "Copied!" : "Couldn't copy: select the text above";
      setTimeout(() => (copyBtn.textContent = "Copy letter"), 2000);
    });
    printBtn.addEventListener("click", () => window.print());

    update();
  };

  select.addEventListener("change", renderResult);
  renderResult();
}
