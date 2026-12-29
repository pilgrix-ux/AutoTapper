package com.pilgrix.tappulse;
import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.provider.Settings;
import android.view.*;
import android.widget.*;

public class MainActivity extends Activity {
  private TextView status, taps, speed, fingers;
  private Button enable, controls;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().setStatusBarColor(Ui.BG);
    getWindow().setNavigationBarColor(Ui.BG);
    LinearLayout page = new LinearLayout(this);
    page.setOrientation(LinearLayout.VERTICAL);
    page.setBackgroundColor(Ui.BG);
    int m = Ui.dp(this, 20);
    page.setPadding(m, m, m, m);

    page.addView(Ui.text(this, "TapPulse", 28, Ui.TEXT, true));
    status = Ui.text(this, "", 14, Ui.MUTED, false);
    add(page, status, -2, 4);
    enable = Ui.button(this, "Turn on accessibility", Ui.LINE);
    enable.setOnClickListener(v -> startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)));
    add(page, enable, 52, 20);
    controls = Ui.button(this, "Show floating controls", Ui.BLUE);
    controls.setOnClickListener(v -> { if (TapService.instance != null) TapService.instance.show(); });
    add(page, controls, 52, 8);

    LinearLayout stats = new LinearLayout(this);
    taps = stat(stats, "Taps"); speed = stat(stats, "Per second"); fingers = stat(stats, "Max fingers");
    add(page, stats, -2, 24);

    TapPad pad = new TapPad(this, (t, s, f) -> { taps.setText("" + t); speed.setText("" + s); fingers.setText("" + f); });
    LinearLayout bar = new LinearLayout(this);
    bar.setGravity(Gravity.CENTER_VERTICAL);
    bar.addView(Ui.text(this, "Test pad", 16, Ui.TEXT, true), new LinearLayout.LayoutParams(0, -2, 1));
    Button reset = Ui.button(this, "Reset", Ui.BG);
    reset.setOnClickListener(v -> pad.reset());
    bar.addView(reset);
    add(page, bar, 48, 16);
    page.addView(pad, new LinearLayout.LayoutParams(-1, 0, 1));
    setContentView(page);
  }
  private void add(LinearLayout p, View v, int height, int top) {
    LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, height < 0 ? -2 : Ui.dp(this, height));
    lp.topMargin = Ui.dp(this, top); p.addView(v, lp);
  }
  private TextView stat(LinearLayout row, String label) {
    LinearLayout col = new LinearLayout(this);
    col.setOrientation(LinearLayout.VERTICAL);
    TextView value = Ui.text(this, "0", 28, Ui.TEXT, true);
    col.addView(value);
    col.addView(Ui.text(this, label, 13, Ui.MUTED, false));
    row.addView(col, new LinearLayout.LayoutParams(0, -2, 1));
    return value;
  }
  @Override public void onWindowFocusChanged(boolean focus) {
    super.onWindowFocusChanged(focus);
    boolean ready = TapService.instance != null;
    status.setText(ready ? "Ready to tap" : "Accessibility is off");
    enable.setVisibility(ready ? View.GONE : View.VISIBLE);
    controls.setEnabled(ready); controls.setAlpha(ready ? 1f : 0.4f);
  }
}
