export function renderNotFound(container: HTMLElement): void {
  container.innerHTML = `
    <section class="not-found">
      <h1>Page not found</h1>
      <p><a href="#/">Back to the toolkit</a></p>
    </section>
  `;
}
