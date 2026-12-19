// Le ciel reprend les positions, les couleurs et les rythmes des maquettes Stitch.
import { useIsFocused } from "expo-router";
import { useCallback, useEffect, useId, useState } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import Animated, {
  useAnimatedStyle,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";
import Svg, {
  Defs,
  Ellipse,
  FeGaussianBlur,
  Filter,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

import { useTheme } from "@/hooks/use-theme";

const referenceWidth = 390;
const referenceHeight = 884;
const referenceFrameRate = 60;

type CloudStop = [color: string, opacity: number];

type Cloud = {
  x: number;
  y: number;
  scale: number;
  speed: number;
  colors: [top: CloudStop, middle: CloudStop, base: CloudStop, glow: CloudStop];
};

const dawnClouds: Cloud[] = [
  {
    x: 65, y: 82, scale: 1.25, speed: 0.14,
    colors: [["#FFFFFF", 0.85], ["#F4F2FF", 0.52], ["#AAB4EE", 0.08], ["#FFFFFF", 0.34]],
  },
  {
    x: 270, y: 178, scale: 1.05, speed: 0.10,
    colors: [["#FFFFFF", 0.78], ["#EEE8FF", 0.46], ["#B6A8EC", 0.06], ["#F6F0FF", 0.30]],
  },
  {
    x: 115, y: 365, scale: 1.35, speed: 0.08,
    colors: [["#FFFFFF", 0.76], ["#F0ECFF", 0.44], ["#A5B2EB", 0.06], ["#FFFFFF", 0.28]],
  },
  {
    x: 295, y: 555, scale: 1.10, speed: 0.12,
    colors: [["#FFFFFF", 0.74], ["#F8EEFF", 0.42], ["#D2B6EE", 0.06], ["#FFF5FF", 0.26]],
  },
  {
    x: 85, y: 745, scale: 1.15, speed: 0.11,
    colors: [["#FFFFFF", 0.70], ["#EEECFF", 0.38], ["#A5B2EB", 0.05], ["#FFFFFF", 0.24]],
  },
];

const nightClouds: Cloud[] = [
  {
    x: 65, y: 98, scale: 1.30, speed: 0.13,
    colors: [["#B8C3FF", 0.30], ["#7484DA", 0.18], ["#141830", 0.02], ["#B8C3FF", 0.14]],
  },
  {
    x: 265, y: 235, scale: 1.15, speed: 0.09,
    colors: [["#D2BDF3", 0.26], ["#9A7AD6", 0.16], ["#18142E", 0.02], ["#D2BDF3", 0.12]],
  },
  {
    x: 110, y: 425, scale: 1.35, speed: 0.11,
    colors: [["#C4CCFF", 0.24], ["#6978CD", 0.15], ["#12162C", 0.02], ["#F1BF5F", 0.10]],
  },
  {
    x: 280, y: 615, scale: 1.10, speed: 0.10,
    colors: [["#B8C3FF", 0.22], ["#8273CD", 0.14], ["#14162A", 0.02], ["#B8C3FF", 0.12]],
  },
];

const cloudPath =
  "M-88 16 C-96 2 -74 -16 -52 -12 C-40 -32 -14 -38 4 -26 " +
  "C22 -40 52 -30 60 -10 C84 -12 98 4 86 18 C56 26 -56 26 -88 16 Z";

function makeStars(dark: boolean) {
  const count = dark ? 68 : 42;
  const xStep = dark ? 67 : 73;
  const yStep = dark ? 37 : 39;
  const yRange = dark ? 820 : 760;
  const speedCount = dark ? 5 : 4;
  const baseSpeed = dark ? 0.06 : 0.08;
  const speedStep = dark ? 0.03 : 0.04;

  return Array.from({ length: count }, (_, index) => {
    const bright = index % 5 === 0;
    const sparkle = index % (dark ? 8 : 6) === 0;
    const radius = bright ? (dark ? 2.2 : 2.4) : index % 2 === 0 ? 1.4 : 1;
    const color = bright
      ? (dark ? "#F1BF5F" : "#FFFAEB")
      : (dark ? "#E2E8FF" : sparkle ? "#FFFFFF" : "#4355B9");

    return {
      x: (index * xStep) % referenceWidth,
      y: ((index * yStep) % yRange) / yRange,
      speed: baseSpeed + (index % speedCount) * speedStep,
      phase: index * (dark ? 0.6 : 0.7),
      alpha: dark || bright || sparkle ? 1 : 0.65,
      size: sparkle ? radius * 6.5 : radius * 2,
      color,
      sparkle,
    };
  });
}

const dawnStars = makeStars(false);
const nightStars = makeStars(true);

type LayerProps = {
  elapsed: SharedValue<number>;
  width: number;
  dark: boolean;
};

function CloudLayer({
  cloud,
  elapsed,
  width,
  dark,
}: LayerProps & { cloud: Cloud }) {
  const id = useId();
  const { x, y, scale, speed, colors: [top, middle, base, glow] } = cloud;
  const pixelScale = Math.min(width / referenceWidth, 1.5);
  const cloudWidth = 240 * scale * pixelScale;
  const cloudHeight = 112 * scale * pixelScale;
  const start = (x / referenceWidth) * width;
  const speedPerSecond = speed * referenceFrameRate * pixelScale;
  const haloColor = dark ? "#8291E1" : "#FFFFFF";
  const crestColor = dark ? "#DCE4FF" : "#FFFFFF";

  const motion = useAnimatedStyle(() => {
    // Le nuage sort entièrement du cadre avant de réapparaître à gauche.
    const distance = start + cloudWidth / 2 + elapsed.get() * speedPerSecond;
    return {
      transform: [{ translateX: (distance % (width + cloudWidth)) - cloudWidth }],
    };
  });

  return (
    <Animated.View
      style={[
        styles.layer,
        {
          width: cloudWidth,
          height: cloudHeight,
          top: `${(y / referenceHeight) * 100}%`,
          marginTop: -cloudHeight / 2,
        },
        motion,
      ]}
    >
      <Svg width="100%" height="100%" viewBox="-120 -56 240 112">
        <Defs>
          <RadialGradient id={`${id}-halo`}>
            <Stop offset="0" stopColor={glow[0]} stopOpacity={glow[1]} />
            <Stop offset="0.55" stopColor={haloColor} stopOpacity={dark ? 0.05 : 0.12} />
            <Stop offset="1" stopColor={haloColor} stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id={`${id}-body`} x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0" stopColor={top[0]} stopOpacity={top[1]} />
            <Stop offset="0.55" stopColor={middle[0]} stopOpacity={middle[1]} />
            <Stop offset="1" stopColor={base[0]} stopOpacity={base[1]} />
          </LinearGradient>
          <LinearGradient id={`${id}-crest`} x1="0%" y1="0%" x2="0%" y2="76%">
            <Stop offset="0" stopColor={crestColor} stopOpacity={dark ? 0.18 : 0.68} />
            <Stop offset="1" stopColor={crestColor} stopOpacity={0} />
          </LinearGradient>
          <Filter id={`${id}-body-blur`} x="-20%" y="-55%" width="140%" height="210%">
            <FeGaussianBlur stdDeviation={dark ? 7 : 6} />
          </Filter>
          <Filter id={`${id}-crest-blur`} x="-20%" y="-55%" width="140%" height="210%">
            <FeGaussianBlur stdDeviation={4} />
          </Filter>
        </Defs>
        <Ellipse cx={0} cy={2} rx={dark ? 114 : 108} ry={dark ? 44 : 42} fill={`url(#${id}-halo)`} />
        <Path d={cloudPath} fill={`url(#${id}-body)`} filter={`url(#${id}-body-blur)`} />
        <Path
          d={cloudPath}
          transform="scale(0.76 0.72)"
          fill={`url(#${id}-crest)`}
          filter={`url(#${id}-crest-blur)`}
        />
      </Svg>
    </Animated.View>
  );
}

function Star({
  star,
  elapsed,
  width,
  dark,
}: LayerProps & { star: (typeof dawnStars)[number] }) {
  const { x, y, speed, phase, alpha, color, size, sparkle } = star;
  const start = (x / referenceWidth) * width;
  const speedPerSecond = speed * referenceFrameRate;
  const frequency = (dark ? 0.04 : 0.035) * referenceFrameRate;
  const amplitude = dark ? 0.5 : 0.45;

  const motion = useAnimatedStyle(() => {
    const time = elapsed.get();
    const distance = start + size / 2 + time * speedPerSecond;
    return {
      opacity: alpha * Math.max(0, 0.45 + amplitude * Math.sin(time * frequency + phase)),
      transform: [{ translateX: (distance % (width + size)) - size }],
    };
  });

  return (
    <Animated.View
      style={[
        styles.layer,
        { top: `${y * 100}%`, marginTop: -size / 2, width: size, height: size },
        !sparkle && { backgroundColor: color, borderRadius: size / 2 },
        motion,
      ]}
    >
      {sparkle && (
        <Svg width={size} height={size} viewBox="0 0 16 16">
          <Path d="M8 0 Q8 8 16 8 Q8 8 8 16 Q8 8 0 8 Q8 8 8 0Z" fill={color} />
        </Svg>
      )}
    </Animated.View>
  );
}

export function SkyBackground() {
  const { sky, scheme } = useTheme();
  const [width, setWidth] = useState(0);
  const skyId = useId();
  const dark = scheme === "dark";
  const focused = useIsFocused();
  const reduceMotion = useReducedMotion();
  const elapsed = useSharedValue(0);
  const updateElapsed = useCallback(
    ({ timeSincePreviousFrame }: { timeSincePreviousFrame: number | null }) => {
      "worklet";
      if (timeSincePreviousFrame !== null) {
        elapsed.set(elapsed.get() + Math.min(timeSincePreviousFrame, 50) / 1000);
      }
    },
    [elapsed],
  );
  const frame = useFrameCallback(updateElapsed, false);
  const hasLayout = width > 0;

  useEffect(() => {
    // Les onglets restent montés. Seul le ciel visible avance.
    frame.setActive(hasLayout && focused && !reduceMotion);
    return () => frame.setActive(false);
  }, [focused, frame, hasLayout, reduceMotion]);

  function handleLayout({ nativeEvent }: LayoutChangeEvent) {
    setWidth(nativeEvent.layout.width);
  }

  return (
    <View
      pointerEvents="none"
      style={styles.sky}
      onLayout={handleLayout}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
    >
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={skyId} x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0" stopColor={sky[0]} />
            <Stop offset="0.5" stopColor={sky[1]} />
            <Stop offset="1" stopColor={sky[2]} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${skyId})`} />
      </Svg>
      {hasLayout &&
        (dark ? nightClouds : dawnClouds).map((cloud) => (
          <CloudLayer key={cloud.x} cloud={cloud} elapsed={elapsed} width={width} dark={dark} />
        ))}
      {hasLayout &&
        (dark ? nightStars : dawnStars).map((star) => (
          <Star key={star.x} star={star} elapsed={elapsed} width={width} dark={dark} />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  sky: { ...StyleSheet.absoluteFill, overflow: "hidden" },
  layer: { position: "absolute", left: 0 },
});
