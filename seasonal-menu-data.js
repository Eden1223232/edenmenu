(function () {
  const catalog = window.EDEN_MENU;
  if (!Array.isArray(catalog)) return;

  for (const category of catalog) {
    for (const item of category.items) {
      delete item.isNew;
      delete item.showInNewArrivals;
    }
  }

  const newCategories = [
    { id: "sweet-rolls", label: "Сладкие роллы", items: [] },
    {
      id: "breakfasts",
      label: "Завтраки",
      description: "Начните день со вкусного завтрака! Нежные сладкие сырники — отличный выбор для уютного утра или приятного дневного перекуса.",
      items: [],
    },
    { id: "vegan", label: "Веган", items: [] },
  ];
  for (const category of newCategories) {
    if (catalog.some((existing) => existing.id === category.id)) continue;
    const uramaki = catalog.findIndex((entry) => entry.id === "urumaki");
    if (category.id === "sweet-rolls" && uramaki !== -1) catalog.splice(uramaki + 1, 0, category);
    else catalog.push(category);
  }

  const items = [
    {
      "categoryId": "seti",
      "catalogId": "edenfood-seti-kun-li",
      "composition": true,
      "name": "Сет «Кунь Ли»",
      "price": "620 руб",
      "meta": "32 шт. · 1100 г",
      "description": "Изысканное сочетание нежного лосося, угря, тигровой креветки и краба. Четыре любимых вкуса в одном сете — отличный выбор для компании, семейного ужина или праздничного стола!\n\nСостав:\nФиладельфия с авокадо — 8 шт.\nКалифорния с крабом — 8 шт.\nРолл с тигровой креветкой и огурцом — 8 шт.\nРолл «Канада» — 8 шт.",
      "image": "assets/sets/IMG_6586.webp",
      "isNew": true,
      "showInNewArrivals": true,
      "newArrivalOrder": 1
    },
    {
      "categoryId": "seti",
      "catalogId": "edenfood-seti-ekstaz",
      "composition": true,
      "name": "Сет «Экстаз»",
      "price": "590 руб",
      "meta": "32 шт. · 1400 г",
      "description": "Нежная сырная шапочка, хрустящая темпура и любимые классические роллы. Четыре восхитительных вкуса в одном большом сете для настоящего гастрономического удовольствия!\n\nСостав:\nЗапечённый ролл с крабом и сырной шапочкой — 8 шт.\nТемпура с крабом, огурцом и тобико — 8 шт.\nКалифорния с крабом — 8 шт.\nКалифорния с креветкой — 8 шт.",
      "image": "assets/sets/ekstaz.webp",
      "isNew": true,
      "showInNewArrivals": true,
      "newArrivalOrder": 2
    },
    {
      "categoryId": "urumaki",
      "catalogId": "edenfood-urumaki-red-dragon",
      "name": "Ролл «Красный дракон»",
      "price": "170 руб",
      "meta": "8 шт. · 300 г",
      "description": "Яркий, эффектный ролл с нежной начинкой и пикантными нотками. Насыщенный вкус и аппетитная подача — настоящее украшение праздничного стола!",
      "image": "assets/rolls/IMG_6588.webp",
      "isNew": true,
      "showInNewArrivals": true,
      "newArrivalOrder": 3
    },
    {
      "categoryId": "urumaki",
      "catalogId": "edenfood-urumaki-mandarin",
      "name": "Филадельфия с мандарином",
      "price": "150 руб",
      "meta": "8 шт. · 260 г",
      "description": "Нежный лосось, сливочный сыр и сочный мандарин — необычное сочетание классического вкуса и ярких цитрусовых нот. Идеальный ролл для новогоднего настроения!",
      "image": "assets/rolls/IMG_6587.jpeg",
      "isNew": true,
      "showInNewArrivals": true,
      "newArrivalOrder": 4
    },
    {
      "categoryId": "sweet-rolls",
      "catalogId": "edenfood-sweet-rolls-orange-kiwi",
      "name": "Сладкий ролл с апельсином и киви",
      "price": "130 руб",
      "meta": "8 шт.",
      "description": "Сочный апельсин, освежающий киви, нежная сливочная начинка, шоколадный топинг и миндальные лепестки. Лёгкий фруктовый десерт с ярким вкусом — идеальное сладкое завершение вашего ужина!",
      "image": "assets/rolls/IMG_6585.webp",
      "isNew": true,
      "showInNewArrivals": true,
      "newArrivalOrder": 5
    },
    {
      "categoryId": "sweet-rolls",
      "catalogId": "edenfood-sweet-rolls-mango-kiwi",
      "name": "Сладкий ролл с манго и киви",
      "price": "130 руб",
      "meta": "8 шт.",
      "description": "Сочное манго, освежающий киви, нежная сливочная начинка и яркий ягодный топинг. Восхитительное сочетание тропической сладости и лёгкой кислинки. Настоящее удовольствие для любителей десертов!",
      "image": "assets/rolls/IMG_6583.webp",
      "isNew": true,
      "showInNewArrivals": true,
      "newArrivalOrder": 6
    },
    {
      "categoryId": "sweet-rolls",
      "catalogId": "edenfood-sweet-rolls-chocolate-banana",
      "name": "Сладкий ролл с шоколадом и бананом",
      "price": "130 руб",
      "meta": "8 шт.",
      "description": "Нежный спелый банан в сочетании с насыщенным шоколадным вкусом и аппетитной белой глазурью. Изысканный десерт, который порадует и взрослых, и детей!",
      "image": "assets/rolls/IMG_6582.webp",
      "isNew": true,
      "showInNewArrivals": true,
      "newArrivalOrder": 7
    },
    {
      "categoryId": "breakfasts",
      "catalogId": "edenfood-breakfasts-syrniki-yogurt-jam",
      "name": "Сладкие сырники с йогуртом и вареньем",
      "price": "90 руб",
      "description": "Нежные сладкие сырники с йогуртом и ароматным вареньем. Вкусный и уютный завтрак для прекрасного настроения!",
      "breakfast": true,
      "textOnly": true,
      "isNew": true,
      "showInNewArrivals": true,
      "newArrivalOrder": 8
    },
    {
      "categoryId": "breakfasts",
      "catalogId": "edenfood-breakfasts-syrniki-banana",
      "name": "Сладкие сырники с бананом",
      "price": "105 руб",
      "description": "Нежные сладкие сырники с ароматным бананом. Прекрасное сочетание творожного вкуса и фруктовой сладости для вкусного завтрака!",
      "breakfast": true,
      "textOnly": true,
      "isNew": true,
      "showInNewArrivals": true,
      "newArrivalOrder": 9
    },
    {
      "categoryId": "vegan",
      "catalogId": "edenfood-vegan-vegan-crunch",
      "name": "Ролл «Веган хруст»",
      "price": "170 руб",
      "meta": "8 шт.",
      "description": "Жареный ролл с водорослями чука, огурцом и авокадо. Сверху соусы спайси и унаги, кунжут и жареный лук.",
      "image": "assets/rolls/vegan-crunch.webp"
    }
  ];
  for (const { categoryId, ...item } of items) {
    const category = catalog.find((entry) => entry.id === categoryId);
    if (!category) continue;
    const stored = category.items.find((entry) => entry.catalogId === item.catalogId);
    if (stored) Object.assign(stored, item);
    else category.items.push(item);
  }
})();
