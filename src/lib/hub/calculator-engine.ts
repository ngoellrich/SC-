import type { PriceBreakdown } from "./types";
import {
  PANELS, INVERTERS, BATTERIES, MOUNTING_TYPES, BACKUP_TYPES,
  ADDITIONAL_WORK, INSTALLERS, BATTERY_ONLY_ADDER,
} from "./mock-data";

interface CalcInput {
  installer: string;
  projectType: string;
  panel: string;
  numPanels: number;
  inverter: string;
  battery: string;
  numBatteries: number;
  mounting: string;
  backup: string;
  addWork: string[];
  secondSystem: boolean;
  commAmt: number;  // raw commission $ amount
}

export function calcPrice(input: CalcInput): PriceBreakdown {
  const {
    installer, projectType, panel, numPanels, inverter,
    battery, numBatteries, mounting, backup, addWork,
    secondSystem, commAmt: rawCommAmt,
  } = input;

  const solar = projectType !== "Battery Only";
  const hasBatt = projectType !== "Solar Only";

  let watts = 0, kw = 0, panelCost = 0, invCost = 0, battCost = 0, mountCost = 0, backupCost = 0;

  // Panel cost (PPW-based)
  if (solar && panel && numPanels) {
    const p = PANELS.find(x => x.name === panel);
    if (p) {
      watts = p.wattage * numPanels;
      kw = watts / 1000;
      panelCost = (p.prices[installer] ?? 0) * watts;
    }
  }

  // Inverter cost (PPW-based)
  if (inverter && watts > 0) {
    const i = INVERTERS.find(x => x.name === inverter);
    if (i) invCost = (i.ppw[installer] ?? 0) * watts;
  }

  // Battery cost (flat, tiered by quantity)
  if (hasBatt && battery && numBatteries) {
    battCost = BATTERIES[battery]?.[installer]?.[String(numBatteries)] ?? 0;
  }

  // Mounting cost (PPW-based)
  if (mounting && watts > 0) {
    const m = MOUNTING_TYPES.find(x => x.name === mounting);
    if (m) mountCost = (m.ppw[installer] ?? 0) * watts;
  }

  // Backup cost (flat)
  if (backup) {
    const b = BACKUP_TYPES.find(x => x.name === backup);
    if (b) backupCost = b.prices[installer] ?? 0;
  }

  // Battery Only adder (flat)
  const battOnlyAdder = projectType === "Battery Only" ? (BATTERY_ONLY_ADDER[installer] ?? 0) : 0;

  // Additional work (flat per item)
  let addTotal = 0;
  const addBreak = (addWork || []).map(n => {
    const w = ADDITIONAL_WORK.find(x => x.name === n);
    const c = w ? (w.prices[installer] ?? 0) : 0;
    addTotal += c;
    return { name: n, cost: c };
  });

  // Second system cost (flat)
  const secCost = secondSystem ? (INSTALLERS[installer]?.second_system_cost ?? 0) : 0;

  // Commission (clamped to raw amount)
  const commAmt = Math.max(0, rawCommAmt);

  // Totals
  const base = panelCost + invCost + battCost + mountCost + backupCost + battOnlyAdder + addTotal + secCost;
  const total = base + commAmt;
  const effPPW = watts > 0 ? total / watts : 0;

  return {
    panelCost, invCost, battCost, mountCost, backupCost,
    battOnlyAdder, addTotal, addBreak, secCost,
    commAmt, base, total, kw, watts, effPPW,
  };
}
