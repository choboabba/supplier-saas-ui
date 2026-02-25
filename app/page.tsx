"use client";

<<<<<<< HEAD
import React, { useEffect, useMemo, useState } from "react";
=======
import React, { useMemo, useState } from "react";
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";

/** -----------------------------
 * Types
 * ------------------------------ */
type NavKey =
  | "대시보드"
  | "재고 관리"
  | "예약 관리"
  | "세척 기록"
  | "일정 캘린더"
  | "매출 리포트";

type InventoryStatus = "가용" | "대여중" | "회수 중" | "회수 완료" | "세척 대기 중" | "정비";

type ReservationStatus = "요청" | "확정" | "배송중" | "회수예정" | "완료" | "취소";

type ProductCategory = "유모차" | "카시트" | "아기침대" | "하이체어" | "장난감";

type InventoryItem = {
  id: string;
  itemCode: string; // 상품 코드(고유)
  category: ProductCategory;
  name: string;
  region: "서울" | "경기" | "충남" | "제주";
  status: InventoryStatus;
  locationLabel: string; // 대여소/창고명
  updatedAt: string; // YYYY-MM-DD
};

type Reservation = {
  id: string;
  customerName: string;
  phoneLast4: string;
  itemCode: string;
  itemLabel: string;
  region: "서울" | "경기" | "충남" | "제주";
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  status: ReservationStatus;
};

type WashRecord = {
  id: string;
  itemCode: string;
  category: ProductCategory;
  washedAt: string; // YYYY-MM-DD
  result: "통과" | "재세척" | "수리 필요";
  note: string;
};

type CalendarEventType = "배송" | "회수" | "세척";
type CalendarEvent = {
  id: string;
  date: string; // YYYY-MM-DD
  type: CalendarEventType;
  itemCode?: string;
  region?: "서울" | "경기" | "충남" | "제주";
  memo?: string;
};

/** -----------------------------
 * Mock Data
 * ------------------------------ */
const initialInventory: InventoryItem[] = [
  { id: "i1", itemCode: "ST-SEO-0001", category: "유모차", name: "디럭스 유모차 A", region: "서울", status: "가용", locationLabel: "강남창고", updatedAt: "2026-02-25" },
  { id: "i2", itemCode: "CS-GYE-0103", category: "카시트", name: "신생아 카시트 B", region: "경기", status: "대여중", locationLabel: "수원창고", updatedAt: "2026-02-24" },
  { id: "i3", itemCode: "BD-CHN-2002", category: "아기침대", name: "접이식 침대 C", region: "충남", status: "회수 중", locationLabel: "천안창고", updatedAt: "2026-02-25" },
  { id: "i4", itemCode: "HC-JEJ-1007", category: "하이체어", name: "원목 하이체어 D", region: "제주", status: "회수 완료", locationLabel: "제주시창고", updatedAt: "2026-02-25" },
  { id: "i5", itemCode: "TY-SEO-3011", category: "장난감", name: "원목 기차놀이 E", region: "서울", status: "세척 대기 중", locationLabel: "성동세척센터", updatedAt: "2026-02-25" },
];

const initialReservations: Reservation[] = [
  { id: "r1", customerName: "김민지", phoneLast4: "2715", itemCode: "CS-GYE-0103", itemLabel: "신생아 카시트 B", region: "경기", startDate: "2026-03-01", endDate: "2026-03-03", status: "요청" },
  { id: "r2", customerName: "박지윤", phoneLast4: "8891", itemCode: "ST-SEO-0001", itemLabel: "디럭스 유모차 A", region: "서울", startDate: "2026-03-02", endDate: "2026-03-05", status: "확정" },
  { id: "r3", customerName: "이수정", phoneLast4: "1142", itemCode: "BD-CHN-2002", itemLabel: "접이식 침대 C", region: "충남", startDate: "2026-03-03", endDate: "2026-03-06", status: "배송중" },
  { id: "r4", customerName: "최도현", phoneLast4: "5508", itemCode: "HC-JEJ-1007", itemLabel: "원목 하이체어 D", region: "제주", startDate: "2026-03-04", endDate: "2026-03-07", status: "회수예정" },
];

const initialWash: WashRecord[] = [
  { id: "w1", itemCode: "TY-SEO-3011", category: "장난감", washedAt: "2026-02-25", result: "통과", note: "외관 오염 없음" },
  { id: "w2", itemCode: "HC-JEJ-1007", category: "하이체어", washedAt: "2026-02-24", result: "재세척", note: "벨트 오염" },
];

const initialEvents: CalendarEvent[] = [
  { id: "e1", date: "2026-03-01", type: "배송", itemCode: "CS-GYE-0103", region: "경기", memo: "오전 10시" },
  { id: "e2", date: "2026-03-02", type: "회수", itemCode: "ST-SEO-0001", region: "서울", memo: "저녁 7시" },
  { id: "e3", date: "2026-03-03", type: "세척", itemCode: "TY-SEO-3011", region: "서울", memo: "센터 입고" },
];

const salesBar = [
  { week: "1주차", amount: 320000 },
  { week: "2주차", amount: 480000 },
  { week: "3주차", amount: 610000 },
  { week: "4주차", amount: 820000 },
];

const salesLine = [
  { day: "월", amount: 80000 },
  { day: "화", amount: 120000 },
  { day: "수", amount: 100000 },
  { day: "목", amount: 160000 },
  { day: "금", amount: 220000 },
  { day: "토", amount: 260000 },
  { day: "일", amount: 180000 },
];

