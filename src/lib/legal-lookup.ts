import { US_STATES } from "../data/us-states";
import { escapeHtml } from "./html";

export interface JurisdictionBase {
  code: string;
  name: string;
  sourceUrl: string;
  notes: string;
  lastVerified: string;
}

export type LawEntry<T> = JurisdictionBase & T & { hasLaw: true };
export type NoLawEntry = JurisdictionBase & { hasLaw: false };
export type LegalEntry<T> = LawEntry<T> | NoLawEntry;

export function renderStatePicker(entries: readonly { code: string }[]): string {
  const available = new Set(entries.map((entry) => entry.code));
  const options = US_STATES.map((state) => {
    const label = available.has(state.code) ? state.name : `${state.name} (not yet researched)`;
    return `<option value="${state.code}">${label}</option>`;
  }).join("");

  return `
    <label class="field state-picker">
      <span>Your state</span>
      <select id="state-select">
        <option value="">Select a state&hellip;</option>
        ${options}
      </select>
    </label>
  `;
}

export function renderNotResearchedNote(stateName: string, entries: readonly { name: string }[]): string {
  return `
    <p class="no-data-note">
      ${escapeHtml(stateName)} has not yet been researched and verified for this tool.
      Rather than guess, nothing is shown. Currently verified states:
      ${entries.map((entry) => escapeHtml(entry.name)).join(", ")}.
    </p>
  `;
}
