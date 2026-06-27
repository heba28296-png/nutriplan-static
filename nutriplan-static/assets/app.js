/* ===================================================================
   NutriPlan – shared JS (OOP services + UI helpers)
   APIs (no key required):
     - TheMealDB   : https://www.themealdb.com/api.php
     - OpenFoodFacts: https://world.openfoodfacts.org/
=================================================================== */

/* ---------- Icons (inline SVG) ---------- */
const Icons = {
  meals: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 2v7c0 1.1.9 2 2 2h0a2 2 0 0 0 2-2V2M5 11v11M11 2v20M21 15V2a5 5 0 0 0-3 9v9"/></svg>',
  scanner: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 5v14M7 5v14M11 5v14M15 5v14M19 5v14"/></svg>',
  log: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16v16H4zM8 4v16M4 9h4M4 14h4"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
  servings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 2v7c0 1.1.9 2 2 2a2 2 0 0 0 2-2V2M5 11v11M21 15V2a5 5 0 0 0-3 9v9"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2s4 4 4 9a4 4 0 0 1-8 0c0-2 1-3 1-3s-3 1-3 5a6 6 0 0 0 12 0c0-6-6-11-6-11z"/></svg>',
};

/* ---------- Sidebar ---------- */
function renderSidebar(active) {
  const items = [
    { id: 'meals', label: 'Meals & Recipes', href: 'index.html', icon: Icons.meals },
    { id: 'scanner', label: 'Product Scanner', href: 'products.html', icon: Icons.scanner },
    { id: 'log', label: 'Food Log', href: 'foodlog.html', icon: Icons.log },
  ];
  return `
  <aside class="sidebar">
    <div class="sidebar__brand">
      <div class="sidebar__logo">&#127807;</div>
      <div><h1>NutriPlan</h1><p>Your Wellness Journey</p></div>
    </div>
    <div class="sidebar__label">Main Menu</div>
    <nav class="sidebar__nav">
      ${items.map(i => `<a class="nav-item ${i.id === active ? 'active' : ''}" href="${i.href}">${i.icon}<span>${i.label}</span></a>`).join('')}
    </nav>
    <div class="sidebar__user">
      <div class="avatar">YA</div>
      <div><b>Youssef Amir</b><small>Premium Member</small></div>
    </div>
  </aside>`;
}

function mountShell({ active, title, subtitle }) {
  document.querySelector('#sidebar').innerHTML = renderSidebar(active);
  const tb = document.querySelector('#topbar');
  if (tb) tb.innerHTML = `<h2>${title}</h2><p>${subtitle}</p>`;
}

/* ---------- MealService ---------- */
class MealService {
  constructor() { this.base = 'https://www.themealdb.com/api/json/v1/1'; }

  async _get(path) {
    const res = await fetch(this.base + path);
    if (!res.ok) throw new Error('Network error');
    return res.json();
  }
  async search(query) {
    const data = await this._get('/search.php?s=' + encodeURIComponent(query));
    return data.meals || [];
  }
  async byCategory(cat) {
    const data = await this._get('/filter.php?c=' + encodeURIComponent(cat));
    return data.meals || [];
  }
  async byId(id) {
    const data = await this._get('/lookup.php?i=' + encodeURIComponent(id));
    return (data.meals && data.meals[0]) || null;
  }
  async categories() {
    const data = await this._get('/categories.php');
    return data.categories || [];
  }
  async areas() {
    const data = await this._get('/list.php?a=list');
    return (data.meals || []).map(m => m.strArea);
  }
  // extract ingredient list from a full meal object
  static ingredients(meal) {
    const list = [];
    for (let i = 1; i <= 20; i++) {
      const ing = meal['strIngredient' + i];
      const measure = meal['strMeasure' + i];
      if (ing && ing.trim()) list.push({ ingredient: ing.trim(), measure: (measure || '').trim() });
    }
    return list;
  }
}

/* ---------- ProductService (OpenFoodFacts) ---------- */
class ProductService {
  constructor() { this.base = 'https://world.openfoodfacts.org'; }

  async searchByName(name) {
    const url = `${this.base}/cgi/search.pl?search_terms=${encodeURIComponent(name)}&search_simple=1&action=process&json=1&page_size=24`;
    const res = await fetch(url);
    const data = await res.json();
    return (data.products || []).map(ProductService.normalize).filter(p => p.name);
  }
  async byBarcode(code) {
    const res = await fetch(`${this.base}/api/v2/product/${encodeURIComponent(code)}.json`);
    const data = await res.json();
    return data.status === 1 ? ProductService.normalize(data.product) : null;
  }
  async byCategory(cat) {
    const url = `${this.base}/cgi/search.pl?action=process&tagtype_0=categories&tag_contains_0=contains&tag_0=${encodeURIComponent(cat)}&json=1&page_size=24`;
    const res = await fetch(url);
    const data = await res.json();
    return (data.products || []).map(ProductService.normalize).filter(p => p.name);
  }
  static normalize(p) {
    const n = p.nutriments || {};
    return {
      name: p.product_name || p.product_name_en || '',
      brand: p.brands || 'Unknown brand',
      image: p.image_front_small_url || p.image_url || '',
      grade: (p.nutriscore_grade || '').toUpperCase(),
      calories: Math.round(n['energy-kcal_100g'] || 0),
      protein: Math.round(n.proteins_100g || 0),
      carbs: Math.round(n.carbohydrates_100g || 0),
      fat: Math.round(n.fat_100g || 0),
    };
  }
}

/* ---------- FoodLogManager (localStorage) ---------- */
class FoodLogManager {
  constructor() { this.key = 'nutriplan_foodlog'; this.goalKey = 'nutriplan_goals'; }

  _all() { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch { return []; } }
  _save(items) { localStorage.setItem(this.key, JSON.stringify(items)); }

  goals() {
    try { return JSON.parse(localStorage.getItem(this.goalKey)) || {}; } catch { return {}; }
  }
  get defaultGoals() { return { calories: 2000, protein: 150, carbs: 250, fat: 65 }; }

  todayKey() { return new Date().toISOString().slice(0, 10); }

  add(item) {
    const items = this._all();
    items.push({ id: Date.now() + '_' + Math.random().toString(36).slice(2), date: this.todayKey(), ...item });
    this._save(items);
  }
  remove(id) { this._save(this._all().filter(i => i.id !== id)); }
  forDate(date) { return this._all().filter(i => i.date === date); }
  today() { return this.forDate(this.todayKey()); }

  totals(items) {
    return items.reduce((t, i) => ({
      calories: t.calories + (+i.calories || 0),
      protein: t.protein + (+i.protein || 0),
      carbs: t.carbs + (+i.carbs || 0),
      fat: t.fat + (+i.fat || 0),
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  }
  weekTotals() {
    const out = [];
    for (let d = 6; d >= 0; d--) {
      const date = new Date(); date.setDate(date.getDate() - d);
      const key = date.toISOString().slice(0, 10);
      const t = this.totals(this.forDate(key));
      out.push({ key, date, calories: t.calories });
    }
    return out;
  }
}

/* ---------- Nutri-Score colors ---------- */
function scoreClass(grade) {
  return { A: 'score-a', B: 'score-b', C: 'score-c', D: 'score-d', E: 'score-e' }[grade] || '';
}

/* ---------- expose ---------- */
window.NutriPlan = { MealService, ProductService, FoodLogManager, Icons, mountShell, scoreClass };
