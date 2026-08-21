package com.vdstudio.happykidslearningworld;

import android.app.Activity;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryProductDetailsResult;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Capacitor bridge to the official Google Play Billing Library.
 * One-time in-app product only. Google Play shows every payment screen.
 */
@CapacitorPlugin(name = "GooglePlayBilling")
public class GooglePlayBillingPlugin extends Plugin implements PurchasesUpdatedListener {

    static final String PRODUCT_ID = "happy_kids_premium";

    private String activeProductId = PRODUCT_ID;
    private BillingClient billingClient;
    @Nullable
    private PluginCall pendingPurchaseCall;

    @Override
    public void load() {
        initClient();
        ensureConnected(null, null);
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        ensureConnected(null, () -> queryOwnedPurchases(null));
    }

    @Override
    protected void handleOnDestroy() {
        if (billingClient != null) {
            billingClient.endConnection();
            billingClient = null;
        }
        super.handleOnDestroy();
    }

    private void initClient() {
        if (billingClient != null) {
            return;
        }
        billingClient = BillingClient.newBuilder(getContext())
                .setListener(this)
                .enablePendingPurchases(
                        PendingPurchasesParams.newBuilder().enableOneTimeProducts().build()
                )
                .enableAutoServiceReconnection()
                .build();
    }

    @PluginMethod
    public void connect(PluginCall call) {
        ensureConnected(call, () -> {
            JSObject result = new JSObject();
            result.put("connected", billingClient != null && billingClient.isReady());
            result.put("source", "play");
            call.resolve(result);
        });
    }

    @PluginMethod
    public void queryPremiumProduct(PluginCall call) {
        final String productId = productIdFrom(call);
        ensureConnected(call, () -> queryProductDetails(productId, (details, billingResult) -> {
            if (details == null) {
                String reason = billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK
                        ? "product_not_found"
                        : "unavailable";
                resolveError(call, reason, billingResult);
                return;
            }
            emit("product_loaded", billingResult.getResponseCode());
            call.resolve(productToJson(details));
        }));
    }

    @PluginMethod
    public void launchPremiumPurchase(PluginCall call) {
        final String productId = productIdFrom(call);
        final Activity activity = getActivity();
        if (activity == null) {
            resolveError(call, "unavailable", null);
            return;
        }
        ensureConnected(call, () -> queryProductDetails(productId, (details, billingResult) -> {
            if (details == null) {
                String reason = billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK
                        ? "product_not_found"
                        : "unavailable";
                resolveError(call, reason, billingResult);
                return;
            }
            ProductDetails.OneTimePurchaseOfferDetails offer = firstOffer(details);
            BillingFlowParams.ProductDetailsParams.Builder item = BillingFlowParams.ProductDetailsParams
                    .newBuilder()
                    .setProductDetails(details);
            if (offer != null && offer.getOfferToken() != null) {
                item.setOfferToken(offer.getOfferToken());
            }
            BillingFlowParams flowParams = BillingFlowParams.newBuilder()
                    .setProductDetailsParamsList(Collections.singletonList(item.build()))
                    .build();
            pendingPurchaseCall = call;
            call.setKeepAlive(true);
            emit("purchase_started", BillingClient.BillingResponseCode.OK);
            activity.runOnUiThread(() -> {
                BillingResult launchResult = billingClient.launchBillingFlow(activity, flowParams);
                int code = launchResult.getResponseCode();
                if (code == BillingClient.BillingResponseCode.OK) {
                    return;
                }
                PluginCall pending = takePendingCall();
                if (pending == null) {
                    return;
                }
                if (code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
                    emit("purchase_completed", code);
                    queryOwnedPurchases(pending);
                } else if (code == BillingClient.BillingResponseCode.USER_CANCELED) {
                    emit("purchase_cancelled", code);
                    pending.resolve(purchaseResult(false, "cancelled", "free", false));
                } else {
                    resolveError(pending, mapReason(code), launchResult);
                }
            });
        }));
    }

    @PluginMethod
    public void queryPurchases(PluginCall call) {
        ensureConnected(call, () -> queryOwnedPurchases(call));
    }

    @PluginMethod
    public void restorePurchases(PluginCall call) {
        ensureConnected(call, () -> queryOwnedPurchases(call));
    }

