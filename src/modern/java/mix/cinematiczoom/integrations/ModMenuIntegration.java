package mix.cinematiczoom.integrations;

import com.terraformersmc.modmenu.api.ConfigScreenFactory;
import com.terraformersmc.modmenu.api.ModMenuApi;
import me.shedaniel.clothconfig2.api.AbstractConfigListEntry;
import me.shedaniel.clothconfig2.api.ConfigBuilder;
import me.shedaniel.clothconfig2.api.ConfigCategory;
import me.shedaniel.clothconfig2.api.ConfigEntryBuilder;
import net.minecraft.network.chat.Component;
import mix.cinematiczoom.ZoomConfig;
import mix.cinematiczoom.ZoomManager;
import mix.cinematiczoom.ZoomCurve;
import mix.cinematiczoom.BarAnimationMode;
import mix.cinematiczoom.FovMode;
import mix.cinematiczoom.SpyglassZoom;

import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;

public final class ModMenuIntegration implements ModMenuApi {
    private ConfigEntryBuilder eb;

    @Override
    public ConfigScreenFactory<?> getModConfigScreenFactory() {
        return parent -> {
            ZoomConfig cfg = ZoomConfig.INSTANCE;
            cfg.clamp();

            ConfigBuilder builder = ConfigBuilder.create()
                .setParentScreen(parent)
                .setTitle(Component.translatable("cinematiczoom.config.title"))
                .setSavingRunnable(cfg::save);
            eb = builder.entryBuilder();

            ConfigCategory cinematic = builder.getOrCreateCategory(Component.translatable("cinematiczoom.config.category.cinematic"));
            cinematic.addEntry(eb.startFloatField(tr("cinematiczoom.option.cinematic_starting_zoom"), cfg.cinematicStartingZoom)
                .setMin(1f / cfg.maxZoomMultiplier).setMax(1f / cfg.minZoomMultiplier)
                .setTooltip(tr("cinematiczoom.option.cinematic_starting_zoom.tooltip"))
                .setSaveConsumer(v -> cfg.cinematicStartingZoom = v).build());
            cinematic.addEntry(eb.startFloatField(tr("cinematiczoom.option.bars_percent"), cfg.cinematicBarsPercent).setMin(0f).setMax(50f)
                .setTooltip(tr("cinematiczoom.option.bars_percent.tooltip"))
                .setSaveConsumer(v -> cfg.cinematicBarsPercent = v).build());
            cinematic.addEntry(toggle("toggle_mode", cfg.cinematicToggle, v -> cfg.cinematicToggle = v));
            cinematic.addEntry(section("while_zooming",
                toggle("hide_hud", cfg.cinematicHideHud, v -> cfg.cinematicHideHud = v),
                ZoomManager.fitsVignette() ? toggle("vignette", cfg.cinematicVignette, v -> cfg.cinematicVignette = v) : null,
                toggle("hide_crosshair", cfg.cinematicHideCrosshair, v -> cfg.cinematicHideCrosshair = v),
                toggle("hide_hands", cfg.cinematicHideHands, v -> cfg.cinematicHideHands = v),
                toggle("cinematic_cam", cfg.cinematicCamera, v -> cfg.cinematicCamera = v),
                toggle("scale_sensitivity", cfg.cinematicScaleSensitivity, v -> cfg.cinematicScaleSensitivity = v),
                toggle("remove_bobbing", cfg.cinematicRemoveBobbing, v -> cfg.cinematicRemoveBobbing = v)));
            cinematic.addEntry(section("animation",
                millis("zoom_in_ms", cfg.cinematicZoomInMs, v -> cfg.cinematicZoomInMs = v),
                millis("zoom_out_ms", cfg.cinematicZoomOutMs, v -> cfg.cinematicZoomOutMs = v),
                curve("zoom_in_curve", cfg.cinematicZoomInCurve, v -> cfg.cinematicZoomInCurve = v),
                curve("zoom_out_curve", cfg.cinematicZoomOutCurve, v -> cfg.cinematicZoomOutCurve = v)));
            cinematic.addEntry(section("bar_keys",
                toggle("arrow_keys_adjust_bars", cfg.arrowKeysAdjustBars, v -> cfg.arrowKeysAdjustBars = v),
                eb.startFloatField(tr("cinematiczoom.option.bar_adjust_step"), cfg.barAdjustStep).setMin(0.1f).setMax(10.0f)
                    .setTooltip(tr("cinematiczoom.option.bar_adjust_step.tooltip"))
                    .setSaveConsumer(v -> cfg.barAdjustStep = v).build(),
                toggle("smooth_bar_change", cfg.smoothBarChange, v -> cfg.smoothBarChange = v),
                toggle("preserve_bar_adjustment", cfg.preserveBarAdjustment, v -> cfg.preserveBarAdjustment = v)));
            cinematic.addEntry(section("targets",
                toggle("magnetize", cfg.cinematicMagnetize, v -> cfg.cinematicMagnetize = v),
                text("snap_points", cfg.cinematicSnapPoints, v -> cfg.cinematicSnapPoints = v)));

            ConfigCategory regular = builder.getOrCreateCategory(Component.translatable("cinematiczoom.config.category.regular"));
            regular.addEntry(eb.startFloatField(tr("cinematiczoom.option.regular_starting_zoom"), cfg.regularStartingZoom)
                .setMin(1f / cfg.maxZoomMultiplier).setMax(1f / cfg.minZoomMultiplier)
                .setTooltip(tr("cinematiczoom.option.regular_starting_zoom.tooltip"))
                .setSaveConsumer(v -> cfg.regularStartingZoom = v).build());
            regular.addEntry(toggle("toggle_mode", cfg.regularToggle, v -> cfg.regularToggle = v));
            regular.addEntry(section("while_zooming",
                toggle("hide_hud", cfg.regularHideHud, v -> cfg.regularHideHud = v),
                ZoomManager.fitsVignette() ? toggle("vignette", cfg.regularVignette, v -> cfg.regularVignette = v) : null,
                toggle("hide_crosshair", cfg.regularHideCrosshair, v -> cfg.regularHideCrosshair = v),
                toggle("hide_hands", cfg.regularHideHands, v -> cfg.regularHideHands = v),
                toggle("cinematic_cam", cfg.regularCinematicCamera, v -> cfg.regularCinematicCamera = v),
                toggle("scale_sensitivity", cfg.regularScaleSensitivity, v -> cfg.regularScaleSensitivity = v),
                toggle("remove_bobbing", cfg.regularRemoveBobbing, v -> cfg.regularRemoveBobbing = v)));
            regular.addEntry(section("animation",
                millis("zoom_in_ms", cfg.regularZoomInMs, v -> cfg.regularZoomInMs = v),
                millis("zoom_out_ms", cfg.regularZoomOutMs, v -> cfg.regularZoomOutMs = v),
                curve("zoom_in_curve", cfg.regularZoomInCurve, v -> cfg.regularZoomInCurve = v),
                curve("zoom_out_curve", cfg.regularZoomOutCurve, v -> cfg.regularZoomOutCurve = v)));
            regular.addEntry(section("targets",
                toggle("magnetize", cfg.regularMagnetize, v -> cfg.regularMagnetize = v),
                text("snap_points", cfg.regularSnapPoints, v -> cfg.regularSnapPoints = v)));

            ConfigCategory general = builder.getOrCreateCategory(Component.translatable("cinematiczoom.config.category.general"));
            general.addEntry(eb.startEnumSelector(tr("cinematiczoom.option.spyglass_zoom"), SpyglassZoom.class, cfg.spyglassZoom)
                .setEnumNameProvider(v -> tr("cinematiczoom.option.spyglass_zoom." + v.name().toLowerCase(java.util.Locale.ROOT)))
                .setTooltip(tr("cinematiczoom.option.spyglass_zoom.tooltip"))
                .setSaveConsumer(v -> cfg.spyglassZoom = v).build());
            general.addEntry(toggle("show_zoom_percentage", cfg.showZoomPercentage, v -> cfg.showZoomPercentage = v));
            general.addEntry(eb.startBooleanToggle(tr("cinematiczoom.option.allow_ultrawide"), cfg.allowUltrawide)
                .setTooltip(tr("cinematiczoom.option.allow_ultrawide.tooltip"))
                .setSaveConsumer(v -> { cfg.allowUltrawide = v; cfg.maxZoomMultiplier = v ? 2.0f : 1.0f; }).build());
            general.addEntry(section("wheel",
                toggle("mouse_wheel_enabled", cfg.mouseWheelEnabled, v -> cfg.mouseWheelEnabled = v),
                toggle("zoom_stacking", cfg.zoomStacking, v -> cfg.zoomStacking = v),
                toggle("discrete_scroll", cfg.discreteScroll, v -> cfg.discreteScroll = v),
                eb.startFloatField(tr("cinematiczoom.option.discrete_scroll_step"), cfg.discreteScrollStep).setMin(0.1f).setMax(5.0f)
                    .setTooltip(tr("cinematiczoom.option.discrete_scroll_step.tooltip"))
                    .setSaveConsumer(v -> cfg.discreteScrollStep = v).build(),
                eb.startBooleanToggle(Component.literal("Logarithmic wheel zoom"), cfg.logarithmicScroll).setSaveConsumer(v -> cfg.logarithmicScroll = v).build(),
                eb.startFloatField(Component.literal("Wheel sensitivity"), cfg.wheelStep).setMin(.01f).setMax(.25f).setSaveConsumer(v -> cfg.wheelStep = v).build(),
                eb.startFloatField(Component.literal("Maximum magnification"), 1f / cfg.minZoomMultiplier).setMin(1f).setMax(500f).setSaveConsumer(v -> cfg.minZoomMultiplier = 1f / v).build()));
            general.addEntry(section("sound",
                toggle("wheel_ticks", cfg.wheelTicks, v -> cfg.wheelTicks = v),
                toggle("zoom_sounds", cfg.zoomSounds, v -> cfg.zoomSounds = v),
                toggle("screenshot_sound", cfg.screenshotSound, v -> cfg.screenshotSound = v)));
            general.addEntry(section("turned_off",
                eb.startStrList(tr("cinematiczoom.option.disabled_servers"), cfg.disabledServers)
                    .setTooltip(tr("cinematiczoom.option.disabled_servers.tooltip"))
                    .setSaveConsumer(v -> cfg.disabledServers = new ArrayList<>(v)).build(),
                eb.startStrList(tr("cinematiczoom.option.disabled_worlds"), cfg.disabledWorlds)
                    .setTooltip(tr("cinematiczoom.option.disabled_worlds.tooltip"))
                    .setSaveConsumer(v -> cfg.disabledWorlds = new ArrayList<>(v)).build()));
            general.addEntry(section("advanced",
                toggle("screenshot_shutter", cfg.screenshotShutter, v -> cfg.screenshotShutter = v),
                toggle("override_hud_limiters", cfg.overrideHudFrameLimiters, v -> cfg.overrideHudFrameLimiters = v),
                eb.startEnumSelector(Component.literal("FOV calculation"), FovMode.class, cfg.fovMode).setSaveConsumer(v -> cfg.fovMode = v).build()));

            ConfigCategory aspect = builder.getOrCreateCategory(Component.literal("Aspect ratio and bars"));
            aspect.addEntry(eb.startStrField(Component.literal("Selected aspect ratio (2.39:1, 4:3, Legacy...)"), cfg.aspectRatio).setSaveConsumer(v -> cfg.aspectRatio = v).build());
            aspect.addEntry(eb.startStrList(Component.literal("Enabled profiles (ordered, custom W:H allowed)"), cfg.aspectProfiles).setSaveConsumer(v -> cfg.aspectProfiles = v).build());
            aspect.addEntry(eb.startFloatField(Component.literal("Bar opacity (0–1)"), cfg.barOpacity).setMin(0f).setMax(1f).setSaveConsumer(v -> cfg.barOpacity = v).build());
            aspect.addEntry(section("bar_animation",
                eb.startBooleanToggle(Component.literal("Allow cycling outside cinematic zoom"), cfg.globalProfileCycling).setSaveConsumer(v -> cfg.globalProfileCycling = v).build(),
                eb.startBooleanToggle(Component.literal("Animate profile changes"), cfg.animateProfileCycle).setSaveConsumer(v -> cfg.animateProfileCycle = v).build(),
                eb.startEnumSelector(Component.literal("Entry animation"), BarAnimationMode.class, cfg.barEnterMode).setSaveConsumer(v -> cfg.barEnterMode = v).build(),
                eb.startIntField(Component.literal("Entry duration (ms)"), cfg.barEnterMs).setMin(0).setMax(60000).setSaveConsumer(v -> cfg.barEnterMs = v).build(),
                eb.startEnumSelector(Component.literal("Exit animation"), BarAnimationMode.class, cfg.barExitMode).setSaveConsumer(v -> cfg.barExitMode = v).build(),
                eb.startIntField(Component.literal("Exit duration (ms)"), cfg.barExitMs).setMin(0).setMax(60000).setSaveConsumer(v -> cfg.barExitMs = v).build(),
                eb.startEnumSelector(Component.literal("Profile change animation"), BarAnimationMode.class, cfg.barSwitchMode).setSaveConsumer(v -> cfg.barSwitchMode = v).build(),
                eb.startIntField(Component.literal("Profile change duration (ms)"), cfg.barSwitchMs).setMin(0).setMax(60000).setSaveConsumer(v -> cfg.barSwitchMs = v).build()));

            return builder.build();
        };
    }

