// Éléments visuels partagés par les écrans du journal.
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import type { ComponentProps, ReactNode } from "react";
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";

import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import type { DreamType } from "@/types/dream";

export type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

const typePaths: Record<DreamType, string> = {
  ordinaire: "M19.5 6.5a8.5 8.5 0 1 0 6 14.5 7 7 0 0 1-6-14.5Z M9 24.5h12.5a3.5 3.5 0 0 0 .5-6.96A4.5 4.5 0 0 0 13.5 16a3.8 3.8 0 0 0-4.5 3.7A2.6 2.6 0 0 0 9 24.5Z",
  lucide: "M3.5 16S8 8.5 16 8.5 28.5 16 28.5 16 24 23.5 16 23.5 3.5 16 3.5 16Z M16 12l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8L12 16l2.8-1.2Z",
  recurrent: "M24 11.5A9.5 9.5 0 0 0 7.5 10 M21 11.5h3.5V8 M8 20.5A9.5 9.5 0 0 0 24.5 22 M11 20.5H7.5V24 M18 16a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  cauchemar: "M9.5 20.5H8a4 4 0 0 1-.4-7.98A5.5 5.5 0 0 1 18.2 10a4.5 4.5 0 0 1 6.3 4.1 3.5 3.5 0 0 1-1 6.4H21 M16.5 14.5L13 20.5h4l-2 6 4.5-6.5h-4l1-5.5Z",
};

export function DreamIcon({ type, color, size = 17 }: { type: DreamType; color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <Path d={typePaths[type]} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function PageHeading({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={styles.heading}>
      <View style={styles.headingText}>
        <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>{title}</Text>
        {subtitle ? <Text accessibilityLiveRegion="polite" style={{ color: theme.textSecondary, fontFamily: Fonts.mono, fontSize: 12 }}>{subtitle}</Text> : null}
      </View>
      {action}
    </View>
  );
}

export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const theme = useTheme();
  return <View style={[styles.panel, { backgroundColor: theme.surface, borderColor: theme.border }, style]}>{children}</View>;
}

export function AppButton({
  label, icon, variant = "glass", onPress, disabled = false, iconOnly = false, style,
}: {
  label: string;
  icon?: IconName;
  variant?: "glass" | "primary";
  onPress: () => void;
  disabled?: boolean;
  iconOnly?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();
  const primary = variant === "primary";
  const color = primary ? theme.onPrimary : theme.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        sharedStyles.button,
        iconOnly && styles.iconOnly,
        { backgroundColor: primary ? theme.primary : theme.surface, borderColor: primary ? theme.primary : theme.border },
        style,
        { opacity: disabled ? 0.45 : pressed ? 0.75 : 1 },
      ]}
    >
      {icon && <MaterialCommunityIcons name={icon} color={color} size={19} />}
      {!iconOnly && <Text style={[sharedStyles.buttonLabel, { color }]}>{label}</Text>}
    </Pressable>
  );
}

export function Chip({
  label, selected = false, type, onPress, onRemove,
}: {
  label: string;
  selected?: boolean;
  type?: DreamType;
  onPress?: () => void;
  onRemove?: () => void;
}) {
  const theme = useTheme();
  const background = selected ? theme.primary : type ? theme.types[type][0] : theme.backgroundElement;
  const color = selected ? theme.onPrimary : type ? theme.types[type][1] : theme.textSecondary;
  const action = onRemove ?? onPress;
  const body = (
    <>
      {type && <DreamIcon type={type} color={color} />}
      <Text style={{ color, fontFamily: Fonts.bold, fontSize: 13 }}>{label}</Text>
      {onRemove && <MaterialCommunityIcons name="close" color={color} size={15} />}
    </>
  );
  const style = [styles.chip, { backgroundColor: background }, action && styles.actionChip];
  return action ? (
    <Pressable
      onPress={action}
      accessibilityRole="button"
      accessibilityLabel={onRemove ? `Retirer le filtre ${label}` : label}
      accessibilityState={onPress ? { selected } : undefined}
      style={({ pressed }) => [...style, { opacity: pressed ? 0.75 : 1 }]}
    >
      {body}
    </Pressable>
  ) : (
    <View style={style}>{body}</View>
  );
}

export const sharedStyles = StyleSheet.create({
  wrap: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 7 },
  sectionTitle: { fontFamily: Fonts.display, fontSize: 23, lineHeight: 28 },
  label: { fontFamily: Fonts.bold, fontSize: 14 },
  body: { fontFamily: Fonts.body, fontSize: 15, lineHeight: 22 },
  mono: { fontFamily: Fonts.mono, fontSize: 12 },
  button: { minHeight: 44, paddingHorizontal: 14, paddingVertical: 8, flexDirection: "row", gap: 7, alignItems: "center", justifyContent: "center", borderRadius: 24, borderWidth: 1 },
  buttonLabel: { flexShrink: 1, textAlign: "center", fontFamily: Fonts.bold, fontSize: 14 },
});

const styles = StyleSheet.create({
  heading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 },
  headingText: { flexGrow: 1, flexShrink: 1, gap: 2 },
  title: { fontFamily: Fonts.display, fontSize: 35, lineHeight: 42, letterSpacing: -0.5 },
  panel: { padding: 16, gap: 12, borderWidth: 1, borderRadius: 20 },
  iconOnly: { width: 44, paddingHorizontal: 0 },
  chip: { minHeight: 26, minWidth: 0, maxWidth: "100%", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 18, flexDirection: "row", gap: 5, alignItems: "center" },
  actionChip: { minHeight: 40, paddingVertical: 5 },
});
