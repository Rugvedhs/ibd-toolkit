export interface ToolMeta {
  id: string;
  path: string;
  title: string;
  navLabel: string;
  tagline: string;
}

export const TOOLS: ToolMeta[] = [
  {
    id: "hbi",
    path: "/hbi",
    title: "Harvey-Bradshaw Index Calculator",
    navLabel: "HBI Calculator",
    tagline: "Five clinically validated questions and an instant score, computed on your device and never stored.",
  },
  {
    id: "taper",
    path: "/taper",
    title: "Steroid Taper Calendar",
    navLabel: "Taper Calendar",
    tagline: "Turns your prescriber's taper instructions into an exact calendar of dates.",
  },
  {
    id: "restroom",
    path: "/restroom",
    title: "Restroom Access Act Lookup",
    navLabel: "Restroom Access",
    tagline: "Your state's actual Restroom Access Act statute, formatted as a printable card. 50 of 51 jurisdictions verified.",
  },
  {
    id: "step-therapy",
    path: "/step-therapy",
    title: "Step Therapy / Insurance Rights Lookup",
    navLabel: "Insurance Rights",
    tagline: "The statute, response deadlines, and exception criteria for a step therapy override, each cited to source. All 50 states and D.C. verified.",
  },
];
