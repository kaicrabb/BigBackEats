export interface BigBackTier {
  label: string;
  description: string;
}

export function getBigBackTier(score: number): BigBackTier {
  if (score >= 9.5) {
    return {
      label: "HALL OF FAME",
      description: "Elite, city-defining food. Worth driving across town for.",
    };
  }
  if (score >= 9.0) {
    return {
      label: "CERTIFIED FIRE",
      description: "Must-eat spot. Consistently delivers heavy flavor.",
    };
  }
  if (score >= 8.0) {
    return {
      label: "BIGBACK APPROVED",
      description: "Really good food you would happily recommend to friends.",
    };
  }
  if (score >= 7.0) {
    return {
      label: "SOLID BITE",
      description: "Good, enjoyable spot with solid flavor and value.",
    };
  }
  if (score >= 5.0) {
    return {
      label: "MID / PASSABLE",
      description: "Passable bite, though stronger options exist nearby.",
    };
  }
  return {
    label: "SKIP IT",
    description: "Not worth your appetite or money.",
  };
}

export function formatBigBackScore(score: number | null | undefined): string {
  if (score === null || score === undefined || Number.isNaN(score)) {
    return "—";
  }
  return Number(score).toFixed(1);
}

export function calculateWeightedBigBackScore(scores: {
  flavor: number;
  portion: number;
  value: number;
  vibe: number;
}): number {
  const weighted =
    scores.flavor * 0.45 +
    scores.portion * 0.25 +
    scores.value * 0.15 +
    scores.vibe * 0.15;
  return Math.round(weighted * 10) / 10;
}
