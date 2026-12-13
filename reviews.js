(() => {
  const reviewPath = "/api/public-reviews";
  const dateFormat = new Intl.DateTimeFormat("ru", { dateStyle: "medium" });
  const cooldownFormat = new Intl.DateTimeFormat("ru", { dateStyle: "short", timeStyle: "short" });
  let updateCustomer;
  let showEditor;

  function element(tag, className, label) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (label) node.textContent = label;
    return node;
  }

  function reviewCard(review, apiOrigin) {
    const card = element("article", "review-card");
    card.dataset.reviewId = review.id;
    const heading = element("div", "review-card-heading");
    const avatar = element("span", "review-avatar", Array.from(review.name.trim())[0]?.toLocaleUpperCase("ru") || "Е");
    avatar.setAttribute("aria-hidden", "true");
    const author = element("div", "review-author");
    author.append(element("h3", "", review.name));
    const date = new Date(review.createdAt);
    if (Number.isFinite(date.getTime())) {
      const timestamp = element("time", "", dateFormat.format(date));
      timestamp.dateTime = date.toISOString();
      author.append(timestamp);
    }
    const score = element("p", "review-score", "★".repeat(review.rating) + "☆".repeat(5 - review.rating));
    score.setAttribute("role", "img");
    score.setAttribute("aria-label", `Оценка ${review.rating} из 5`);
    heading.append(avatar, author, score);
    card.append(heading);
    if (typeof review.photoUrl === "string") {
      try {
        const url = new URL(review.photoUrl, apiOrigin);
        if (url.origin === apiOrigin && !url.username && !url.password && url.pathname.startsWith(`${reviewPath}/photo/`)) {
          const link = element("a", "review-photo");
          link.href = url.href;
          link.target = "_blank";
          link.rel = "noreferrer";
          link.setAttribute("aria-label", `Открыть в полном размере фото из отзыва ${review.name}`);
          const image = element("img");
          image.src = url.href;
          image.alt = `Фото из отзыва ${review.name}`;
          image.width = 420;
          image.height = 420;
          image.loading = "lazy";
          image.decoding = "async";
          image.addEventListener("error", () => link.remove(), { once: true });
          const expand = element("span", "review-photo-expand", "⤢");
          expand.setAttribute("aria-hidden", "true");
          link.append(image, expand);
          card.append(link);
        }
      } catch {
        // A malformed optional photo does not prevent reading the review.
      }
    }
    card.append(element("p", "review-text", review.text));
    return card;
  }

  async function preparePhoto(file) {
    if (file.size > 20 * 1024 * 1024) throw new Error("Выберите фотографию размером до 20 МБ.");
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(new Error("Не удалось открыть фото. Попробуйте JPEG или PNG."));
        image.src = url;
      });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Не удалось подготовить фото в этом браузере.");
      for (const [size, quality] of [[1280, .88], [1280, .72], [1040, .7], [800, .64], [640, .55]]) {
        const scale = Math.min(1, size / Math.max(image.naturalWidth, image.naturalHeight));
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        context.fillStyle = "#fff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
        if (!blob || blob.size > 300 * 1024) continue;
        return await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error("Не удалось подготовить фото."));
          reader.readAsDataURL(blob);
        });
      }
      throw new Error("Не удалось уменьшить фото. Выберите другую фотографию.");
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function init({ apiBase, openAccount, fetchWithTimeout = fetch }) {
    const content = document.querySelector("#reviewsContent");
    const write = document.querySelector("#reviewWrite");
    if (!content || !write || updateCustomer) return;
    const endpoint = new URL(reviewPath, apiBase);
    write.setAttribute("aria-controls", "reviewsEditor");
    content.innerHTML = `
      <div class="reviews-editor" id="reviewsEditor" hidden>
        <p class="reviews-notice" id="reviewsCooldown" role="status" hidden></p>
        <form class="reviews-form" id="reviewsForm" hidden>
          <fieldset class="review-form-fields">
            <legend class="review-form-title">Ваш отзыв</legend>
            <fieldset class="review-rating">
              <legend>Оценка</legend>
              <div class="review-rating-choices">
                ${[1, 2, 3, 4, 5].map((rating) =>
                  `<label class="review-rating-choice">
                    <input type="radio" name="rating" value="${rating}" aria-label="${rating} из 5" required />
                    <span aria-hidden="true">★ <b>${rating}</b></span>
                  </label>`,
                ).join("")}
              </div>
            </fieldset>
            <label class="review-field" for="reviewText">
              <span>Отзыв</span>
              <textarea id="reviewText" name="text" placeholder="Что вам понравилось? Что нам улучшить?" rows="3" minlength="3" maxlength="1000" required></textarea>
            </label>
            <label class="review-field" for="reviewPhoto">
              <span>Фото <small>необязательно</small></span>
              <input id="reviewPhoto" type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif" aria-describedby="reviewPhotoStatus" />
            </label>
            <p id="reviewPhotoStatus" class="reviews-message" role="status" hidden></p>
            <div class="review-photo-preview" id="reviewPhotoPreview" hidden>
              <img alt="Выбранная фотография" width="128" height="128" />
              <button class="reviews-button reviews-secondary" id="reviewPhotoRemove" type="button">Убрать фото</button>
            </div>
            <small class="review-form-hint">Отзыв увидят другие посетители. Можно оставить один отзыв каждые 24 часа.</small>
            <button class="reviews-button reviews-primary" id="reviewSubmit" type="submit">Опубликовать отзыв</button>
          </fieldset>
        </form>
      </div>
      <p class="reviews-message" id="reviewsStatus" role="status" hidden></p>
      <p class="reviews-list-status" id="reviewsListStatus" role="status" aria-live="polite">Загружаем отзывы…</p>
      <div class="reviews-list" id="reviewsList" role="region" aria-label="Лента отзывов" tabindex="0" hidden></div>
      <div class="reviews-controls">
        <div class="reviews-navigation" aria-label="Листать отзывы" hidden>
          <button class="reviews-button reviews-secondary" id="reviewPrevious" type="button" aria-label="Предыдущий отзыв" aria-controls="reviewsList">←</button>
          <button class="reviews-button reviews-secondary" id="reviewNext" type="button" aria-label="Следующий отзыв" aria-controls="reviewsList">→</button>
        </div>
        <button class="reviews-button reviews-secondary reviews-more" id="reviewMore" type="button" hidden>Ещё отзывы</button>
      </div>
      <dialog class="review-photo-dialog" aria-label="Фото из отзыва">
        <div class="review-photo-frame">
          <img alt="" />
          <button class="reviews-button reviews-secondary" type="button" aria-label="Закрыть фото">×</button>
        </div>
      </dialog>
    `;
    const editor = content.querySelector("#reviewsEditor");
    const form = content.querySelector("#reviewsForm");
    const fields = content.querySelector(".review-form-fields");
    const cooldown = content.querySelector("#reviewsCooldown");
    const status = content.querySelector("#reviewsStatus");
    const listStatus = content.querySelector("#reviewsListStatus");
    const photoInput = content.querySelector("#reviewPhoto");
    const photoStatus = content.querySelector("#reviewPhotoStatus");
    const photoPreview = content.querySelector("#reviewPhotoPreview");
    const photoPreviewImage = photoPreview.querySelector("img");
    const textarea = content.querySelector("#reviewText");
    const submit = content.querySelector("#reviewSubmit");
    const list = content.querySelector("#reviewsList");
    const navigation = content.querySelector(".reviews-navigation");
    const previous = content.querySelector("#reviewPrevious");
    const next = content.querySelector("#reviewNext");
    const more = content.querySelector("#reviewMore");
    const photoDialog = content.querySelector(".review-photo-dialog");
    const fullPhoto = photoDialog.querySelector("img");
    let customerId = null;
    let expiredDraftFor = null;
    let editorRequested = false;
    let nextAllowedAt = 0;
    let cooldownTimer;
    let cursor = null;
    let loadedPages = 0;
    let loadRevision = 0;
    let listReady = false;
    let listError = "";
    let loading = false;
    let submitting = false;
    let converting = false;
    let photoRevision = 0;
    let photo = null;
    let pending = null;
    const reviews = new Map();

    function message(node, text, isError = false) {
      node.textContent = text;
      node.hidden = !text;
      node.classList.toggle("reviews-error", isError);
    }

    function updateEditor() {
      const isOpen = editorRequested && Boolean(customerId);
      const waiting = nextAllowedAt > Date.now();
      editor.hidden = !isOpen;
      form.hidden = !isOpen || waiting;
      cooldown.hidden = !isOpen || !waiting;
      cooldown.textContent = waiting
        ? `Следующий отзыв можно оставить ${cooldownFormat.format(nextAllowedAt)}.`
        : "";
      write.setAttribute("aria-expanded", String(isOpen));
      write.textContent = isOpen ? "Свернуть" : "Оставить отзыв";
      fields.disabled = submitting;
      submit.disabled = submitting || converting;
      submit.textContent = submitting ? "Публикуем…" : "Опубликовать отзыв";
    }

    function updateCooldown(value) {
      clearTimeout(cooldownTimer);
      nextAllowedAt = Date.parse(value) || 0;
      if (nextAllowedAt > Date.now()) {
        cooldownTimer = setTimeout(updateEditor, Math.min(2147483647, nextAllowedAt - Date.now() + 100));
      }
      updateEditor();
    }

    function updateList() {
      message(
        listStatus,
        listError || (loading && !reviews.size ? "Загружаем отзывы…" : listReady && !reviews.size ? "Пока отзывов нет. Поделитесь первым впечатлением." : ""),
        Boolean(listError),
      );
      list.setAttribute("aria-busy", String(loading));
      list.hidden = !reviews.size;
      more.hidden = !cursor && !listError;
      more.disabled = loading;
      more.textContent = loading ? "Загружаем…" : listError ? "Повторить загрузку" : "Ещё отзывы";
      updateCarousel();
    }

    function updateCarousel() {
      const end = Math.max(0, list.scrollWidth - list.clientWidth);
      navigation.hidden = list.hidden || end < 2;
      previous.disabled = list.scrollLeft < 2;
      next.disabled = list.scrollLeft > end - 2;
    }

    function scrollToCard(card, smooth = false) {
      if (!card) return;
      const start = list.firstElementChild.offsetLeft;
      const animated = smooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      list.scrollTo({ left: card.offsetLeft - start, behavior: animated ? "smooth" : "auto" });
    }

    function stepCarousel(direction) {
      if (navigation.hidden) return;
      const cards = Array.from(list.children);
      const firstPosition = cards[0].offsetLeft;
      const currentPosition = list.scrollLeft;
      const target = direction > 0
        ? cards.find((card) => card.offsetLeft - firstPosition > currentPosition + 2)
        : cards.findLast((card) => card.offsetLeft - firstPosition < currentPosition - 2);
      scrollToCard(target, true);
    }

    function validReview(review) {
      return review && typeof review.id === "string" && typeof review.name === "string" &&
        typeof review.text === "string" && Number.isInteger(review.rating) &&
        review.rating >= 1 && review.rating <= 5;
    }

    async function loadReviews(append = false, preservePosition = false) {
      if (append && (loading || !cursor)) return;
      const start = list.firstElementChild?.offsetLeft;
      const current = preservePosition && Array.from(list.children).findLast(
        (card) => card.offsetLeft - start <= list.scrollLeft + 2,
      )?.dataset.reviewId;
      const revision = ++loadRevision;
      const url = new URL(endpoint);
      if (append) url.searchParams.set("cursor", cursor);
      loading = true;
      listError = "";
      updateList();
      try {
        const response = await fetchWithTimeout(url, { credentials: "include", cache: "no-store" });
        if (!response.ok) throw new Error("Не удалось загрузить отзывы.");
        const data = await response.json();
        if (revision !== loadRevision) return;
        if (!Array.isArray(data.reviews)) throw new Error("Не удалось загрузить отзывы.");
        if (!append) {
          reviews.clear();
          list.replaceChildren();
        }
        let destination;
        for (const review of data.reviews) {
          if (!validReview(review) || reviews.has(review.id)) continue;
          reviews.set(review.id, review);
          const card = reviewCard(review, endpoint.origin);
          if ((append && !destination) || review.id === current) destination = card;
          list.append(card);
        }
        cursor = typeof data.nextCursor === "string" ? data.nextCursor : null;
        loadedPages = append ? loadedPages + 1 : 1;
        if (customerId) updateCooldown(data.nextAllowedAt);
        listReady = true;
        list.hidden = !reviews.size;
        if (!append) scrollToCard(destination || list.firstElementChild);
        else scrollToCard(destination, true);
      } catch {
        if (revision === loadRevision) listError = "Отзывы пока не загрузились. Попробуйте ещё раз.";
      } finally {
        if (revision === loadRevision) {
          loading = false;
          updateList();
        }
      }
    }

    list.addEventListener("scroll", updateCarousel, { passive: true });
    previous.addEventListener("click", () => stepCarousel(-1));
    next.addEventListener("click", () => stepCarousel(1));
    list.addEventListener("keydown", (event) => {
      if (event.target !== list || navigation.hidden || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      stepCarousel(event.key === "ArrowLeft" ? -1 : 1);
    });
    if (typeof ResizeObserver === "function") new ResizeObserver(updateCarousel).observe(list);
    else window.addEventListener("resize", updateCarousel);

    list.addEventListener("click", (event) => {
      const link = event.target.closest(".review-photo");
      if (!link || typeof photoDialog.showModal !== "function" || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      fullPhoto.src = link.href;
      fullPhoto.alt = link.querySelector("img").alt;
      photoDialog.showModal();
    });
    photoDialog.querySelector("button").addEventListener("click", () => photoDialog.close());
    photoDialog.addEventListener("click", (event) => {
      if (event.target === photoDialog) photoDialog.close();
    });
    photoDialog.addEventListener("close", () => fullPhoto.removeAttribute("src"));

    function removePhoto() {
      photoRevision += 1;
      photo = null;
      converting = false;
      photoInput.value = "";
      photoPreview.hidden = true;
      photoPreviewImage.removeAttribute("src");
      message(photoStatus, "");
      updateEditor();
    }

    photoInput.addEventListener("change", async () => {
      const file = photoInput.files[0];
      if (!file) return removePhoto();
      const revision = ++photoRevision;
      converting = true;
      photo = null;
      photoPreview.hidden = true;
      photoPreviewImage.removeAttribute("src");
      message(photoStatus, "Подготавливаем фото…");
      updateEditor();
      try {
        const result = await preparePhoto(file);
        if (revision !== photoRevision) return;
        photo = result;
        photoPreviewImage.src = photo;
        photoPreview.hidden = false;
        message(photoStatus, "");
      } catch (error) {
        if (revision !== photoRevision) return;
        photoInput.value = "";
        message(photoStatus, error.message || "Не удалось подготовить фото.", true);
      } finally {
        if (revision === photoRevision) {
          converting = false;
          updateEditor();
        }
      }
    });
    content.querySelector("#reviewPhotoRemove").addEventListener("click", () => {
      removePhoto();
      photoInput.focus();
    });

    showEditor = () => {
      if (!customerId) return;
      message(status, "");
      editorRequested = true;
      updateEditor();
      (form.hidden ? write : form.querySelector("input[type=radio]")).focus({ preventScroll: true });
    };

    write.addEventListener("click", () => {
      if (!customerId) {
        void openAccount();
        return;
      }
      if (editorRequested) {
        editorRequested = false;
        updateEditor();
      } else {
        showEditor();
      }
    });

    textarea.addEventListener("input", () => textarea.setCustomValidity(""));
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (submitting || converting || !customerId) return;
      const text = textarea.value.trim();
      if (text.length < 3) {
        textarea.setCustomValidity("Напишите хотя бы три символа.");
        textarea.reportValidity();
        return;
      }
      const rating = Number(new FormData(form).get("rating"));
      const owner = customerId;
      if (!pending || pending.text !== text || pending.rating !== rating || pending.photo !== photo) {
        pending = { text, rating, photo, clientRequestId: crypto.randomUUID() };
      }
      submitting = true;
      message(status, "");
      updateEditor();
      try {
        const response = await fetchWithTimeout(endpoint, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...pending, photo: pending.photo ?? undefined }),
        }, 15000);
        const data = await response.json().catch(() => ({}));
        if (owner !== customerId) return;
        if (response.status === 429) {
          updateCooldown(data.nextAllowedAt);
          message(status, data.error || "Один отзыв можно оставить раз в 24 часа.", true);
          return;
        }
        if (response.status === 410) {
          pending = null;
          editorRequested = false;
          form.reset();
          removePhoto();
          updateCooldown(data.nextAllowedAt);
          reviews.clear();
          list.replaceChildren();
          listReady = false;
          message(status, data.error || "Этот отзыв удалён.", true);
          void loadReviews();
          return;
        }
        if (response.status === 401) {
          expiredDraftFor = owner;
          customerId = null;
          message(status, "Войдите снова, чтобы отправить отзыв.", true);
          void openAccount({ expired: true });
          return;
        }
        if (!response.ok || !validReview(data.review)) {
          throw new Error(data.error || "Отзыв не отправился. Попробуйте ещё раз.");
        }
        pending = null;
        editorRequested = false;
        form.reset();
        removePhoto();
        updateCooldown(data.nextAllowedAt);
        if (!reviews.has(data.review.id)) {
          reviews.set(data.review.id, data.review);
          list.prepend(reviewCard(data.review, endpoint.origin));
        }
        listReady = true;
        listError = "";
        updateList();
        message(status, "Спасибо! Ваш отзыв опубликован.");
        write.focus({ preventScroll: true });
        void loadReviews();
      } catch (error) {
        if (owner === customerId) {
          const connectionLost = error instanceof TypeError || error.name === "AbortError";
          message(status, connectionLost ? "Не удалось связаться с сервером. Отправьте отзыв ещё раз." : error.message, true);
        }
      } finally {
        submitting = false;
        updateEditor();
      }
    });

    more.addEventListener("click", () => void loadReviews(Boolean(cursor)));
    document.addEventListener("visibilitychange", () => {
      if (document.hidden || !listReady || loadedPages !== 1 || loading || submitting ||
        photoDialog.open || list.contains(document.activeElement)) return;
      void loadReviews(false, true);
    });
    updateCustomer = (value) => {
      const id = value?.id ?? null;
      if (id === customerId) return;
      if (customerId || (id && expiredDraftFor && id !== expiredDraftFor)) {
        pending = null;
        editorRequested = false;
        form.reset();
        textarea.setCustomValidity("");
        removePhoto();
        message(status, "");
      }
      if (id) expiredDraftFor = null;
      customerId = id;
      updateCooldown(null);
      void loadReviews();
    };
    updateEditor();
    void loadReviews();
  }

  window.EdenReviews = {
    init,
    setCustomer: (value) => updateCustomer?.(value),
    openEditor: () => showEditor?.(),
  };
})();
