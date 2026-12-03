"use client";

import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import {
  ArrowDownWideNarrow, ArrowRight, Check, CheckCircle2, ChevronDown,
  ClipboardList, FlaskConical, HeartHandshake, Info, Layers3, Loader2,
  Minus, Plus, RefreshCw, Search, ShieldAlert, SlidersHorizontal, Sparkles,
  Star, X, GitCompareArrows, TrendingDown, ExternalLink,
} from "lucide-react";
import type { Product, ProductCatalog, SkinType } from "@/lib/types";
import {
  applyFilters, cheaperAlternatives, getIngredientFrequency,
  ingredientComparison, type Filters,
} from "@/lib/matching";

const CATEGORY_KO: Record<string, string> = {
  Moisturizer: "보습제",
  Cleanser: "클렌저",
  "Face Mask": "페이스 마스크",
  Treatment: "트리트먼트",
  "Eye cream": "아이크림",
  "Sun protect": "선케어",
};

const SKIN_KO: Record<SkinType, string> = {
  Combination: "복합성", Dry: "건성", Normal: "중성", Oily: "지성", Sensitive: "민감성",
};

const INITIAL_FILTERS: Filters = {
  search: "", category: "All", skinType: "All", include: [], avoid: [],
  maxPrice: Infinity, sort: "rating",
};

function categoryName(cat: string) { return CATEGORY_KO[cat] ?? cat; }
function priceText(price: number) { return price.toLocaleString("ko-KR", { maximumFractionDigits: 2 }); }
function matchPercent(rate: number) { return `${(rate * 100).toFixed(1)}%`; }

function IngredientEntry({
  title, hint, color, values, onAdd, onRemove, suggestions,
}: {
  title: string; hint: string; color: "include" | "avoid";
  values: string[]; onAdd: (value: string) => void; onRemove: (value: string) => void;
  suggestions: string[];
}) {
  const [draft, setDraft] = useState("");
  const addDraft = () => { onAdd(draft); setDraft(""); };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault(); addDraft();
    }
  };
  return (
    <section className="space-y-3">
      <div>
        <label className="text-sm font-semibold text-slate-900">{title}</label>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{hint}</p>
      </div>
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 focus-within:border-slate-400 focus-within:ring-2 focus-within:ring-slate-200">
        {values.map((value) => (
          <span key={value} className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium ${color === "include" ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>
            {value}
            <button type="button" onClick={() => onRemove(value)} title={`${value} 제거`} aria-label={`${value} 제거`} className="rounded p-0.5 hover:bg-black/10"><X size={12} /></button>
          </span>
        ))}
        <input
          aria-label={title} placeholder={values.length ? "추가 입력" : "영문 성분명 입력"}
          value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKeyDown}
          onBlur={addDraft} className="min-w-[110px] flex-1 border-0 bg-transparent px-1 py-0.5 text-xs text-slate-800 outline-none placeholder:text-slate-400"
        />
        {draft.trim() && <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={addDraft} className="rounded-lg bg-slate-100 p-1 text-slate-700" aria-label={`${title} 추가`}><Plus size={14} /></button>}
      </div>
      {suggestions.length > 0 && color === "include" && (
        <div className="flex flex-wrap gap-1.5">
          {suggestions.slice(0, 4).map((v) => (
            <button key={v} type="button" onClick={() => onAdd(v)} className="rounded-full border border-slate-200 px-2.5 py-1 text-[10px] text-slate-500 transition hover:border-slate-400 hover:text-slate-900">+ {v}</button>
          ))}
        </div>
      )}
    </section>
  );
}

