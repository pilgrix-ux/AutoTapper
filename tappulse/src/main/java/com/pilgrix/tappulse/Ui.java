package com.pilgrix.tappulse;
import android.content.Context;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.widget.*;

/** Shared colors, sizes and styled views. */
final class Ui {
  static final int BG = 0xff141b26, SURFACE = 0xff1e2735, LINE = 0xff2d394b, TEXT = 0xffeef2f7, MUTED = 0xff9aa8bc, BLUE = 0xff3d6ff0, RED = 0xffd9483f;
  static int dp(Context c, int v) { return Math.round(v * c.getResources().getDisplayMetrics().density); }
  static GradientDrawable box(Context c, int color, int radius) {
    GradientDrawable d = new GradientDrawable(); d.setColor(color); d.setCornerRadius(dp(c, radius)); return d;
  }
  static TextView text(Context c, String s, int sp, int color, boolean bold) {
    TextView t = new TextView(c); t.setText(s); t.setTextSize(sp); t.setTextColor(color);
    if (bold) t.setTypeface(Typeface.create("sans-serif-medium", Typeface.NORMAL));
    return t;
  }
  static Button button(Context c, String s, int color) {
    Button b = new Button(c); b.setText(s); b.setAllCaps(false); b.setTextSize(15); b.setTextColor(TEXT);
    b.setStateListAnimator(null); b.setBackground(box(c, color, 12)); return b;
  }
}
