// Onglet Statistiques connecté aux rêves enregistrés dans SQLite.
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router, useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedProps, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Circle, G, type CircleProps } from "react-native-svg";

import { ClarityChart } from "@/components/ClarityChart";
import { Screen } from "@/components/Screen";
import { Chip, DreamIcon, PageHeading, Panel, AppButton, sharedStyles } from "@/components/JournalUI";
import { Fonts } from "@/constants/theme";
import { getDreamStatistics, type DreamStatistics, type StatisticsPeriod } from "@/data/dream-repository";
import { useTheme } from "@/hooks/use-theme";
import { DREAM_TYPES, DREAM_TYPE_LABELS, TONES, TONE_LABELS } from "@/types/dream";

const PERIODS: { key: StatisticsPeriod; label: string; caption: string }[] = [
  { key: 30, label: "30 j", caption: "30 derniers jours" },
  { key: 60, label: "60 j", caption: "60 derniers jours" },
  { key: "all", label: "Tout", caption: "Toutes les entrées" },
];
const score = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const monthName = new Intl.DateTimeFormat("fr-FR", { month: "short", year: "numeric", timeZone: "UTC" });
const radius = 43;
const circumference = 2 * Math.PI * radius;
const chartTiming = { duration: 380 };
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function percent(count: number, total: number) {
  return total ? Math.round(count / total * 100) : 0;
}

/** Regroupe les compteurs quotidiens par mois pour afficher la part de rêves lucides. */
function groupMonths(days: DreamStatistics["days"]) {
  const months = new Map<string, { count: number; lucid: number }>();
  for (const day of days) {
    const key = day.date.slice(0, 7);
    const previous = months.get(key) ?? { count: 0, lucid: 0 };
    months.set(key, { count: previous.count + day.count, lucid: previous.lucid + day.lucidCount });
  }
  return [...months.entries()];
}

function Bar({ value, color }: { value: number; color: string }) {
  const theme = useTheme();
  const width = useSharedValue(0);
  useEffect(() => {
    width.set(withTiming(value, chartTiming));
  }, [value, width]);
  const motion = useAnimatedStyle(() => ({ width: `${width.get()}%` as const }));

  return (
    <View style={[styles.track, { backgroundColor: theme.line }]}>
      <Animated.View style={[styles.bar, { backgroundColor: color }, motion]} />
    </View>
  );
}

function RingSegment({ length, offset, color }: { length: number; offset: number; color: string }) {
  const start = useSharedValue(0);
  const size = useSharedValue(0);
  useEffect(() => {
    start.set(withTiming(offset, chartTiming));
    size.set(withTiming(length, chartTiming));
  }, [length, offset, size, start]);
  const stroke = useAnimatedProps<CircleProps>(() => ({
    strokeDashoffset: -start.get(),
    strokeDasharray: [size.get(), circumference],
  }));
  return <AnimatedCircle cx={55} cy={55} r={radius} fill="none" stroke={color} strokeWidth={12} animatedProps={stroke} />;
}

function TypeChart({ stats }: { stats: DreamStatistics }) {
  const theme = useTheme();
  const counts = new Map(stats.types.map(({ value, count }) => [value, count]));
  const distribution = DREAM_TYPES.map((type) => ({ type, count: counts.get(type) ?? 0 }));
  const arcs = distribution.map(({ type, count }, index, values) => ({
    type,
    length: count / stats.total * circumference,
    offset: values.slice(0, index).reduce((sum, item) => sum + item.count, 0) / stats.total * circumference,
  }));

  return (
    <Panel style={styles.column}>
      <Text accessibilityRole="header" style={[sharedStyles.sectionTitle, { color: theme.text }]}>Types de rêves</Text>
      <View style={styles.donutRow}>
        <View style={styles.donut}>
          <Svg width={114} height={114} viewBox="0 0 110 110" aria-hidden>
            <Circle cx={55} cy={55} r={radius} stroke={theme.line} strokeWidth={12} fill="none" />
            <G transform="rotate(-90 55 55)">
              {arcs.map(({ type, length, offset }) => (
                <RingSegment key={type} length={length} offset={offset} color={theme.types[type][2]} />
              ))}
            </G>
          </Svg>
          <View style={styles.donutLabel} pointerEvents="none">
            <Text style={[styles.metric, { color: theme.text }]}>{stats.total}</Text>
            <Text style={[sharedStyles.mono, { color: theme.textSecondary }]}>{stats.total === 1 ? "rêve" : "rêves"}</Text>
          </View>
        </View>
        <View style={styles.legend}>
          {distribution.map(({ type, count }) => (
            <View key={type} style={styles.between}>
              <View style={styles.legendLabel}>
                <DreamIcon type={type} color={theme.types[type][1]} />
                <Text style={[sharedStyles.label, { color: theme.text }]}>{DREAM_TYPE_LABELS[type]}</Text>
              </View>
              <Text style={[sharedStyles.mono, { color: theme.textSecondary }]}>{count} · {percent(count, stats.total)} %</Text>
            </View>
          ))}
        </View>
      </View>
    </Panel>
  );
}

