export interface Profile {
  id: string;
  player_name: string;
  efootball_user_id: string;
  device_name: string;
  email: string;
  avatar_url: string | null;
  title_badge: string;
  role: "member" | "captain" | "admin";
  created_at: string;
}

export interface MatchRecord {
  id: string;
  home_player_id: string;
  away_player_id: string;
  home_goals: number;
  away_goals: number;
  competition: string;
  tournament_id: string | null;
  status: "pending" | "approved" | "rejected";
  submitted_by: string;
  played_at: string;
  created_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  badge: string;
  is_pinned: boolean;
  created_at: string;
}

export interface Tournament {
  id: string;
  name: string;
  format: "solo" | "ucl" | "knockout" | "bid";
  status: "upcoming" | "live" | "completed";
  max_players: number;
  rules_summary: string;
  budget_or_prize: string;
  created_at: string;
}

export interface UidChangeRequest {
  id: string;
  player_id: string;
  current_uid: string;
  requested_uid: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export interface StandingRow {
  player: Profile;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  wins: number;
  draws: number;
  losses: number;
  gf: number;
  ga: number;
  gd: number;
  pts: number;
  cleanSheets: number;
  form: ("W" | "D" | "L")[];
  currentWinStreak: number;
  currentLossStreak: number;
  ovr: number;
  att: number;
  def: number;
  winPct: number;
  frmScore: number;
  expScore: number;
  cltScore: number;
  rankDelta: number; // +N = climbed N spots (Green ▲), -N = dropped N spots (Red ▼)
  titleProb: number; // 0-100% live Title Win Probability based on 5-match-per-opponent cap
}

export interface PlayerStory {
  player: Profile;
  type: "monster" | "disappointed";
  streakCount: number;
  label: string;
  headlineEn: string;
  headlineBn: string;
}

export interface BengaliLiveNewsItem {
  id: string;
  tag: string;
  headlineBn: string;
  sublineBn: string;
  accent: "red" | "green" | "yellow" | "sky" | "purple" | "pink";
  dateLabel: string;
}

export interface TournamentMeta {
  styleLabel: string;
  groupCount: number;
  groups: { name: string; members: string[] }[];
  fixtures: { round: string; home: string; away: string }[];
  notes: string;
}

export function formatMatchDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "Recent";
  }
}

export function formatMatchDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "Recent";
  }
}

export function getDateGroupLabel(iso: string): string {
  try {
    const d = new Date(iso);
    const now = new Date();
    const todayStr = now.toDateString();
    const yest = new Date(now);
    yest.setDate(now.getDate() - 1);
    if (d.toDateString() === todayStr) return "Today • " + formatMatchDate(iso);
    if (d.toDateString() === yest.toDateString()) return "Yesterday • " + formatMatchDate(iso);
    return formatMatchDate(iso);
  } catch {
    return "Matchday";
  }
}

