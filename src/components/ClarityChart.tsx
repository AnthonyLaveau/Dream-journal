// Courbe de clarté moyenne par jour, avec sélection d’un point.
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop, Text as SvgText } from "react-native-svg";

import { Panel, sharedStyles, AppButton } from "@/components/JournalUI";
import type { DreamStatistics } from "@/data/dream-repository";
import { useTheme } from "@/hooks/use-theme";

const shortDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
const score = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
const axes = [5, 4, 3, 2, 1];
const minX = 29;
const maxX = 327;
const topY = 13;
const stepY = 23;
const bottomY = topY + 4 * stepY;
const plotEntering = FadeIn.duration(340);
const plotExiting = FadeOut.duration(240);

/** Place les jours sur une échelle temporelle et relie les moyennes par une courbe. */
function plotDays(days: DreamStatistics["days"]) {
  const first = Date.parse(days[0].date);
  const duration = Date.parse(days[days.length - 1].date) - first;
  return days.map((day) => ({
    ...day,
    x: duration ? minX + (Date.parse(day.date) - first) / duration * (maxX - minX) : (minX + maxX) / 2,
    y: bottomY - (day.clarity - 1) * stepY,
  }));
}

export function ClarityChart({ days }: { days: DreamStatistics["days"] }) {
  const theme = useTheme();
  const [selectedDate, setSelectedDate] = useState<string>();
  const points = plotDays(days);
  const selection = points.findIndex((point) => point.date === selectedDate);
  const active = selection === -1 ? points.length - 1 : selection;
  const point = points[active];
  const first = points[0];
  const last = points[points.length - 1];
  const commands = points.slice(1).map((current, i) => {
    const previous = points[i];
    const midpoint = (previous.x + current.x) / 2;
    return `C ${midpoint} ${previous.y}, ${midpoint} ${current.y}, ${current.x} ${current.y}`;
  });
  const path = `M ${first.x} ${first.y} ${commands.join(" ")}`;
  const dots = points.length > 35 ? points.filter((_, i) => i % Math.ceil(points.length / 30) === 0) : points;

  return (
    <Panel>
      <View style={styles.heading}>
        <View style={styles.labels}>
          <Text accessibilityRole="header" style={[sharedStyles.sectionTitle, { color: theme.text }]}>Évolution de la clarté</Text>
          <Text accessibilityLiveRegion="polite" style={[sharedStyles.mono, { color: theme.textSecondary }]}>
            {shortDate.format(new Date(point.date))} · {score.format(point.clarity)} / 5
          </Text>
        </View>
        {points.length > 1 && (
          <View style={sharedStyles.wrap}>
            <AppButton label="Jour précédent" icon="chevron-left" iconOnly disabled={active === 0} onPress={() => setSelectedDate(points[active - 1].date)} />
            <AppButton label="Jour suivant" icon="chevron-right" iconOnly disabled={active === points.length - 1} onPress={() => setSelectedDate(points[active + 1].date)} />
          </View>
        )}
      </View>
      <View style={styles.chart}>
        {/* La grille reste en place pendant le fondu entre les séries. */}
        <Svg width="100%" height="100%" viewBox="0 0 345 133">
          {axes.map((label, i) => (
            <Line key={label} x1={minX} x2={maxX} y1={topY + i * stepY} y2={topY + i * stepY} stroke={theme.line} strokeWidth={1} strokeDasharray="3 4" />
          ))}
          {axes.map((label, i) => (
            <SvgText key={label} x={12} y={topY + i * stepY + 4} fill={theme.textSecondary} fontSize={10}>{String(label)}</SvgText>
          ))}
          <SvgText x={minX} y={128} fill={theme.textSecondary} fontSize={10}>{shortDate.format(new Date(first.date))}</SvgText>
          {last !== first && (
            <SvgText x={maxX} y={128} textAnchor="end" fill={theme.textSecondary} fontSize={10}>{shortDate.format(new Date(last.date))}</SvgText>
          )}
        </Svg>
        <Animated.View key={path} entering={plotEntering} exiting={plotExiting} pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Svg width="100%" height="100%" viewBox="0 0 345 133" aria-hidden>
            <Defs>
              <LinearGradient id="clarityArea" x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop offset="0" stopColor={theme.accent} stopOpacity={0.29} />
                <Stop offset="1" stopColor={theme.accent} stopOpacity={0.02} />
              </LinearGradient>
            </Defs>
            {points.length > 1 && (
              <>
                <Path d={`${path} L ${last.x} ${bottomY} L ${first.x} ${bottomY} Z`} fill="url(#clarityArea)" />
                <Path d={path} fill="none" stroke={theme.accent} strokeWidth={2.2} />
              </>
            )}
            {dots.map((day) => <Circle key={day.date} cx={day.x} cy={day.y} r={3} fill={theme.accent} />)}
            <Circle cx={point.x} cy={point.y} r={5} fill={theme.accent} stroke={theme.panel} strokeWidth={1.6} />
          </Svg>
        </Animated.View>
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 6 },
  labels: { flex: 1, gap: 3 },
  chart: { width: "100%", aspectRatio: 2.45, maxHeight: 220 },
});
