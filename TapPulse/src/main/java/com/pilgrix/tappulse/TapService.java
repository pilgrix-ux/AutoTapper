package com.pilgrix.tappulse;
import android.accessibilityservice.AccessibilityService;
import android.accessibilityservice.GestureDescription;
import android.graphics.Path;
import android.os.*;
import android.view.*;
import android.view.accessibility.AccessibilityEvent;
import android.widget.*;
import java.util.ArrayList;

public class TapService extends AccessibilityService {
  static TapService instance;
  private final Handler handler = new Handler(Looper.getMainLooper());
  private final ArrayList<View> targets = new ArrayList<>();
  private final int[] rates = {10, 30, 60, 100};
  private int rate = 1, run;
  private boolean running;
  private WindowManager wm;
  private LinearLayout panel;
  private Button start, bubble;

  @Override protected void onServiceConnected() { instance = this; wm = (WindowManager) getSystemService(WINDOW_SERVICE);
    bubble = Ui.button(this, "Tap", Ui.BLUE);
    bubble.setOnClickListener(v -> toggle()); stopOnTouch(bubble);
    WindowManager.LayoutParams p = params(0, 0, Ui.dp(this, 56));
    p.gravity = Gravity.CENTER_VERTICAL | Gravity.RIGHT;
    wm.addView(bubble, p);
    if (Build.VERSION.SDK_INT >= 26) getAccessibilityButtonController().registerAccessibilityButtonCallback(
      new android.accessibilityservice.AccessibilityButtonController.AccessibilityButtonCallback() {
        @Override public void onClicked(android.accessibilityservice.AccessibilityButtonController c) { toggle(); }
      });
  }
  // Stop on touch-down: the next injected tap can cancel a finger before it becomes a click.
  private void stopOnTouch(View view) {
    view.setOnTouchListener((v, e) -> {
      if (e.getActionMasked() != MotionEvent.ACTION_DOWN || !running) return false;
      stop();
      return v == start || v == bubble;
    });
  }
  @Override protected boolean onKeyEvent(KeyEvent e) {
    if (!running || e.getKeyCode() != KeyEvent.KEYCODE_VOLUME_DOWN) return false;
    stop(); return true;
  }
  private void toggle() { if (panel == null) show(); else close(); }
  @Override public void onAccessibilityEvent(AccessibilityEvent e) {}
  @Override public void onInterrupt() { stop(); }
  @Override public void onDestroy() { close(); if (bubble != null) wm.removeView(bubble); instance = null; super.onDestroy(); }

