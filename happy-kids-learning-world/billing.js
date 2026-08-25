/**
 * Billing service for Happy Kids Premium.
 * Android uses Google Play Billing through the native plugin.
 * This file never stores cards, names, emails, or payment credentials.
 */
(function (root) {
  "use strict";

  const PLAY_CACHE_KEY = "happyKidsPlayEntitlementV1";

  function config() {
    return root.HappyKidsConfig || {
      PRODUCT_ID: "happy_kids_premium",
      PRODUCT_TYPE: "inapp",
      DEV_MOCK_BILLING: false,
      DEV_BILLING_LOGS: false
    };
  }

  function logEvent(event, extra) {
    if (!config().DEV_BILLING_LOGS) return;
    try {
      console.log("[billing]", event, extra || "");
    } catch (err) {}
  }

  function isOnline() {
    try {
      if (typeof navigator.onLine === "boolean") return navigator.onLine;
    } catch (err) {}
    return true;
  }

  function withTimeout(promise, ms, fallback) {
    var settled = false;
    return new Promise(function (resolve) {
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        resolve(fallback);
      }, ms);
      Promise.resolve(promise).then(function (value) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(value);
      }, function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(fallback);
      });
    });
  }

  function cachedStatus(reason) {
    var cache = readPlayCache();
    var owned = !!(cache.owned && cache.source === "play");
    return {
      status: owned ? "premium" : "free",
      owned: owned,
      pending: !!cache.pending,
      productId: config().PRODUCT_ID,
      source: owned ? "play" : cache.source,
      reason: owned ? "purchased" : reason,
      cached: true
    };
  }

  function isNativeAndroid() {
    try {
      return !!(root.Capacitor && typeof root.Capacitor.isNativePlatform === "function" && root.Capacitor.isNativePlatform());
    } catch (err) {
      return false;
    }
  }

  function playPlugin() {
    const cap = root.Capacitor;
    if (!cap || !cap.Plugins) return null;
    return cap.Plugins.GooglePlayBilling || cap.Plugins.Billing || null;
  }

  function readPlayCache() {
    try {
      const raw = localStorage.getItem(PLAY_CACHE_KEY);
      if (!raw) return { owned: false, source: "none" };
      const parsed = JSON.parse(raw);
      if (parsed.productId && parsed.productId !== config().PRODUCT_ID) {
        return { owned: false, source: "none" };
      }
      return {
        owned: !!parsed.owned,
        source: parsed.source === "play" ? "play" : "none",
        pending: !!parsed.pending
      };
    } catch (err) {
      return { owned: false, source: "none" };
    }
  }

  function writePlayCache(owned, pending) {
    try {
      localStorage.setItem(PLAY_CACHE_KEY, JSON.stringify({
        owned: !!owned,
        pending: !!pending,
        productId: config().PRODUCT_ID,
        source: "play",
        updatedAt: Date.now()
      }));
    } catch (err) {}
  }

  function mapPurchases(result) {
    const purchases = (result && result.purchases) || [];
    const owned = !!(result && (result.owned || purchases.some(function (item) {
      return item.productId === config().PRODUCT_ID && (item.purchaseState === 1 || item.purchaseState === "purchased");
    })));
    const pending = !!(result && (result.pending || purchases.some(function (item) {
      return item.productId === config().PRODUCT_ID && (item.purchaseState === 2 || item.purchaseState === "pending");
    })));
    return { owned: owned, pending: pending, reason: result && result.reason };
  }

  const PlayBillingAdapter = {
    name: "play",
    plugin: playPlugin,
    productArgs: function () {
      return {
        productId: config().PRODUCT_ID,
        productType: config().PRODUCT_TYPE || "inapp"
      };
    },
    async connect() {
      const plugin = this.plugin();
      if (!plugin || typeof plugin.connect !== "function") {
        return { connected: false, reason: "unavailable" };
      }
      if (!isOnline()) {
        return { connected: false, reason: "offline" };
      }
      try {
        const result = await withTimeout(plugin.connect(), 6000, { connected: false, reason: "unavailable" });
        logEvent("billing_connected", result);
        return result;
      } catch (err) {
        logEvent("billing_unavailable");
        return { connected: false, reason: "unavailable" };
      }
    },
    async queryPremiumProduct() {
      const plugin = this.plugin();
      if (!plugin || typeof plugin.queryPremiumProduct !== "function") {
        return { available: false, reason: "unavailable", productId: config().PRODUCT_ID };
      }
      if (!isOnline()) {
        return { available: false, reason: "offline", productId: config().PRODUCT_ID, price: "", currency: "" };
      }
      try {
        const result = await withTimeout(
          plugin.queryPremiumProduct(this.productArgs()),
          8000,
          { available: false, reason: "unavailable", productId: config().PRODUCT_ID, price: "", currency: "" }
        );
        if (result && result.reason && !result.available && !result.price) {
          logEvent("product_missing", result.reason);
          return result;
        }
        logEvent("product_loaded", result && result.productId);
        return result;
      } catch (err) {
        return { available: false, reason: "unavailable", productId: config().PRODUCT_ID };
      }
    },
    async checkPremiumStatus() {
      const plugin = this.plugin();
      if (!plugin) {
        return cachedStatus("unavailable");
      }
      if (!isOnline()) {
        return cachedStatus("offline");
      }
      try {
        if (typeof plugin.connect === "function") {
          await withTimeout(plugin.connect(), 6000, { connected: false, reason: "unavailable" });
        }
        const result = await withTimeout(
          plugin.queryPurchases(this.productArgs()),
          8000,
          { reason: "unavailable", owned: false, purchases: [] }
        );
        if (result && (result.reason === "unavailable" || result.reason === "offline")) {
          return cachedStatus(result.reason || "unavailable");
        }
        const mapped = mapPurchases(result);
        writePlayCache(mapped.owned, mapped.pending);
        return {
          status: mapped.owned ? "premium" : "free",
          owned: mapped.owned,
          pending: mapped.pending,
          productId: config().PRODUCT_ID,
          source: "play",
          reason: mapped.owned ? "purchased" : (mapped.pending ? "pending" : "free")
        };
      } catch (err) {
        return cachedStatus("error");
      }
    },
    async startPremiumPurchase() {
      const plugin = this.plugin();
      if (!plugin || typeof plugin.launchPremiumPurchase !== "function") {
        return { ok: false, reason: "unavailable", status: "error", owned: false };
      }
      if (!isOnline()) {
        return { ok: false, reason: "offline", status: "error", owned: false };
      }
      try {
        logEvent("purchase_started");
        const result = await plugin.launchPremiumPurchase(this.productArgs());
        if (result && result.reason === "cancelled") {
          logEvent("purchase_cancelled");
          return { ok: false, reason: "cancelled", status: "free", owned: false };
        }
        if (result && result.reason === "pending") {
          logEvent("purchase_pending");
          writePlayCache(false, true);
          return { ok: false, reason: "pending", status: "free", owned: false, pending: true };
        }
        const mapped = mapPurchases(result);
        if (mapped.pending && !mapped.owned) {
          logEvent("purchase_pending");
          writePlayCache(false, true);
          return { ok: false, reason: "pending", status: "free", owned: false, pending: true };
        }
        if (mapped.owned) {
          logEvent("purchase_completed");
          writePlayCache(true, false);
          return { ok: true, reason: result.reason === "already_owned" ? "already_owned" : "purchased", status: "premium", owned: true };
        }
        if (result && result.reason === "already_owned") {
          const status = await this.checkPremiumStatus();
          if (status.owned) {
            logEvent("purchase_completed");
            return { ok: true, reason: "already_owned", status: "premium", owned: true };
          }
        }
        logEvent("purchase_failed", result && result.reason);
        return {
          ok: false,
          reason: (result && result.reason) || "failed",
          status: "error",
          owned: false
        };
      } catch (err) {
        logEvent("purchase_failed");
        return { ok: false, reason: "failed", status: "error", owned: false };
      }
    },
    async restorePurchases() {
      logEvent("purchase_restored");
      if (!isOnline()) {
        const cached = cachedStatus("offline");
        if (cached.owned) {
          return { ok: true, status: "premium", owned: true, reason: "restored", source: "play" };
        }
        return { ok: false, status: "free", owned: false, reason: "offline", source: "play" };
      }
      const status = await this.checkPremiumStatus();
      if (status.owned) {
        return { ok: true, status: "premium", owned: true, reason: "restored", source: "play" };
      }
      if (status.reason === "offline") {
        return { ok: false, status: "free", owned: false, reason: "offline", source: "play" };
      }
      if (status.reason === "unavailable" || status.status === "error") {
        return { ok: false, status: status.status, owned: false, reason: "unavailable", source: "play" };
      }
      return { ok: false, status: "free", owned: false, reason: "not_found", source: "play" };
    }
  };

  const UnavailableAdapter = {
    name: "unavailable",
    async connect() {
      return { connected: false, reason: "unavailable" };
    },
    async queryPremiumProduct() {
      return {
        available: false,
        reason: isOnline() ? "unavailable" : "offline",
        productId: config().PRODUCT_ID,
        price: "",
        currency: ""
      };
    },
    async checkPremiumStatus() {
      return cachedStatus(isOnline() ? "unavailable" : "offline");
    },
    async startPremiumPurchase() {
      return { ok: false, reason: isOnline() ? "unavailable" : "offline", status: "error", owned: false };
    },
    async restorePurchases() {
      return { ok: false, status: "error", owned: false, reason: isOnline() ? "unavailable" : "offline" };
    }
  };

  function adapter() {
    if (isNativeAndroid() && playPlugin()) return PlayBillingAdapter;
    if (isNativeAndroid()) return UnavailableAdapter;
    return UnavailableAdapter;
  }

  function bindNativeListeners() {
    const plugin = playPlugin();
    if (!plugin || typeof plugin.addListener !== "function") return;
    plugin.addListener("billingEvent", function (data) {
      if (data && data.event) logEvent(data.event, data.responseCode);
    });
    plugin.addListener("purchaseUpdated", function (data) {
      if (!root.HappyKidsPremium || typeof root.HappyKidsPremium.applyPurchaseUpdate !== "function") return;
      root.HappyKidsPremium.applyPurchaseUpdate(data);
    });
  }

  root.HappyKidsBilling = {
    productId() {
      return config().PRODUCT_ID;
    },
    isMock() {
      return false;
    },
    isOnline: isOnline,
    peekCachedStatus: function () {
      return cachedStatus("cached");
    },
    connect() {
      return adapter().connect();
    },
    queryPremiumProduct() {
      return adapter().queryPremiumProduct();
    },
    checkPremiumStatus() {
      return adapter().checkPremiumStatus();
    },
    startPremiumPurchase() {
      return adapter().startPremiumPurchase();
    },
    restorePurchases() {
      return adapter().restorePurchases();
    }
  };

  bindNativeListeners();
})(window);
