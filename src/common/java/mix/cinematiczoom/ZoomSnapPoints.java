package mix.cinematiczoom;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

public final class ZoomSnapPoints {
    // Closer together than this, two zooms are the same one.
    private static final double SAME = 1e-6;

    private ZoomSnapPoints() {
    }

    /** The snap points between the two limits, widest first. */
    public static List<Zoom> parse(String raw, double baseFov, Zoom widest, Zoom closest, FovMode mode) {
        if (raw == null || raw.trim().isEmpty()) {
            return Collections.emptyList();
        }
        List<Zoom> list = new ArrayList<>();
        for (String part : raw.split(",")) {
            String token = part.trim().toLowerCase();
            if (token.isEmpty()) continue;
            try {
                double val;
                boolean isFov;
                if (token.endsWith("fov")) {
                    val = number(token, 3);
                    isFov = true;
                } else if (token.endsWith("deg") || token.endsWith("°")) {
                    val = number(token, token.endsWith("deg") ? 3 : 1);
                    isFov = true;
                } else if (token.endsWith("x")) {
                    val = number(token, 1);
                    isFov = false;
                } else if (token.endsWith("f")) {
                    val = number(token, 1);
                    isFov = true;
                } else {
                    val = number(token, 0);
                    isFov = val >= 20;
                }
                if (!Double.isFinite(val) || val <= 0 || (isFov && val >= 180)) continue;

                Zoom zoom = isFov ? ZoomMath.zoomForFov(baseFov, val, mode) : new Zoom(val);
                if (closer(widest, zoom) || closer(zoom, closest)) continue;
                zoom = new Zoom(Math.max(widest.times(), Math.min(closest.times(), zoom.times())));
                if (!list.contains(zoom)) list.add(zoom);
            } catch (NumberFormatException ignored) {
            }
        }
        list.sort(Comparator.comparingDouble(Zoom::times));
        return list;
    }

    private static double number(String token, int suffix) {
        return Double.parseDouble(token.substring(0, token.length() - suffix).trim());
    }

    public static Zoom stepBetweenSnaps(Zoom current, List<Zoom> snaps, double vertical) {
        if (vertical == 0.0 || Double.isNaN(vertical) || snaps.isEmpty()) return current;

        long notches = Math.max(1, Math.min(snaps.size(), Math.round(Math.abs(vertical))));
        Zoom result = current;
        for (int i = 0; i < notches; i++) {
            Zoom from = result;
            result = vertical > 0
                    ? snaps.stream().filter(snap -> closer(snap, from)).findFirst().orElse(snaps.get(snaps.size() - 1))
                    : snaps.stream().filter(snap -> closer(from, snap)).reduce((a, b) -> b).orElse(snaps.get(0));
        }
        return result;
    }

    private static boolean closer(Zoom a, Zoom b) { return a.times() > b.times() * (1 + SAME); }
}
