package mix.cinematiczoom;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;

public final class ZoomSettings {
    public record Msg(boolean error, String subject, String key, Object... args) {
        static Msg ok(String key, Object... args) { return new Msg(false, "", key, args); }
        static Msg error(String subject, String key, Object... args) { return new Msg(true, subject, key, args); }
    }

    private static final Set<String> HIDDEN = Set.of("configVersion", "maxZoomMultiplier", "disabledServers", "disabledWorlds");

    private ZoomSettings() {
    }

    public static List<String> names() {
        List<String> names = new ArrayList<>();
        for (Field field : fields()) names.add(field.getName());
        return names;
    }

    public static List<String> values(String name) {
        Field field = field(name);
        if (field == null) return List.of();
        List<String> values = new ArrayList<>();
        if (field.getType() == boolean.class) values.addAll(List.of("true", "false"));
        else if (field.getType().isEnum()) for (Object constant : field.getType().getEnumConstants()) values.add(show(constant));
        else values.add(show(read(field, ZoomConfig.INSTANCE)));
        values.add("default");
        return values;
    }

    public static Msg get(String name) {
        Field field = field(name);
        if (field == null) return Msg.error(name, "unknown_setting");
        return Msg.ok("value_default", field.getName(), show(read(field, ZoomConfig.INSTANCE)), show(read(field, new ZoomConfig())));
    }

    public static Msg set(String name, String raw) {
        Field field = field(name);
        if (field == null) return Msg.error(name, "unknown_setting");
        String text = raw == null ? "" : raw.trim();
        Object value;
        if (text.equalsIgnoreCase("default")) value = read(field, new ZoomConfig());
        else {
            Class<?> type = field.getType();
            if (type == boolean.class) {
                if (text.equalsIgnoreCase("true")) value = true;
                else if (text.equalsIgnoreCase("false")) value = false;
                else return Msg.error(field.getName(), "expected_boolean", text);
            } else if (type == int.class) {
                try { value = Integer.parseInt(text); }
                catch (NumberFormatException invalid) { return Msg.error(field.getName(), "expected_integer", text); }
            } else if (type == float.class) {
                try { value = Float.parseFloat(text); }
                catch (NumberFormatException invalid) { return Msg.error(field.getName(), "expected_number", text); }
                if (!Float.isFinite((Float) value)) return Msg.error(field.getName(), "expected_number", text);
            } else if (type.isEnum()) {
                value = null;
                for (Object constant : type.getEnumConstants()) if (((Enum<?>) constant).name().equalsIgnoreCase(text)) value = constant;
                if (value == null) return Msg.error(field.getName(), "expected_one_of", String.join("|", values(name).subList(0, type.getEnumConstants().length)), text);
            } else if (type == List.class) {
                value = new ArrayList<>(Arrays.stream(text.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList());
            } else value = text;
        }
        if (value instanceof Number) {
            ZoomConfig probe = ZoomConfig.INSTANCE.copy();
            write(field, probe, value);
            probe.clamp();
            Object clamped = read(field, probe);
            boolean same = value instanceof Float f && clamped instanceof Float c ? Math.abs(c - f) <= 1e-4f * Math.max(1f, Math.abs(f)) : Objects.equals(clamped, value);
            if (!same) {
                Object low = bound(field, true), high = bound(field, false);
                return Objects.equals(high, huge(field)) ? Msg.error(field.getName(), "at_least", show(low))
                        : Msg.error(field.getName(), "out_of_range", show(low), show(high));
            }
        } else if (value instanceof String) {
            ZoomConfig probe = ZoomConfig.INSTANCE.copy();
            write(field, probe, value);
            probe.clamp();
            if (!Objects.equals(read(field, probe), value)) return Msg.error(field.getName(), "invalid", text);
        }
        write(field, ZoomConfig.INSTANCE, value);
        ZoomConfig.INSTANCE.clamp();
        ZoomConfig.INSTANCE.save();
        return Msg.ok("value", field.getName(), show(read(field, ZoomConfig.INSTANCE)));
    }

    private static Object bound(Field field, boolean low) {
        ZoomConfig probe = ZoomConfig.INSTANCE.copy();
        write(field, probe, low ? negate(huge(field)) : huge(field));
        probe.clamp();
        return read(field, probe);
    }

    private static Object huge(Field field) { return field.getType() == int.class ? (Object) Integer.MAX_VALUE : (Object) 1e9f; }

    private static Object negate(Object value) { return value instanceof Integer i ? (Object) (-i) : (Object) (-(Float) value); }

    static String show(Object value) {
        if (value instanceof Float f) {
            float rounded = Math.round(f * 1000) / 1000f;
            if (rounded == Math.rint(rounded) && Math.abs(rounded) < 1e7) return Integer.toString(Math.round(rounded));
            return Float.toString(rounded);
        }
        if (value instanceof Enum<?> e) return e.name().toLowerCase(Locale.ROOT);
        if (value instanceof List<?> list) return list.isEmpty() ? "\"\"" : String.join(",", list.stream().map(String::valueOf).toList());
        if (value instanceof String s && s.isEmpty()) return "\"\"";
        return String.valueOf(value);
    }

    private static List<Field> fields() {
        List<Field> fields = new ArrayList<>();
        for (Field field : ZoomConfig.class.getFields()) {
            if (!Modifier.isStatic(field.getModifiers()) && !HIDDEN.contains(field.getName())) fields.add(field);
        }
        return fields;
    }

    private static Field field(String name) {
        for (Field field : fields()) if (field.getName().equalsIgnoreCase(name)) return field;
        return null;
    }

    private static Object read(Field field, ZoomConfig config) {
        try { return field.get(config); }
        catch (IllegalAccessException impossible) { throw new IllegalStateException(impossible); }
    }

    private static void write(Field field, ZoomConfig config, Object value) {
        try { field.set(config, value); }
        catch (IllegalAccessException impossible) { throw new IllegalStateException(impossible); }
    }
}
