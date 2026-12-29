package com.pilgrix.tappulse;
import android.content.Context;
import android.graphics.*;
import android.os.SystemClock;
import android.view.*;
import java.util.ArrayList;

class TapPad extends View {
  interface Listener { void stats(int taps, int perSecond, int fingers); }
  private final Paint paint = new Paint(1);
  private final ArrayList<float[]> dots = new ArrayList<>();
  private final ArrayList<Long> times = new ArrayList<>();
  private final Runnable tick = this::report;
  private Listener listener;
  private int total, most;
  private boolean scheduled;
  TapPad(Context c, Listener l) { super(c); listener = l; setBackground(Ui.box(c, Ui.SURFACE, 16)); }
  void reset() { dots.clear(); times.clear(); total = most = 0; report(); invalidate(); }
  private void report() {
    removeCallbacks(tick); scheduled = false;
    while (!times.isEmpty() && SystemClock.uptimeMillis() - times.get(0) > 1000) times.remove(0);
    listener.stats(total, times.size(), most);
    if (!times.isEmpty()) postDelayed(tick, 100);
  }
  @Override public boolean onTouchEvent(MotionEvent e) {
    int a = e.getActionMasked();
    if (a == MotionEvent.ACTION_DOWN || a == MotionEvent.ACTION_POINTER_DOWN) {
      int i = e.getActionIndex();
      total++; most = Math.max(most, e.getPointerCount());
      times.add(SystemClock.uptimeMillis());
      dots.add(new float[]{e.getX(i), e.getY(i)});
      if (dots.size() > 12) dots.remove(0);
      if (!scheduled) { scheduled = true; postDelayed(tick, 100); }
      invalidate();
    }
    return true;
  }
  @Override protected void onDraw(Canvas c) {
    paint.setStyle(Paint.Style.STROKE); paint.setStrokeWidth(Ui.dp(getContext(), 2));
    for (int i = 0; i < dots.size(); i++) {
      paint.setColor(Ui.BLUE); paint.setAlpha(255 * (i + 1) / dots.size());
      c.drawCircle(dots.get(i)[0], dots.get(i)[1], Ui.dp(getContext(), 14), paint);
    }
  }
}
