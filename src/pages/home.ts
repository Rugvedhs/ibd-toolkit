import { TOOLS } from "../tools";

export function renderHome(container: HTMLElement): void {
  container.innerHTML = `
    <section class="hero">
      <h1>A toolkit that shows its sources.</h1>
      <p>
        A small set of tools for people living with Crohn's disease and inflammatory
        bowel disease: insurance rights, restroom access law, clinical scoring, and
        medication logistics. Each tool is fast, free, works offline, and cites exactly
        what it is based on.
      </p>
    </section>
    <section class="tool-grid" aria-label="Tools">
      ${TOOLS.map((tool) => renderCard(tool)).join("")}
    </section>
  `;
}

function renderCard(tool: (typeof TOOLS)[number]): string {
  return `
    <a class="tool-card" href="#${tool.path}">
      <div class="tool-card-body">
        <h2>${tool.title}</h2>
        <p>${tool.tagline}</p>
      </div>
      <span class="tool-card-arrow" aria-hidden="true">&rarr;</span>
    </a>
  `;
}
