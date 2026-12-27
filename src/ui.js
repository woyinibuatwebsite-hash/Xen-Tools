import { profile, remember } from "./profiles";
import {
  createElement,
  Menu,
  Fingerprint,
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
  Rocket,
  Headset,
  RadioTower,
  BookOpen,
  GraduationCap,
  Wallet,
  TrendingUp,
  Star,
  MessageCircle,
  Heart,
  FlaskConical,
  Server,
  Sparkles,
  MessagesSquare,
  Cloud,
  Users,
  Link,
  Monitor,
  Activity,
  BatteryCharging,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
  ArrowLeft,
  Anchor,
  Disc3,
  FileAudio,
  ArrowUpRight,
  Download,
  FileSearch,
  CircleUser,
  Gamepad2,
  Clapperboard,
  Tv,
  Film,
  Globe,
  Wifi,
  FolderOpen,
  Landmark,
  Image,
  BookMarked,
  ScrollText,
  LogOut,
  RefreshCw,
  TriangleAlert,
  ChevronDown,
  Sun,
  Ship,
  Share2,
  Camera,
  Trash2,
  Copy,
  ShieldCheck,
  Info,
  SmartphoneNfc,
  Network,
  HardDrive,
  Watch,
  BrainCircuit,
  Notebook,
  Contact,
  Earth,
  Settings2,
  PictureInPicture2,
  ShieldEllipsis,
  Gauge,
  Map,
  ExternalLink,
  Phone,
  UserPlus,
  Folder,
  Send,
} from "lucide";
const icons = {
  Menu,
  Fingerprint,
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
  Rocket,
  Headset,
  RadioTower,
  BookOpen,
  GraduationCap,
  Wallet,
  TrendingUp,
  Star,
  MessageCircle,
  Heart,
  FlaskConical,
  Server,
  Sparkles,
  MessagesSquare,
  Cloud,
  Users,
  Link,
  Monitor,
  Activity,
  BatteryCharging,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
  ArrowLeft,
  Anchor,
  Disc3,
  FileAudio,
  ArrowUpRight,
  Download,
  FileSearch,
  CircleUser,
  Gamepad2,
  Clapperboard,
  Tv,
  Film,
  Globe,
  Wifi,
  FolderOpen,
  Landmark,
  Image,
  BookMarked,
  ScrollText,
  LogOut,
  RefreshCw,
  TriangleAlert,
  ChevronDown,
  Sun,
  Ship,
  Share2,
  Camera,
  Trash2,
  Copy,
  ShieldCheck,
  Info,
  SmartphoneNfc,
  Network,
  HardDrive,
  Watch,
  BrainCircuit,
  Notebook,
  Contact,
  Earth,
  Settings2,
  PictureInPicture2,
  ShieldEllipsis,
  Gauge,
  Map,
  ExternalLink,
  Phone,
  UserPlus,
  Folder,
  Send,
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
    if (profile()) return profile().values[k] ?? d;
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
    if (profile())
      remember(k, v, () => toast("Perubahan profil gagal disimpan"));
    else localStorage.setItem("x10-" + k, JSON.stringify(v));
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
export function show(content, drawer = false) {
  const m = $("modal");
  m.className = drawer ? "drawer" : "";
  m.innerHTML = button("close", "X", "Tutup") + content;
  if (!m.open) m.showModal();
  $("close").onclick = () => m.close();
  m.onclick = (e) => {
    if (e.target !== m) return;
    const r = m.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      m.close();
  };
}
export const link = (url, label) =>
  '<a class="action" target="_blank" rel="noopener noreferrer" href="' +
  esc(url) +
  '">' +
  label +
  " " +
  icon("ArrowUpRight") +
  "</a>";
export function download(file, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export const reduced = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  read("reduce", false);
export const online = () => (navigator.onLine ? "Terhubung" : "Offline");
export const avatar = () =>
  read("avatar", "⚓") === "⚓"
    ? '<img src="/192.png" alt="">'
    : esc(read("avatar", "⚓"));
