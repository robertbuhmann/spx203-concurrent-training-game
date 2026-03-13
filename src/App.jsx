import React, { useMemo, useState, useEffect } from "react";

const COLORS = {
  blue: "#0052C4",
  blueDark: "#003B8E",
  blueLight: "#EAF2FF",
  gold: "#FED120",
  goldDark: "#D4AA00",
  goldLight: "#FFF8D6",
  black: "#000000",
  white: "#FFFFFF",
  slate: "#475569",
  border: "#D6E2F5",
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const SESSION_BANK = [
  {
    id: "rest",
    name: "Rest / Recovery",
    type: "recovery",
    load: 0,
    strength: 0,
    endurance: 0,
    power: 0,
    fatigue: -15,
    desc: "Reduces strain and helps preserve quality.",
  },
  {
    id: "easy_run",
    name: "Easy Run",
    type: "endurance",
    load: 180,
    strength: 0,
    endurance: 10,
    power: -1,
    fatigue: 6,
    desc: "Low-intensity aerobic work.",
  },
  {
    id: "long_run",
    name: "Long Run",
    type: "endurance",
    load: 320,
    strength: -2,
    endurance: 16,
    power: -4,
    fatigue: 16,
    desc: "Builds aerobic base but adds fatigue.",
  },
  {
    id: "intervals",
    name: "Intervals / Threshold",
    type: "endurance",
    load: 340,
    strength: -1,
    endurance: 18,
    power: -5,
    fatigue: 18,
    desc: "Hard conditioning session.",
  },
  {
    id: "strength_full",
    name: "Full-body Strength",
    type: "strength",
    load: 260,
    strength: 16,
    endurance: 0,
    power: 2,
    fatigue: 14,
    desc: "Heavy enough to move strength forward.",
  },
  {
    id: "strength_low_vol",
    name: "Low-volume Strength + Plyo",
    type: "strength",
    load: 190,
    strength: 11,
    endurance: 0,
    power: 8,
    fatigue: 10,
    desc: "Useful when power exposure must be protected.",
  },
  {
    id: "sprints",
    name: "Short Sprint Exposure",
    type: "power",
    load: 130,
    strength: 0,
    endurance: 2,
    power: 12,
    fatigue: 8,
    desc: "Protects speed/power qualities.",
  },
  {
    id: "repeat_sprints",
    name: "Repeat Sprint / Speed Endurance",
    type: "power",
    load: 280,
    strength: 0,
    endurance: 9,
    power: 8,
    fatigue: 16,
    desc: "Supports repeat sprint ability but costs more.",
  },
  {
    id: "mobility",
    name: "Mobility / Active Recovery",
    type: "recovery",
    load: 60,
    strength: 0,
    endurance: 1,
    power: 1,
    fatigue: -8,
    desc: "Light recovery-focused session.",
  },
];

const SCENARIOS = [
  {
    id: "busy-10k",
    title: "Busy professional: 10K + strength",
    summary: "Improve 10K performance while also getting stronger. Five sessions available.",
    sessionsAllowed: 5,
    priority: "endurance",
    target: { strength: 24, endurance: 30, power: 4 },
    starter: ["rest", "rest", "rest", "rest", "rest", "rest", "rest"],
    tips: [
      "Place the priority sessions first.",
      "Avoid stacking hard run + hard strength back-to-back.",
      "Use a varied week rather than the same load every day.",
    ],
    monitoring: ["Session RPE load", "Wellness", "HRV or resting HR", "CMJ or simple readiness"],
    redFlags: ["Load spike with worsening wellness", "Falling HRV across several days", "Speed/power readiness drops"],
  },
  {
    id: "soccer-offseason",
    title: "Soccer off-season: endurance + strength, maintain speed",
    summary: "Six training days. Improve endurance and strength but protect speed/power exposure.",
    sessionsAllowed: 6,
    priority: "endurance-power",
    target: { strength: 22, endurance: 28, power: 18 },
    starter: ["rest", "rest", "rest", "rest", "rest", "rest", "rest"],
    tips: [
      "Protect quality in sprint/power work.",
      "Low-volume high-intensity sessions can preserve speed better than fatigue-heavy stacking.",
      "Change the plan when multiple red flags line up, not from one value alone.",
    ],
    monitoring: ["Session RPE load", "Wellness", "HRV", "CMJ or sprint freshness"],
    redFlags: ["Conditioning climbs while jump/sprint freshness falls", "Too many hard days in a row", "Power exposure disappears from the week"],
  },
  {
    id: "firefighter-academy",
    title: "Firefighter applicant: carries + stairs + strength",
    summary: "A 26-year-old firefighter academy applicant has 10 weeks to improve loaded carry performance, stair-climb fitness, and full-body strength. Shift work makes sleep inconsistent, and they can usually train 3–5 times per week.",
    sessionsAllowed: 5,
    priority: "work-capacity-strength",
    target: { strength: 26, endurance: 26, power: 6 },
    starter: ["rest", "rest", "rest", "rest", "rest", "rest", "rest"],
    tips: [
      "Prioritise academy-specific work capacity before chasing extra strength volume.",
      "Roster and sleep quality should influence how many hard sessions you keep.",
      "Loaded carries and stair work are specific, but too much fatigue can blunt strength quality.",
    ],
    monitoring: ["Session RPE load", "Sleep quality", "Wellness", "Stair-climb or carry completion quality"],
    redFlags: ["Several poor-sleep days plus rising load", "Carry/stair quality drops despite more work", "Heavy strength feels flat after repeated conditioning fatigue"],
  },
  {
    id: "older-adult",
    title: "Older adult: walking endurance + lower-body strength",
    summary: "A 67-year-old older adult with low training history wants better walking endurance, stronger legs for sit-to-stand and stairs, and improved confidence with three supervised sessions per week.",
    sessionsAllowed: 3,
    priority: "safe-endurance-strength",
    target: { strength: 18, endurance: 20, power: 2 },
    starter: ["rest", "rest", "rest", "rest", "rest", "rest", "rest"],
    tips: [
      "Safety and consistency matter more than cramming in extra load.",
      "Use simple lower-body strength work alongside manageable aerobic training.",
      "Spacing sessions well may matter more than pushing intensity.",
    ],
    monitoring: ["RPE", "Walking tolerance", "Sit-to-stand tolerance", "Confidence, soreness, and recovery"],
    redFlags: ["Excess soreness lasting into the next session", "Walking tolerance worsens instead of improves", "Balance confidence drops or technique breaks down"],
  },
  {
    id: "basketball-offseason",
    title: "Basketball off-season: repeat effort + jump power",
    summary: "A 17-year-old basketball athlete wants better repeat-effort conditioning and vertical jump performance in the off-season while already completing two skill sessions and managing a history of patellar tendon pain.",
    sessionsAllowed: 5,
    priority: "conditioning-jump-balance",
    target: { strength: 20, endurance: 26, power: 20 },
    starter: ["rest", "rest", "rest", "rest", "rest", "rest", "rest"],
    tips: [
      "Protect jump quality and tendon tolerance while building repeat-effort conditioning.",
      "Skill sessions already add load, so the weekly plan should not ignore them.",
      "Use strength and low-volume power work to support conditioning rather than compete with it.",
    ],
    monitoring: ["Session RPE load", "Patellar tendon pain response", "CMJ", "Wellness and landing freshness"],
    redFlags: ["Jump performance drops while conditioning load rises", "Tendon pain escalates across the week", "Too much high-impact work clusters together"],
  },
];

function getSession(id) {
  return SESSION_BANK.find((s) => s.id === id) ?? SESSION_BANK[0];
}

function mean(values) {
  return values.reduce((a, b) => a + b, 0) / (values.length || 1);
}

function stdev(values) {
  const m = mean(values);
  const variance = mean(values.map((v) => (v - m) ** 2));
  return Math.sqrt(variance);
}

function computeWeek(selectedIds, scenario) {
  const sessions = selectedIds.map(getSession);
  const trainingDays = sessions.filter((s) => s.id !== "rest").length;
  const loads = sessions.map((s) => s.load);
  const weeklyLoad = loads.reduce((a, b) => a + b, 0);
  const monotony = weeklyLoad === 0 ? 0 : mean(loads) / Math.max(stdev(loads), 1);
  const strain = weeklyLoad * monotony;

  let strength = 0;
  let endurance = 0;
  let power = 0;
  let fatigue = 22;
  let wellness = 8.2;
  let hrv = 76;
  let cmj = 44;
  const flags = [];

  sessions.forEach((s, i) => {
    const prev = i > 0 ? sessions[i - 1] : null;
    const next = i < sessions.length - 1 ? sessions[i + 1] : null;

    strength += s.strength;
    endurance += s.endurance;
    power += s.power;
    fatigue += s.fatigue;

    const hard = s.load >= 280 || s.id === "strength_full";
    const prevHard = prev && (prev.load >= 280 || prev.id === "strength_full");

    if (hard && prevHard) {
      fatigue += 8;
      wellness -= 0.6;
      hrv -= 4;
      cmj -= 1.2;
      flags.push(`Back-to-back hard days on ${DAYS[i - 1]} and ${DAYS[i]}`);
    }

    if (
      (s.id === "intervals" || s.id === "long_run" || s.id === "repeat_sprints") &&
      next?.id === "strength_full"
    ) {
      fatigue += 7;
      strength -= 4;
      wellness -= 0.5;
      flags.push(
        `Endurance immediately before heavy strength reduces session quality (${DAYS[i]} → ${DAYS[i + 1]})`
      );
    }

    if ((s.id === "strength_full" || s.id === "strength_low_vol") && next?.id === "intervals") {
      fatigue += 4;
      endurance -= 2;
    }

    if (s.id === "sprints" && fatigue < 40) {
      power += 3;
    }

    if (s.id === "sprints" && fatigue >= 40) {
      power -= 4;
      cmj -= 1;
      flags.push(`Sprint quality likely compromised by fatigue on ${DAYS[i]}`);
    }
  });

  if (trainingDays > scenario.sessionsAllowed) {
    flags.push(
      `Too many training days selected for this scenario (${trainingDays}/${scenario.sessionsAllowed})`
    );
    fatigue += 8;
  }

  if (monotony > 2.2) {
    flags.push("High monotony: daily loads are too similar across the week");
    fatigue += 7;
    wellness -= 0.8;
    hrv -= 5;
    cmj -= 1.2;
  }

  if (strain > 4200) {
    flags.push("High strain: total weekly stress is excessive");
    fatigue += 6;
    wellness -= 0.6;
    hrv -= 4;
  }

  if (weeklyLoad > 1450 && scenario.id === "busy-10k") {
    flags.push("Weekly load may be unrealistic for the busy professional case");
    wellness -= 0.6;
  }

  if (scenario.priority === "endurance" && endurance < strength) {
    flags.push("Priority mismatch: endurance should lead this week");
  }

  if (scenario.priority === "endurance-power" && power < 10) {
    flags.push("Not enough protected speed/power exposure for the soccer case");
  }

  if (fatigue > 55) {
    wellness -= 1.2;
    hrv -= 6;
    cmj -= 2.2;
  }

  wellness = Math.max(1, Math.min(10, Number(wellness.toFixed(1))));
  hrv = Math.max(40, Math.round(hrv));
  cmj = Math.max(30, Number(cmj.toFixed(1)));

  const redFlagCombo =
    weeklyLoad > 0 && wellness <= 6.5 && hrv <= 68 && cmj <= 41.5;

  if (redFlagCombo) {
    flags.push(
      "Multiple monitoring flags align: load spike/recovery issue likely needs a program change"
    );
  }

  const score = Math.max(
    0,
    Math.round(
      100 -
        flags.length * 8 -
        Math.max(0, trainingDays - scenario.sessionsAllowed) * 4 -
        Math.max(0, monotony - 2) * 10 +
        Math.min(strength, scenario.target.strength) * 0.8 +
        Math.min(endurance, scenario.target.endurance) * 0.8 +
        Math.min(power, scenario.target.power) * 0.8
    )
  );

  const win =
    score >= 82 &&
    strength >= scenario.target.strength * 0.8 &&
    endurance >= scenario.target.endurance * 0.8 &&
    power >= scenario.target.power * 0.75 &&
    !flags.some((f) => f.includes("Priority mismatch"));

  return {
    sessions,
    weeklyLoad,
    monotony: Number(monotony.toFixed(2)),
    strain: Math.round(strain),
    strength: Math.round(strength),
    endurance: Math.round(endurance),
    power: Math.round(power),
    fatigue: Math.round(fatigue),
    wellness,
    hrv,
    cmj,
    redFlagCombo,
    flags,
    score,
    win,
  };
}

function MetricCard({ label, value, hint, valueColor }) {
  return (
    <div
      style={{
        border: `1px solid ${COLORS.border}`,
        borderRadius: 16,
        padding: 16,
        background: COLORS.white,
      }}
    >
      <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.slate, marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: valueColor || COLORS.black }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: COLORS.slate, marginTop: 6 }}>{hint}</div>
    </div>
  );
}