    @PluginMethod
    public void acknowledgePurchase(PluginCall call) {
        String token = call.getString("purchaseToken");
        if (token == null || token.isEmpty()) {
            resolveError(call, "failed", null);
            return;
        }
        ensureConnected(call, () -> acknowledge(token, call));
    }

    @Override
    public void onPurchasesUpdated(@NonNull BillingResult billingResult, @Nullable List<Purchase> purchases) {
        int code = billingResult.getResponseCode();
        PluginCall pending = takePendingCall();

        if (code == BillingClient.BillingResponseCode.USER_CANCELED) {
            emit("purchase_cancelled", code);
            if (pending != null) {
                pending.resolve(purchaseResult(false, "cancelled", "free", false));
            }
            return;
        }

        if (code != BillingClient.BillingResponseCode.OK) {
            emit("purchase_failed", code);
            if (pending != null) {
                resolveError(pending, mapReason(code), billingResult);
            }
            return;
        }

        processPurchases(purchases == null ? new ArrayList<>() : purchases, pending);
    }

    private void ensureConnected(@Nullable PluginCall errorCall, @Nullable Runnable next) {
        initClient();
        if (billingClient.isReady()) {
            if (next != null) {
                next.run();
            }
            return;
        }
        billingClient.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(@NonNull BillingResult billingResult) {
                if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    emit("billing_connected", billingResult.getResponseCode());
                    if (next != null) {
                        next.run();
                    }
                } else {
                    emit("billing_unavailable", billingResult.getResponseCode());
                    if (errorCall != null) {
                        resolveError(errorCall, "unavailable", billingResult);
                    }
                }
            }

