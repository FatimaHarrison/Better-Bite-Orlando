/* Better Bite Orlando recipes: vanilla JS, API-driven; no mock recipe records. */
(() => {
  "use strict";
  const base = (window.BBO_CONFIG?.API_BASE_URL || "").replace(/\/$/, "");
  const $ = (id) => document.getElementById(id);

  // shared fav controller
  const recipeFavorites = window.BBOFavoriteButtons.createController("recipe");
  const PAGE_SIZE = 18;
  const MAX_OFFSET = 900;
  const INITIAL_MESSAGE =
    "Select your preferences or enter a keyword, then click Search to discover recipes.";
  const state = {
    recipes: [],
    category: "",
    diets: new Set(),
    sort: "relevance",
    selected: null,
    tab: "overview",
    criteria: null,
    offset: 0,
    hasMore: false,
    loading: false,
    requestId: 0,
  };
  const fallbackImage = "../images/recipes.png";
  const escapeHtml = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const text = (value) =>
    String(value ?? "")
      .replace(/<[^>]*>/g, "")
      .trim();
  const number = (value) => {
    if (value == null || (typeof value === "string" && !value.trim()))
      return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  };

  const safeUrl = (value) => {
    if (typeof value !== "string") return "";

    const link = value.trim();
    if (!/^https?:\/\//i.test(link)) return "";

    try {
      const url = new URL(link);
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch {
      return "";
    }
  };

  const list = (value) => (Array.isArray(value) ? value : []);
  const recipeId = (r) => r.id ?? r.recipeId ?? r.spoonacularId;
  const minutes = (r) =>
    number(r.readyInMinutes ?? r.totalTime ?? r.cookingTime ?? r.time);
  const servings = (r) => number(r.servings ?? r.numberOfServings);
  const calories = (r) => {
    const nutrients = list(r.nutrition?.nutrients);
    return number(
      r.calories ??
        r.nutrition?.calories ??
        nutrients.find((n) => /calories/i.test(n.name))?.amount,
    );
  };
  const imageUrl = (r) =>
    safeUrl(r.image ?? r.imageUrl ?? r.thumbnail) || fallbackImage;
  const title = (r) => text(r.title ?? r.name ?? "Untitled recipe");
  // Use normalized backend fields. Never label an unverified diet as confirmed.
  // The backend currently defines high protein as >=30g and low carb as <=20g per serving.
  const tags = (r) => {
    const items = [...list(r.diets), ...list(r.tags)];
    const dietary = r.dietary ?? {};
    const nutrition = r.nutrition ?? {};
    const flag = (key) => dietary[key] === true || r[key] === true;
    if (flag("vegetarian")) items.push("Vegetarian");
    if (flag("vegan")) items.push("Vegan");
    if (flag("glutenFree")) items.push("Gluten-Free");
    if (flag("dairyFree")) items.push("Dairy-Free");
    if (flag("ketogenic")) items.push("Ketogenic");

    const nutrients = list(nutrition.nutrients);
    const nutrient = (field, name) => {
      const raw =
        nutrition[field] ??
        r[field] ??
        nutrients.find((n) => n.name?.toLowerCase() === name)?.amount;
      return raw === null || raw === undefined || raw === ""
        ? null
        : number(raw);
    };
    const protein = nutrient("protein", "protein");
    const carbs = nutrient("carbs", "carbohydrates");
    const fiber = nutrient("fiber", "fiber");
    if (flag("highProtein") || (protein !== null && protein >= 30))
      items.push("High Protein");
    if (flag("lowCarb") || (carbs !== null && carbs <= 20))
      items.push("Low Carb");
    // Optional convention for our app; only used when fiber is actually supplied.
    if (flag("highFiber") || (fiber !== null && fiber >= 5))
      items.push("High Fiber");
    const unique = new Set();
    return items
      .map((x) => text(typeof x === "string" ? x : x?.name))
      .filter((x) => {
        const key = x.toLowerCase().replace(/[ _-]/g, "");
        if (!key || unique.has(key)) return false;
        unique.add(key);
        return true;
      });
  };
  function normalizePayload(payload) {
    const data = payload?.data ?? payload;
    const arr = Array.isArray(data)
      ? data
      : (data?.results ?? data?.recipes ?? data?.items ?? data?.data);
    if (!Array.isArray(arr))
      throw new Error(
        "The recipes API returned an unexpected response format.",
      );
    return arr;
  }
  async function apiGet(path, params) {
    if (!base) throw new Error("API_BASE_URL is not configured.");
    const url = new URL(`${base}${path}`);
    Object.entries(params || {}).forEach(([key, val]) => {
      if (val !== "" && val != null) url.searchParams.set(key, val);
    });
    const res = await fetch(url, {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      const error = new Error(`Recipe service returned HTTP ${res.status}.`);
      error.status = res.status;
      throw error;
    }
    return res.json();
  }
  function searchCriteria() {
    const params = {};
    const query = $("recipe-search").value.trim();
    const time = $("recipe-time").value;
    if (query) params.query = query;
    if (time) params.maxReadyTime = time;
    if (state.category) params.mealType = state.category;
    const diets = ["vegetarian", "vegan", "gluten free"].filter((diet) =>
      state.diets.has(diet),
    );
    if (diets.length) params.diet = diets.join(",");
    if (state.diets.has("low carb")) params.maxCarbs = 20;
    if (state.diets.has("high protein")) params.minProtein = 30;
    return params;
  }

  function setLoading(loading) {
    state.loading = loading;
    $("search-recipes").disabled = loading;
    $("load-more").disabled = loading;
    $("recipes-grid").setAttribute("aria-busy", String(loading));
  }

  function closeDetails() {
    $("recipe-details").hidden = true;
    document
      .querySelector(".recipes-workspace")
      .classList.remove("has-selection");
    state.selected = null;
  }

  async function searchRecipes(append = false) {
    if (state.loading || (append && (!state.criteria || !state.hasMore)))
      return;
    const requestId = ++state.requestId;
    if (!append) {
      state.criteria = searchCriteria();
      state.recipes = [];
      state.offset = 0;
      state.hasMore = false;
      closeDetails();
      displayRecipes();
    }
    const offset = state.offset;
    setLoading(true);
    $("recipes-status").textContent = append
      ? "Loading more recipes…"
      : "Searching recipes…";
    try {
      const payload = await apiGet("/recipes", {
        ...state.criteria,
        number: PAGE_SIZE,
        offset,
      });
      if (requestId !== state.requestId) return;
      const results = normalizePayload(payload);
      const seen = new Set(state.recipes.map((r) => String(recipeId(r))));
      for (const recipe of results) {
        const id = recipeId(recipe);
        if (id != null && seen.has(String(id))) continue;
        if (id != null) seen.add(String(id));
        state.recipes.push(recipe);
      }
      state.offset = offset + results.length;
      const total = number(payload?.upstreamTotalResults);
      state.hasMore =
        results.length > 0 &&
        state.offset <= MAX_OFFSET &&
        (total !== null ? state.offset < total : results.length === PAGE_SIZE);
      displayRecipes();
      $("recipes-status").textContent = state.recipes.length
        ? state.offset > MAX_OFFSET && total !== null && state.offset < total
          ? "Search limit reached. Refine your criteria to find more recipes."
          : ""
        : "No recipes match your search. Try changing your criteria.";
    } catch (err) {
      if (requestId !== state.requestId) return;
      console.error("Recipes API error:", err);
      $("recipes-status").textContent = append
        ? "Unable to load more recipes. Please try again."
        : "Unable to load recipes. Please try again.";
    } finally {
      if (requestId === state.requestId) setLoading(false);
    }
  }

  function healthScoreHtml(recipe) {
    const score = recipe.healthScore;
    if (
      typeof score !== "number" ||
      !Number.isFinite(score) ||
      score < 0 ||
      score > 100
    )
      return "";
    return `<div class="recipe-health-score">
      <span class="recipe-health-score-value"><i class="bi bi-heart-pulse" aria-hidden="true"></i>Health Score: ${Math.round(score)}/100</span>
      <span class="recipe-health-score-source">Score provided by Spoonacular</span>
    </div>`;
  }

  // Convert recipe API results into favorite records
  function getRecipeFavoriteItem(recipe) {
    const id = recipeId(recipe);

    if (id == null || String(id).trim() === "") {
      return null;
    }

    return {
      itemType: "recipe",

      sourceProvider: "spoonacular",

      externalItemId: String(id).trim(),

      itemName: title(recipe) || "Untitled Recipe",

      imageUrl:
        safeUrl(recipe.image ?? recipe.imageUrl ?? recipe.thumbnail) || null,
    };
  }

  function displayRecipes() {
    const filtered = [...state.recipes];
    if (state.sort === "time")
      filtered.sort(
        (a, b) => (minutes(a) ?? Infinity) - (minutes(b) ?? Infinity),
      );
    if (state.sort === "title")
      filtered.sort((a, b) => title(a).localeCompare(title(b)));
    $("result-count").textContent = String(filtered.length);
    $("recipes-grid").innerHTML = filtered
      .map(
        (r, index) => `
      <article class="recipe-card" data-recipe-index="${index}" tabindex="0" role="button" aria-label="View ${escapeHtml(title(r))} details">
        <img src="${escapeHtml(imageUrl(r))}" alt="${escapeHtml(title(r))}" loading="lazy" onerror="this.onerror=null;this.src='../images/recipes.png'">
        <div class="recipe-card-body"><h3>${escapeHtml(title(r))}</h3>
          <div class="recipe-card-meta">${minutes(r) !== null ? `<span><i class="bi bi-clock"></i>${minutes(r)} min</span>` : ""}${servings(r) !== null ? `<span><i class="bi bi-people-fill"></i>${servings(r)} servings</span>` : ""}${calories(r) !== null ? `<span><i class="bi bi-fire"></i>${Math.round(calories(r))} cal</span>` : ""}</div>
          ${healthScoreHtml(r)}
          <div class="recipe-card-bottom">${tags(r)
            .map((tag) => `<span class="recipe-tag">${escapeHtml(tag)}</span>`)
            .join("")}
              <span class="recipe-view" aria-hidden="true">
                View Details <i class="bi bi-arrow-right"></i>
              </span>
			</div>
        </div>
      </article>`,
      )
      .join("");
    $("load-more").hidden = !state.hasMore;
    $("recipes-grid")
      .querySelectorAll(".recipe-card")
      .forEach((card) => {
        // Create a wrapper for the recipe card and heart button
        const index = Number(card.dataset.recipeIndex);

        const recipe = filtered[index];

        const row = document.createElement("div");

        row.className = "recipe-result-row";

        // Move the existing card into its wrapper
        card.before(row);
        row.appendChild(card);

        // Create the favorite button
        const favoriteItem = getRecipeFavoriteItem(recipe);

        if (favoriteItem) {
          const favoriteButton = recipeFavorites.createButton(favoriteItem);

          row.appendChild(favoriteButton);
        }

        const openDetails = () => {
          const index = Number(card.dataset.recipeIndex);
          const recipe = filtered[index];

          if (recipe) selectRecipe(recipe);
        };

        card.addEventListener("click", (event) => {
          if (event.target.closest("button, a, input, select, textarea")) {
            return;
          }

          openDetails();
        });

        card.addEventListener("keydown", (event) => {
          if (event.target !== card) return;

          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openDetails();
          }
        });
      });
  }
  async function selectRecipe(recipe, fetchDetail = true) {
    state.selected = recipe;
    state.tab = "overview";
    $("recipe-details").hidden = false;
    document.querySelector(".recipes-workspace").classList.add("has-selection");
    renderDetail();
    if (window.matchMedia("(max-width: 768px)").matches) {
      requestAnimationFrame(() => {
        const details = $("recipe-details");
        details?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
    const id = recipeId(recipe);
    if (id == null || !fetchDetail) return;
    try {
      const response = await apiGet(`/recipes/${encodeURIComponent(id)}`);
      const detail = response?.data ?? response?.recipe ?? response;
      if (
        detail &&
        typeof detail === "object" &&
        !Array.isArray(detail) &&
        state.selected &&
        recipeId(state.selected) === id
      ) {
        state.selected = { ...recipe, ...detail };
        renderDetail();
      }
    } catch (err) {
      console.warn(
        "Recipe details unavailable; displaying search result details.",
        err,
      );
    }
  }
  function nutritionRows(r) {
    const nutrition = r.nutrition ?? {};
    const servingCount = servings(r);
    const servingLabel =
      servingCount != null
        ? `Recipe makes ${servingCount} servings. Nutrition values are shown as provided by the source; per-serving basis not verified.`
        : "Serving count not available. Nutrition values are shown as provided by the source; per-serving basis not verified.";
    const nutrients = list(nutrition.nutrients);
    const rows = nutrients.length
      ? nutrients.map((n) => [n.name, `${n.amount ?? "—"} ${n.unit ?? ""}`])
      : [
          [
            "Calories",
            calories(r) !== null ? `${Math.round(calories(r))} kcal` : null,
          ],
          ["Protein", nutrition.protein ?? r.protein],
          [
            "Carbohydrates",
            nutrition.carbs ??
              nutrition.carbohydrates ??
              r.carbs ??
              r.carbohydrates,
          ],
          ["Fat", nutrition.fat ?? r.fat],
          ["Fiber", nutrition.fiber ?? r.fiber],
          ["Sugar", nutrition.sugar ?? r.sugar],
        ]
          .filter((row) => row[1] != null)
          .map(([name, value]) => [
            name,
            typeof value === "number" && name !== "Calories"
              ? `${value} g`
              : value,
          ]);
    return (
      `<p>${escapeHtml(servingLabel)}</p>` +
      (rows.length
        ? `<table class="nutrition-table"><tbody>${rows
            .map(
              ([name, value]) =>
                `<tr><th scope="row">${escapeHtml(name)}</th><td>${escapeHtml(String(value))}</td></tr>`,
            )
            .join("")}</tbody></table>`
        : "<p>Nutrition information is not available for this recipe.</p>")
    );
  }
  // Normalized backend instructions are [{number, step}]; Spoonacular can also
  // return analyzedInstructions [{steps:[...]}] or an HTML instructions string.
  function instructionSteps(r) {
    const raw = r.instructions;
    if (Array.isArray(raw)) {
      const flattened = raw.flatMap((item) =>
        Array.isArray(item?.steps) ? item.steps : [item],
      );
      return flattened
        .map((item) =>
          typeof item === "string"
            ? item
            : (item?.step ?? item?.text ?? item?.instruction),
        )
        .map((step) => text(step))
        .filter(Boolean);
    }
    const analyzed = list(r.analyzedInstructions).flatMap((group) =>
      list(group.steps),
    );
    if (analyzed.length)
      return analyzed
        .map((step) => text(step?.step ?? step?.text))
        .filter(Boolean);
    return typeof raw === "string" && text(raw) ? [text(raw)] : [];
  }
  function ingredientItems(r) {
    const raw = [
      r.extendedIngredients,
      r.ingredients,
      r.ingredientList,
      r.recipeIngredients,
    ].find((value) => Array.isArray(value) && value.length);
    return list(raw)
      .map((item) => {
        if (typeof item === "string") return text(item);
        if (!item || typeof item !== "object") return "";
        if (typeof item.original === "string") return text(item.original);
        if (typeof item.originalString === "string")
          return text(item.originalString);
        if (typeof item.description === "string") return text(item.description);
        const measure = item.measures?.us;
        return [
          item.amount ?? measure?.amount,
          item.unit ?? measure?.unitShort,
          item.name ?? item.nameClean ?? item.ingredient?.name,
        ]
          .filter((v) => v != null && v !== "")
          .join(" ")
          .trim();
      })
      .filter(Boolean);
  }
  function renderDetail() {
    const r = state.selected;
    if (!r) return;
    $("detail-image").src = imageUrl(r);
    $("detail-image").alt = title(r);
    $("detail-image").onerror = () => {
      $("detail-image").onerror = null;
      $("detail-image").src = fallbackImage;
    };
    $("detail-title").textContent = title(r);
    $("detail-meta").innerHTML = [
      minutes(r) != null
        ? `<span><i class="bi bi-clock"></i>${minutes(r)} min</span>`
        : "",
      servings(r) != null
        ? `<span><i class="bi bi-people-fill"></i>${servings(r)} servings</span>`
        : "",
      calories(r) != null
        ? `<span><i class="bi bi-fire"></i>${Math.round(calories(r))} cal</span>`
        : "",
    ].join("");
    $("detail-tags").innerHTML = tags(r)
      .map((tag) => `<span class="recipe-tag">${escapeHtml(tag)}</span>`)
      .join("");
    document.querySelectorAll(".detail-tabs button").forEach((btn) => {
      const active = btn.dataset.tab === state.tab;
      btn.setAttribute("aria-selected", String(active));
      btn.tabIndex = active ? 0 : -1;
    });
    const ingredients = ingredientItems(r);
    const steps = instructionSteps(r);
    const instructions = steps.length
      ? `<h3>Instructions</h3><ol>${steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>`
      : "<p>Instructions are not available for this recipe.</p>";
    const overview = `<p>${escapeHtml(text(r.summary ?? r.description ?? "Explore the ingredients and nutrition details for this recipe."))}</p>${instructions}`;
    const ingredientHtml = ingredients.length
      ? `<ul>${ingredients.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
      : "<p>Ingredients are not available in the API response for this recipe.</p>";
    $("detail-panel").innerHTML =
      state.tab === "overview"
        ? overview
        : state.tab === "ingredients"
          ? ingredientHtml
          : nutritionRows(r);
    $("detail-panel").setAttribute("aria-labelledby", `tab-${state.tab}`);
    const url = safeUrl(r.sourceUrl ?? r.spoonacularSourceUrl ?? r.url);
    $("recipe-source").hidden = !url;
    if (url) $("recipe-source").href = url;

    // Display shared favorite control in recipe details
    const favoriteContainer = $("recipe-detail-favorite");

    favoriteContainer.replaceChildren();

    $("save-status").textContent = "";

    const favoriteItem = getRecipeFavoriteItem(r);

    if (favoriteItem) {
      const favoriteButton = recipeFavorites.createButton(favoriteItem);

      const label = document.createElement("span");

      label.textContent = "Favorite Recipe";
      favoriteButton.setAttribute(
        "aria-label",
        `Favorite Recipe: ${favoriteItem.itemName}`,
      );

      favoriteButton.appendChild(label);

      favoriteContainer.appendChild(favoriteButton);
    } else {
      $("save-status").textContent =
        "Favorites are unavailable for this recipe.";
    }
  }

  function bind() {
    document.querySelectorAll("[data-category]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.category = btn.dataset.category;
        document
          .querySelectorAll("[data-category]")
          .forEach((b) =>
            b.setAttribute(
              "aria-pressed",
              String(b.dataset.category === state.category),
            ),
          );
      }),
    );
    document.querySelectorAll("[data-diet]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const d = btn.dataset.diet;
        state.diets.has(d) ? state.diets.delete(d) : state.diets.add(d);
        btn.setAttribute("aria-pressed", String(state.diets.has(d)));
      }),
    );
    $("recipe-search-form").addEventListener("submit", (event) => {
      event.preventDefault();
      searchRecipes();
    });
    $("clear-filters").addEventListener("click", () => {
      ++state.requestId;
      state.category = "";
      state.diets.clear();
      state.criteria = null;
      state.offset = 0;
      state.hasMore = false;
      state.recipes = [];
      state.sort = "relevance";
      $("recipe-search-form").reset();
      $("recipe-sort").value = state.sort;
      document
        .querySelectorAll("[data-category]")
        .forEach((b) =>
          b.setAttribute("aria-pressed", String(b.dataset.category === "")),
        );
      document
        .querySelectorAll("[data-diet]")
        .forEach((b) => b.setAttribute("aria-pressed", "false"));
      setLoading(false);
      closeDetails();
      displayRecipes();
      $("recipes-status").textContent = INITIAL_MESSAGE;
    });
    $("recipe-sort").addEventListener("change", (e) => {
      state.sort = e.target.value;
      displayRecipes();
    });
    $("load-more").addEventListener("click", () => searchRecipes(true));
    $("detail-close").addEventListener("click", closeDetails);
    document.querySelectorAll(".detail-tabs button").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.tab = btn.dataset.tab;
        renderDetail();
      }),
    );
  }
  // Open a saved recipe from My Favorites
  async function loadRecipeFromFavorite() {
    const params = new URLSearchParams(window.location.search);
    const favoriteId = params.get("favoriteId");

    if (!favoriteId) return;

    try {
      const favorite = await window.BBOFavorites.getFavoriteById(favoriteId);

      if (
        !favorite ||
        favorite.itemType !== "recipe" ||
        favorite.sourceProvider !== "spoonacular" ||
        !favorite.externalItemId
      ) {
        throw new Error("Invalid recipe favorite.");
      }

      // Retrieve the complete recipe from the API
      const response = await apiGet(
        `/recipes/${encodeURIComponent(favorite.externalItemId)}`,
      );

      const recipe = response?.data ?? response?.recipe ?? response;

      if (
        !recipe ||
        typeof recipe !== "object" ||
        Array.isArray(recipe) ||
        recipeId(recipe) == null
      ) {
        throw new Error("Recipe details are unavailable.");
      }

      // Ensure saved favorite states are loaded
      await recipeFavorites.load();

      // Display the complete recipe without fetching it again
      await selectRecipe(recipe, false);
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        window.location.href = "login.html";
        return;
      }

      console.error("Unable to open saved recipe:", error);

      $("recipes-status").textContent = "Unable to open the saved recipe.";

      window.BBOToast?.error(
        "Unable to open favorite",
        error.message || "Please try again.",
      );
    }
  }

  async function init() {
    bind();
    setLoading(true);
    $("clear-filters").disabled = true;
    document.querySelectorAll("[data-diet]").forEach((b) => {
      b.disabled = true;
    });
    try {
      await loadSavedRecipePreferences();
      await recipeFavorites.load();
    } catch (err) {
      console.warn(
        "Unable to initialize recipe preferences or favorites:",
        err,
      );
    } finally {
      setLoading(false);
      $("clear-filters").disabled = false;
      document.querySelectorAll("[data-diet]").forEach((b) => {
        b.disabled = false;
      });
    }
    // No recipe search on page load. A favorite deep link is an explicit selection.
    await loadRecipeFromFavorite();
  }

  // load saved dietary preferences from user account
  async function loadSavedRecipePreferences() {
    try {
      const response = await fetch(`${base}/auth/profile`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      // guest without an account
      if (!response.ok) {
        return;
      }

      const result = await response.json();

      const preferences = result.data?.user?.dietaryPreferences;

      if (!preferences) {
        return;
      }

      // match account preferences on filters
      const recipePreferenceMap = {
        vegetarian: "vegetarian",
        vegan: "vegan",
        glutenFree: "gluten free",
        lowCarb: "low carb",
        highProtein: "high protein",
      };

      state.diets.clear();

      Object.entries(recipePreferenceMap).forEach(([key, value]) => {
        if (preferences[key] === true) {
          state.diets.add(value);
        }
      });

      document.querySelectorAll("[data-diet]").forEach((button) => {
        button.setAttribute(
          "aria-pressed",
          String(state.diets.has(button.dataset.diet)),
        );
      });
    } catch (error) {
      console.warn("Unable to load saved recipe preferences:", error);
    }
  }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init);
  else init();
})();