    private static Component tr(String key) {
        return Component.translatable(key);
    }

    @SuppressWarnings({"rawtypes", "unchecked"})
    private AbstractConfigListEntry section(String key, AbstractConfigListEntry... entries) {
        var sub = eb.startSubCategory(tr("cinematiczoom.config.section." + key)).setExpanded(false);
        for (AbstractConfigListEntry entry : entries) if (entry != null) sub.add(entry);
        return sub.build();
    }

    private AbstractConfigListEntry<Boolean> toggle(String key, boolean value, Consumer<Boolean> save) {
        return eb.startBooleanToggle(tr("cinematiczoom.option." + key), value)
            .setTooltip(tr("cinematiczoom.option." + key + ".tooltip")).setSaveConsumer(save).build();
    }

    private AbstractConfigListEntry<Integer> millis(String key, int value, Consumer<Integer> save) {
        return eb.startIntField(tr("cinematiczoom.option." + key), value).setMin(0).setMax(5000)
            .setTooltip(tr("cinematiczoom.option." + key + ".tooltip")).setSaveConsumer(save).build();
    }

    private AbstractConfigListEntry<ZoomCurve> curve(String key, ZoomCurve value, Consumer<ZoomCurve> save) {
        return eb.startEnumSelector(tr("cinematiczoom.option." + key), ZoomCurve.class, value)
            .setTooltip(tr("cinematiczoom.option." + key + ".tooltip")).setSaveConsumer(save).build();
    }

    private AbstractConfigListEntry<String> text(String key, String value, Consumer<String> save) {
        return eb.startStrField(tr("cinematiczoom.option." + key), value)
            .setTooltip(tr("cinematiczoom.option." + key + ".tooltip")).setSaveConsumer(save).build();
    }
}
