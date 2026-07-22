import { US_STATES } from "../../data/us-states";
import restroomData from "../../data/restroom-access.json";
import { escapeHtml } from "../../lib/html";
import { renderNotResearchedNote, renderStatePicker, type LegalEntry } from "../../lib/legal-lookup";

type RestroomEntry = LegalEntry<{
  mandatory: boolean;
  citation: string;
  enacted: number | null;
  qualifyingConditions: string;
  employeesRequired: number | null;
  documentation: string;
  penalty: string;
}>;

const DATA = restroomData as RestroomEntry[];
const byCode = new Map(DATA.map((entry) => [entry.code, entry]));

export function renderRestroom(container: HTMLElement): void {
  container.innerHTML = `
    <article class="tool-page">
      <a class="back-link" href="#/">&larr; All tools</a>
      <h1>Restroom Access Act Lookup</h1>
      <p class="tool-intro">
        Roughly twenty states have enacted a Restroom Access Act, often called Ally's Law,
        requiring certain retail stores to let customers with a qualifying medical condition
        use an employee restroom in an emergency. Requirements vary by state: some require
        a minimum number of employees on duty, others require physician documentation.
        Select your state for the specific statute and a printable card.
      </p>

      ${renderStatePicker(DATA)}

      <div id="restroom-output"></div>
    </article>
  `;

  const select = container.querySelector<HTMLSelectElement>("#state-select")!;
  const output = container.querySelector<HTMLElement>("#restroom-output")!;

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
          No Restroom Access Act was found for ${escapeHtml(entry.name)} as of
          ${entry.lastVerified}. ${escapeHtml(entry.notes)}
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
          <dd>${escapeHtml(entry.citation)}${entry.enacted ? ` (enacted ${entry.enacted})` : ""}</dd>
          <dt>Legally required?</dt>
          <dd>${
            entry.mandatory
              ? "Yes. The statute uses mandatory language (\"shall allow\")."
              : "No. This statute only encourages compliance; it does not require it. Treat any card generated below as a polite reference, not an enforceable right."
          }</dd>
          <dt>Qualifying conditions</dt>
          <dd>${escapeHtml(entry.qualifyingConditions)}</dd>
          <dt>Employees required on duty</dt>
          <dd>${entry.employeesRequired ? `${entry.employeesRequired}+` : "Not specified in statute text reviewed"}</dd>
          <dt>Documentation</dt>
          <dd>${escapeHtml(entry.documentation)}</dd>
          <dt>Penalty for noncompliance</dt>
          <dd>${escapeHtml(entry.penalty)}</dd>
          <dt>Other requirements</dt>
          <dd>${escapeHtml(entry.notes)}</dd>
        </dl>
        <p class="citation">
          Source: <a href="${entry.sourceUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(entry.citation)}</a>
          &middot; Last verified: ${entry.lastVerified}
        </p>
      </section>

      <section class="printable-card" id="printable-card">
        <h2>${escapeHtml(entry.name)} Restroom Access Card</h2>
        <p>
          ${
            entry.mandatory
              ? `Under <strong>${escapeHtml(entry.citation)}</strong>, I am legally entitled to use this store's employee restroom because I have a medical condition requiring immediate access to a toilet facility (including Crohn's disease, ulcerative colitis, or another qualifying condition, or use of an ostomy device).`
              : `<strong>${escapeHtml(entry.citation)}</strong> encourages, but does not legally require, retail establishments to let customers with a medical condition requiring immediate access to a toilet facility use an employee restroom (including Crohn's disease, ulcerative colitis, or another qualifying condition, or use of an ostomy device). I am respectfully requesting that accommodation.`
          }
        </p>
        <p>
          ${entry.employeesRequired ? `This right applies when ${entry.employeesRequired} or more employees are on duty. ` : ""}
          Documentation accepted under this law: ${escapeHtml(entry.documentation)}
        </p>
        <p class="last-verified">${escapeHtml(entry.citation)}. Verified ${entry.lastVerified}.</p>
      </section>

      <button type="button" class="print-btn" id="print-card">Print card</button>
    `;

    const printBtn = output.querySelector<HTMLButtonElement>("#print-card")!;
    printBtn.addEventListener("click", () => window.print());
  };

  select.addEventListener("change", renderResult);
  renderResult();
}
