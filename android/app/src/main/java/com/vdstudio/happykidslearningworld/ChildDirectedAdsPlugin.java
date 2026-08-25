package com.vdstudio.happykidslearningworld;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.ads.mediation.admob.AdMobAdapter;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.gms.ads.rewarded.RewardedAd;

/**
 * Official Google Mobile Ads SDK bridge with child-directed, non-personalized requests.
 * Ad failures never throw into the WebView game.
 */
@CapacitorPlugin(name = "ChildDirectedAds")
public class ChildDirectedAdsPlugin extends Plugin {

    private static final String TAG = "ChildDirectedAds";

    private boolean initialized = false;
    private boolean initializing = false;
    private boolean adsEnabled = true;
    private boolean rewardedEnabled = false;
    private boolean testMode = true;
    private boolean childDirected = true;
    private boolean nonPersonalized = true;

    @Nullable private String bannerAdUnitId;
    @Nullable private String interstitialAdUnitId;
    @Nullable private String rewardedAdUnitId;

    @Nullable private AdView bannerView;
    @Nullable private FrameLayout bannerContainer;
    @Nullable private InterstitialAd interstitialAd;
    @Nullable private RewardedAd rewardedAd;
    private boolean interstitialLoading = false;

    @Override
    protected void handleOnPause() {
        if (bannerView != null) {
            bannerView.pause();
        }
        super.handleOnPause();
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        if (bannerView != null) {
            bannerView.resume();
        }
    }

    @Override
    protected void handleOnDestroy() {
        destroyBannerInternal();
        interstitialAd = null;
        rewardedAd = null;
        super.handleOnDestroy();
    }