function buildRawRows(profiles: Profile[], approved: MatchRecord[]): StandingRow[] {
  const map = new Map<string, StandingRow>();
  for (const p of profiles) {
    map.set(p.id, {
      player: p,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      gf: 0,
      ga: 0,
      gd: 0,
      pts: 0,
      cleanSheets: 0,
      form: [],
      currentWinStreak: 0,
      currentLossStreak: 0,
      ovr: 70,
      att: 70,
      def: 70,
      winPct: 0,
      frmScore: 70,
      expScore: 60,
      cltScore: 70,
      rankDelta: 0,
      titleProb: 0,
    });
  }

  const ordered = [...approved].sort(
    (a, b) => new Date(a.played_at).getTime() - new Date(b.played_at).getTime()
  );

  for (const m of ordered) {
    const home = map.get(m.home_player_id);
    const away = map.get(m.away_player_id);
    if (!home || !away) continue;

    home.played++;
    away.played++;
    home.gf += m.home_goals;
    home.ga += m.away_goals;
    away.gf += m.away_goals;
    away.ga += m.home_goals;

    if (m.away_goals === 0) home.cleanSheets++;
    if (m.home_goals === 0) away.cleanSheets++;

    if (m.home_goals > m.away_goals) {
      home.won++;
      home.pts += 3;
      home.form.push("W");
      home.currentWinStreak++;
      home.currentLossStreak = 0;
      away.lost++;
      away.form.push("L");
      away.currentLossStreak++;
      away.currentWinStreak = 0;
    } else if (m.away_goals > m.home_goals) {
      away.won++;
      away.pts += 3;
      away.form.push("W");
      away.currentWinStreak++;
      away.currentLossStreak = 0;
      home.lost++;
      home.form.push("L");
      home.currentLossStreak++;
      home.currentWinStreak = 0;
    } else {
      home.drawn++;
      home.pts += 1;
      home.form.push("D");
      home.currentWinStreak = 0;
      home.currentLossStreak = 0;
      away.drawn++;
      away.pts += 1;
      away.form.push("D");
      away.currentWinStreak = 0;
      away.currentLossStreak = 0;
    }
  }

  for (const row of map.values()) {
    row.wins = row.won;
    row.draws = row.drawn;
    row.losses = row.lost;
    row.gd = row.gf - row.ga;
    row.form = row.form.slice(-5);
    row.winPct = row.played > 0 ? Math.round((row.won / row.played) * 100) : 0;
    const gpg = row.played > 0 ? row.gf / row.played : 0;
    const gapg = row.played > 0 ? row.ga / row.played : 1.5;
    row.att = Math.min(99, Math.max(60, Math.round(66 + gpg * 10)));
    row.def = Math.min(99, Math.max(58, Math.round(92 - gapg * 10 + row.cleanSheets * 1.5)));
    const formPts = row.form.reduce((acc, f) => acc + (f === "W" ? 3 : f === "D" ? 1 : 0), 0);
    row.frmScore = Math.min(99, Math.max(60, Math.round(60 + (formPts / 15) * 38)));
    row.expScore = Math.min(99, Math.max(55, Math.round(58 + Math.min(row.played, 40) * 1.0)));
    row.cltScore = Math.min(99, Math.max(60, Math.round(64 + row.winPct * 0.32 + Math.max(0, row.gd) * 0.4)));
    row.ovr = Math.min(
      99,
      Math.max(
        65,
        Math.round(row.att * 0.25 + row.def * 0.2 + row.frmScore * 0.2 + row.cltScore * 0.2 + row.expScore * 0.15)
      )
    );
  }

  return Array.from(map.values()).sort(
    (a, b) =>
      b.pts - a.pts ||
      b.gd - a.gd ||
      b.won - a.won ||
      b.gf - a.gf ||
      a.player.player_name.localeCompare(b.player.player_name)
  );
}

/**
 * Computes Main Club Leaderboard standings (regular friendly division matches only when regularOnly=true)
 * plus automatic rank movement arrows (rankDelta = prevRank - currentRank).
 */
