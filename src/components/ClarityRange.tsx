// Jauge de clarté à deux poignées, utilisable au toucher et au clavier.
import { useRef } from "react";
import { StyleSheet, Text, View, type GestureResponderEvent } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { sharedStyles } from "@/components/JournalUI";
import { useTheme } from "@/hooks/use-theme";

const levels = [1, 2, 3, 4, 5];
const thumbSize = 22;
const thumbRadius = thumbSize / 2;

type Bound = "min" | "max";

type Drag = {
  origin: number;
  start: number;
  bound?: Bound;
  lastLevel?: number;
};

type Props = {
  min: number;
  max: number;
  onChange: (min: number, max: number) => void;
};

export function ClarityRange({ min, max, onChange }: Props) {
  const theme = useTheme();
  const width = useRef(0);
  const drag = useRef<Drag>(undefined);
  const minColor = theme.scheme === "dark" ? "#B8C3FF" : "#4D60C8";
  const maxColor = theme.scheme === "dark" ? "#F1BF5F" : "#E5A93B";
  const thumbBorder = theme.scheme === "dark" ? "#151726" : "#FFFFFF";

  function changeBound(bound: Bound, value: number) {
    const level = Math.max(1, Math.min(5, value));
    const nextMin = bound === "min" ? level : Math.min(min, level);
    const nextMax = bound === "max" ? level : Math.max(max, level);
    if (nextMin !== min || nextMax !== max) onChange(nextMin, nextMax);
  }

  function positionToLevel(x: number) {
    return 1 + 4 * (x - thumbRadius) / Math.max(1, width.current - thumbSize);
  }

  function startDrag({ nativeEvent }: GestureResponderEvent) {
    const x = nativeEvent.locationX;
    const position = positionToLevel(x);
    const nearSharedThumb = min === max && Math.abs(position - min) < 0.25;
    const bound = nearSharedThumb ? undefined : position <= (min + max) / 2 ? "min" : "max";
    const level = Math.round(position);
    drag.current = { origin: nativeEvent.pageX - x, start: nativeEvent.pageX, bound, lastLevel: level };
    if (bound) changeBound(bound, level);
  }

  function moveDrag({ nativeEvent }: GestureResponderEvent) {
    const current = drag.current;
    if (!current) return;
    if (!current.bound) {
      const distance = nativeEvent.pageX - current.start;
      if (Math.abs(distance) < 3) return;
      current.bound = distance < 0 ? "min" : "max";
    }
    const level = Math.max(1, Math.min(5, Math.round(positionToLevel(nativeEvent.pageX - current.origin))));
    if (level !== current.lastLevel) {
      current.lastLevel = level;
      changeBound(current.bound, level);
    }
  }

  return (
    <View style={styles.group}>
      <View style={styles.row}>
        <Text style={[sharedStyles.label, { color: theme.text }]}>Clarté</Text>
        <Text style={[sharedStyles.mono, { color: theme.accent }]}>{min}/5 – {max}/5</Text>
      </View>
      <View
        onLayout={({ nativeEvent }) => { width.current = nativeEvent.layout.width; }}
        onStartShouldSetResponder={() => true}
        onResponderGrant={startDrag}
        onResponderMove={moveDrag}
        onResponderRelease={() => { drag.current = undefined; }}
        onResponderTerminate={() => { drag.current = undefined; }}
        onResponderTerminationRequest={() => false}
        style={styles.gauge}
      >
        <View pointerEvents="none" style={[styles.track, { backgroundColor: theme.backgroundSelected }]}>
          <View style={[styles.fill, { left: `${(min - 1) * 25}%`, right: `${(5 - max) * 25}%` }]}>
            <Svg width="100%" height="100%" aria-hidden>
              <Defs>
                <LinearGradient id="clarity-range" x1="0%" y1="0%" x2="100%" y2="0%">
                  <Stop offset="0" stopColor={minColor} />
                  <Stop offset="1" stopColor={maxColor} />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height="100%" fill="url(#clarity-range)" />
            </Svg>
          </View>
        </View>
        <View pointerEvents="none" style={styles.thumbs}>
          {(["min", "max"] as const).map((bound) => {
            const minimum = bound === "min";
            const level = minimum ? min : max;
            return (
              <View
                key={bound}
                accessible
                accessibilityRole="adjustable"
                accessibilityLabel={minimum ? "Clarté minimum" : "Clarté maximum"}
                aria-valuemin={1}
                aria-valuemax={5}
                aria-valuenow={level}
                aria-valuetext={`${level} sur 5`}
                accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
                onAccessibilityAction={({ nativeEvent }) =>
                  changeBound(bound, level + (nativeEvent.actionName === "increment" ? 1 : -1))
                }
                tabIndex={0}
                onKeyDown={(event) => {
                  const { key } = event.nativeEvent;
                  if (key === "ArrowRight" || key === "ArrowUp") changeBound(bound, level + 1);
                  else if (key === "ArrowLeft" || key === "ArrowDown") changeBound(bound, level - 1);
                  else if (key === "Home") changeBound(bound, 1);
                  else if (key === "End") changeBound(bound, 5);
                  else return;
                  event.preventDefault();
                }}
                style={[
                  styles.thumb,
                  { left: `${(level - 1) * 25}%`, backgroundColor: minimum ? minColor : maxColor, borderColor: thumbBorder },
                ]}
              />
            );
          })}
        </View>
      </View>
      <View aria-hidden style={[styles.row, styles.ticks]}>
        {levels.map((level) => <Text key={level} style={[sharedStyles.mono, { color: theme.textSecondary, fontSize: 11 }]}>{level}</Text>)}
      </View>
      <View style={styles.row}>
        <Text style={[sharedStyles.mono, { color: theme.textSecondary }]}>Min : <Text style={{ color: theme.accent }}>{min}</Text>/5</Text>
        <Text style={[sharedStyles.mono, { color: theme.textSecondary }]}>Max : <Text style={{ color: theme.gold }}>{max}</Text>/5</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 7 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 6 },
  gauge: { height: 34, justifyContent: "center", touchAction: "none" },
  track: { height: 10, marginHorizontal: thumbRadius, borderRadius: 5 },
  fill: { position: "absolute", top: 0, bottom: 0, borderRadius: 5, overflow: "hidden" },
  thumbs: { position: "absolute", top: 0, bottom: 0, left: thumbRadius, right: thumbRadius, justifyContent: "center" },
  thumb: { position: "absolute", marginLeft: -thumbRadius, width: thumbSize, height: thumbSize, borderRadius: thumbRadius, borderWidth: 2.5, boxShadow: "0 2px 6px #00000045" },
  ticks: { marginHorizontal: 7 },
});