  private WindowManager.LayoutParams params(int x, int y, int size) {
    WindowManager.LayoutParams p = new WindowManager.LayoutParams(size, size,
      WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY, WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE, -3);
    p.gravity = Gravity.TOP | Gravity.LEFT; p.x = x; p.y = y;
    return p;
  }
  private Button button(String text, View.OnClickListener l) {
    Button b = Ui.button(this, text, Ui.LINE); b.setOnClickListener(l); stopOnTouch(b);
    LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(Ui.dp(this, 64), Ui.dp(this, 48));
    lp.setMargins(Ui.dp(this, 2), 0, Ui.dp(this, 2), 0); b.setPadding(0, 0, 0, 0); b.setTextSize(13); panel.addView(b, lp); return b;
  }
  void show() {
    if (panel != null) return;
    panel = new LinearLayout(this);
    panel.setOrientation(LinearLayout.HORIZONTAL);
    panel.setBackground(Ui.box(this, Ui.SURFACE, 16));
    int pad = Ui.dp(this, 6); panel.setPadding(pad, pad, pad, pad);
    start = button("Start", v -> { if (running) stop(); else begin(); });
    start.setBackground(Ui.box(this, Ui.BLUE, 12));
    button("Add", v -> { addTarget(); });
    button("Remove", v -> { if (targets.size() > 1) wm.removeView(targets.remove(targets.size() - 1)); });
    button(rates[rate] + "/s", v -> { rate = (rate + 1) % rates.length; ((Button) v).setText(rates[rate] + "/s"); });
    button("Close", v -> close());
    WindowManager.LayoutParams p = params(0, Ui.dp(this, 16), -2);
    p.gravity = Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL;
    wm.addView(panel, p);
    addTarget();
  }
  private void addTarget() {
    if (targets.size() >= Math.min(10, GestureDescription.getMaxStrokeCount())) return;
    TextView t = new TextView(this);
    t.setText(String.valueOf(targets.size() + 1));
    t.setGravity(Gravity.CENTER); t.setTextColor(-1); t.setBackground(Ui.box(this, 0xcc3d6ff0, 30));
    final WindowManager.LayoutParams p = params(Ui.dp(this, 40 + targets.size() % 4 * 64), Ui.dp(this, 220 + targets.size() / 4 * 64), Ui.dp(this, 48));
    final float[] d = new float[2];
    t.setOnTouchListener((v, e) -> {
      if (e.getActionMasked() == MotionEvent.ACTION_DOWN) { d[0] = e.getRawX() - p.x; d[1] = e.getRawY() - p.y; }
      else if (e.getActionMasked() == MotionEvent.ACTION_MOVE) {
        p.x = (int) (e.getRawX() - d[0]); p.y = (int) (e.getRawY() - d[1]); wm.updateViewLayout(v, p);
      }
      return true;
    });
    wm.addView(t, p); targets.add(t);
  }
  private void touchable(boolean on) {
    for (View t : targets) {
      WindowManager.LayoutParams p = (WindowManager.LayoutParams) t.getLayoutParams();
      p.flags = WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | (on ? 0 : WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE);
      wm.updateViewLayout(t, p);
    }
  }
  private void begin() {
    running = true; start.setText("Stop"); start.setBackground(Ui.box(this, Ui.RED, 12)); touchable(false);
    final int id = ++run;
    handler.postDelayed(() -> tap(id), 300);
  }
  private void stop() {
    if (!running) return;
    running = false; run++; start.setText("Start"); start.setBackground(Ui.box(this, Ui.BLUE, 12)); touchable(true);
  }
  // Each gesture carries a short burst (about 100 ms) so there is no system round trip between taps.
  private void tap(final int id) {
    if (!running || id != run) return;
    ArrayList<int[]> points = new ArrayList<>();
    for (View t : targets) {
      int[] at = new int[2]; t.getLocationOnScreen(at);
      int x = at[0] + t.getWidth() / 2, y = at[1] + t.getHeight() / 2;
      if (!under(panel, x, y) && !under(bubble, x, y)) points.add(new int[]{Math.max(0, x), Math.max(0, y)});
    }
    if (points.isEmpty()) { stop(); return; }
    int period = 1000 / rates[rate], hold = Math.min(20, Math.max(5, period / 2));
    int repeats = Math.max(1, Math.min(GestureDescription.getMaxStrokeCount() / points.size(), rates[rate] / 10));
    GestureDescription.Builder g = new GestureDescription.Builder();
    for (int n = 0; n < repeats; n++) {
      for (int[] point : points) {
        Path path = new Path();
        path.moveTo(point[0], point[1]);
        g.addStroke(new GestureDescription.StrokeDescription(path, n * period, hold));
      }
    }
    final long began = SystemClock.uptimeMillis(), length = repeats * period;
    boolean ok = dispatchGesture(g.build(), new GestureResultCallback() {
      @Override public void onCompleted(GestureDescription x) {
        handler.postDelayed(() -> tap(id), Math.max(0, length - (SystemClock.uptimeMillis() - began)));
      }
      @Override public void onCancelled(GestureDescription x) { handler.postDelayed(() -> tap(id), 100); }
    }, handler);
    if (!ok) handler.postDelayed(() -> tap(id), 100);
  }
  private boolean under(View v, int x, int y) {
    int[] at = new int[2]; v.getLocationOnScreen(at);
    return x >= at[0] && x < at[0] + v.getWidth() && y >= at[1] && y < at[1] + v.getHeight();
  }
  private void close() {
    stop();
    for (View t : targets) wm.removeView(t);
    targets.clear();
    if (panel != null) wm.removeView(panel);
    panel = null;
  }
}
