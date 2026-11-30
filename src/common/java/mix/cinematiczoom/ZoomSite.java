package mix.cinematiczoom;

import java.util.List;
import java.util.Locale;

public final class ZoomSite {
    public enum Kind { NONE, SERVER, WORLD }

    private static Kind kind = Kind.NONE;
    private static String name = "";

    private ZoomSite() {
    }

    public static void joinServer(String address) {
        String host = host(address);
        kind = host.isEmpty() ? Kind.NONE : Kind.SERVER;
        name = host;
    }

    public static void joinWorld(String folder) {
        name = folder == null ? "" : folder.trim();
        kind = name.isEmpty() ? Kind.NONE : Kind.WORLD;
    }

    public static void leave() {
        kind = Kind.NONE;
        name = "";
    }

    public static Kind kind() { return kind; }

    public static String name() { return name; }

    public static boolean isOff() { return offEntry() != null; }

    public static String offEntry() {
        ZoomConfig cfg = ZoomConfig.INSTANCE;
        if (kind == Kind.SERVER) {
            for (String entry : cfg.disabledServers) {
                String host = host(entry);
                if (!host.isEmpty() && (name.equals(host) || name.endsWith("." + host))) return entry;
            }
        } else if (kind == Kind.WORLD) {
            for (String entry : cfg.disabledWorlds) if (entry.trim().equalsIgnoreCase(name)) return entry;
        }
        return null;
    }

    public static boolean turnOff() {
        if (kind == Kind.NONE || isOff()) return false;
        list().add(name);
        ZoomConfig.INSTANCE.save();
        return true;
    }

    public static String turnOn() {
        String entry = offEntry();
        if (entry == null) return null;
        list().remove(entry);
        ZoomConfig.INSTANCE.save();
        return entry;
    }

    private static List<String> list() {
        return kind == Kind.SERVER ? ZoomConfig.INSTANCE.disabledServers : ZoomConfig.INSTANCE.disabledWorlds;
    }

    static String host(String address) {
        if (address == null) return "";
        String host = address.trim().toLowerCase(Locale.ROOT);
        int colon = host.lastIndexOf(':');
        if (colon > 0 && host.indexOf(':') == colon) host = host.substring(0, colon);
        while (host.endsWith(".")) host = host.substring(0, host.length() - 1);
        return host;
    }
}
