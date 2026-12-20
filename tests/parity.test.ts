import { describe, expect, test } from "bun:test";
import { BASE_CASES, GROUPS, PARITY_CASES } from "./parity/cases.ts";
import { scorePixels } from "./parity/score.ts";

function solidPixels(width: number, height: number, channel: [number, number, number] = [10, 20, 30]): Uint8Array {
  const data = new Uint8Array(width * height * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = channel[0];
    data[i + 1] = channel[1];
    data[i + 2] = channel[2];
    data[i + 3] = 255;
  }
  return data;
}

describe("scorePixels", () => {
  test("identical images pass with zero difference", () => {
    expect(scorePixels(solidPixels(4, 4), solidPixels(4, 4), 4, 4)).toEqual({ meanAbs: 0, badFraction: 0, pass: true });
  });

  test("a uniform delta of 1 fails the mean threshold", () => {
    const score = scorePixels(solidPixels(2, 2), solidPixels(2, 2, [11, 21, 31]), 2, 2);
    expect(score.meanAbs).toBe(1);
    expect(score.badFraction).toBe(0);
    expect(score.pass).toBe(false);
  });

  test("mean exactly at 0.5 passes and one channel step above fails", () => {
    const a = new Uint8Array([10, 10, 10, 255, 10, 10, 10, 255]);
    const atLimit = new Uint8Array([11, 11, 11, 255, 10, 10, 10, 255]);
    const atScore = scorePixels(a, atLimit, 2, 1);
    expect(atScore.meanAbs).toBe(0.5);
    expect(atScore.pass).toBe(true);
    const above = new Uint8Array([11, 11, 11, 255, 11, 10, 10, 255]);
    expect(scorePixels(a, above, 2, 1).pass).toBe(false);
  });

  test("a block of channel-delta-9 pixels over 0.5% fails the bad fraction", () => {
    const width = 100;
    const height = 100;
    const a = solidPixels(width, height);
    const b = solidPixels(width, height);
    for (let i = 0; i < 51; i++) b[i * 4] = 19;
    const score = scorePixels(a, b, width, height);
    expect(score.badFraction).toBeCloseTo(0.0051, 10);
    expect(score.meanAbs).toBeLessThan(0.5);
    expect(score.pass).toBe(false);
  });

  test("exactly 0.5% bad pixels passes and a delta of 8 is not bad", () => {
    const width = 100;
    const height = 100;
    const a = solidPixels(width, height);
    const atLimit = solidPixels(width, height);
    for (let i = 0; i < 50; i++) atLimit[i * 4] = 19;
    const atScore = scorePixels(a, atLimit, width, height);
    expect(atScore.badFraction).toBe(0.005);
    expect(atScore.pass).toBe(true);

    const deltaEight = solidPixels(width, height);
    for (let i = 0; i < 50; i++) deltaEight[i * 4] = 18;
    const eightScore = scorePixels(a, deltaEight, width, height);
    expect(eightScore.badFraction).toBe(0);
    expect(eightScore.pass).toBe(true);
  });
});

describe("parity cases", () => {
  test("the base list has 90 cases with unique names", () => {
    expect(BASE_CASES).toHaveLength(90);
    expect(new Set(BASE_CASES.map((c) => c.name)).size).toBe(90);
  });

  test("every group prefix is present", () => {
    for (const group of GROUPS) {
      const inGroup = BASE_CASES.filter((c) => c.group === group);
      expect(inGroup.length).toBeGreaterThan(0);
      for (const c of inGroup) expect(c.name.startsWith(`${group}-`)).toBe(true);
    }
    expect(new Set(BASE_CASES.map((c) => c.group))).toEqual(new Set(GROUPS));
  });

  test("every base case runs in light and dark", () => {
    expect(PARITY_CASES).toHaveLength(180);
    expect(PARITY_CASES.filter((c) => c.scheme === "light")).toHaveLength(90);
    expect(PARITY_CASES.filter((c) => c.scheme === "dark")).toHaveLength(90);
  });
});
