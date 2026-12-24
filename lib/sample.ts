// Made-up groups to show until real groups can be saved (Week 3).
//
// The ids are written by hand instead of coming from crypto.randomUUID(). That way the
// pages show exactly the same thing on every visit, and Next.js can build them ahead of time.

import { addExpense, type Group } from "./group";
import type { Expense } from "./settle";

const ana = "member-ana";
const ben = "member-ben";
const cal = "member-cal";
const dee = "member-dee";

const lakeWeekend: Group = {
  id: "lake-weekend",
  name: "Lake weekend",
  members: [
    { id: ana, name: "Ana" },
    { id: ben, name: "Ben" },
    { id: cal, name: "Cal" },
    { id: dee, name: "Dee" },
  ],
  expenses: [],
};

const lakeExpenses: Expense[] = [
  {
    // Dee left after one night, so she has 1 share and everyone else has 2.
    description: "Cabin, 2 nights",
    amountCents: 48000,
    paidBy: ana,
    split: {
      type: "shares",
      weights: [
        { person: ana, weight: 2 },
        { person: ben, weight: 2 },
        { person: cal, weight: 2 },
        { person: dee, weight: 1 },
      ],
    },
  },
  {
    description: "Groceries",
    amountCents: 9640,
    paidBy: ben,
    split: { type: "even", among: [ana, ben, cal, dee] },
  },
  {
    // Ben drove up separately, so he doesn't share the gas.
    description: "Gas",
    amountCents: 5800,
    paidBy: cal,
    split: { type: "even", among: [ana, cal, dee] },
  },
  {
    description: "Dinner at the marina",
    amountCents: 14275,
    paidBy: dee,
    split: {
      type: "exact",
      shares: [
        { person: ana, amountCents: 3850 },
        { person: ben, amountCents: 4125 },
        { person: cal, amountCents: 3000 },
        { person: dee, amountCents: 3300 },
      ],
    },
  },
  {
    description: "Kayak rental",
    amountCents: 7500,
    paidBy: ben,
    split: {
      type: "percent",
      percents: [
        { person: ana, weight: 40 },
        { person: ben, weight: 40 },
        { person: dee, weight: 20 },
      ],
    },
  },
];

const eli = "member-eli";
const fay = "member-fay";
const gus = "member-gus";

const mapleStreet: Group = {
  id: "maple-street",
  name: "Maple Street apartment",
  members: [
    { id: eli, name: "Eli" },
    { id: fay, name: "Fay" },
    { id: gus, name: "Gus" },
  ],
  expenses: [],
};

const mapleExpenses: Expense[] = [
  {
    // Eli has the biggest room.
    description: "December rent",
    amountCents: 240000,
    paidBy: fay,
    split: {
      type: "percent",
      percents: [
        { person: eli, weight: 40 },
        { person: fay, weight: 30 },
        { person: gus, weight: 30 },
      ],
    },
  },
  {
    description: "Internet",
    amountCents: 6500,
    paidBy: gus,
    split: { type: "even", among: [eli, fay, gus] },
  },
];

/** The sample groups, built with addExpense so every expense is checked like a real one. */
export const sampleGroups: Group[] = [
  lakeExpenses.reduce(addExpense, lakeWeekend),
  mapleExpenses.reduce(addExpense, mapleStreet),
];

/** Finds a sample group by the id in its address, or undefined if there isn't one. */
export function findSampleGroup(id: string): Group | undefined {
  return sampleGroups.find((group) => group.id === id);
}