export function computeStandings(
  profiles: Profile[],
  matches: MatchRecord[],
  regularOnly = true
): StandingRow[] {
  const approved = matches.filter(
    (m) => m.status === "approved" && (!regularOnly || !m.tournament_id)
  );
  const current = buildRawRows(profiles, approved);

  // Compute previous snapshot (excluding the latest 25% / most recent matchday) to calculate rankDelta
  if (approved.length >= 2) {
    const sortedByDate = [...approved].sort(
      (a, b) => new Date(b.played_at).getTime() - new Date(a.played_at).getTime()
    );
    const dropCount = Math.max(1, Math.min(3, Math.floor(sortedByDate.length * 0.25)));
    const prevMatches = sortedByDate.slice(dropCount);
    const prevRows = buildRawRows(profiles, prevMatches);
    const prevRankMap = new Map<string, number>();
    prevRows.forEach((r, idx) => prevRankMap.set(r.player.id, idx + 1));

    current.forEach((row, idx) => {
      const prevRank = prevRankMap.get(row.player.id) ?? idx + 1;
      row.rankDelta = prevRank - (idx + 1);
    });
  }


  // Calculate Live Title Win Probability (%) based on max 5 matches per opponent
  const nPlayers = current.length;
  if (nPlayers > 0) {
    const totalMatchesPlayed = current.reduce((s, r) => s + r.played, 0);
    if (totalMatchesPlayed === 0) {
      const equalShare = Math.round(100 / nPlayers);
      current.forEach((r) => {
        r.titleProb = equalShare;
      });
    } else {
      const maxMatchesPerPlayer = Math.max(5, (nPlayers - 1) * 5);
      const leaderPts = current[0]?.pts ?? 0;

      // Compute projected final points & contender weights
      const rawWeights = current.map((r) => {
        const remaining = Math.max(0, maxMatchesPerPlayer - r.played);
        const maxPossiblePts = r.pts + remaining * 3;
        // Mathematically eliminated if even winning all remaining 5-per-opponent matches cannot catch leader
        if (maxPossiblePts < leaderPts) return 0;

        // Empirical Bayes blended PPG (blends actual W/D/L PPG with 1.5 league prior)
        const priorWeight = 2;
        const blendedPpg = (r.pts + 1.5 * priorWeight) / (r.played + priorWeight);
        const projectedPts = r.pts + remaining * blendedPpg + r.gd * 0.12;
        return projectedPts;
      });

      const activeScores = rawWeights.filter((w) => w > 0);
      if (activeScores.length === 0) {
        current[0].titleProb = 100;
      } else {
        const maxScore = Math.max(...activeScores);
        // Temperature-scaled softmax for realistic football title odds
        const temp = Math.max(2.2, maxMatchesPerPlayer * 0.18);
        const expWeights = rawWeights.map((w) => (w > 0 ? Math.exp((w - maxScore) / temp) : 0));
        const sumExp = expWeights.reduce((a, b) => a + b, 0) || 1;
        current.forEach((r, idx) => {
          r.titleProb = Math.round((expWeights[idx] / sumExp) * 100);
        });
      }
    }
  }

  return current;
}

export function computeStories(standings: StandingRow[]): PlayerStory[] {
  const stories: PlayerStory[] = [];
  for (const row of standings) {
    if (row.currentWinStreak >= 3) {
      stories.push({
        player: row.player,
        type: "monster",
        streakCount: row.currentWinStreak,
        label: "MONSTER MINDSET",
        headlineEn: `${row.player.player_name} is UNSTOPPABLE with ${row.currentWinStreak} straight wins!`,
        headlineBn: `🔥 অপ্রতিরোধ্য ${row.player.player_name}! টানা ${row.currentWinStreak} ম্যাচ জিতে মনস্টার মোডে!`,
      });
    } else if (row.currentLossStreak >= 2) {
      stories.push({
        player: row.player,
        type: "disappointed",
        streakCount: row.currentLossStreak,
        label: "KINDLY DISAPPOINTED",
        headlineEn: `${row.player.player_name} suffered ${row.currentLossStreak} losses in a row — comeback loading!`,
        headlineBn: `💔 টানা ${row.currentLossStreak} হারে চাপে ${row.player.player_name}—কামব্যাকের অপেক্ষায় ক্লাব!`,
      });
    }
  }
  return stories.sort((a, b) => {
    if (a.type === "monster" && b.type !== "monster") return -1;
    if (a.type !== "monster" && b.type === "monster") return 1;
    return b.streakCount - a.streakCount;
  });
}

