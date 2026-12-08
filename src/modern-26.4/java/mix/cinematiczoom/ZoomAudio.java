package mix.cinematiczoom;

import net.minecraft.client.Minecraft;
import net.minecraft.client.resources.sounds.SimpleSoundInstance;
import net.minecraft.core.Holder;
import net.minecraft.resources.Identifier;
import net.minecraft.sounds.SoundEvent;
import net.minecraft.sounds.SoundEvents;

final class ZoomAudio {
    // The spyglass sounds under CZE's own names, which have no subtitle (assets/cinematiczoom/sounds.json).
    private static final SoundEvent ZOOM_IN = SoundEvent.createVariableRangeEvent(Identifier.parse("cinematiczoom:zoom_in"));
    private static final SoundEvent ZOOM_OUT = SoundEvent.createVariableRangeEvent(Identifier.parse("cinematiczoom:zoom_out"));

    private ZoomAudio() {
    }

    static void click(float pitch, float volume) {
        Minecraft.getInstance().getSoundManager().play(SimpleSoundInstance.forUI(SoundEvents.UI_BUTTON_CLICK, pitch, volume));
    }

    static void zoomIn() {
        Minecraft.getInstance().getSoundManager().play(SimpleSoundInstance.forUI(Holder.direct(ZOOM_IN), 1.0f, 1.0f));
    }

    static void zoomOut() {
        Minecraft.getInstance().getSoundManager().play(SimpleSoundInstance.forUI(Holder.direct(ZOOM_OUT), 1.0f, 1.0f));
    }
}
