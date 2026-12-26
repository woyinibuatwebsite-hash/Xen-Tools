import {
  createElement,
  Menu,
  Zap,
  Headphones,
  User,
  House,
  LayoutGrid,
  Smartphone,
  Wrench,
  Palette,
  Clock,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Bot,
  Music2,
  Plug,
  Newspaper,
  Settings,
  ArrowRight,
  Type,
  Code,
  Shield,
  Timer,
  NotebookPen,
  X,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Shuffle,
  Repeat,
  Maximize,
  Minimize,
  Compass,
  Check,
  CloudOff,
} from "lucide";
const icons = {
  Menu,
  Zap,
  Headphones,
  User,
  House,
  LayoutGrid,
  Smartphone,
  Wrench,
  Palette,
  Clock,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Bot,
  Music2,
  Plug,
  Newspaper,
  Settings,
  ArrowRight,
  Type,
  Code,
  Shield,
  Timer,
  NotebookPen,
  X,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Shuffle,
  Repeat,
  Maximize,
  Minimize,
  Compass,
  Check,
  CloudOff,
};
export const icon = (k) => createElement(icons[k]).outerHTML;
export const $ = (id) => document.getElementById(id);
export const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export function read(k, d) {
  try {
    return (
      JSON.parse(localStorage.getItem("x10-" + k)) ??
      (k === "notes" ? localStorage.getItem("xen-notes") : null) ??
      d
    );
  } catch {
    return d;
  }
}
export function save(k, v) {
  try {
    localStorage.setItem("x10-" + k, JSON.stringify(v));
    return true;
  } catch {
    toast("Penyimpanan tidak tersedia");
    return false;
  }
}
let t;
export function toast(s) {
  clearTimeout(t);
  $("toast").textContent = s;
  $("toast").hidden = false;
  t = setTimeout(() => ($("toast").hidden = true), 3000);
}
export async function copy(s) {
  try {
    if (!s) return toast("Hasil masih kosong");
    await navigator.clipboard.writeText(s);
    toast("Disalin");
  } catch {
    toast("Salin manual dari hasil");
  }
}
export const button = (id, k, label) =>
  '<button id="' +
  id +
  '" aria-label="' +
  label +
  '" title="' +
  label +
  '">' +
  icon(k) +
  "</button>";
