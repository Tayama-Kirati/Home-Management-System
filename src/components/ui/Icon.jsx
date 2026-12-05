/* eslint-disable react-refresh/only-export-components */
// Outline icon system: every emoji the app used is mapped to a Lucide line icon.
// <Ico e="💡"/> renders one icon; <T>{"💡 Bills"}</T> renders text with any emoji swapped for icons.
import {
  CircleCheck, Calendar, CalendarDays, BrushCleaning, Phone, ShoppingCart, Lightbulb, ChartColumn,
  TrendingUp, Target, Fuel, Droplet, Wrench, Pill, Users, House, Landmark, TriangleAlert, CircleDot,
  Camera, ClipboardList, Bot, NotebookPen, Repeat, PartyPopper, User, Hospital, Stethoscope, AlarmClock,
  KeyRound, Newspaper, Pencil, Sparkles, ThumbsUp, ThumbsDown, Scale, FileText, Utensils, SprayCan,
  Shirt, CookingPot, Leaf, PawPrint, ShoppingBag, Blocks, Sunrise, Sun, Moon, Clock, Bike, CreditCard,
  GraduationCap, Coins, Store, Smartphone, Handshake, Wallet, Mountain, Search, Settings, Menu, X, Check,
  Info, LogOut, Plus, ChevronDown, PanelLeftClose, PanelLeftOpen, ArrowRight, ArrowLeft, Inbox, Trash2,
} from "lucide-react";

const MAP = {
  "✅": CircleCheck, "📅": Calendar, "📆": CalendarDays, "🧹": BrushCleaning, "📞": Phone, "🛒": ShoppingCart,
  "💡": Lightbulb, "📊": ChartColumn, "📈": TrendingUp, "🎯": Target, "⛽": Fuel, "💧": Droplet, "🔧": Wrench,
  "💊": Pill, "👨‍👩‍👧": Users, "👪": Users, "🏠": House, "🏦": Landmark, "⚠️": TriangleAlert, "⚠": TriangleAlert,
  "🔵": CircleDot, "📷": Camera, "📋": ClipboardList, "🤖": Bot, "📝": NotebookPen, "🔁": Repeat,
  "🎉": PartyPopper, "👤": User, "🏥": Hospital, "👨‍⚕️": Stethoscope, "⏰": AlarmClock, "🔑": KeyRound,
  "📰": Newspaper, "✏️": Pencil, "✨": Sparkles, "👍": ThumbsUp, "👎": ThumbsDown, "⚖️": Scale, "📄": FileText,
  "🍽️": Utensils, "🧽": SprayCan, "🧺": Shirt, "🍳": CookingPot, "🌿": Leaf, "🐾": PawPrint, "🛍️": ShoppingBag,
  "🧸": Blocks, "🌅": Sunrise, "☀️": Sun, "🌙": Moon, "🕒": Clock, "🛵": Bike, "💳": CreditCard,
  "🎓": GraduationCap, "🪙": Coins, "🏪": Store, "📱": Smartphone, "🤝": Handshake, "💰": Wallet,
  "🇳🇵": Mountain, "🔍": Search, "⚙": Settings, "☰": Menu, "✕": X, "✓": Check, "ℹ": Info,
};
// Named icons for new UI (not tied to an emoji)
const NAMED = { search:Search, settings:Settings, menu:Menu, close:X, check:Check, info:Info, logout:LogOut,
  plus:Plus, chevron:ChevronDown, railClose:PanelLeftClose, railOpen:PanelLeftOpen, arrowRight:ArrowRight,
  arrowLeft:ArrowLeft, inbox:Inbox, trash:Trash2, home:House, calendar:CalendarDays, mountain:Mountain };

const KEYS = Object.keys(MAP).sort((a,b)=>b.length-a.length);
const RE = new RegExp("(" + KEYS.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|") + ")️?", "gu");

export function Ico({ e, name, size = 16, stroke = 1.9, style, ...rest }) {
  const C = name ? NAMED[name] : MAP[e] || MAP[(e||"").replace(/️/g,"")];
  if (!C) return e ? <span style={style}>{e}</span> : null;
  return <C size={size} strokeWidth={stroke} aria-hidden="true" style={{ flexShrink:0, verticalAlign:"-0.18em", ...style }} {...rest}/>;
}

// Strip emoji from plain strings (for <option>, title attributes, etc.)
export const plain = s => typeof s === "string" ? s.replace(RE, "").replace(/\s{2,}/g, " ").trim() : s;

function swap(str, size) {
  const parts = str.split(RE);
  if (parts.length === 1) return str;
  return parts.map((p, i) => (i % 2 ? <Ico key={i} e={p} size={size}/> : p.replace(/^️/, "")));
}

// Renders children, replacing emoji inside any string with inline outline icons.
export function T({ children, size = "1.05em" }) {
  const walk = c => typeof c === "string" ? swap(c, size) : Array.isArray(c) ? c.map((x, i) => <span key={i}>{walk(x)}</span>) : c;
  return <>{walk(children)}</>;
}