function StatisticsContent({ stats }: { stats: DreamStatistics }) {
  const theme = useTheme();
  const maximumTagCount = stats.tags[0]?.count ?? 1;
  const tones = new Map(stats.tones.map(({ value, count }) => [value, count]));
  const metrics = [
    { label: "Rêves", value: String(stats.total), color: theme.accent },
    { label: "Clarté moy.", value: stats.averageClarity === null ? "—" : `${score.format(stats.averageClarity)}/5`, color: theme.gold },
    { label: "Lucides", value: `${percent(stats.lucidCount, stats.total)} %`, color: theme.purple },
  ];
  return (
    <>
      <View style={styles.metrics}>
        {metrics.map((metric) => (
          <Panel key={metric.label} style={styles.metricCard}>
            <Text style={[styles.metric, { color: metric.color }]}>{metric.value}</Text>
            <Text style={[sharedStyles.label, { color: theme.textSecondary }]}>{metric.label}</Text>
          </Panel>
        ))}
      </View>
      {stats.total === 0 ? (
        <Panel style={styles.center}>
          <MaterialCommunityIcons name="chart-timeline-variant" size={34} color={theme.accent} />
          <Text style={[sharedStyles.body, { color: theme.textSecondary, textAlign: "center" }]}>Aucun rêve enregistré sur cette période.</Text>
          <AppButton label="Nouveau rêve" icon="plus" onPress={() => router.navigate("/")} />
        </Panel>
      ) : (
        <>
          <ClarityChart days={stats.days} />
          <View style={styles.grid}>
            <TypeChart stats={stats} />
            <Panel style={styles.column}>
              <Text accessibilityRole="header" style={[sharedStyles.sectionTitle, { color: theme.text }]}>Tags les plus fréquents</Text>
              {stats.tags.length === 0 && <Text style={[sharedStyles.body, { color: theme.textSecondary }]}>Aucun tag sur cette période.</Text>}
              {stats.tags.map((tag) => (
                <Pressable
                  key={tag.id}
                  accessibilityRole="button"
                  accessibilityLabel={`#${tag.label}, ${tag.count} rêve${tag.count === 1 ? "" : "s"}`}
                  accessibilityHint="Ouvre le Journal filtré par ce tag"
                  onPress={() => router.navigate({ pathname: "/journal", params: { tagId: tag.id } })}
                  style={({ pressed }) => [styles.barRow, { opacity: pressed ? 0.62 : 1 }]}
                >
                  <View style={styles.between}>
                    <Text style={[sharedStyles.label, styles.tag, { color: theme.accent }]}>#{tag.label}</Text>
                    <Text style={[sharedStyles.mono, { color: theme.textSecondary }]}>{tag.count}</Text>
                  </View>
                  <Bar value={percent(tag.count, maximumTagCount)} color={theme.accent} />
                </Pressable>
              ))}
            </Panel>
          </View>
          <View style={styles.grid}>
            <Panel style={styles.column}>
              <Text accessibilityRole="header" style={[sharedStyles.sectionTitle, { color: theme.text }]}>Tonalité des rêves</Text>
              {TONES.map((tone) => {
                const count = tones.get(tone) ?? 0;
                const color = tone === "positive" ? theme.accent : tone === "neutre" ? theme.purple : theme.error;
                return (
                  <View key={tone} style={styles.barRow}>
                    <View style={styles.between}>
                      <Text style={[sharedStyles.label, { color: theme.text }]}>{TONE_LABELS[tone]}</Text>
                      <Text style={[sharedStyles.mono, { color: theme.textSecondary }]}>{count} · {percent(count, stats.total)} %</Text>
                    </View>
                    <Bar value={percent(count, stats.total)} color={color} />
                  </View>
                );
              })}
            </Panel>
            <Panel style={styles.column}>
              <Text accessibilityRole="header" style={[sharedStyles.sectionTitle, { color: theme.text }]}>Rêves lucides par mois</Text>
              {groupMonths(stats.days).map(([month, { count, lucid }]) => (
                <View key={month} style={styles.barRow}>
                  <View style={styles.between}>
                    <Text style={[sharedStyles.label, { color: theme.text }]}>{monthName.format(new Date(`${month}-01`))}</Text>
                    <Text style={[sharedStyles.mono, { color: theme.textSecondary }]}>{lucid}/{count} · {percent(lucid, count)} %</Text>
                  </View>
                  <Bar value={percent(lucid, count)} color={theme.gold} />
                </View>
              ))}
            </Panel>
          </View>
        </>
      )}
    </>
  );
}

