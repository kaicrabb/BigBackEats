export interface BigBackerRank {
  title: string;
  nextMilestone: string | null;
}

export function getBigBackerRank(
  reviewCount: number,
  submissionCount: number
): BigBackerRank {
  if (reviewCount >= 75 || submissionCount >= 15) {
    return { title: "BIGBACK LEGEND", nextMilestone: null };
  }
  if (reviewCount >= 35 || submissionCount >= 5) {
    return {
      title: "FLAVOR SCOUT",
      nextMilestone: `${Math.max(0, 75 - reviewCount)} reviews to BigBack Legend`,
    };
  }
  if (reviewCount >= 15) {
    return {
      title: "CERTIFIED BIGBACKER",
      nextMilestone: `${Math.max(0, 35 - reviewCount)} reviews to Flavor Scout`,
    };
  }
  if (reviewCount >= 5) {
    return {
      title: "LOCAL FOODIE",
      nextMilestone: `${Math.max(0, 15 - reviewCount)} reviews to Certified BigBacker`,
    };
  }
  return {
    title: "ROOKIE EATER",
    nextMilestone: `${Math.max(0, 5 - reviewCount)} reviews to Local Foodie`,
  };
}

export function getBigBackerBadges(profile: {
  role: string;
  reviewCount: number;
  submissionCount: number;
}): string[] {
  const badges: string[] = ["OMAHA FOUNDING BIGBACKER"];

  if (profile.role === "admin") {
    badges.push("FOUNDER / ADMIN");
  } else if (profile.role === "verified_bigbacker") {
    badges.push("VERIFIED BIGBACKER");
  }

  if (profile.submissionCount >= 1) {
    badges.push("HIDDEN GEM HUNTER");
  }

  if (profile.reviewCount >= 10) {
    badges.push("TOP REVIEWER");
  }

  return badges;
}
