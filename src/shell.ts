import { TOOLS } from "./tools";

export function renderShell(app: HTMLElement): HTMLElement {
  app.innerHTML = `
    <div class="shell">
      <header class="shell-header">
        <div class="shell-header-inner">
          <a class="brand" href="#/">
            <span class="brand-mark" aria-hidden="true">IBD</span>
            <span class="brand-name">IBD Toolkit</span>
          </a>
          <nav class="shell-nav" aria-label="Tools">
            ${TOOLS.map(
              (tool) =>
                `<a href="#${tool.path}" data-path="${tool.path}">${tool.navLabel}</a>`,
            ).join("")}
          </nav>
        </div>
      </header>
      <main id="main-content" tabindex="-1"></main>
      <footer class="shell-footer">
        <div class="shell-footer-inner">
          <p>
            No backend, no account, and nothing you type into a tool is ever transmitted
            anywhere. Every result here is a calculation or a template matched to a cited
            source, never generated text. Anonymous, cookie-free page-view analytics
            (GoatCounter) track which pages are visited, not what you enter.
          </p>
        </div>
      </footer>
    </div>
  `;

  const nav = app.querySelector<HTMLElement>(".shell-nav")!;
  const highlightActiveLink = () => {
    const current = location.hash.slice(1) || "/";
    for (const link of nav.querySelectorAll<HTMLAnchorElement>("a")) {
      link.classList.toggle("active", link.dataset.path === current);
    }
  };
  window.addEventListener("hashchange", highlightActiveLink);
  highlightActiveLink();

  return app.querySelector<HTMLElement>("#main-content")!;
}