/** -----------------------------
 * Utils / UI
 * ------------------------------ */
function clsx(...xs: Array<string | false | undefined | null>) {
  return xs.filter(Boolean).join(" ");
}

function formatKRW(n: number) {
  return new Intl.NumberFormat("ko-KR").format(n);
}

function Badge({ text, tone }: { text: string; tone: "gray" | "blue" | "amber" | "violet" | "emerald" | "rose" }) {
  const m: Record<typeof tone, string> = {
<<<<<<< HEAD
    gray: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
    blue: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200",
    amber: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
    violet: "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200",
    emerald: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200",
    rose: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200",
=======
    gray: "bg-slate-100 text-slate-700",
    blue: "bg-blue-100 text-blue-700",
    amber: "bg-amber-100 text-amber-800",
    violet: "bg-violet-100 text-violet-700",
    emerald: "bg-emerald-100 text-emerald-700",
    rose: "bg-rose-100 text-rose-700",
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
  };
  return <span className={clsx("text-xs px-2 py-1 rounded-full", m[tone])}>{text}</span>;
}

function statusToneReservation(s: ReservationStatus): BadgeProps["tone"] {
  switch (s) {
    case "요청":
      return "gray";
    case "확정":
      return "blue";
    case "배송중":
      return "amber";
    case "회수예정":
      return "violet";
    case "완료":
      return "emerald";
    case "취소":
      return "rose";
  }
}

type BadgeProps = { tone: "gray" | "blue" | "amber" | "violet" | "emerald" | "rose" };

function statusToneInventory(s: InventoryStatus): BadgeProps["tone"] {
  switch (s) {
    case "가용":
      return "emerald";
    case "대여중":
      return "blue";
    case "회수 중":
      return "amber";
    case "회수 완료":
      return "violet";
    case "세척 대기 중":
      return "rose";
    case "정비":
      return "gray";
  }
}

function eventTone(t: CalendarEventType): BadgeProps["tone"] {
  switch (t) {
    case "배송":
      return "blue";
    case "회수":
      return "amber";
    case "세척":
      return "emerald";
  }
}

function KpiCard({ title, value, sub }: { title: string; value: string; sub: string }) {
  return (
<<<<<<< HEAD
    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <div className="text-sm text-slate-500 dark:text-slate-400">{title}</div>
      <div className="mt-2 text-2xl font-semibold">{value}</div>
      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</div>
=======
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="text-sm text-slate-500">{title}</div>
      <div className="mt-2 text-2xl font-semibold">{value}</div>
      <div className="mt-1 text-xs text-slate-500">{sub}</div>
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
    </div>
  );
}

function SectionShell({ title, desc, right, children }: { title: string; desc: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mt-6">
<<<<<<< HEAD
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="text-xl font-semibold">{title}</div>
          <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">{desc}</div>
        </div>
        <div className="w-full sm:w-auto">{right}</div>
=======
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xl font-semibold">{title}</div>
          <div className="mt-1 text-sm text-slate-500">{desc}</div>
        </div>
        {right}
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
      </div>
      <div className="mt-6">{children}</div>
    </div>
  );
}

function daysInMonth(year: number, month1to12: number) {
  return new Date(year, month1to12, 0).getDate();
}
function yyyyMmDd(y: number, m1: number, d: number) {
  const mm = String(m1).padStart(2, "0");
  const dd = String(d).padStart(2, "0");
  return `${y}-${mm}-${dd}`;
}
function getMonthLabel(year: number, month1: number) {
  return `${year}년 ${month1}월`;
}

<<<<<<< HEAD
type ThemeMode = "light" | "dark";

const STORAGE_KEYS = {
  theme: "supplier-saas:theme",
  activeNav: "supplier-saas:activeNav",
  selectedItemCode: "supplier-saas:selectedItemCode",
  selectedMonth: "supplier-saas:selectedMonth",
} as const;

function getStored<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function setStored<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

=======
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
/** -----------------------------
 * Main Page
 * ------------------------------ */
export default function SupplierSaaS() {
<<<<<<< HEAD
  const [theme, setTheme] = useState<ThemeMode>(() => getStored<ThemeMode>(STORAGE_KEYS.theme, "light"));
  const [prefsReady, setPrefsReady] = useState(false);
=======
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
  const [activeNav, setActiveNav] = useState<NavKey>("대시보드");

  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
  const [reservations, setReservations] = useState<Reservation[]>(initialReservations);
  const [washRecords, setWashRecords] = useState<WashRecord[]>(initialWash);
  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents);

  const [selectedItemCode, setSelectedItemCode] = useState<string>(initialInventory[0]?.itemCode ?? "");
  const selectedItem = useMemo(
    () => inventory.find((x) => x.itemCode === selectedItemCode) ?? null,
    [inventory, selectedItemCode]
  );

  const [selectedMonth, setSelectedMonth] = useState({ year: 2026, month: 3 });