export function computeBengaliLiveNews(
  matches: MatchRecord[],
  standings: StandingRow[],
  profiles: Profile[]
): BengaliLiveNewsItem[] {
  const pMap = new Map(profiles.map((p) => [p.id, p]));
  const approved = matches
    .filter((m) => m.status === "approved")
    .sort((a, b) => new Date(b.played_at).getTime() - new Date(a.played_at).getTime());

  const items: BengaliLiveNewsItem[] = [];

  for (const m of approved.slice(0, 8)) {
    const h = pMap.get(m.home_player_id)?.player_name ?? "Player";
    const a = pMap.get(m.away_player_id)?.player_name ?? "Player";
    const diff = Math.abs(m.home_goals - m.away_goals);
    const maxG = Math.max(m.home_goals, m.away_goals);
    const winner = m.home_goals >= m.away_goals ? h : a;
    const loser = m.home_goals >= m.away_goals ? a : h;
    const wScore = Math.max(m.home_goals, m.away_goals);
    const lScore = Math.min(m.home_goals, m.away_goals);

    if (maxG >= 4 && diff >= 3) {
      items.push({
        id: `thrash-${m.id}`,
        tag: "🔥 গোলবন্যা ব্রেকিং",
        headlineBn: `${winner} ${wScore}-${lScore} গোলে বিধ্বস্ত করলো ${loser}-কে!`,
        sublineBn: `${m.competition} ম্যাচে একতরফা আধিপত্য দেখিয়ে গোল-উৎসব করেছে ${winner}।`,
        accent: "red",
        dateLabel: formatMatchDate(m.played_at),
      });
    } else if (m.home_goals !== m.away_goals) {
      items.push({
        id: `res-${m.id}`,
        tag: "⚽ ফুল-টাইম আপডেট",
        headlineBn: `রোমাঞ্চকর লড়াইয়ে ${loser}-কে ${wScore}-${lScore} গোলে হারালো ${winner}`,
        sublineBn: `${m.competition} পয়েন্ট টেবিলে গুরুত্বপূর্ণ ৩ পয়েন্ট তুলে নিলো ${winner}।`,
        accent: "green",
        dateLabel: formatMatchDate(m.played_at),
      });
    } else {
      items.push({
        id: `draw-${m.id}`,
        tag: "🤝 ড্র রিপোর্ট",
        headlineBn: `${h} ও ${a}-এর হাড্ডাহাড্ডি ম্যাচ ${m.home_goals}-${m.away_goals} গোলে ড্র!`,
        sublineBn: `শেষ মুহূর্ত পর্যন্ত লড়াই শেষে পয়েন্ট ভাগাভাগি করলো দুই প্রতিদ্বন্দ্বী।`,
        accent: "sky",
        dateLabel: formatMatchDate(m.played_at),
      });
    }
  }

  // Add live leaderboard climber news
  const topClimber = [...standings].sort((a, b) => b.rankDelta - a.rankDelta)[0];
  if (topClimber && topClimber.rankDelta > 0) {
    items.unshift({
      id: `climb-${topClimber.player.id}`,
      tag: "📈 র‍্যাংকিং ঝড়",
      headlineBn: `লিডারবোর্ডে ${topClimber.rankDelta} ধাপ এগিয়ে চমক দেখালো ${topClimber.player.player_name}!`,
      sublineBn: `বর্তমান পয়েন্ট ${topClimber.pts}, গোল ব্যবধান ${topClimber.gd >= 0 ? "+" : ""}${topClimber.gd}।`,
      accent: "yellow",
      dateLabel: "লাইভ",
    });
  }

  // Add Golden Glove news
  const topGK = [...standings].sort((a, b) => b.cleanSheets - a.cleanSheets)[0];
  if (topGK && topGK.cleanSheets > 0) {
    items.push({
      id: `gk-${topGK.player.id}`,
      tag: "🧤 ক্লিন শিট স্পেশাল",
      headlineBn: `${topGK.cleanSheets}টি ক্লিন শিট নিয়ে ডিফেন্সের দেয়াল ${topGK.player.player_name}`,
      sublineBn: `আশুগঞ্জ ইএফসি গোল্ডেন গ্লাভ দৌড়ে শীর্ষে অবস্থান করছে।`,
      accent: "purple",
      dateLabel: "সিজন ২০২৬-২৭",
    });
  }

  if (items.length === 0) {
    items.push({
      id: "welcome-bn-1",
      tag: "📢 এফসি লাইভ নিউজ",
      headlineBn: "আশুগঞ্জ ই-ফুটবল কমিউনিটি (AEFC) সিজন ২০২৬-২৭ এর নতুন অধ্যায় শুরু!",
      sublineBn: "রেগুলার ফ্রেন্ডলি ডিভিশন ও টুর্নামেন্টে ম্যাচ সাবমিট করলেই এখানে লাইভ বাংলা নিউজ আপডেট হবে।",
      accent: "sky",
      dateLabel: "লাইভ",
    });
  }

  return items;
}

