package mix.cinematiczoom;

import com.mojang.brigadier.CommandDispatcher;
import com.mojang.brigadier.arguments.StringArgumentType;
import net.fabricmc.fabric.api.client.command.v2.ClientCommands;
import net.fabricmc.fabric.api.client.command.v2.FabricClientCommandSource;
import net.minecraft.client.Minecraft;
import net.minecraft.commands.SharedSuggestionProvider;
import net.minecraft.network.chat.Component;
import net.minecraft.world.level.storage.LevelResource;

import java.util.List;

public final class ZoomCommands {
    private ZoomCommands() {
    }

    public static void register(CommandDispatcher<FabricClientCommandSource> dispatcher) {
        dispatcher.register(ClientCommands.literal("cze")
                .executes(ctx -> status(ctx.getSource()))
                .then(ClientCommands.literal("off").executes(ctx -> off(ctx.getSource())))
                .then(ClientCommands.literal("on").executes(ctx -> on(ctx.getSource())))
                .then(ClientCommands.argument("setting", StringArgumentType.word())
                        .suggests((ctx, builder) -> SharedSuggestionProvider.suggest(ZoomSettings.names(), builder))
                        .executes(ctx -> send(ctx.getSource(), ZoomSettings.get(StringArgumentType.getString(ctx, "setting"))))
                        .then(ClientCommands.argument("value", StringArgumentType.greedyString())
                                .suggests((ctx, builder) -> SharedSuggestionProvider.suggest(
                                        ZoomSettings.values(StringArgumentType.getString(ctx, "setting")), builder))
                                .executes(ctx -> send(ctx.getSource(), ZoomSettings.set(
                                        StringArgumentType.getString(ctx, "setting"), StringArgumentType.getString(ctx, "value")))))));
    }

    public static void noteSite(Minecraft client) {
        var integrated = client.getSingleplayerServer();
        if (integrated != null) {
            var folder = integrated.getWorldPath(LevelResource.ROOT).toAbsolutePath().normalize().getFileName();
            ZoomSite.joinWorld(folder == null ? "" : folder.toString());
        } else if (client.getCurrentServer() != null) {
            ZoomSite.joinServer(client.getCurrentServer().ip);
        } else {
            ZoomSite.leave();
        }
    }

    private static int status(FabricClientCommandSource source) {
        String here = ZoomSite.name();
        if (ZoomSite.kind() == ZoomSite.Kind.NONE) source.sendFeedback(msg("status_nowhere"));
        else source.sendFeedback(ZoomSite.isOff() ? msg("status_off", here) : msg("status_on", here));
        List<String> off = new java.util.ArrayList<>(ZoomConfig.INSTANCE.disabledServers);
        off.addAll(ZoomConfig.INSTANCE.disabledWorlds);
        source.sendFeedback(off.isEmpty() ? msg("list_empty") : msg("list", String.join(", ", off)));
        return 1;
    }

    private static int off(FabricClientCommandSource source) {
        if (ZoomSite.kind() == ZoomSite.Kind.NONE) return error(source, "off", "not_in_world");
        if (ZoomSite.isOff()) return error(source, "off", "already_off", ZoomSite.name());
        ZoomSite.turnOff();
        source.sendFeedback(msg("turned_off", ZoomSite.name()));
        return 1;
    }

    private static int on(FabricClientCommandSource source) {
        if (ZoomSite.kind() == ZoomSite.Kind.NONE) return error(source, "on", "not_in_world");
        String removed = ZoomSite.turnOn();
        if (removed == null) return error(source, "on", "already_on");
        source.sendFeedback(msg("turned_on", removed));
        return 1;
    }

    private static int send(FabricClientCommandSource source, ZoomSettings.Msg message) {
        if (message.error()) return error(source, message.subject(), message.key(), message.args());
        source.sendFeedback(msg(message.key(), message.args()));
        return 1;
    }

    private static int error(FabricClientCommandSource source, String subject, String key, Object... args) {
        source.sendError(Component.translatable("cinematiczoom.command.error", subject, msg(key, args)));
        return 0;
    }

    private static Component msg(String key, Object... args) {
        return Component.translatable("cinematiczoom.command." + key, args);
    }
}
