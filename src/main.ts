import "./style.css";
import { registerRoute, startRouter } from "./router";
import { renderShell } from "./shell";
import { renderHome } from "./pages/home";
import { renderNotFound } from "./pages/not-found";
import { renderHbi } from "./tools/hbi";
import { renderTaper } from "./tools/taper";
import { renderRestroom } from "./tools/restroom";
import { renderStepTherapy } from "./tools/step-therapy";

const app = document.querySelector<HTMLDivElement>("#app")!;
const main = renderShell(app);

registerRoute("/", renderHome);
registerRoute("/hbi", renderHbi);
registerRoute("/taper", renderTaper);
registerRoute("/restroom", renderRestroom);
registerRoute("/step-therapy", renderStepTherapy);
registerRoute("/404", renderNotFound);

startRouter(main);