export function countPairMatches(matches: MatchRecord[], p1: string, p2: string): number {
  return matches.filter(
    (m) =>
      (m.status === "approved" || m.status === "pending") &&
      ((m.home_player_id === p1 && m.away_player_id === p2) ||
        (m.home_player_id === p2 && m.away_player_id === p1))
  ).length;
}

export function getThrashingHeadlines(winner: string, loser: string, wGoals: number, lGoals: number) {
  return [
    `TOTAL DOMINATION: ${winner} THRASHES ${loser} ${wGoals}–${lGoals}`,
    `GOAL FEST AT AEFC: ${winner} (${wGoals}) vs (${lGoals}) ${loser}`,
    `UNSTOPPABLE DISPLAY: ${winner} DISMANTLES ${loser} ${wGoals}–${lGoals}`,
    `FULL TIME CARNAGE: ${winner} ${wGoals}–${lGoals} ${loser}`,
  ];
}

/**
 * Compact Tournament Metadata Serializer/Parser so rich Groups + Auto-Toss Fixtures
 * work inside the existing Supabase `rules_summary` column (<=500 chars) with zero schema breakage.
 */
export function encodeTournamentMeta(meta: TournamentMeta): string {
  const grpStr = meta.groups
    .map((g) => `${g.name}:${g.members.slice(0, 6).join(",")}`)
    .join(";");
  const fixStr = meta.fixtures
    .slice(0, 10)
    .map((f) => `${f.home}v${f.away}`)
    .join(",");
  const raw = `[AEFC|S=${meta.styleLabel}|G=${grpStr}|F=${fixStr}|N=${meta.notes}]`;
  return raw.slice(0, 495);
}

export function parseTournamentMeta(t: Tournament): TournamentMeta {
  const s = t.rules_summary || "";
  if (s.startsWith("[AEFC|")) {
    const body = s.replace(/^\[AEFC\|/, "").replace(/\]$/, "");
    const parts = Object.fromEntries(
      body.split("|").map((seg) => {
        const idx = seg.indexOf("=");
        return idx > -1 ? [seg.slice(0, idx), seg.slice(idx + 1)] : [seg, ""];
      })
    );
    const groups = (parts.G || "")
      .split(";")
      .filter(Boolean)
      .map((g) => {
        const [name, list] = g.split(":");
        return {
          name: name || "Group A",
          members: (list || "").split(",").filter(Boolean),
        };
      });
    const fixtures = (parts.F || "")
      .split(",")
      .filter(Boolean)
      .map((f, idx) => {
        const [home, away] = f.split("v");
        return {
          round: `Match ${idx + 1}`,
          home: home || "TBD",
          away: away || "TBD",
        };
      });
    return {
      styleLabel: parts.S || t.format.toUpperCase(),
      groupCount: groups.length || 1,
      groups,
      fixtures,
      notes: parts.N || "",
    };
  }
  return {
    styleLabel: t.format.toUpperCase(),
    groupCount: 1,
    groups: [],
    fixtures: [],
    notes: s,
  };
}

/**
 * Fisher-Yates Random Toss & Group/Fixture Generator for Solo, BID, UCL, Co-op, Duo, Trio
 */