export default function StatisticsScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [period, setPeriod] = useState<StatisticsPeriod>(60);
  const [refresh, setRefresh] = useState(0);
  const [display, setDisplay] = useState<{ period: StatisticsPeriod; data: DreamStatistics }>();
  const [failure, setFailure] = useState<{ period: StatisticsPeriod; refresh: number }>();
  const failed = failure?.period === period && failure.refresh === refresh;

  useFocusEffect(useCallback(() => {
    let active = true;
    getDreamStatistics(db, period).then(
      (data) => {
        if (!active) return;
        setDisplay({ period, data });
        setFailure(undefined);
      },
      (error) => {
        if (!active) return;
        console.error(error);
        setFailure({ period, refresh });
      },
    );
    return () => { active = false; };
  }, [db, period, refresh]));

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <PageHeading
          title="Statistiques"
          subtitle={PERIODS.find((option) => option.key === (display?.period ?? period))?.caption}
          action={
            <View style={[styles.periods, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              {PERIODS.map((option) => <Chip key={option.key} label={option.label} selected={option.key === period} onPress={() => setPeriod(option.key)} />)}
            </View>
          }
        />
        {display && <StatisticsContent stats={display.data} />}
        {!display && !failed && (
          <ActivityIndicator style={styles.loading} accessibilityLabel="Chargement des statistiques" color={theme.accent} />
        )}
        {failed && (
          <Panel style={styles.center}>
            <Text accessibilityRole="alert" style={[sharedStyles.body, { color: theme.error }]}>Impossible de charger cette période.</Text>
            <AppButton label="Réessayer" icon="restart" onPress={() => setRefresh((value) => value + 1)} />
          </Panel>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingTop: 8, paddingBottom: 28, gap: 14 },
  periods: { flexDirection: "row", flexWrap: "wrap", padding: 3, gap: 3, borderWidth: 1, borderRadius: 24 },
  metrics: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  metricCard: { flexGrow: 1, flexBasis: 86, minWidth: 0, borderRadius: 16, padding: 10, gap: 3 },
  metric: { fontFamily: Fonts.mono, fontSize: 21, lineHeight: 27 },
  grid: { flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start", gap: 14 },
  column: { flexGrow: 1, flexBasis: 295, maxWidth: "100%" },
  center: { alignItems: "center", paddingVertical: 28 },
  loading: { margin: 28 },
  donutRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 12 },
  donut: { width: 114, height: 114 },
  donutLabel: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  legend: { flexGrow: 1, flexBasis: 144, gap: 6 },
  legendLabel: { flexDirection: "row", alignItems: "center", gap: 4 },
  between: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 4 },
  barRow: { minHeight: 34, justifyContent: "center", gap: 6 },
  tag: { flex: 1 },
  track: { height: 7, borderRadius: 4, overflow: "hidden" },
  bar: { height: 7, borderRadius: 4 },
});
