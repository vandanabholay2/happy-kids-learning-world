package com.vdstudio.happykidslearningworld;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(GooglePlayBillingPlugin.class);
        registerPlugin(ChildDirectedAdsPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