export function generateAutoTossDraw(
  participants: string[],
  groupCount: number
): { groups: { name: string; members: string[] }[]; fixtures: { round: string; home: string; away: string }[] } {
  const shuffled = [...participants];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const safeGroups = Math.max(1, Math.min(groupCount, Math.max(1, Math.floor(shuffled.length / 2))));
  const letters = ["Group A", "Group B", "Group C", "Group D"];
  const groups: { name: string; members: string[] }[] = Array.from({ length: safeGroups }, (_, i) => ({
    name: safeGroups === 1 ? "Main Draw" : letters[i] || `Group ${i + 1}`,
    members: [],
  }));

  shuffled.forEach((p, idx) => {
    groups[idx % safeGroups].members.push(p);
  });

  const fixtures: { round: string; home: string; away: string }[] = [];
  for (const g of groups) {
    for (let i = 0; i < g.members.length; i += 2) {
      if (g.members[i + 1]) {
        fixtures.push({
          round: g.name,
          home: g.members[i],
          away: g.members[i + 1],
        });
      }
    }
  }

  return { groups, fixtures };
}


export type TableRow = StandingRow;

export function computeLeagueTable(profiles: Profile[], matches: MatchRecord[]): TableRow[] {
  return computeStandings(profiles, matches, true);
}

export function computePlayerRatings(row: TableRow) {
  return {
    ovr: row.ovr,
    att: row.att,
    def: row.def,
    win: row.winPct,
    frm: row.frmScore,
    exp: row.expScore,
    clt: row.cltScore,
  };
}

export function getStoryMeta(row: TableRow) {
  if (row.currentWinStreak >= 3) {
    return {
      badge: "MONSTER MINDSET",
      title: `${row.player.player_name} — ${row.currentWinStreak} Wins in a Row!`,
      subtitle: `${row.pts} PTS • ${row.gf} Goals • Unstoppable AEFC Form`,
      gradient: "from-emerald-500 via-teal-600 to-[#0f1b3d]",
    };
  }
  return {
    badge: "KINDLY DISAPPOINTED",
    title: `${row.player.player_name} — Comeback Loading`,
    subtitle: `${row.currentLossStreak} Tough Games • AEFC Club Story`,
    gradient: "from-red-600 via-pink-600 to-[#0f1b3d]",
  };
}

export interface RivalryStat {
  opponent: Profile;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  gf: number;
  ga: number;
}

export function computeRivalries(
  playerId: string,
  matches: MatchRecord[],
  playersMap: Map<string, Profile>
): { mostPlayed: RivalryStat | null; favourite: RivalryStat | null; nemesis: RivalryStat | null } {
  const stats = new Map<string, RivalryStat>();
  for (const m of matches) {
    if (m.status !== "approved") continue;
    if (m.home_player_id !== playerId && m.away_player_id !== playerId) continue;
    const isHome = m.home_player_id === playerId;
    const oppId = isHome ? m.away_player_id : m.home_player_id;
    const opp = playersMap.get(oppId);
    if (!opp) continue;
    const myG = isHome ? m.home_goals : m.away_goals;
    const oppG = isHome ? m.away_goals : m.home_goals;
    if (!stats.has(oppId)) {
      stats.set(oppId, { opponent: opp, played: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0 });
    }
    const s = stats.get(oppId)!;
    s.played++;
    s.gf += myG;
    s.ga += oppG;
    if (myG > oppG) s.wins++;
    else if (myG < oppG) s.losses++;
    else s.draws++;
  }
  const list = Array.from(stats.values());
  const mostPlayed = [...list].sort((a, b) => b.played - a.played)[0] ?? null;
  const favourite = [...list].filter((x) => x.wins > 0).sort((a, b) => b.wins - a.wins || (b.gf - b.ga) - (a.gf - a.ga))[0] ?? null;
  const nemesis = [...list].filter((x) => x.losses > 0).sort((a, b) => b.losses - a.losses || (a.gf - a.ga) - (b.gf - b.ga))[0] ?? null;
  return { mostPlayed, favourite, nemesis };
}