            @Override
            public void onBillingServiceDisconnected() {
                emit("connection_lost", BillingClient.BillingResponseCode.SERVICE_DISCONNECTED);
            }
        });
    }

    private void queryProductDetails(String productId, ProductQueryCallback callback) {
        List<QueryProductDetailsParams.Product> products = new ArrayList<>();
        products.add(
                QueryProductDetailsParams.Product.newBuilder()
                        .setProductId(productId)
                        .setProductType(BillingClient.ProductType.INAPP)
                        .build()
        );
        billingClient.queryProductDetailsAsync(
                QueryProductDetailsParams.newBuilder().setProductList(products).build(),
                (billingResult, queryProductDetailsResult) -> {
                    if (billingResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                        callback.onResult(null, billingResult);
                        return;
                    }
                    callback.onResult(findProduct(queryProductDetailsResult, productId), billingResult);
                }
        );
    }

    @Nullable
    private ProductDetails findProduct(QueryProductDetailsResult result, String productId) {
        if (result == null || result.getProductDetailsList() == null) {
            return null;
        }
        for (ProductDetails details : result.getProductDetailsList()) {
            if (productId.equals(details.getProductId())) {
                return details;
            }
        }
        return null;
    }

    private void queryOwnedPurchases(@Nullable PluginCall call) {
        QueryPurchasesParams params = QueryPurchasesParams.newBuilder()
                .setProductType(BillingClient.ProductType.INAPP)
                .build();
        billingClient.queryPurchasesAsync(params, (billingResult, purchases) -> {
            if (billingResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                if (call != null) {
                    resolveError(call, "unavailable", billingResult);
                }
                return;
            }
            processPurchases(purchases == null ? new ArrayList<>() : purchases, call);
        });
    }

    private void processPurchases(@NonNull List<Purchase> purchases, @Nullable PluginCall call) {
        boolean owned = false;
        boolean pending = false;
        JSArray purchaseList = new JSArray();

        for (Purchase purchase : purchases) {
            if (!purchase.getProducts().contains(activeProductId)) {
                continue;
            }
            JSObject item = new JSObject();
            item.put("productId", activeProductId);
            item.put("purchaseState", purchase.getPurchaseState());
            item.put("acknowledged", purchase.isAcknowledged());
            purchaseList.put(item);

            if (purchase.getPurchaseState() == Purchase.PurchaseState.PENDING) {
                pending = true;
                emit("purchase_pending", BillingClient.BillingResponseCode.OK);
            } else if (purchase.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                owned = true;
                if (!purchase.isAcknowledged()) {
                    acknowledge(purchase.getPurchaseToken(), null);
                }
            }
        }

        JSObject result = new JSObject();
        result.put("ok", owned);
        result.put("owned", owned);
        result.put("pending", pending);
        result.put("status", owned ? "premium" : "free");
        result.put("reason", owned ? "purchased" : (pending ? "pending" : "free"));
        result.put("purchases", purchaseList);
        result.put("source", "play");
        notifyListeners("purchaseUpdated", result);
        if (owned) {
            emit("purchase_completed", BillingClient.BillingResponseCode.OK);
        }
        if (call != null) {
            call.resolve(result);
        }
    }

    private void acknowledge(String token, @Nullable PluginCall call) {
        AcknowledgePurchaseParams params = AcknowledgePurchaseParams.newBuilder()
                .setPurchaseToken(token)
                .build();
        billingClient.acknowledgePurchase(params, billingResult -> {
            if (call != null) {
                JSObject result = new JSObject();
                result.put("acknowledged", billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK);
                result.put("responseCode", billingResult.getResponseCode());
                result.put("source", "play");
                call.resolve(result);
            }
        });
    }

    private JSObject productToJson(ProductDetails details) {
        JSObject json = new JSObject();
        json.put("productId", details.getProductId());
        json.put("title", details.getTitle());
        json.put("name", details.getName());
        json.put("description", details.getDescription());
        ProductDetails.OneTimePurchaseOfferDetails offer = firstOffer(details);
        if (offer != null) {
            json.put("price", offer.getFormattedPrice());
            json.put("currency", offer.getPriceCurrencyCode());
        } else {
            json.put("price", "");
            json.put("currency", "");
        }
        json.put("available", true);
        json.put("source", "play");
        return json;
    }

    @Nullable
    @SuppressWarnings("deprecation")
    private ProductDetails.OneTimePurchaseOfferDetails firstOffer(ProductDetails details) {
        List<ProductDetails.OneTimePurchaseOfferDetails> offers = details.getOneTimePurchaseOfferDetailsList();
        if (offers != null && !offers.isEmpty()) {
            return offers.get(0);
        }
        return details.getOneTimePurchaseOfferDetails();
    }

    @Nullable
    private PluginCall takePendingCall() {
        PluginCall pending = pendingPurchaseCall;
        pendingPurchaseCall = null;
        return pending;
    }

    private String productIdFrom(PluginCall call) {
        String id = call.getString("productId");
        if (id != null && !id.isEmpty()) {
            activeProductId = id;
            return id;
        }
        return activeProductId;
    }

    private JSObject purchaseResult(boolean ok, String reason, String status, boolean owned) {
        JSObject result = new JSObject();
        result.put("ok", ok);
        result.put("reason", reason);
        result.put("status", status);
        result.put("owned", owned);
        result.put("pending", "pending".equals(reason));
        result.put("source", "play");
        return result;
    }

    private void resolveError(PluginCall call, String reason, @Nullable BillingResult billingResult) {
        JSObject extra = purchaseResult(false, reason, "error", false);
        if (billingResult != null) {
            extra.put("responseCode", billingResult.getResponseCode());
        }
        call.resolve(extra);
    }

    private String mapReason(int code) {
        if (code == BillingClient.BillingResponseCode.USER_CANCELED) return "cancelled";
        if (code == BillingClient.BillingResponseCode.ITEM_UNAVAILABLE) return "product_not_found";
        if (code == BillingClient.BillingResponseCode.NETWORK_ERROR
                || code == BillingClient.BillingResponseCode.SERVICE_UNAVAILABLE
                || code == BillingClient.BillingResponseCode.SERVICE_DISCONNECTED) {
            return "unavailable";
        }
        if (code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) return "already_owned";
        return "failed";
    }

    private void emit(String event, int code) {
        if (BuildConfig.DEBUG) {
            android.util.Log.d("HappyKidsBilling", event + " code=" + code);
        }
        JSObject data = new JSObject();
        data.put("event", event);
        data.put("responseCode", code);
        notifyListeners("billingEvent", data);
    }

    private interface ProductQueryCallback {
        void onResult(@Nullable ProductDetails details, @NonNull BillingResult billingResult);
    }
}
