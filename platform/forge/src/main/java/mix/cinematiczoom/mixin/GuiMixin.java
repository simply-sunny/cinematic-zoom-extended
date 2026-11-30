package mix.cinematiczoom.mixin;
import mix.cinematiczoom.ZoomManager;
import net.minecraft.client.gui.Gui;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.DeltaTracker;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
@Mixin(Gui.class)
public class GuiMixin {
    @Inject(method="renderCrosshair",at=@At("HEAD"),cancellable=true)
    private void cinematiczoom$crosshair(CallbackInfo ci) {if(ZoomManager.shouldHideCrosshair()) ci.cancel();}
    @Inject(method={"renderHotbarAndDecorations","renderEffects","renderDebugOverlay","renderBossOverlay","renderScoreboardSidebar"},at=@At("HEAD"),cancellable=true)
    private void cinematiczoom$hud(CallbackInfo ci) {if(ZoomManager.shouldHideHud()) ci.cancel();}
    // Forge 26.2 and later draw the HUD as layers that check isHidden, like F1.
    @Inject(method="isHidden",at=@At("HEAD"),cancellable=true,require=0)
    private void cinematiczoom$hidden(CallbackInfoReturnable<Boolean> cir) {if(ZoomManager.shouldHideHud()) cir.setReturnValue(true);}
}
