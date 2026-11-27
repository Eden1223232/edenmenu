(function addEdenBarMenu() {
  if (!Array.isArray(window.EDEN_MENU)) window.EDEN_MENU = [];

  const existingCategoryIds = new Set(window.EDEN_MENU.map((category) => category.id));
  const requestedPrices = new Map([
    ["Сет без сырой рыбы", "550 руб"],
    ["Salmon box", "570 руб"],
    ["Нью-Йорк сет", "450 руб"],
    ["Сет 3 Филы", "450 руб"],
    ["Сет Лосось MAX", "590 руб"],
    ["Сет EDEN", "1350 руб"],
    ["Сет Гранд", "450 руб"],
    ["Картошка фри", "50 руб"],
  ]);
  window.EDEN_MENU.forEach((category) =>
    category.items.forEach((item) => {
      const price = requestedPrices.get(item.name);
      if (price) item.price = price;
    }),
  );
  const authorTea = (slug, name, description) =>
    [
      { volume: "700 мл", suffix: "700", price: "55 руб" },
      { volume: "1000 мл", suffix: "1000", price: "80 руб" },
      { volume: "1750 мл", suffix: "1750", price: "135 руб" },
    ].map((variant) => ({
      catalogId: `edenfood-tea-${slug}-${variant.suffix}`,
      name: `${name} · ${variant.volume}`,
      price: variant.price,
      meta: variant.volume,
      description,
      image: "",
      source: "",
    }));
  const tubeCategory = {
    id: "tubus",
    label: "Суши в тубусе",
    items: [
      {
        name: "Фирменный тубус для роллов",
        price: "+50 руб",
        meta: "Доплата к выбранному роллу",
        description: "Любой ролл можем поместить в фирменный тубус EDEN. Доплата за тубус — 50 руб.",
        image: "assets/tubes/eden-sushi-tube.png",
        source: "",
      },
    ],
  };

  const extraCategories = [
    {
      id: "cold_drinks",
      label: "Холодные напитки",
      layout: "text-list",
      groups: [
        { id: "lemonades", label: "Лимонады" },
        { id: "canned", label: "Напитки в банках" },
      ],
      items: [
        { name: "Лимонад классический", price: "45 руб", group: "lemonades" },
        { name: "Мохито манго", price: "50 руб", group: "lemonades" },
        { name: "Мохито вишня", price: "45 руб", group: "lemonades" },
        { name: "Манго Маракуйя", price: "50 руб", group: "lemonades" },
        { name: "Манго апельсин", price: "50 руб", group: "lemonades" },
        { name: "Малина-мята", price: "45 руб", group: "lemonades" },
        { name: "Бамбл кофе", price: "45 руб", group: "lemonades" },
        { name: "Мохито", price: "45 руб", group: "lemonades" },
        { name: "Апельсин", price: "45 руб", group: "lemonades" },
        { name: "Облепиха-маракуйя", price: "45 руб", group: "lemonades" },
        { name: "Киви", price: "45 руб", group: "lemonades" },
        { name: "Coca-Cola", price: "24 руб", meta: "330 мл", group: "canned" },
        { name: "Fanta", price: "24 руб", meta: "330 мл", group: "canned" },
        { name: "Sprite", price: "24 руб", meta: "330 мл", group: "canned" },
        { name: "Non Stop", price: "24 руб", meta: "0,5 л", group: "canned" },
        {
          name: "Сок мультифрукт",
          price: "15 руб",
          meta: "200 мл",
          description: "Мультифруктовый нектар «Наш Сік».",
          image: "assets/drinks/multifruit-juice-200ml.png",
          source: "",
          display: "card",
        },
      ],
    },
  {
    id: "soups",
    label: "Супы",
    items: [
      {
        catalogId: "92887f82-2607-491f-8f4b-73e4fd5c317d",
        name: "ТОМ ЯМ",
        price: "130 руб",
        meta: "524 г",
        description: "Состав: креветки, шампиньоны, помидоры черри, паста Том Ям, кокосовое молоко, сливки, вода, кунжут и микрозелень. Вес до уваривания: 524 г.",
        image: "assets/soups/tom-yam.jpg",
        imageFit: "cover",
        source: "",
        sellable: true, isNew: true, showInNewArrivals: true,
      },
    ],
  },
    {
      id: "edenfood-sushi-trifle",
      label: "Суши-Трайфл",
      items: [
        { catalogId: "edenfood-sushi-trifle-001", name: "Трайфл с лососем", image: "sushi-trifle.jpg", isNew: true, showInNewArrivals: true },
        { catalogId: "edenfood-sushi-trifle-002", name: "Трайфл с креветкой", image: "sushi-trifle-shrimp.jpg" },
        { catalogId: "edenfood-sushi-trifle-003", name: "Трайфл с тунцом", image: "sushi-trifle-tuna.jpg" },
        { catalogId: "edenfood-sushi-trifle-004", name: "Трайфл с чукой", image: "sushi-trifle-chuka.jpg" },
      ].map(({ image, ...item }) => ({
        ...item,
        price: "130 руб",
        meta: "350 г",
        description: "Приборы идут в комплекте.",
        image: `assets/extras/${image}`,
        imageFit: "contain",
        source: "",
      })),
    },
    {
      id: "coffee",
      label: "Кофейные напитки",
      items: [
        { name: "Эспрессо", price: "20 руб", meta: "", description: "Классический насыщенный эспрессо.", image: "", source: "" },
        { name: "Двойной эспрессо", price: "35 руб", meta: "", description: "Двойная порция классического эспрессо.", image: "", source: "" },
        { name: "Американо", price: "20 руб", meta: "", description: "Эспрессо с горячей водой.", image: "", source: "" },
        { name: "Флэт уайт", price: "45 руб", meta: "", description: "Кофе с бархатистым молоком и насыщенным вкусом.", image: "", source: "" },
        { name: "Капучино", price: "30 руб", meta: "", description: "Эспрессо с молоком и плотной молочной пеной.", image: "", source: "" },
        { name: "Латте", price: "33 руб", meta: "", description: "Мягкий кофейный напиток с молоком.", image: "", source: "" },
        { name: "Какао", price: "25 руб", meta: "", description: "Горячий какао-напиток с молоком.", image: "", source: "" },
        { name: "Стиммер", price: "29 руб", meta: "", description: "Горячий молочный напиток с нежной пеной.", image: "", source: "" },
        { name: "Горячий шоколад", price: "35 руб", meta: "", description: "Густой горячий шоколад.", image: "", source: "" },
        { name: "Айс латте", price: "45 руб", meta: "", description: "Охлаждённый кофе с молоком и льдом.", image: "", source: "" },
      ],
    },
    {
      id: "tea",
      label: "Чайные напитки",
      items: [
        { name: "Чай в пакетиках", price: "15 руб", meta: "В ассортименте", description: "Чёрный или зелёный чай на выбор.", image: "", source: "" },
        { name: "Чай с джемом", price: "25 руб", meta: "", description: "Горячий чай с джемом.", image: "", source: "" },
        ...authorTea("sea-buckthorn-orange", "Авторский чай «Облепиха-апельсин»", "Состав: облепиха, апельсин, лимон, апельсиновый сок и апельсиновый сироп."),
        ...authorTea("mango-orange", "Авторский чай «Манго-апельсин»", "Состав: сироп манго, пюре манго, апельсиновый сок, апельсин, чёрный или зелёный чай."),
        ...authorTea("berry-mix", "Авторский чай «Ягодный микс»", "Состав: малина, смородина, клубника, мёд и корица."),
        ...authorTea("citrus", "Авторский чай «Цитрусовый»", "Состав: апельсин, лимон, карамельный сироп, чёрный или зелёный чай."),
        ...authorTea("apple-vanilla-cinnamon", "Авторский чай «Яблоко, ваниль и корица»", "Состав: яблочный сироп, яблоко, корица, лимон и апельсин."),
        { catalogId: "edenfood-tea-brewed-700", sellable: false, name: "Чай заварной", price: "Цена уточняется", meta: "700 мл · в ассортименте", description: "Заварной чай в чайнике. Вкус и цену уточняйте при заказе.", image: "", source: "" },
      ],
    },
    {
      id: "drink_addons",
      label: "Добавки к напиткам",
      items: [
        { name: "Молоко", price: "3 руб", meta: "40 мл", description: "Добавка к напитку.", image: "", source: "" },
        { name: "Сливки", price: "5 руб", meta: "20 мл", description: "Добавка к напитку.", image: "", source: "" },
        { name: "Сироп на выбор", price: "9 руб", meta: "20 мл", description: "Сироп на выбор к кофе или другому напитку.", image: "", source: "" },
        { name: "Апельсин", price: "15 руб", meta: "100 г", description: "Добавка к напитку.", image: "", source: "" },
        { name: "Мёд", price: "12 руб", meta: "50 мл", description: "Добавка к чаю или другому напитку.", image: "", source: "" },
        { name: "Лимон", price: "3 руб", meta: "10 г", description: "Добавка к напитку.", image: "", source: "" },
      ],
    },
  ];

  const hotItems = [
    {
      name: "Суши-бургер с лососем",
      price: "180 руб",
      meta: "1 шт.",
      description: "Состав: рис, сливочный сыр, огурец, авокадо, лосось. Снаружи панко.",
      image: "assets/hot/sushi-burger-salmon-approved.png",
      imageFit: "cover",
      source: "",
    },
    {
      name: "Суши-бургер с креветкой",
      price: "180 руб",
      meta: "1 шт.",
      description: "Состав: рис, сливочный сыр, огурец, авокадо, креветка. Снаружи панко.",
      image: "assets/hot/sushi-burger-shrimp-approved.png",
      imageFit: "cover",
      source: "",
    },
    {
      name: "Суши-бургер с чукой",
      price: "180 руб",
      meta: "1 шт.",
      description: "Состав: рис, сливочный сыр, огурец, авокадо, чука. Снаружи панко.",
      image: "assets/hot/sushi-burger-chuka-approved.png",
      imageFit: "cover",
      source: "",
    },
    {
      name: "Суши-хот-дог с лососем",
      price: "180 руб",
      meta: "1 шт.",
      description: "Горячий суши-хот-дог с лососем.",
      image: "assets/hot/sushi-hotdog-salmon.jpg",
      imageFit: "cover",
      source: "",
    },
    {
      name: "Суши-хот-дог с угрём",
      price: "180 руб",
      meta: "1 шт.",
      description: "Горячий суши-хот-дог с угрём.",
      image: "assets/hot/sushi-hotdog-eel.jpg",
      imageFit: "cover",
      source: "",
    },
    {
      name: "Суши-хот-дог с креветкой",
      price: "180 руб",
      meta: "1 шт.",
      description: "Горячий суши-хот-дог с креветкой.",
      image: "assets/hot/sushi-hotdog-shrimp.jpg",
      imageFit: "cover",
      source: "",
    },
  ];

  if (!existingCategoryIds.has(tubeCategory.id)) {
    window.EDEN_MENU.unshift(tubeCategory);
  }

  extraCategories.forEach((category) => {
    if (!existingCategoryIds.has(category.id)) window.EDEN_MENU.push(category);
  });

  const snackSauces = [
    {
      catalogId: "edenfood-sauces-005",
      name: "Кетчуп (30 г)",
      price: "10 руб",
      meta: "",
      description: "Кетчуп к закускам, порция 30 г. По желанию.",
      image: "assets/sauces/ketchup.webp",
      imageFit: "cover",
      source: "",
      isSnackSauce: true,
    },
    {
      catalogId: "edenfood-sauces-006",
      name: "Майонез (30 г)",
      price: "10 руб",
      meta: "",
      description: "Майонез к закускам, порция 30 г. По желанию.",
      image: "assets/sauces/mayonnaise.webp",
      imageFit: "cover",
      source: "",
      isSnackSauce: true,
    },
    {
      catalogId: "edenfood-sauces-007",
      name: "Сырный соус (30 г)",
      price: "15 руб",
      meta: "",
      description: "Сырный соус к закускам, порция 30 г. По желанию.",
      image: "assets/sauces/cheese.webp",
      imageFit: "cover",
      source: "",
      isSnackSauce: true,
    },
    {
      catalogId: "edenfood-sauces-008",
      name: "Сладкий брусничный соус (30 г)",
      price: "15 руб",
      meta: "",
      description: "Сладкий брусничный соус к закускам, порция 30 г. По желанию.",
      image: "assets/sauces/lingonberry.webp",
      imageFit: "cover",
      source: "",
      isSnackSauce: true,
    },
    {
      catalogId: "edenfood-sauces-009",
      name: "Кисло-сладкий соус (30 г)",
      price: "15 руб",
      meta: "",
      description: "Кисло-сладкий соус к закускам, порция 30 г. По желанию.",
      image: "assets/sauces/sweet-sour.webp",
      imageFit: "cover",
      source: "",
      isSnackSauce: true,
    },
    {
      catalogId: "edenfood-sauces-010",
      name: "Соус чили (30 г)",
      price: "15 руб",
      meta: "",
      description: "Соус чили к закускам, порция 30 г. По желанию.",
      image: "",
      source: "",
      isSnackSauce: true,
    },
    {
      catalogId: "edenfood-sauces-011",
      name: "Чесночный соус (30 г)",
      price: "15 руб",
      meta: "",
      description: "Чесночный соус к закускам, порция 30 г. По желанию.",
      image: "",
      source: "",
      isSnackSauce: true,
    },
  ];
  const saucesCategory = window.EDEN_MENU.find((category) => category.id === "sauces");
  if (saucesCategory) {
    const existingSauceNames = new Set(saucesCategory.items.map((item) => item.name));
    saucesCategory.items.unshift(...snackSauces.filter((item) => !existingSauceNames.has(item.name)));
  }

  const hotCategory = window.EDEN_MENU.find((category) => category.id === "roll_vtemp");
  if (hotCategory) {
    const existingHotItemNames = new Set(hotCategory.items.map((item) => item.name));
    hotCategory.items.push(...hotItems.filter((item) => !existingHotItemNames.has(item.name)));
  } else {
    window.EDEN_MENU.push({ id: "roll_vtemp", label: "Горячие роллы", items: hotItems });
  }

  const setsCategory = window.EDEN_MENU.find((category) => category.id === "seti");
  if (setsCategory) {
    if (!setsCategory.items.some((item) => item.catalogId === "edenfood-seti-montana")) {
      setsCategory.items.push({
        catalogId: "edenfood-seti-montana",
        name: "Сет МОНТАНА",
        price: "570 руб",
        originalPriceKopecks: 64000,
        meta: "32 шт. · 1000 г",
        description: "Состав: Филадельфия (рис, сыр, лосось) · двойная креветка (рис, сыр, креветка, креветка в темпуре, огурец, соус, тобико, нори) · жареный лосось в огурце (рис, сыр, жареный лосось, авокадо, огурец, терияки, кунжут, нори) · тунец татаки (рис, сыр, авокадо, огурец, тунец, терияки, нори).",
        image: "assets/sets/montana.jpg",
        source: "",
      });
    }
    if (!setsCategory.items.some((item) => item.catalogId === "edenfood-seti-khrust")) {
      setsCategory.items.push({
        catalogId: "edenfood-seti-khrust",
        name: "Хруст сет",
        price: "440 руб",
        originalPriceKopecks: 47000,
        meta: "700 г",
        description: "Состав: темпура с креветкой и авокадо (рис, сыр, креветка, авокадо, спайси, терияки, кунжут, нори) · темпура с жареным лососем и авокадо (рис, сыр, жареный лосось, авокадо, терияки, кунжут, нори) · темпура с угрём (рис, сыр, угорь, огурец, тобико, терияки, темпура, кунжут, нори).",
        image: "assets/sets/khrust.jpg",
        source: "",
      });
    }
    if (!setsCategory.items.some((item) => item.catalogId === "edenfood-seti-mognu")) {
      setsCategory.items.push({
        catalogId: "edenfood-seti-mognu",
        name: "СЕТ МОГНУ",
        price: "699 руб",
        meta: "40 шт.",
        description: "Состав: Филадельфия классическая, Филадельфия с авокадо, Филадельфия татаки, Канада, Чёрный дракон.",
        image: "assets/sets/mognu.png",
        source: "",
        isNew: true,
      });
    }
  }

  const uramakiCategory = window.EDEN_MENU.find((category) => category.id === "urumaki");
  if (uramakiCategory) {
    const tunaTataki = uramakiCategory.items.find((item) => item.catalogId === "edenfood-urumaki-031" || item.name === "Тунец татаки");
    if (!tunaTataki) uramakiCategory.items.push({
      catalogId: "edenfood-urumaki-031",
      name: "Тунец татаки",
      price: "159 руб",
      meta: "8 шт.",
      description: "Состав: рис, сыр, огурец, авокадо, тунец татаки. Вес: 320 г.",
      image: "assets/rolls/tuna-tataki.png",
      source: "",
      isNew: true,
    });

    const doubleShrimp = uramakiCategory.items.find((item) => item.catalogId === "edenfood-urumaki-032" || item.name === "Двойная креветка");
    if (!doubleShrimp) uramakiCategory.items.push({
      catalogId: "edenfood-urumaki-032",
      name: "Двойная креветка",
      price: "169 руб",
      meta: "8 шт.",
      description: "Состав: рис, сыр, огурец, креветка в панировке внутри, креветка сверху.",
      image: "assets/rolls/double-shrimp.png",
      source: "",
      isNew: true,
    });

    const mangoPhiladelphia = uramakiCategory.items.find((item) => item.catalogId === "edenfood-urumaki-035" || item.name === "Филадельфия татаки с манго");
    if (!mangoPhiladelphia) uramakiCategory.items.push({
      catalogId: "edenfood-urumaki-035",
      name: "Филадельфия татаки с манго",
      price: "159 руб",
      meta: "8 шт.",
      description: "Состав: рис, сыр, креветка, манго, лосось татаки. Вес: 325 г.",
      image: "assets/rolls/philadelphia-tataki-mango.png",
      source: "",
      isNew: true,
    });
  }

  const bigFila = window.EDEN_MENU
    .flatMap((category) => category.items)
    .find((item) => item.name === "БИГ ФИЛА");
  if (bigFila) {
    bigFila.meta = "Хот-дог, 1 шт.";
  }
})();
