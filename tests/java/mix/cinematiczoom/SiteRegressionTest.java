package mix.cinematiczoom;

import java.util.List;

public final class SiteRegressionTest {
    private static int checks;

    public static void main(String[] args) {
        ZoomConfig cfg = ZoomConfig.INSTANCE;
        ZoomConfig defaults = new ZoomConfig();
        cfg.disabledServers = new java.util.ArrayList<>(List.of("Hypixel.net"));
        cfg.disabledWorlds = new java.util.ArrayList<>(List.of("My World"));

        ZoomSite.joinServer("mc.hypixel.net:25565");
        check(ZoomSite.isOff(), "subdomain with port matches");
        check(ZoomSite.turnOn().equals("Hypixel.net") && !ZoomSite.isOff(), "on removes the covering entry");
        check(ZoomSite.turnOn() == null, "on twice");
        check(ZoomSite.turnOff() && cfg.disabledServers.equals(List.of("mc.hypixel.net")), "off adds the host");
        check(!ZoomSite.turnOff(), "off twice");
        ZoomSite.joinServer("nothypixel.net");
        cfg.disabledServers = new java.util.ArrayList<>(List.of("hypixel.net"));
        check(!ZoomSite.isOff(), "suffix without a dot doesn't match");
        ZoomSite.joinWorld("my world");
        check(ZoomSite.isOff(), "world ignores case");
        ZoomSite.leave();
        check(!ZoomSite.isOff() && !ZoomSite.turnOff() && ZoomSite.turnOn() == null, "nowhere");

        check(ZoomSettings.set("zoomSpeed", "2").key().equals("unknown_setting"), "unknown setting");
        check(ZoomSettings.set("zoomsounds", "false").key().equals("value") && !cfg.zoomSounds, "boolean, any case");
        check(ZoomSettings.set("zoomSounds", "maybe").key().equals("expected_boolean") && !cfg.zoomSounds, "bad boolean changes nothing");
        check(ZoomSettings.set("zoomSounds", "default").key().equals("value") && cfg.zoomSounds == defaults.zoomSounds, "default");
        check(ZoomSettings.set("fovMode", "LEGACY").key().equals("value") && cfg.fovMode == FovMode.LEGACY, "enum");
        ZoomSettings.Msg badEnum = ZoomSettings.set("fovMode", "sideways");
        check(badEnum.key().equals("expected_one_of") && badEnum.args()[0].equals("accurate|legacy"), "enum choices");
        float before = cfg.cinematicStartingZoom;
        ZoomSettings.Msg range = ZoomSettings.set("cinematicStartingZoom", "9999");
        check(range.key().equals("out_of_range") && cfg.cinematicStartingZoom == before, "range refused");
        check(ZoomSettings.set("cinematicStartingZoom", "abc").key().equals("expected_number"), "number");
        check(ZoomSettings.set("cinematicZoomInMs", "-5").key().equals("at_least"), "lower bound only");
        check(ZoomSettings.set("cinematicZoomInMs", "1.5").key().equals("expected_integer"), "integer");
        check(ZoomSettings.set("cinematicStartingZoom", "5").args()[1].equals("5"), "shown without .0");
        ZoomSettings.Msg top = ZoomSettings.set("cinematicStartingZoom", "500");
        check(!top.error() && top.args()[1].equals("500"), "the top of the range is accepted, got " + top.key());
        check(ZoomSettings.set("aspectRatio", "banana").key().equals("invalid"), "bad aspect ratio");
        check(!ZoomSettings.names().contains("disabledServers") && !ZoomSettings.names().contains("configVersion"), "hidden");
        check(ZoomSettings.values("zoomSounds").equals(List.of("true", "false", "default")), "boolean suggestions");
        check(ZoomSettings.get("zoomSounds").key().equals("value_default"), "get");

        System.out.println("Site checks passed: " + checks);
    }

    private static void check(boolean pass, String message) {
        checks++;
        if (!pass) throw new AssertionError(message);
    }
}
