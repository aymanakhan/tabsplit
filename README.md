# tabsplit

Split shared costs with roommates or on a trip. Everyone logs what they paid, and tabsplit works
out a short list of payments that settles everyone up: never more than one fewer than the number
of people.

> **Status:** in progress. The settle-up engine is built and tested, and the web app has started:
> you can open a sample group, add expenses to it and watch the balances and settle-up payments
> change. Nothing is saved yet, so added expenses disappear on refresh.

## Screenshots

A group's page: who pays whom, everyone's balance, and a form that splits an expense any of four
ways.

![The Lake weekend group, with its expenses, balances, settle-up payments and the add-expense form](docs/group.png)

|                   Home page                    |                                              On a phone                                               |
| :--------------------------------------------: | :---------------------------------------------------------------------------------------------------: |
| ![Home page listing two groups](docs/home.png) | <img src="docs/phone.png" alt="The group page on a phone, with settle-up payments first" width="260"> |

## Features

- [x] Exact money math in whole cents (no floating-point rounding errors), refusing amounts too
      large to store exactly instead of silently rounding them
- [x] Even splits where leftover pennies are handed out fairly, so totals always match
- [x] Settle-up algorithm that turns a pile of expenses into a short list of payments
- [x] Exact-amount splits ("I had $12 of the $20 lunch"), checked to add up to the total
- [x] Splits by percentage (60/40) or by shares (2 nights vs 1 night), with pennies rounded fairly
- [x] Groups whose members have stable ids, so renaming someone never breaks their expenses
- [x] Home page listing your groups, and a page for each one at its own address (`/groups/<id>`)
- [x] Each group's expenses and everyone's balance
- [x] Form for adding an expense, split evenly or by amount, percent or shares, with clear messages
      when something's wrong
- [x] Settle-up panel showing who pays whom, updated as expenses are added
- [x] Layout that works on phones, with the settle-up payments first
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

### Groups

A group holds its members and expenses. Each member gets a random id when they join, and
expenses point at that id rather than at a name, so a rename can't break anything. Names must be
unique within a group (ignoring case) so people can tell members apart, and a member can only be
removed if no expense mentions them. Every change returns a new group instead of editing the old
one, which keeps the code easy to test and fits how React tracks state.

### Pages

`/` lists the groups and `/groups/<id>` shows one of them. A single file, `app/groups/[id]/page.tsx`,
handles every group: it looks up the id from the address, or shows a "not found" page if there's no
such group. The sample groups' pages are built ahead of time, so they load as ready-made HTML.

### Adding an expense

The form keeps what you type in React state. When you submit it, `readExpense` in
`lib/expenseForm.ts` turns the text into an expense or explains what's wrong, and the form shows
that message without losing what you typed. Choosing how to split swaps the checkboxes for a box per
person, and anyone left blank isn't part of the expense. Percentages and shares must be whole
numbers, which keeps the math exact. The group itself is also state. Balances and settle-up
payments are recalculated from its expenses every time it changes, so they can never disagree.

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
- Vitest and Testing Library for tests, Prettier for formatting

## Run it locally

Requires Node.js 24.15 or newer.

```bash
npm install
npm test           # run the test suite
npm run typecheck  # check types without running anything
npm run lint       # look for likely mistakes with ESLint
npm run format     # format the code with Prettier
npm run dev        # start the app at http://localhost:3000
```

## Project structure

```
lib/money.ts        cents parsing, formatting, even and weighted splits
lib/split.ts        split types (even, exact, percent, shares) and each person's share
lib/settle.ts       balances and the settle-up algorithm
lib/group.ts        groups and members with ids
lib/expenseForm.ts  turns the form's text into an expense
lib/sample.ts       the sample groups
lib/*.test.ts       tests
app/                the shared layout, home page and "not found" page
app/groups/[id]/    the page for one group
docs/               screenshots for this README
components/         React components (GroupView puts the page together from the others)
```

## License

MIT, see [LICENSE](LICENSE).
