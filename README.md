# tabsplit

Split shared costs with roommates or on a trip. Everyone logs what they paid, and tabsplit works
out the fewest payments needed to settle up.

> **Status:** in progress. The settle-up engine is built and tested; the web app is next.

## Features

- [x] Exact money math in whole cents (no floating-point rounding errors)
- [x] Even splits where leftover pennies are handed out fairly, so totals always match
- [x] Settle-up algorithm that turns a pile of expenses into a short list of payments
- [x] Exact-amount splits ("I had $12 of the $20 lunch"), checked to add up to the total
- [x] Splits by percentage (60/40) or by shares (2 nights vs 1 night), with pennies rounded fairly
- [ ] Groups, members and expenses in a web app
- [ ] Accounts and invite links
- [ ] Live updates when someone in the group adds an expense

## How it works

### Splits

Each expense says how it's split: evenly, by an exact amount for each person, by percentage, or by
shares. Every kind is turned into the same thing, a list of each person's share in cents, so the
rest of the code doesn't care which kind of split was used. Exact amounts must add up to the total,
and percentages must add up to 100, or the expense is rejected.

Percentages and shares rarely divide into whole cents. tabsplit uses the
[largest remainder method](https://en.wikipedia.org/wiki/Largest_remainder_method): everyone's
share is rounded down, then the leftover pennies go one each to the people who lost the most in
rounding. The shares always add up to exactly the total.

### Balances

Every expense adds the full amount to the payer's balance and subtracts each person's share from
theirs. A positive balance means the group owes you; a negative one means you owe the group. All
balances always add up to exactly zero.

### Settling up

tabsplit uses a greedy algorithm: the person who owes the most pays the person who is owed the most,
as much as they can, and this repeats until everyone is at zero. Each payment fully settles at least
one person, so a group of `n` people never needs more than `n - 1` payments. A chain like
"Ana owes Ben, Ben owes Cal" collapses into a single payment from Ana to Cal.

Finding the true minimum number of payments is NP-hard, so the greedy approach is the practical choice.

## Tech stack

- TypeScript, Next.js (App Router), React, Tailwind CSS
- Vitest for tests, Prettier for formatting

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
npm test        # run the test suite
npm run format  # format the code with Prettier
npm run dev     # start the app at http://localhost:3000
```

## Project structure

```
lib/money.ts     cents parsing, formatting, even and weighted splits
lib/split.ts     split types (even, exact, percent, shares) and each person's share
lib/settle.ts    balances and the settle-up algorithm
lib/*.test.ts    tests
app/             the Next.js web app
```

## License

MIT, see [LICENSE](LICENSE).
