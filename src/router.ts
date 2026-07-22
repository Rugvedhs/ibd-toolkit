type RouteHandler = (container: HTMLElement) => void;

const routes = new Map<string, RouteHandler>();

export function registerRoute(path: string, handler: RouteHandler): void {
  routes.set(path, handler);
}

export function startRouter(container: HTMLElement): void {
  const render = () => {
    const path = location.hash.slice(1) || "/";
    const handler = routes.get(path) ?? routes.get("/404");
    container.innerHTML = "";
    handler?.(container);
    window.scrollTo(0, 0);
  };
  window.addEventListener("hashchange", render);
  render();
}