    @PluginMethod
    public void initializeAds(PluginCall call) {
        adsEnabled = call.getBoolean("adsEnabled", true);
        testMode = call.getBoolean("testMode", true);
        childDirected = call.getBoolean("childDirected", true);
        nonPersonalized = call.getBoolean("nonPersonalizedAds", true);
        rewardedEnabled = call.getBoolean("rewardedEnabled", false);
        bannerAdUnitId = call.getString("bannerAdUnitId");
        interstitialAdUnitId = call.getString("interstitialAdUnitId");
        rewardedAdUnitId = call.getString("rewardedAdUnitId");

        JSObject result = new JSObject();
        result.put("testMode", testMode);
        result.put("childDirected", childDirected);

        if (!adsEnabled) {
            result.put("initialized", false);
            result.put("reason", "disabled");
            call.resolve(result);
            return;
        }

        Activity activity = getActivity();
        if (activity == null) {
            result.put("initialized", false);
            result.put("reason", "unavailable");
            call.resolve(result);
            return;
        }

        if (initialized) {
            result.put("initialized", true);
            call.resolve(result);
            preloadInterstitial();
            return;
        }

        if (initializing) {
            result.put("initialized", false);
            result.put("reason", "busy");
            call.resolve(result);
            return;
        }

        initializing = true;
        final Activity act = activity;
        new Thread(() -> {
            try {
                RequestConfiguration.Builder builder = MobileAds.getRequestConfiguration().toBuilder()
                        .setTagForChildDirectedTreatment(
                                childDirected
                                        ? RequestConfiguration.TAG_FOR_CHILD_DIRECTED_TREATMENT_TRUE
                                        : RequestConfiguration.TAG_FOR_CHILD_DIRECTED_TREATMENT_UNSPECIFIED
                        )
                        .setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_G)
                        .setPublisherPrivacyPersonalizationState(
                                RequestConfiguration.PublisherPrivacyPersonalizationState.DISABLED
                        );
                MobileAds.setRequestConfiguration(builder.build());
                MobileAds.initialize(act, unused -> {
                    initialized = true;
                    initializing = false;
                    preloadInterstitial();
                    JSObject ok = new JSObject();
                    ok.put("initialized", true);
                    ok.put("testMode", testMode);
                    ok.put("childDirected", childDirected);
                    act.runOnUiThread(() -> {
                        try {
                            call.resolve(ok);
                        } catch (Exception ignored) {
                        }
                    });
                });
            } catch (Exception error) {
                initializing = false;
                Log.w(TAG, "initialize failed", error);
                JSObject fail = new JSObject();
                fail.put("initialized", false);
                fail.put("reason", "error");
                call.resolve(fail);
            }
        }).start();
    }

    @PluginMethod
    public void isAdsAllowed(PluginCall call) {
        JSObject result = new JSObject();
        result.put("allowed", adsEnabled && initialized);
        call.resolve(result);
    }

    @PluginMethod
    public void showBannerAd(PluginCall call) {
        if (!adsEnabled) {
            resolveSimple(call, false, "disabled");
            return;
        }
        final String unit = call.getString("adUnitId", bannerAdUnitId);
        if (unit == null || unit.isEmpty()) {
            resolveSimple(call, false, "missing_ad_unit");
            return;
        }
        final Activity activity = getActivity();
        if (activity == null) {
            resolveSimple(call, false, "unavailable");
            return;
        }
        activity.runOnUiThread(() -> {
            try {
                ensureBannerContainer(activity);
                if (bannerView != null && unit.equals(bannerView.getAdUnitId()) && bannerContainer.getVisibility() == View.VISIBLE) {
                    resolveShown(call, true);
                    return;
                }
                destroyBannerInternal();
                AdView view = new AdView(activity);
                view.setAdUnitId(unit);
                view.setAdSize(AdSize.BANNER);
                view.setAdListener(new AdListener() {
                    @Override
                    public void onAdFailedToLoad(@NonNull LoadAdError adError) {
                        Log.w(TAG, "banner failed: " + adError.getMessage());
                        hideBannerInternal();
                    }
                });
                bannerView = view;
                bannerContainer.removeAllViews();
                bannerContainer.addView(view, new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.WRAP_CONTENT,
                        ViewGroup.LayoutParams.WRAP_CONTENT,
                        Gravity.CENTER
                ));
                bannerContainer.setVisibility(View.VISIBLE);
                view.loadAd(childSafeRequest());
                resolveShown(call, true);
            } catch (Exception error) {
                Log.w(TAG, "banner error", error);
                hideBannerInternal();
                resolveSimple(call, false, "error");
            }
        });
    }

    @PluginMethod
    public void hideAds(PluginCall call) {
        Activity activity = getActivity();
        if (activity == null) {
            resolveSimple(call, true, "ok");
            return;
        }
        activity.runOnUiThread(() -> {
            hideBannerInternal();
            resolveSimple(call, true, "ok");
        });
    }

    @PluginMethod
    public void removeAdsForPremiumUser(PluginCall call) {
        adsEnabled = false;
        Activity activity = getActivity();
        if (activity == null) {
            interstitialAd = null;
            rewardedAd = null;
            resolveSimple(call, true, "premium");
            return;
        }
        activity.runOnUiThread(() -> {
            hideBannerInternal();
            destroyBannerInternal();
            interstitialAd = null;
            rewardedAd = null;
            resolveSimple(call, true, "premium");
        });
    }

    @PluginMethod
    public void showInterstitialAd(PluginCall call) {
        if (!adsEnabled) {
            resolveShown(call, false, "disabled");
            return;
        }
        final Activity activity = getActivity();
        if (activity == null) {
            resolveShown(call, false, "unavailable");
            return;
        }
        activity.runOnUiThread(() -> {
            try {
                if (interstitialAd == null) {
                    preloadInterstitial();
                    resolveShown(call, false, "not_ready");
                    return;
                }
                InterstitialAd ad = interstitialAd;
                interstitialAd = null;
                ad.setFullScreenContentCallback(new FullScreenContentCallback() {
                    @Override
                    public void onAdDismissedFullScreenContent() {
                        preloadInterstitial();
                    }

                    @Override
                    public void onAdFailedToShowFullScreenContent(@NonNull AdError adError) {
                        Log.w(TAG, "interstitial show failed: " + adError.getMessage());
                        preloadInterstitial();
                    }
                });
                ad.show(activity);
                resolveShown(call, true);
            } catch (Exception error) {
                Log.w(TAG, "interstitial error", error);
                resolveShown(call, false, "error");
            }
        });
    }

    @PluginMethod
    public void showRewardedAd(PluginCall call) {
        if (!rewardedEnabled || !adsEnabled) {
            resolveShown(call, false, "disabled_for_child_directed_config");
            return;
        }
        final Activity activity = getActivity();
        if (activity == null || rewardedAd == null) {
            resolveShown(call, false, "not_ready");
            return;
        }
        activity.runOnUiThread(() -> {
            try {
                RewardedAd ad = rewardedAd;
                rewardedAd = null;
                ad.setFullScreenContentCallback(new FullScreenContentCallback() {
                    @Override
                    public void onAdDismissedFullScreenContent() {
                        rewardedAd = null;
                    }

                    @Override
                    public void onAdFailedToShowFullScreenContent(@NonNull AdError adError) {
                        Log.w(TAG, "rewarded show failed: " + adError.getMessage());
                    }
                });
                ad.show(activity, rewardItem -> {
                    JSObject earned = new JSObject();
                    earned.put("shown", true);
                    earned.put("rewarded", true);
                    notifyListeners("reward_earned", earned);
                });
                resolveShown(call, true);
            } catch (Exception error) {
                Log.w(TAG, "rewarded error", error);
                resolveShown(call, false, "error");
            }
        });
    }

    private AdRequest childSafeRequest() {
        AdRequest.Builder builder = new AdRequest.Builder();
        if (nonPersonalized) {
            Bundle extras = new Bundle();
            extras.putString("npa", "1");
            builder.addNetworkExtrasBundle(AdMobAdapter.class, extras);
        }
        return builder.build();
    }

    private void preloadInterstitial() {
        if (!adsEnabled || interstitialLoading || interstitialAd != null) {
            return;
        }
        final String unit = interstitialAdUnitId;
        final Activity activity = getActivity();
        if (unit == null || unit.isEmpty() || activity == null || !initialized) {
            return;
        }
        interstitialLoading = true;
        activity.runOnUiThread(() -> InterstitialAd.load(
                activity,
                unit,
                childSafeRequest(),
                new InterstitialAdLoadCallback() {
                    @Override
                    public void onAdLoaded(@NonNull InterstitialAd ad) {
                        interstitialLoading = false;
                        interstitialAd = ad;
                    }

                    @Override
                    public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                        interstitialLoading = false;
                        interstitialAd = null;
                        Log.w(TAG, "interstitial failed: " + loadAdError.getMessage());
                    }
                }
        ));
    }

    private void ensureBannerContainer(Activity activity) {
        if (bannerContainer != null) {
            return;
        }
        ViewGroup content = activity.findViewById(android.R.id.content);
        bannerContainer = new FrameLayout(activity);
        bannerContainer.setBackgroundColor(Color.parseColor("#FFF4DC"));
        bannerContainer.setPadding(0, 8, 0, 8);
        bannerContainer.setVisibility(View.GONE);
        FrameLayout.LayoutParams params = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT,
                Gravity.BOTTOM
        );
        content.addView(bannerContainer, params);
    }

    private void hideBannerInternal() {
        if (bannerContainer != null) {
            bannerContainer.setVisibility(View.GONE);
        }
    }

    private void destroyBannerInternal() {
        if (bannerView != null) {
            try {
                ViewGroup parent = (ViewGroup) bannerView.getParent();
                if (parent != null) {
                    parent.removeView(bannerView);
                }
                bannerView.destroy();
            } catch (Exception error) {
                Log.w(TAG, "destroy banner", error);
            }
            bannerView = null;
        }
        hideBannerInternal();
    }

    private void resolveSimple(PluginCall call, boolean ok, String reason) {
        JSObject result = new JSObject();
        result.put("ok", ok);
        result.put("reason", reason);
        call.resolve(result);
    }

    private void resolveShown(PluginCall call, boolean shown) {
        resolveShown(call, shown, shown ? "ok" : "not_shown");
    }

    private void resolveShown(PluginCall call, boolean shown, String reason) {
        JSObject result = new JSObject();
        result.put("ok", true);
        result.put("shown", shown);
        result.put("reason", reason);
        call.resolve(result);
    }
}