function ProgressBar({ value, color = COLORS.blue }) {
  return (
    <div
      style={{
        width: "100%",
        height: 14,
        background: COLORS.blueLight,
        borderRadius: 999,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${Math.max(0, Math.min(100, value))}%`,
          height: "100%",
          background: color,
        }}
      />
    </div>
  );
}

export default function App() {
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);
  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const [selected, setSelected] = useState(scenario.starter);

  useEffect(() => {
    setSelected(scenario.starter);
  }, [scenarioId]);

  const result = useMemo(() => computeWeek(selected, scenario), [selected, scenario]);

  function updateDay(dayIndex, sessionId) {
    const next = [...selected];
    next[dayIndex] = sessionId;
    setSelected(next);
  }

  function resetWeek() {
    setSelected(scenario.starter);
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: `linear-gradient(180deg, ${COLORS.white} 0%, ${COLORS.blueLight} 100%)`,
        padding: 24,
        fontFamily:
          "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        color: COLORS.black,
      }}
    >
      <div style={{ maxWidth: 1300, margin: "0 auto" }}>
        <div
          style={{
            background: `linear-gradient(135deg, ${COLORS.blue} 0%, ${COLORS.blueDark} 100%)`,
            borderRadius: 24,
            padding: 24,
            boxShadow: "0 10px 28px rgba(0, 82, 196, 0.22)",
            marginBottom: 24,
            color: COLORS.white,
          }}
        >
          <h1 style={{ margin: 0, fontSize: 40, color: COLORS.white }}>Microcycle Mayhem</h1>
          <p style={{ marginTop: 12, color: "rgba(255,255,255,0.92)", fontSize: 18, lineHeight: 1.6 }}>
            Build a weekly concurrent training plan without wrecking recovery. Place priority
            sessions first, avoid excessive monotony, and respond to meaningful monitoring flags
            rather than one isolated number.
          </p>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 20 }}>
            {SCENARIOS.map((s) => (
              <button
                key={s.id}
                onClick={() => setScenarioId(s.id)}
                style={{
                  padding: "12px 16px",
                  borderRadius: 12,
                  border: scenarioId === s.id ? `2px solid ${COLORS.gold}` : "1px solid rgba(255,255,255,0.35)",
                  background: scenarioId === s.id ? COLORS.gold : "rgba(255,255,255,0.14)",
                  color: scenarioId === s.id ? COLORS.black : COLORS.white,
                  cursor: "pointer",
                  fontWeight: 700,
                }}
              >
                {s.title}
              </button>
            ))}
            <button
              onClick={resetWeek}
              style={{
                padding: "12px 16px",
                borderRadius: 12,
                border: `1px solid ${COLORS.white}`,
                background: COLORS.white,
                color: COLORS.blue,
                cursor: "pointer",
                fontWeight: 700,
              }}
            >
              Reset week
            </button>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.2fr 0.9fr",
            gap: 24,
            alignItems: "start",
          }}
        >
          <div>
            <div
              style={{
                background: COLORS.white,
                borderRadius: 24,
                padding: 24,
                border: `1px solid ${COLORS.border}`,
                boxShadow: "0 8px 24px rgba(0, 82, 196, 0.08)",
                marginBottom: 24,
              }}
            >
              <h2 style={{ marginTop: 0 }}>{scenario.title}</h2>
              <p style={{ color: COLORS.slate, lineHeight: 1.6 }}>{scenario.summary}</p>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
                {scenario.tips.map((tip) => (
                  <span
                    key={tip}
                    style={{
                      background: COLORS.blueLight,
                      color: COLORS.blue,
                      padding: "8px 12px",
                      borderRadius: 999,
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    {tip}
                  </span>
                ))}
              </div>

              <div
  style={{
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: 16,
    marginBottom: 20,
  }}
>
  <div
    style={{
      border: `1px solid ${COLORS.border}`,
      borderRadius: 16,
      padding: 16,
      background: COLORS.blueLight,
    }}
  >
    <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.blue, marginBottom: 8 }}>
      What to monitor
    </div>
    <ul style={{ margin: 0, paddingLeft: 18, color: COLORS.black, lineHeight: 1.7, fontSize: 13 }}>
      {scenario.monitoring.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  </div>

  <div
    style={{
      border: `1px solid ${COLORS.gold}`,
      borderRadius: 16,
      padding: 16,
      background: COLORS.goldLight,
    }}
  >
    <div style={{ fontSize: 14, fontWeight: 700, color: "#7A5B00", marginBottom: 8 }}>
      Adjust if...
    </div>
    <ul style={{ margin: 0, paddingLeft: 18, color: COLORS.black, lineHeight: 1.7, fontSize: 13 }}>
      {scenario.redFlags.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  </div>
</div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: 16,
                }}
              >
                {DAYS.map((day, index) => {
                  const session = getSession(selected[index]);
                  return (
                    <div
                      key={day}
                      style={{
                        border: `1px solid ${COLORS.border}`,
                        borderRadius: 16,
                        padding: 16,
                        background: COLORS.white,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: 10,
                        }}
                      >
                        <div style={{ fontSize: 20, fontWeight: 700 }}>{day}</div>
                        <span
                          style={{
                            fontSize: 12,
                            background: COLORS.goldLight,
                            border: `1px solid ${COLORS.gold}`,
                            borderRadius: 999,
                            padding: "6px 10px",
                            fontWeight: 600,
                          }}
                        >
                          Load {session.load}
                        </span>
                      </div>

                      <select
                        value={selected[index]}
                        onChange={(e) => updateDay(index, e.target.value)}
                        style={{
                          width: "100%",
                          padding: 10,
                          borderRadius: 10,
                          border: `1px solid ${COLORS.border}`,
                          background: COLORS.white,
                          fontSize: 14,
                          color: COLORS.black,
                        }}
                      >
                        {SESSION_BANK.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.name}
                          </option>
                        ))}
                      </select>

                      <div style={{ marginTop: 10, fontSize: 14, color: COLORS.slate }}>
                        {session.desc}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div
              style={{
                background: COLORS.white,
                borderRadius: 24,
                padding: 24,
                border: `1px solid ${COLORS.border}`,
                boxShadow: "0 8px 24px rgba(0, 82, 196, 0.08)",
              }}
            >
              <h2 style={{ marginTop: 0 }}>Performance dashboard</h2>
              <p style={{ color: COLORS.slate }}>
                Students see the effect of programming decisions immediately.
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: 16,
                }}
              >
                <MetricCard
                  label="Strength"
                  value={result.strength}
                  hint={`Target: ${scenario.target.strength}+`}
                  valueColor={COLORS.blue}
                />
                <MetricCard
                  label="Endurance"
                  value={result.endurance}
                  hint={`Target: ${scenario.target.endurance}+`}
                  valueColor="#0F766E"
                />
                <MetricCard
                  label="Power"
                  value={result.power}
                  hint={`Target: ${scenario.target.power}+`}
                  valueColor={COLORS.goldDark}
                />
                <MetricCard
                  label="Weekly load"
                  value={result.weeklyLoad}
                  hint="Session RPE-style arbitrary units"
                />
                <MetricCard
                  label="Monotony"
                  value={result.monotony}
                  hint="High = loads too similar across the week"
                />
                <MetricCard
                  label="Strain"
                  value={result.strain}
                  hint="Weekly load × monotony"
                />
                <MetricCard
                  label="Wellness"
                  value={`${result.wellness}/10`}
                  hint="Lower values suggest recovery strain"
                />
                <MetricCard
                  label="HRV"
                  value={result.hrv}
                  hint="Readiness proxy"
                />
                <MetricCard
                  label="CMJ"
                  value={`${result.cmj} cm`}
                  hint="Power/readiness proxy"
                />
              </div>
            </div>
          </div>

          <div>
            <div
              style={{
                background: COLORS.white,
                borderRadius: 24,
                padding: 24,
                border: `1px solid ${COLORS.border}`,
                boxShadow: "0 8px 24px rgba(0, 82, 196, 0.08)",
                marginBottom: 24,
              }}
            >
              <h2 style={{ marginTop: 0 }}>Coach score</h2>
              <div style={{ fontSize: 56, fontWeight: 800, marginBottom: 12 }}>
                {result.score}
              </div>
              <ProgressBar value={result.score} color={COLORS.blue} />

              <p style={{ marginTop: 14, color: COLORS.slate, lineHeight: 1.6 }}>
                {result.win
                  ? "Strong week: priorities are mostly protected."
                  : "Keep adjusting the week to improve adaptation and recovery."}
              </p>
            </div>

            <div
              style={{
                background: COLORS.white,
                borderRadius: 24,
                padding: 24,
                border: `1px solid ${COLORS.border}`,
                boxShadow: "0 8px 24px rgba(0, 82, 196, 0.08)",
                marginBottom: 24,
              }}
            >
              <h2 style={{ marginTop: 0 }}>Monitoring flags</h2>
              <p style={{ color: COLORS.slate }}>
                The game rewards students for acting on patterns, not panicking over one isolated
                value.
              </p>

              {result.flags.length === 0 ? (
                <div
                  style={{
                    border: `1px solid ${COLORS.blue}`,
                    background: COLORS.blueLight,
                    color: COLORS.blue,
                    borderRadius: 16,
                    padding: 16,
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  No major red flags yet. This usually means your week has decent variation and
                  clearer priorities.
                </div>
              ) : (
                <div style={{ display: "grid", gap: 12 }}>
                  {result.flags.map((flag) => (
                    <div
                      key={flag}
                      style={{
                        border: `1px solid ${COLORS.gold}`,
                        background: COLORS.goldLight,
                        color: "#7A5B00",
                        borderRadius: 16,
                        padding: 14,
                        fontSize: 14,
                      }}
                    >
                      {flag}
                    </div>
                  ))}
                </div>
              )}

              {result.redFlagCombo && (
                <div
                  style={{
                    marginTop: 16,
                    border: `1px solid ${COLORS.gold}`,
                    background: COLORS.goldLight,
                    color: "#7A5B00",
                    borderRadius: 16,
                    padding: 14,
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  Load, wellness, HRV, and CMJ are all trending the wrong way together. Students
                  should now modify the plan rather than just continuing blindly.
                </div>
              )}
            </div>

            <div
              style={{
                background: COLORS.white,
                borderRadius: 24,
                padding: 24,
                border: `1px solid ${COLORS.border}`,
                boxShadow: "0 8px 24px rgba(0, 82, 196, 0.08)",
              }}
            >
              <h2 style={{ marginTop: 0 }}>Why this teaches the content</h2>
              <ul style={{ color: COLORS.slate, lineHeight: 1.8, paddingLeft: 20 }}>
                <li>Students must decide the priority adaptation first, then build around it.</li>
                <li>They see how back-to-back hard sessions affect later quality.</li>
                <li>They learn that high monotony and high strain are programming problems.</li>
                <li>They practice interpreting combinations of monitoring metrics.</li>
                <li>The scenarios reflect class-style case studies.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}