<<<<<<< HEAD
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    setTheme(getStored<ThemeMode>(STORAGE_KEYS.theme, "light"));
    setActiveNav((prev) => getStored<NavKey>(STORAGE_KEYS.activeNav, prev));
    setSelectedItemCode((prev) => getStored<string>(STORAGE_KEYS.selectedItemCode, prev));
    setSelectedMonth((prev) =>
      getStored<{ year: number; month: number }>(STORAGE_KEYS.selectedMonth, prev)
    );
    setPrefsReady(true);
  }, []);

  useEffect(() => {
    if (!prefsReady) return;
    setStored(STORAGE_KEYS.theme, theme);
  }, [theme, prefsReady]);

  useEffect(() => {
    if (!prefsReady) return;
    setStored(STORAGE_KEYS.activeNav, activeNav);
  }, [activeNav, prefsReady]);

  useEffect(() => {
    if (!prefsReady) return;
    setStored(STORAGE_KEYS.selectedItemCode, selectedItemCode);
  }, [selectedItemCode, prefsReady]);

  useEffect(() => {
    if (!prefsReady) return;
    setStored(STORAGE_KEYS.selectedMonth, selectedMonth);
  }, [selectedMonth, prefsReady]);

=======
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
  /** KPI */
  const kpis = useMemo(() => {
    const totalInventory = inventory.length;
    const available = inventory.filter((x) => x.status === "가용").length;
    const collecting = inventory.filter((x) => x.status === "회수 중").length;
    const washedQueue = inventory.filter((x) => x.status === "세척 대기 중").length;

    const todayReservations = reservations.filter((r) => r.startDate === "2026-03-02").length; // demo
    const monthlySales = 3200000; // demo

    return { totalInventory, available, collecting, washedQueue, todayReservations, monthlySales };
  }, [inventory, reservations]);

  /** Calendar computed */
  const monthDays = useMemo(() => daysInMonth(selectedMonth.year, selectedMonth.month), [selectedMonth]);
  const monthDates = useMemo(
    () => Array.from({ length: monthDays }, (_, i) => yyyyMmDd(selectedMonth.year, selectedMonth.month, i + 1)),
    [monthDays, selectedMonth]
  );
  const eventsByDate = useMemo(() => {
    const m = new Map<string, CalendarEvent[]>();
    for (const e of events) {
      if (!m.has(e.date)) m.set(e.date, []);
      m.get(e.date)!.push(e);
    }
    return m;
  }, [events]);

  /** Actions */
  function updateInventoryStatus(itemCode: string, status: InventoryStatus) {
    setInventory((prev) =>
      prev.map((x) =>
        x.itemCode === itemCode ? { ...x, status, updatedAt: "2026-02-25" } : x
      )
    );
  }

  function updateReservationStatus(id: string, status: ReservationStatus) {
    setReservations((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  }

  function addQuickEvent(type: CalendarEventType) {
    if (!selectedItem) return;
    const newEvent: CalendarEvent = {
      id: `e${Math.random().toString(16).slice(2)}`,
      date: monthDates[0] ?? "2026-03-01",
      type,
      itemCode: selectedItem.itemCode,
      region: selectedItem.region,
      memo: "메모",
    };
    setEvents((prev) => [newEvent, ...prev]);
  }

  function renderContent() {
    switch (activeNav) {
      case "대시보드":
        return (
          <DashboardSection
            kpis={kpis}
            inventory={inventory}
            reservations={reservations}
          />
        );

      case "재고 관리":
        return (
          <InventorySection
            inventory={inventory}
            selectedItemCode={selectedItemCode}
            setSelectedItemCode={setSelectedItemCode}
            onUpdateStatus={updateInventoryStatus}
          />
        );

      case "예약 관리":
        return (
          <ReservationSection
            reservations={reservations}
            inventory={inventory}
            onUpdateReservationStatus={updateReservationStatus}
          />
        );

      case "세척 기록":
        return (
          <WashSection
            washRecords={washRecords}
            inventory={inventory}
            selectedItem={selectedItem}
            onMarkWashQueued={() => {
              if (!selectedItem) return;
              updateInventoryStatus(selectedItem.itemCode, "세척 대기 중");
            }}
          />
        );

      case "일정 캘린더":
        return (
          <CalendarSection
            selectedMonth={selectedMonth}
            setSelectedMonth={setSelectedMonth}
            monthDates={monthDates}
            eventsByDate={eventsByDate}
            selectedItem={selectedItem}
            onQuickAdd={addQuickEvent}
          />
        );

      case "매출 리포트":
        return <SalesSection />;

      default:
        return null;
    }
  }

  return (
<<<<<<< HEAD
    <div className={clsx("min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100", theme === "dark" && "dark")}>
      <div className="flex flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full border-b border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 lg:min-h-screen lg:w-72 lg:border-b-0 lg:border-r lg:p-5">
          <div className="text-lg font-bold tracking-tight">Supplier SaaS</div>
          <div className="mt-1 text-xs text-slate-500">사업자용 대여 운영 대시보드 (UI 데모)</div>

          <nav className="mt-4 flex gap-1 overflow-x-auto pb-1 lg:mt-6 lg:block lg:space-y-1 lg:overflow-visible lg:pb-0">
=======
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-72 min-h-screen bg-white border-r border-slate-200 p-5">
          <div className="text-lg font-bold tracking-tight">Supplier SaaS</div>
          <div className="mt-1 text-xs text-slate-500">사업자용 대여 운영 대시보드 (UI 데모)</div>

          <nav className="mt-6 space-y-1">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
            {(["대시보드","재고 관리","예약 관리","세척 기록","일정 캘린더","매출 리포트"] as NavKey[]).map((label) => (
              <button
                key={label}
                onClick={() => setActiveNav(label)}
                className={clsx(
<<<<<<< HEAD
                  "shrink-0 rounded-lg px-3 py-2 text-left text-sm transition lg:w-full",
                  activeNav === label
                    ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                    : "hover:bg-slate-100 text-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
=======
                  "w-full text-left px-3 py-2 rounded-lg text-sm transition",
                  activeNav === label
                    ? "bg-slate-900 text-white"
                    : "hover:bg-slate-100 text-slate-700"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
                )}
              >
                {label}
              </button>
            ))}
          </nav>

<<<<<<< HEAD
          <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
=======
          <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-4">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
            <div className="text-xs text-slate-500">현재 사업자</div>
            <div className="mt-1 font-semibold">서울-강남 렌탈</div>
            <div className="mt-2 text-xs text-slate-600">
              현재는 mock 데이터, 추후 Firestore로 교체
            </div>
          </div>

<<<<<<< HEAD
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
=======
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
            <div className="text-xs text-slate-500">선택 상품(코드)</div>
            <div className="mt-2">
              <select
                value={selectedItemCode}
                onChange={(e) => setSelectedItemCode(e.target.value)}
<<<<<<< HEAD
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
=======
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
              >
                {inventory.map((x) => (
                  <option key={x.itemCode} value={x.itemCode}>
                    {x.itemCode} · {x.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedItem && (
<<<<<<< HEAD
              <div className="mt-3 text-xs text-slate-600 space-y-1 dark:text-slate-300">
=======
              <div className="mt-3 text-xs text-slate-600 space-y-1">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
                <div>카테고리: {selectedItem.category}</div>
                <div>지역: {selectedItem.region}</div>
                <div className="flex items-center gap-2">
                  상태:
                  <Badge text={selectedItem.status} tone={statusToneInventory(selectedItem.status)} />
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main */}
<<<<<<< HEAD
        <main className="flex-1 p-4 sm:p-6">
          {/* Top bar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
=======
        <main className="flex-1 p-6">
          {/* Top bar */}
          <div className="flex items-center justify-between">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
            <div>
              <div className="text-xl font-semibold">{activeNav}</div>
              <div className="text-sm text-slate-500 mt-1">서울 · 경기 · 충남 · 제주 운영을 한 화면에서</div>
            </div>
<<<<<<< HEAD
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
                className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                {theme === "dark" ? "Light" : "Dark"}
              </button>
              <button className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800">
                알림
              </button>
              <button className="px-3 py-2 rounded-lg bg-slate-900 text-white text-sm hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200">
=======
            <div className="flex items-center gap-2">
              <button className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm hover:bg-slate-50">
                알림
              </button>
              <button className="px-3 py-2 rounded-lg bg-slate-900 text-white text-sm hover:bg-slate-800">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
                새 예약 등록
              </button>
            </div>
          </div>

          {/* Content */}
          {renderContent()}

<<<<<<< HEAD
          <div className="mt-10 text-xs text-slate-500 dark:text-slate-400">
=======
          <div className="mt-10 text-xs text-slate-500">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
            다음 단계(백엔드): Firebase Auth + Firestore 연결, 이후 결제/정산/파트너 연동으로 확장 가능
          </div>
        </main>
      </div>
    </div>
  );
}

/** -----------------------------
 * Sections
 * ------------------------------ */

function DashboardSection({
  kpis,
  inventory,
  reservations,
}: {
  kpis: {
    totalInventory: number;
    available: number;
    collecting: number;
    washedQueue: number;
    todayReservations: number;
    monthlySales: number;
  };
  inventory: InventoryItem[];
  reservations: Reservation[];
}) {
  const statusCounts = useMemo(() => {
    const m = new Map<InventoryStatus, number>();
    for (const x of inventory) m.set(x.status, (m.get(x.status) ?? 0) + 1);
    return m;
  }, [inventory]);

  const reservationCounts = useMemo(() => {
    const m = new Map<ReservationStatus, number>();
    for (const r of reservations) m.set(r.status, (m.get(r.status) ?? 0) + 1);
    return m;
  }, [reservations]);

  return (
    <>
      <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <KpiCard title="보유 재고(상품코드)" value={`${kpis.totalInventory}`} sub={`가용 ${kpis.available} · 회수중 ${kpis.collecting} · 세척대기 ${kpis.washedQueue}`} />
        <KpiCard title="오늘 예약" value={`${kpis.todayReservations}`} sub="건 (데모)" />
        <KpiCard title="세척 대기" value={`${kpis.washedQueue}`} sub="건" />
        <KpiCard title="이번달 거래액" value={`₩${formatKRW(kpis.monthlySales)}`} sub="데모" />
      </div>

<<<<<<< HEAD
      <div className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-3">
=======
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="font-semibold">재고 상태 요약</div>
          <div className="mt-3 space-y-2 text-sm">
            {(["가용","대여중","회수 중","회수 완료","세척 대기 중","정비"] as InventoryStatus[]).map((s) => (
              <div key={s} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge text={s} tone={statusToneInventory(s)} />
                  <span className="text-slate-700">{s}</span>
                </div>
                <div className="font-medium">{statusCounts.get(s) ?? 0}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="font-semibold">예약 상태 요약</div>
          <div className="mt-3 space-y-2 text-sm">
            {(["요청","확정","배송중","회수예정","완료","취소"] as ReservationStatus[]).map((s) => (
              <div key={s} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge text={s} tone={statusToneReservation(s)} />
                  <span className="text-slate-700">{s}</span>
                </div>
                <div className="font-medium">{reservationCounts.get(s) ?? 0}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="font-semibold">매출 분석 (데모)</div>
          <div className="mt-3 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesBar}>
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip formatter={(v: any) => `₩${formatKRW(Number(v))}`} />
                <Bar dataKey="amount" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </>
  );
}

function InventorySection({
  inventory,
  selectedItemCode,
  setSelectedItemCode,
  onUpdateStatus,
}: {
  inventory: InventoryItem[];
  selectedItemCode: string;
  setSelectedItemCode: (v: string) => void;
  onUpdateStatus: (itemCode: string, status: InventoryStatus) => void;
}) {
  const [q, setQ] = useState("");
  const [region, setRegion] = useState<"" | InventoryItem["region"]>("");
  const [statusFilter, setStatusFilter] = useState<"" | InventoryStatus>("");

  const filtered = useMemo(() => {
    return inventory.filter((x) => {
      const hitQ =
        q.trim() === "" ||
        x.itemCode.toLowerCase().includes(q.toLowerCase()) ||
        x.name.toLowerCase().includes(q.toLowerCase());
      const hitRegion = region === "" || x.region === region;
      const hitStatus = statusFilter === "" || x.status === statusFilter;
      return hitQ && hitRegion && hitStatus;
    });
  }, [inventory, q, region, statusFilter]);

  const selected = useMemo(
    () => inventory.find((x) => x.itemCode === selectedItemCode) ?? null,
    [inventory, selectedItemCode]
  );

  return (
    <SectionShell
      title="재고 관리"
      desc="상품 코드 단위로 상태를 관리합니다. (회수 중 / 회수 완료 / 세척 대기 중 포함)"
      right={
<<<<<<< HEAD
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
=======
        <div className="flex items-center gap-2">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="상품코드 또는 상품명 검색"
<<<<<<< HEAD
            className="w-full sm:w-64 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
=======
            className="w-64 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
          />
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value as any)}
<<<<<<< HEAD
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
=======
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
          >
            <option value="">지역(전체)</option>
            <option value="서울">서울</option>
            <option value="경기">경기</option>
            <option value="충남">충남</option>
            <option value="제주">제주</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
<<<<<<< HEAD
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
=======
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
          >
            <option value="">상태(전체)</option>
            <option value="가용">가용</option>
            <option value="대여중">대여중</option>
            <option value="회수 중">회수 중</option>
            <option value="회수 완료">회수 완료</option>
            <option value="세척 대기 중">세척 대기 중</option>
            <option value="정비">정비</option>
          </select>
        </div>
      }
    >
<<<<<<< HEAD
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* List */}
        <div className="xl:col-span-2 rounded-2xl border border-slate-200 bg-white overflow-hidden dark:border-slate-700 dark:bg-slate-900">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between dark:border-slate-700">
=======
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* List */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
            <div className="font-semibold">재고 목록</div>
            <div className="text-sm text-slate-500">총 {filtered.length}개</div>
          </div>

          <div className="overflow-auto">
            <table className="w-full text-sm">
<<<<<<< HEAD
              <thead className="text-xs text-slate-500 bg-slate-50 dark:bg-slate-800/70 dark:text-slate-400">
=======
              <thead className="text-xs text-slate-500 bg-slate-50">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
                <tr>
                  <th className="text-left px-4 py-2">상품코드</th>
                  <th className="text-left px-4 py-2">카테고리</th>
                  <th className="text-left px-4 py-2">상품명</th>
                  <th className="text-left px-4 py-2">지역</th>
                  <th className="text-left px-4 py-2">상태</th>
                  <th className="text-left px-4 py-2">업데이트</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((x) => (
                  <tr
                    key={x.itemCode}
                    className={clsx(
<<<<<<< HEAD
                      "border-t border-slate-100 hover:bg-slate-50 cursor-pointer dark:border-slate-800 dark:hover:bg-slate-800/60",
                      x.itemCode === selectedItemCode && "bg-slate-50 dark:bg-slate-800/60"
=======
                      "border-t border-slate-100 hover:bg-slate-50 cursor-pointer",
                      x.itemCode === selectedItemCode && "bg-slate-50"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
                    )}
                    onClick={() => setSelectedItemCode(x.itemCode)}
                  >
                    <td className="px-4 py-2 font-medium">{x.itemCode}</td>
                    <td className="px-4 py-2">{x.category}</td>
                    <td className="px-4 py-2">{x.name}</td>
                    <td className="px-4 py-2">{x.region}</td>
                    <td className="px-4 py-2">
                      <Badge text={x.status} tone={statusToneInventory(x.status)} />
                    </td>
<<<<<<< HEAD
                    <td className="px-4 py-2 text-slate-500 dark:text-slate-400">{x.updatedAt}</td>
=======
                    <td className="px-4 py-2 text-slate-500">{x.updatedAt}</td>
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detail */}
<<<<<<< HEAD
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
=======
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
          <div className="font-semibold">상품 상세</div>
          {!selected ? (
            <div className="mt-3 text-sm text-slate-500">선택된 상품이 없습니다.</div>
          ) : (
            <>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <div className="text-slate-500">상품코드</div>
                  <div className="font-medium">{selected.itemCode}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-slate-500">카테고리</div>
                  <div className="font-medium">{selected.category}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-slate-500">상품명</div>
                  <div className="font-medium">{selected.name}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-slate-500">지역</div>
                  <div className="font-medium">{selected.region}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-slate-500">보관/대여소</div>
                  <div className="font-medium">{selected.locationLabel}</div>
                </div>

                <div className="pt-2">
                  <div className="text-slate-500 mb-1">재고 상태</div>

                  {/* 요청한 상태 선택 포함 */}
                  <select
                    value={selected.status}
                    onChange={(e) => onUpdateStatus(selected.itemCode, e.target.value as InventoryStatus)}
<<<<<<< HEAD
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
=======
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
                  >
                    <option value="가용">가용</option>
                    <option value="대여중">대여중</option>
                    <option value="회수 중">회수 중</option>
                    <option value="회수 완료">회수 완료</option>
                    <option value="세척 대기 중">세척 대기 중</option>
                    <option value="정비">정비</option>
                  </select>

                  <div className="mt-2 text-xs text-slate-500">
                    선택 즉시 상태가 변경됩니다 (데모). 추후 Firestore로 저장.
                  </div>
                </div>

                <div className="pt-2">
                  <div className="text-slate-500 mb-1">빠른 상태 변경</div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
<<<<<<< HEAD
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
=======
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm hover:bg-slate-50"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
                      onClick={() => onUpdateStatus(selected.itemCode, "회수 중")}
                    >
                      회수 중
                    </button>
                    <button
<<<<<<< HEAD
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
=======
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm hover:bg-slate-50"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
                      onClick={() => onUpdateStatus(selected.itemCode, "회수 완료")}
                    >
                      회수 완료
                    </button>
                    <button
<<<<<<< HEAD
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
=======
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm hover:bg-slate-50"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
                      onClick={() => onUpdateStatus(selected.itemCode, "세척 대기 중")}
                    >
                      세척 대기 중
                    </button>
                    <button
<<<<<<< HEAD
                      className="px-3 py-2 rounded-lg bg-slate-900 text-white text-sm hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
=======
                      className="px-3 py-2 rounded-lg bg-slate-900 text-white text-sm hover:bg-slate-800"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
                      onClick={() => onUpdateStatus(selected.itemCode, "가용")}
                    >
                      가용 전환
                    </button>
                  </div>
                </div>

                <div className="pt-2 text-xs text-slate-500">
                  마지막 업데이트: {selected.updatedAt}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </SectionShell>
  );
}

function ReservationSection({
  reservations,
  inventory,
  onUpdateReservationStatus,
}: {
  reservations: Reservation[];
  inventory: InventoryItem[];
  onUpdateReservationStatus: (id: string, status: ReservationStatus) => void;
}) {
  const [statusFilter, setStatusFilter] = useState<"" | ReservationStatus>("");
  const [region, setRegion] = useState<"" | Reservation["region"]>("");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    return reservations.filter((r) => {
      const hitQ =
        q.trim() === "" ||
        r.customerName.includes(q) ||
        r.itemCode.toLowerCase().includes(q.toLowerCase()) ||
        r.itemLabel.toLowerCase().includes(q.toLowerCase());
      const hitStatus = statusFilter === "" || r.status === statusFilter;
      const hitRegion = region === "" || r.region === region;
      return hitQ && hitStatus && hitRegion;
    });
  }, [reservations, q, statusFilter, region]);

  function inventoryStatusByItemCode(code: string): InventoryStatus | "미등록" {
    const found = inventory.find((x) => x.itemCode === code);
    return found ? found.status : "미등록";
  }

  return (
    <SectionShell
      title="예약 관리"
      desc="예약 상태 변경 및 상품코드 기준 추적"
      right={
<<<<<<< HEAD
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
=======
        <div className="flex items-center gap-2">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="고객명/상품코드/상품명 검색"
<<<<<<< HEAD
            className="w-full sm:w-64 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
=======
            className="w-64 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
          />
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value as any)}
<<<<<<< HEAD
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
=======
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
          >
            <option value="">지역(전체)</option>
            <option value="서울">서울</option>
            <option value="경기">경기</option>
            <option value="충남">충남</option>
            <option value="제주">제주</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
<<<<<<< HEAD
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
=======
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
          >
            <option value="">상태(전체)</option>
            <option value="요청">요청</option>
            <option value="확정">확정</option>
            <option value="배송중">배송중</option>
            <option value="회수예정">회수예정</option>
            <option value="완료">완료</option>
            <option value="취소">취소</option>
          </select>
        </div>
      }
    >
<<<<<<< HEAD
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden dark:border-slate-700 dark:bg-slate-900">
=======
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <div className="font-semibold">예약 목록</div>
          <div className="text-sm text-slate-500">총 {filtered.length}건</div>
        </div>

        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-500 bg-slate-50">
              <tr>
                <th className="text-left px-4 py-2">고객</th>
                <th className="text-left px-4 py-2">상품코드</th>
                <th className="text-left px-4 py-2">상품</th>
                <th className="text-left px-4 py-2">지역</th>
                <th className="text-left px-4 py-2">대여기간</th>
                <th className="text-left px-4 py-2">예약상태</th>
                <th className="text-left px-4 py-2">상품상태</th>
                <th className="text-left px-4 py-2">처리</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const invS = inventoryStatusByItemCode(r.itemCode);
                return (
<<<<<<< HEAD
                  <tr key={r.id} className="border-t border-slate-100 dark:border-slate-800">
=======
                  <tr key={r.id} className="border-t border-slate-100">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
                    <td className="px-4 py-2">
                      <div className="font-medium">{r.customerName}</div>
                      <div className="text-xs text-slate-500">연락처 끝4자리 {r.phoneLast4}</div>
                    </td>
                    <td className="px-4 py-2 font-medium">{r.itemCode}</td>
                    <td className="px-4 py-2">{r.itemLabel}</td>
                    <td className="px-4 py-2">{r.region}</td>
                    <td className="px-4 py-2 text-slate-700">
                      {r.startDate} - {r.endDate}
                    </td>
                    <td className="px-4 py-2">
                      <Badge text={r.status} tone={statusToneReservation(r.status)} />
                    </td>
                    <td className="px-4 py-2">
                      {invS === "미등록" ? (
                        <Badge text="미등록" tone="gray" />
                      ) : (
                        <Badge text={invS} tone={statusToneInventory(invS)} />
                      )}
                    </td>
                    <td className="px-4 py-2">
                      <select
                        value={r.status}
                        onChange={(e) => onUpdateReservationStatus(r.id, e.target.value as ReservationStatus)}
<<<<<<< HEAD
                        className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
=======
                        className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
                      >
                        <option value="요청">요청</option>
                        <option value="확정">확정</option>
                        <option value="배송중">배송중</option>
                        <option value="회수예정">회수예정</option>
                        <option value="완료">완료</option>
                        <option value="취소">취소</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td className="px-4 py-10 text-center text-slate-500" colSpan={8}>
                    조건에 맞는 예약이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </SectionShell>
  );
}

function WashSection({
  washRecords,
  inventory,
  selectedItem,
  onMarkWashQueued,
}: {
  washRecords: WashRecord[];
  inventory: InventoryItem[];
  selectedItem: InventoryItem | null;
  onMarkWashQueued: () => void;
}) {
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const merged = washRecords.map((w) => {
      const inv = inventory.find((x) => x.itemCode === w.itemCode);
      return {
        ...w,
        name: inv?.name ?? "(미등록)",
        region: inv?.region ?? "-",
        invStatus: inv?.status ?? ("미등록" as any),
      };
    });

    return merged.filter((x) => {
      if (q.trim() === "") return true;
      return x.itemCode.toLowerCase().includes(q.toLowerCase()) || x.name.toLowerCase().includes(q.toLowerCase());
    });
  }, [washRecords, inventory, q]);

  return (
    <SectionShell
      title="세척 기록"
      desc="상품코드 기준 세척 이력과 현재 재고 상태를 함께 확인합니다."
      right={
<<<<<<< HEAD
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
=======
        <div className="flex items-center gap-2">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="상품코드/상품명 검색"
<<<<<<< HEAD
            className="w-full sm:w-64 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <button
            className="px-3 py-2 rounded-lg bg-slate-900 text-white text-sm hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
=======
            className="w-64 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          />
          <button
            className="px-3 py-2 rounded-lg bg-slate-900 text-white text-sm hover:bg-slate-800"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
            onClick={onMarkWashQueued}
            disabled={!selectedItem}
          >
            선택 상품을 세척 대기 처리
          </button>
        </div>
      }
    >
<<<<<<< HEAD
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden dark:border-slate-700 dark:bg-slate-900">
=======
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <div className="font-semibold">세척 이력</div>
          <div className="text-sm text-slate-500">총 {rows.length}건</div>
        </div>

        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-500 bg-slate-50">
              <tr>
                <th className="text-left px-4 py-2">상품코드</th>
                <th className="text-left px-4 py-2">상품</th>
                <th className="text-left px-4 py-2">카테고리</th>
                <th className="text-left px-4 py-2">지역</th>
                <th className="text-left px-4 py-2">세척일</th>
                <th className="text-left px-4 py-2">결과</th>
                <th className="text-left px-4 py-2">현재 재고상태</th>
                <th className="text-left px-4 py-2">메모</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((x) => (
<<<<<<< HEAD
                <tr key={x.id} className="border-t border-slate-100 dark:border-slate-800">
=======
                <tr key={x.id} className="border-t border-slate-100">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
                  <td className="px-4 py-2 font-medium">{x.itemCode}</td>
                  <td className="px-4 py-2">{x.name}</td>
                  <td className="px-4 py-2">{x.category}</td>
                  <td className="px-4 py-2">{x.region}</td>
                  <td className="px-4 py-2">{x.washedAt}</td>
                  <td className="px-4 py-2">
                    {x.result === "통과" && <Badge text="통과" tone="emerald" />}
                    {x.result === "재세척" && <Badge text="재세척" tone="amber" />}
                    {x.result === "수리 필요" && <Badge text="수리 필요" tone="rose" />}
                  </td>
                  <td className="px-4 py-2">
                    {x.invStatus === "미등록" ? (
                      <Badge text="미등록" tone="gray" />
                    ) : (
                      <Badge text={x.invStatus} tone={statusToneInventory(x.invStatus as InventoryStatus)} />
                    )}
                  </td>
                  <td className="px-4 py-2 text-slate-600">{x.note}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td className="px-4 py-10 text-center text-slate-500" colSpan={8}>
                    검색 결과가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </SectionShell>
  );
}

function CalendarSection({
  selectedMonth,
  setSelectedMonth,
  monthDates,
  eventsByDate,
  selectedItem,
  onQuickAdd,
}: {
  selectedMonth: { year: number; month: number };
  setSelectedMonth: (v: { year: number; month: number }) => void;
  monthDates: string[];
  eventsByDate: Map<string, CalendarEvent[]>;
  selectedItem: InventoryItem | null;
  onQuickAdd: (t: CalendarEventType) => void;
}) {
  return (
    <SectionShell
      title="일정 캘린더"
      desc="배송/회수/세척 일정을 날짜별로 확인합니다. (선택 상품코드로 빠른 추가 가능)"
      right={
<<<<<<< HEAD
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <button
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
=======
        <div className="flex items-center gap-2">
          <button
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm hover:bg-slate-50"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
            onClick={() => {
              const m = selectedMonth.month === 1 ? 12 : selectedMonth.month - 1;
              const y = selectedMonth.month === 1 ? selectedMonth.year - 1 : selectedMonth.year;
              setSelectedMonth({ year: y, month: m });
            }}
          >
            이전
          </button>
<<<<<<< HEAD
          <div className="text-sm text-slate-700 dark:text-slate-200">{getMonthLabel(selectedMonth.year, selectedMonth.month)}</div>
          <button
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
=======
          <div className="text-sm text-slate-700">{getMonthLabel(selectedMonth.year, selectedMonth.month)}</div>
          <button
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm hover:bg-slate-50"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
            onClick={() => {
              const m = selectedMonth.month === 12 ? 1 : selectedMonth.month + 1;
              const y = selectedMonth.month === 12 ? selectedMonth.year + 1 : selectedMonth.year;
              setSelectedMonth({ year: y, month: m });
            }}
          >
            다음
          </button>

<<<<<<< HEAD
          <div className="w-px h-8 bg-slate-200 mx-1 dark:bg-slate-700" />

          <button
            className="px-3 py-2 rounded-lg bg-slate-900 text-white text-sm hover:bg-slate-800 disabled:opacity-50 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
=======
          <div className="w-px h-8 bg-slate-200 mx-1" />

          <button
            className="px-3 py-2 rounded-lg bg-slate-900 text-white text-sm hover:bg-slate-800 disabled:opacity-50"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
            onClick={() => onQuickAdd("배송")}
            disabled={!selectedItem}
          >
            배송 추가
          </button>
          <button
<<<<<<< HEAD
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
=======
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm hover:bg-slate-50 disabled:opacity-50"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
            onClick={() => onQuickAdd("회수")}
            disabled={!selectedItem}
          >
            회수 추가
          </button>
          <button
<<<<<<< HEAD
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
=======
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm hover:bg-slate-50 disabled:opacity-50"
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
            onClick={() => onQuickAdd("세척")}
            disabled={!selectedItem}
          >
            세척 추가
          </button>
        </div>
      }
    >
<<<<<<< HEAD
      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        <div className="hidden grid-cols-7 gap-2 text-xs text-slate-500 dark:text-slate-400 lg:grid">
=======
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="grid grid-cols-7 gap-2 text-xs text-slate-500">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
          {["일", "월", "화", "수", "목", "금", "토"].map((d) => (
            <div key={d} className="px-1 py-1 text-center">
              {d}
            </div>
          ))}
        </div>

<<<<<<< HEAD
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
=======
        <div className="mt-2 grid grid-cols-7 gap-2">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
          {monthDates.map((date) => {
            const day = Number(date.slice(-2));
            const evs = eventsByDate.get(date) ?? [];
            return (
<<<<<<< HEAD
              <div key={date} className="min-h-24 rounded-xl border border-slate-200 p-2 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50">
                <div className="text-xs text-slate-700 font-medium dark:text-slate-200">{day}</div>
                <div className="mt-2 space-y-1">
                  {evs.slice(0, 3).map((e) => (
                    <div key={e.id} className="rounded-lg border border-slate-200 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-800">
                      <div className="flex items-center justify-between gap-2">
                        <Badge text={e.type} tone={eventTone(e.type)} />
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{e.region ?? "-"}</div>
                      </div>
                      <div className="mt-1 text-[11px] text-slate-700 dark:text-slate-200">
=======
              <div key={date} className="min-h-24 rounded-xl border border-slate-200 p-2 bg-slate-50">
                <div className="text-xs text-slate-700 font-medium">{day}</div>
                <div className="mt-2 space-y-1">
                  {evs.slice(0, 3).map((e) => (
                    <div key={e.id} className="rounded-lg border border-slate-200 bg-white px-2 py-1">
                      <div className="flex items-center justify-between gap-2">
                        <Badge text={e.type} tone={eventTone(e.type)} />
                        <div className="text-[11px] text-slate-500">{e.region ?? "-"}</div>
                      </div>
                      <div className="mt-1 text-[11px] text-slate-700">
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
                        {e.itemCode ? e.itemCode : "일반"} {e.memo ? `· ${e.memo}` : ""}
                      </div>
                    </div>
                  ))}
                  {evs.length > 3 && (
                    <div className="text-[11px] text-slate-500">+{evs.length - 3}개</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SectionShell>
  );
}

function SalesSection() {
  return (
    <SectionShell title="매출 리포트" desc="기간/요일 기준으로 트렌드를 확인합니다. (데모 데이터)">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="h-72 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="font-semibold">주차별 거래액</div>
          <div className="mt-3 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesBar}>
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip formatter={(v: any) => `₩${formatKRW(Number(v))}`} />
                <Bar dataKey="amount" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="h-72 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="font-semibold">요일별 거래액</div>
          <div className="mt-3 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesLine}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip formatter={(v: any) => `₩${formatKRW(Number(v))}`} />
                <Line type="monotone" dataKey="amount" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </SectionShell>
  );
<<<<<<< HEAD
}
=======
}
>>>>>>> e1cef0856bf1bd9671b583eb1384bc057af2473f