function ProductCard({
  product, selected, onCompare, onAlternatives,
}: {
  product: Product;
  selected: boolean;
  onCompare: () => void;
  onAlternatives: () => void;
}) {
  return (
    <article className={`group flex min-h-60 flex-col rounded-2xl border bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5 ${selected ? "border-slate-900 ring-1 ring-slate-900" : "border-slate-200 hover:border-slate-300"}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">{product.brand}</span>
          <h3 className="mt-1 line-clamp-2 min-h-11 text-[15px] font-semibold leading-snug text-slate-900" title={product.name}>{product.name}</h3>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400"><FlaskConical size={18} strokeWidth={1.6}/></div>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600">{categoryName(product.category)}</span>
        {product.skinTypes.slice(0, 2).map((skin) => <span key={skin} className="rounded-md border border-slate-200 px-2 py-1 text-[10px] text-slate-500">{SKIN_KO[skin]}</span>)}
        {product.skinTypes.length > 2 && <span className="rounded-md border border-slate-200 px-2 py-1 text-[10px] text-slate-500">+{product.skinTypes.length - 2}</span>}
      </div>
      <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-3">
        <div>
          <div className="text-[10px] text-slate-400">데이터 가격 · 단위 미확인</div>
          <div className="text-xl font-bold tracking-tight text-slate-900">{priceText(product.price)}</div>
        </div>
        <div className="text-right">
          <div className="flex items-center justify-end gap-1 text-[13px] font-semibold text-slate-800"><Star size={13} fill="currentColor" />{product.rating === null ? "—" : product.rating.toFixed(1)}</div>
          <div className="mt-1 text-[10px] text-slate-400">성분 {product.ingredients.length}개</div>
        </div>
      </div>
      <p className="mt-3 line-clamp-2 min-h-9 text-xs leading-relaxed text-slate-400" title={product.ingredients.join(", ")}>{product.ingredients.slice(0, 5).join(" · ")}</p>
      <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
        <button type="button" onClick={onCompare} className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${selected ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}>
          {selected ? <Check size={14}/> : <GitCompareArrows size={14}/>} {selected ? "선택됨" : "비교 선택"}
        </button>
        <button type="button" onClick={onAlternatives} className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"><TrendingDown size={14}/> 저렴한 대안</button>
      </div>
    </article>
  );
}

export default function GlowCheckApp() {
  const [data, setData] = useState<ProductCatalog | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [filters, setFilters] = useState<Filters>(INITIAL_FILTERS);
  const [visible, setVisible] = useState(12);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [alternativeId, setAlternativeId] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/products.json", { cache: "no-store" })
      .then((r) => { if (!r.ok) throw new Error("products.json 파일을 찾을 수 없어요."); return r.json(); })
      .then((catalog: ProductCatalog) => {
        if (!Array.isArray(catalog.products) || !catalog.source) throw new Error("제품 데이터 형식이 올바르지 않아요.");
        if (!cancelled) {
          setData(catalog);
          const max = Math.ceil(Math.max(...catalog.products.map((p) => p.price)) / 10) * 10;
          setFilters((prev) => ({ ...prev, maxPrice: max }));
        }
      })
      .catch((error: Error) => { if (!cancelled) setLoadError(error.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const products = useMemo(() => data?.products ?? [], [data]);
  const maxPrice = useMemo(() => products.length ? Math.ceil(Math.max(...products.map((p) => p.price)) / 10) * 10 : 100, [products]);
  const categories = useMemo(() => [...new Set(products.map((p) => p.category))].sort(), [products]);
  const recommendations = useMemo(() => getIngredientFrequency(products, 15).filter((v) => !["water", "aqua"].includes(v.ingredient)).map((v) => v.ingredient), [products]);
  const results = useMemo(() => applyFilters(products, filters), [products, filters]);
  const shown = results.slice(0, visible);
  const selectedProducts = products.filter((p) => compareIds.includes(p.id)).sort((a, b) => compareIds.indexOf(a.id) - compareIds.indexOf(b.id));
  const comparison = selectedProducts.length === 2 ? ingredientComparison(selectedProducts[0], selectedProducts[1]) : null;
  const alternativeProduct = products.find((p) => p.id === alternativeId) ?? null;
  const alternatives = alternativeProduct ? cheaperAlternatives(alternativeProduct, products, 4) : [];
  const activeFilterCount = Number(filters.category !== "All") + Number(filters.skinType !== "All") + filters.include.length + filters.avoid.length + Number(filters.maxPrice < maxPrice) + Number(Boolean(filters.search));

  function setFilter<K extends keyof Filters>(field: K, value: Filters[K]) {
    setFilters((prev) => ({ ...prev, [field]: value })); setVisible(12);
  }
  function addIngredient(field: "include" | "avoid", input: string) {
    const items = input.split(",").map((v) => v.toLowerCase().replace(/\s+/g, " ").trim()).filter(Boolean);
    if (!items.length) return;
    setFilters((prev) => ({ ...prev, [field]: [...new Set([...prev[field], ...items])] }));
    setVisible(12);
  }
  function removeIngredient(field: "include" | "avoid", value: string) {
    setFilters((prev) => ({ ...prev, [field]: prev[field].filter((v) => v !== value) })); setVisible(12);
  }
  function toggleCompare(id: string) {
    if (compareIds.includes(id)) { setCompareIds((prev) => prev.filter((v) => v !== id)); return; }
    setCompareIds((prev) => prev.length === 2 ? [prev[1], id] : [...prev, id]);
  }
  function reset() { setFilters({ ...INITIAL_FILTERS, maxPrice }); setVisible(12); }

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between px-5 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white"><FlaskConical size={19}/></div>
            <div><div className="text-lg font-black tracking-[-0.05em]">GlowCheck<span className="text-slate-400">.</span></div><div className="-mt-0.5 text-[9px] font-semibold uppercase tracking-[0.24em] text-slate-400">INGREDIENT EXPLORER</div></div>
          </div>
          <div className="hidden items-center gap-6 text-xs text-slate-500 sm:flex">
            <span className="flex items-center gap-1.5"><CheckCircle2 size={14}/> 실데이터 기반</span>
            <a className="flex items-center gap-1.5 hover:text-slate-900" href="https://www.kaggle.com/datasets/kingabzpro/cosmetics-datasets" target="_blank" rel="noopener noreferrer">데이터 출처 <ExternalLink size={13}/></a>
            <span className="rounded-full bg-slate-100 px-3 py-1.5 font-medium text-slate-600">Group 5 · DLF Project</span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1360px] px-5 pb-24 pt-8 md:px-8 md:pt-10">
        <div className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-white px-7 py-9 md:px-11 md:py-12">
          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border-[40px] border-slate-50" />
          <div className="pointer-events-none absolute right-16 top-12 hidden h-44 w-44 rotate-12 rounded-[35px] bg-[#f2f3f6] lg:block" />
          <div className="relative max-w-[650px]">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold text-slate-600"><Sparkles size={13}/> YOUR SKINCARE, SIMPLIFIED</div>
            <h1 className="text-[30px] font-bold tracking-[-0.05em] text-slate-900 md:text-[43px]">화장품 성분, <span className="text-slate-400">한눈에 비교하세요.</span></h1>
            <p className="mt-3 text-sm leading-7 text-slate-500 md:text-base">원하는 성분은 찾고, 피하고 싶은 성분은 제외하고.<br className="hidden sm:block"/> 나에게 필요한 제품을 데이터로 직접 비교해 보세요.</p>
            <div className="mt-7 flex flex-wrap gap-3 text-[11px] font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2"><Layers3 size={14}/> {products.length ? `${products.length.toLocaleString()}개 제품` : "제품 목록 준비 중"}</span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2"><FlaskConical size={14}/> 성분 기반 필터링</span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2"><GitCompareArrows size={14}/> 1:1 성분 비교</span>
            </div>
          </div>
        </div>

        <div className="mt-7 flex items-center justify-between lg:hidden">
          <div className="font-semibold">제품 탐색</div>
          <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold" onClick={() => setFilterOpen(!filterOpen)}><SlidersHorizontal size={15}/> 필터 {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}<ChevronDown size={14}/></button>
        </div>

        <div className="mt-4 grid gap-6 lg:mt-8 lg:grid-cols-[286px_minmax(0,1fr)]">
          <aside className={`${filterOpen ? "block" : "hidden"} self-start rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-24 lg:block lg:p-6`}>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[16px] font-bold"><SlidersHorizontal size={17}/> 검색 필터</h2>
              <button onClick={reset} className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-slate-900"><RefreshCw size={13}/> 초기화</button>
            </div>
            <div className="mt-6 space-y-6">
              <section>
                <label htmlFor="query" className="mb-2 block text-sm font-semibold">제품명 또는 브랜드</label>
                <div className="relative"><Search size={16} className="absolute left-3 top-3.5 text-slate-400"/><input id="query" className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-3 text-xs outline-none placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100" placeholder="예: LA MER" value={filters.search} onChange={(e) => setFilter("search", e.target.value)}/></div>
              </section>
              <section>
                <label htmlFor="category" className="mb-2 block text-sm font-semibold">제품 종류</label>
                <div className="relative"><select id="category" value={filters.category} onChange={(e) => setFilter("category", e.target.value)} className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs text-slate-700 outline-none focus:border-slate-400"><option value="All">전체 카테고리</option>{categories.map((category) => <option value={category} key={category}>{categoryName(category)}</option>)}</select><ChevronDown size={14} className="pointer-events-none absolute right-3 top-3.5 text-slate-400"/></div>
              </section>
              <section>
                <label htmlFor="skin" className="mb-2 block text-sm font-semibold">피부 유형 표시</label>
                <div className="relative"><select id="skin" value={filters.skinType} onChange={(e) => setFilter("skinType", e.target.value as Filters["skinType"])} className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs text-slate-700 outline-none focus:border-slate-400"><option value="All">모든 피부 유형</option>{(Object.keys(SKIN_KO) as SkinType[]).map((skin) => <option value={skin} key={skin}>{SKIN_KO[skin]}</option>)}</select><ChevronDown size={14} className="pointer-events-none absolute right-3 top-3.5 text-slate-400"/></div>
                <p className="mt-1.5 text-[10px] leading-4 text-slate-400">데이터셋에 표시된 유형만 확인하며, 피부 적합성을 보장하지 않아요.</p>
              </section>
              <IngredientEntry title="포함할 성분" hint="성분을 입력한 뒤 Enter를 눌러 추가" color="include" values={filters.include} onAdd={(v) => addIngredient("include", v)} onRemove={(v) => removeIngredient("include", v)} suggestions={recommendations.filter((v) => !filters.include.includes(v))}/>
              <IngredientEntry title="제외할 성분" hint="기록된 성분명 기준으로 목록에서 제외" color="avoid" values={filters.avoid} onAdd={(v) => addIngredient("avoid", v)} onRemove={(v) => removeIngredient("avoid", v)} suggestions={[]}/>
              <section>
                <div className="mb-3 flex items-center justify-between"><label htmlFor="price" className="text-sm font-semibold">최대 가격</label><span className="text-sm font-bold">{Number.isFinite(filters.maxPrice) ? priceText(filters.maxPrice) : "전체"}</span></div>
                <input id="price" type="range" min="0" max={maxPrice} step={maxPrice > 200 ? 5 : 1} value={Number.isFinite(filters.maxPrice) ? filters.maxPrice : maxPrice} onChange={(e) => setFilter("maxPrice", Number(e.target.value))} className="w-full accent-slate-900"/>
                <div className="mt-1 flex justify-between text-[10px] text-slate-400"><span>0</span><span>{priceText(maxPrice)}</span></div>
                <p className="mt-1 text-[10px] text-slate-400">원본 가격의 통화 단위는 검증되지 않았어요.</p>
              </section>
              {activeFilterCount > 0 && <button onClick={reset} className="w-full rounded-xl border border-slate-200 py-2.5 text-xs font-semibold hover:bg-slate-50">모든 조건 초기화</button>}
            </div>
          </aside>

          <main className="min-w-0">
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-slate-400">FIND YOUR MATCH</div>
                <h2 className="text-2xl font-bold tracking-tight">제품 검색 결과 <span className="text-slate-400">{results.length.toLocaleString()}</span></h2>
                <p className="mt-1 text-xs text-slate-500">조건을 바꾸면 실제 데이터 기반 결과가 달라져요.</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500"><ArrowDownWideNarrow size={16}/><label htmlFor="sort">정렬</label><select id="sort" value={filters.sort} onChange={(e) => setFilter("sort", e.target.value as Filters["sort"])} className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none"><option value="rating">평점 높은 순</option><option value="price-asc">가격 낮은 순</option><option value="price-desc">가격 높은 순</option><option value="ingredients">성분 수 많은 순</option></select></div>
            </div>

            {loading && (
              <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white text-center"><Loader2 size={26} className="animate-spin text-slate-400"/><p className="mt-4 text-sm font-semibold">제품 데이터를 불러오고 있어요.</p></div>
            )}
            {!loading && loadError && (
              <div className="rounded-2xl border border-slate-200 bg-white px-7 py-14 text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700"><ClipboardList size={25}/></div><h3 className="mt-5 text-lg font-bold">먼저 실제 제품 데이터를 준비해 주세요</h3><p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-slate-500">{loadError}<br/>프로젝트 폴더에서 아래 명령어를 실행하면 Kaggle 데이터로 <code className="rounded bg-slate-100 px-1">public/products.json</code> 파일이 만들어져요.</p><pre className="mx-auto mt-5 max-w-lg overflow-x-auto rounded-xl bg-slate-900 px-5 py-4 text-left text-xs leading-6 text-white">python3 -m pip install -r requirements.txt{"\n"}python3 scripts/prepare_data.py</pre><p className="mt-4 text-[11px] text-slate-400">데이터를 만들어도 반영되지 않으면 브라우저를 새로고침하세요.</p></div>
            )}
            {!loading && !loadError && results.length === 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white px-5 py-20 text-center"><Search size={30} className="mx-auto text-slate-300"/><h3 className="mt-4 text-lg font-semibold">조건에 맞는 제품이 없어요</h3><p className="mt-2 text-sm text-slate-500">성분이나 가격 조건을 조금 넓혀 보세요.</p><button onClick={reset} className="mt-5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white">필터 초기화</button></div>
            )}
            {!loading && !loadError && results.length > 0 && (
              <>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {shown.map((product) => <ProductCard key={product.id} product={product} selected={compareIds.includes(product.id)} onCompare={() => toggleCompare(product.id)} onAlternatives={() => setAlternativeId(product.id)}/>)}
                </div>
                {visible < results.length && <div className="mt-7 text-center"><button onClick={() => setVisible((v) => v + 12)} className="rounded-xl border border-slate-300 bg-white px-8 py-3 text-xs font-semibold text-slate-700 transition hover:border-slate-500">더 보기 ({Math.min(results.length - visible, 12)}개 추가) <ArrowRight size={14} className="ml-2 inline"/></button></div>}
              </>
            )}
          </main>
        </div>

        <div className="mt-10 flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-5 text-xs leading-6 text-slate-500 sm:flex-row sm:items-start sm:gap-3"><ShieldAlert size={18} className="mt-0.5 shrink-0 text-slate-500"/><p><strong className="font-semibold text-slate-700">데이터 이용 안내.</strong> 이 서비스는 Kaggle에서 수집한 과거 제품 목록으로 동작하며 현재 판매 정보나 최신 전성분을 보장하지 않습니다. 원본의 피부 유형·가격·평점 수치는 검증된 임상 판단이 아니며, 목록에 성분이 없다는 결과는 실제 제품의 안전성을 증명하지 않습니다. 사용 전 공식 제품 라벨을 확인하세요. <a className="underline underline-offset-2 hover:text-slate-900" href={data?.source.url || "https://www.kaggle.com/datasets/kingabzpro/cosmetics-datasets"} target="_blank" rel="noopener noreferrer">데이터 출처 확인</a></p></div>
      </div>

      {compareIds.length > 0 && <div className="fixed bottom-4 left-1/2 z-40 w-[min(680px,calc(100%-32px))] -translate-x-1/2 rounded-2xl border border-slate-700 bg-slate-900 p-3 text-white shadow-2xl"><div className="flex items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10"><GitCompareArrows size={20}/></div><div className="min-w-0 flex-1"><p className="text-xs font-semibold">제품 비교 {compareIds.length}/2</p><p className="truncate text-[11px] text-slate-300">{selectedProducts.map((p) => p.name).join("  vs  ") || "제품을 선택해 주세요"}</p></div><button onClick={() => setCompareIds([])} className="rounded-lg p-2 text-slate-400 hover:text-white" aria-label="비교 선택 초기화"><X size={17}/></button><button disabled={compareIds.length !== 2} onClick={() => setCompareOpen(true)} className="whitespace-nowrap rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-900 disabled:cursor-not-allowed disabled:opacity-40">비교하기 <ArrowRight size={14} className="ml-1 inline"/></button></div></div>}

      {compareOpen && comparison && selectedProducts.length === 2 && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-8" onMouseDown={(e) => { if (e.target === e.currentTarget) setCompareOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="comparison-title" className="max-h-[93vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-8"><div className="flex items-start justify-between"><div><div className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">INGREDIENT COMPARISON</div><h2 id="comparison-title" className="mt-2 text-2xl font-bold">두 제품의 성분 비교</h2></div><button onClick={() => setCompareOpen(false)} aria-label="닫기" className="rounded-xl bg-slate-100 p-2.5 hover:bg-slate-200"><X size={18}/></button></div><div className="mt-6 grid gap-3 sm:grid-cols-2">{selectedProducts.map((p, i) => <div key={p.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4"><div className="text-[10px] font-bold text-slate-400">PRODUCT {i + 1} · {p.brand}</div><div className="mt-2 min-h-12 font-bold leading-6">{p.name}</div><div className="mt-2 text-sm font-semibold">가격 {priceText(p.price)} <span className="ml-2 text-xs font-normal text-slate-400">{p.ingredients.length}개 성분</span></div></div>)}</div><div className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl bg-slate-900 px-5 py-4 text-white"><GitCompareArrows size={20}/><span className="text-sm font-semibold">Jaccard 성분 유사도</span><span className="ml-auto text-2xl font-bold">{matchPercent(comparison.similarity)}</span><span className="w-full text-[11px] text-slate-300">공통 성분 수 ÷ 서로 다른 전체 성분 수. 함량·효능은 반영하지 않아요.</span></div><div className="mt-6 grid gap-4 lg:grid-cols-3">{[{title:`공통 성분 (${comparison.common.length})`,items:comparison.common,cl:"border-emerald-200 bg-emerald-50 text-emerald-900"},{title:`제품 A에만 (${comparison.onlyA.length})`,items:comparison.onlyA,cl:"border-slate-200 bg-slate-50 text-slate-700"},{title:`제품 B에만 (${comparison.onlyB.length})`,items:comparison.onlyB,cl:"border-slate-200 bg-slate-50 text-slate-700"}].map((section) => <div key={section.title} className={`rounded-2xl border p-4 ${section.cl}`}><h3 className="text-sm font-bold">{section.title}</h3><div className="mt-3 flex max-h-64 flex-wrap content-start gap-1.5 overflow-y-auto">{section.items.length ? section.items.map((v) => <span key={v} className="rounded-lg border border-current/10 bg-white/80 px-2 py-1.5 text-[11px] leading-4">{v}</span>) : <span className="text-xs opacity-70">해당 성분 없음</span>}</div></div>)}</div><p className="mt-6 flex items-start gap-2 text-xs leading-6 text-slate-500"><Info size={16} className="mt-0.5 shrink-0"/> 성분명 텍스트를 기준으로 비교해요. 같은 물질이 다른 이름으로 기재되어 있으면 별도 성분으로 계산될 수 있습니다.</p></section></div>}

      {alternativeProduct && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-8" onMouseDown={(e) => { if (e.target === e.currentTarget) setAlternativeId(null); }}><section role="dialog" aria-modal="true" aria-labelledby="alternatives-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-8"><div className="flex items-start justify-between gap-4"><div><div className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">SMART ALTERNATIVES</div><h2 id="alternatives-title" className="mt-2 text-xl font-bold">더 저렴하고 성분이 비슷한 제품</h2><p className="mt-2 text-xs leading-5 text-slate-500">선택한 제품: <strong>{alternativeProduct.brand} · {alternativeProduct.name}</strong></p></div><button onClick={() => setAlternativeId(null)} aria-label="닫기" className="rounded-xl bg-slate-100 p-2.5"><X size={18}/></button></div><div className="mt-6 space-y-3">{alternatives.length ? alternatives.map((alt, i) => <div key={alt.product.id} className="rounded-2xl border border-slate-200 p-4"><div className="flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-xs font-bold text-white">{i + 1}</div><div className="min-w-0 flex-1"><div className="text-[10px] font-bold tracking-widest text-slate-400">{alt.product.brand}</div><div className="mt-1 text-sm font-semibold">{alt.product.name}</div><div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-600"><span>가격 <strong>{priceText(alt.product.price)}</strong></span><span>성분 유사도 <strong>{matchPercent(alt.similarity)}</strong></span><span>공통 성분 <strong>{alt.common.length}개</strong></span></div></div></div></div>) : <div className="rounded-xl bg-slate-100 p-5 text-sm text-slate-500">같은 종류에서 더 저렴한 제품을 찾지 못했어요.</div>}</div><p className="mt-5 text-xs leading-6 text-slate-500">같은 카테고리 · 더 낮은 데이터 가격 · 성분 집합 유사도 순으로 정렬합니다. 품질이나 피부 적합성의 우열을 의미하지 않아요.</p></section></div>}
    </div>
  );
}
