(function () {
  const sauceIds = new Map([
    ["Соевый соус", "edenfood-sauces-001"],
    ["Васаби", "edenfood-sauces-002"],
    ["Соус Терияки", "edenfood-sauces-003"],
    ["Имбирь", "edenfood-sauces-004"],
  ]);

  function identify(categories) {
    for (const category of categories) {
      category.items.forEach((item, index) => {
        const sauceId = category.id === "sauces" ? sauceIds.get(item.name) : null;
        item.catalogId ||= sauceId || `edenfood-${category.id}-${String(index + 1).padStart(3, "0")}`;
      });
    }
  }

  const normalize = (name) => String(name || "").trim().toLocaleLowerCase("ru").replaceAll("ё", "е").replace(/\s+/g, " ");
  const optedIn = (item) => item?.publicVisible === 1 || item?.publicVisible === true;

  function photoUrl(value, apiBase) {
    if (typeof value !== "string") return "";
    if (/^data:image\/(?:png|jpeg|webp);base64,[a-z\d+/]+={0,2}$/i.test(value)) return value;
    if (/^\/?menu\/[\w%./-]+$/i.test(value)) return new URL(value, `${apiBase}/`).href;
    if (/^\/?assets\/[\w%./-]+$/i.test(value)) return value;
    try {
      const url = new URL(value);
      if (url.protocol === "https:" && !url.username && !url.password) return url.href;
    } catch { /* A missing photo uses the usual placeholder. */ }
    return "";
  }

  function applyPrice(item, row) {
    item.available = row.available !== 0 && row.available !== false;
    item.priceKopecks = row.priceKopecks;
    item.weightGrams = row.weightGrams;
    item.sortOrder = row.sortOrder;
    const rubles = row.priceKopecks / 100;
    item.price = `${Number.isInteger(rubles) ? rubles : rubles.toFixed(2).replace(".", ",")} руб`;
  }

  function getMeta(item) {
    const portions = item.meta || "";
    if (!Number.isSafeInteger(item.weightGrams) || item.weightGrams <= 0) return portions;
    const count = portions.match(/\d+\s*шт\.?/i)?.[0];
    return [count, `${item.weightGrams} г`].filter(Boolean).join(" · ");
  }

  function categoryIdFor(id, categoryById) {
    if (id === "edenfood-other") return "products";
    return categoryById.has(id) ? id : id.replace(/^edenfood-/, "");
  }

  function merge(categories, data, apiBase) {
    if (!Array.isArray(data?.items)) return false;
    const hidden = new Set(Array.isArray(data.hiddenItemIds) ? data.hiddenItemIds : []);
    const rows = data.items.filter((item) => item && typeof item.id === "string" && typeof item.name === "string" && Number.isSafeInteger(item.priceKopecks));
    const live = new Map(rows.map((item) => [item.id, item]));
    const categoryById = new Map(categories.map((category) => [category.id, category]));
    const existing = new Map();
    for (const category of categories) {
      category.items = category.items.filter((item) => {
        const id = item.catalogId;
        if (hidden.has(id)) {
          item.available = false;
          return false;
        }
        existing.set(id, { item, category });
        const row = live.get(id);
        if (!optedIn(row) && !item.enquiryOnly) {
          if (row && normalize(row.name) === normalize(item.name)) applyPrice(item, row);
          else item.available = false;
        }
        return true;
      });
    }

    for (const row of rows) {
      if (!optedIn(row) || hidden.has(row.id) || !row.categoryId || !row.categoryName) continue;
      const categoryId = categoryIdFor(row.categoryId, categoryById);
      let target = categoryById.get(categoryId);
      if (!target) {
        target = { id: categoryId, label: row.categoryName, items: [] };
        categories.push(target);
        categoryById.set(categoryId, target);
        categoryById.set(categoryId, target);
      }
      const current = existing.get(row.id);
      const item = current?.item ?? { catalogId: row.id };
      if (current?.category !== target) {
        if (current) current.category.items = current.category.items.filter((entry) => entry !== item);
        target.items.push(item);
      }
      item.name = row.name;
      item.description = row.description || "";
      item.image = photoUrl(row.imageUrl, apiBase);
      item.isWok = categoryId === "wok" || row.id.startsWith("edenfood-wok-");
      if (item.isWok) item.imageFit = "contain";
      if (row.id === "edenfood-wok-soba-chicken") {
        item.isNew = true;
        item.newArrivalOrder = 0;
      }
      item.enquiryOnly = false;
      applyPrice(item, row);
    }
    const rank = (item) => Number.isSafeInteger(item.sortOrder) ? item.sortOrder : Number.MAX_SAFE_INTEGER;
    for (let index = categories.length - 1; index >= 0; index -= 1) {
      const { items } = categories[index];
      if (!items.length) categories.splice(index, 1);
      else if (items.some((item) => Number.isSafeInteger(item.sortOrder))) {
        items.sort((left, right) => rank(left) - rank(right));
      }
    }
    const order = new Map();
    if (Array.isArray(data.categories)) {
      for (const row of data.categories) {
        if (typeof row?.id !== "string") continue;
        const id = categoryIdFor(row.id, categoryById);
        const category = categoryById.get(id);
        if (!category) continue;
        if (row.name) category.label = row.name;
        category.image = photoUrl(row.imageUrl, apiBase);
        if (Number.isSafeInteger(row.sortOrder)) order.set(id, row.sortOrder);
      }
    }
    if (data.categoryOrderManaged) {
      categories.sort((a, b) =>
        (order.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (order.get(b.id) ?? Number.MAX_SAFE_INTEGER),
      );
    }
    return true;
  }

  window.EdenPublicCatalog = { identify, merge, getMeta };
})();
