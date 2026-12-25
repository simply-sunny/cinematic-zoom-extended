package mix.cinematiczoom;

/** How close the view is: {@code times} 3 is "3x". The config file and the camera hold the inverse, the FOV scale. */
public record Zoom(double times) {
    public static final Zoom NONE = new Zoom(1);

    public static Zoom ofFovScale(double scale) { return new Zoom(1 / scale); }

    public double fovScale() { return 1 / times; }
}
