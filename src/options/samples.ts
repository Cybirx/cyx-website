// The code that is written in the backgrounds. It describes a company and the software it runs on.
export const company = `const company = defineSystem({
  teams: ["sales", "support", "finance"],
  customers: ["website", "mobile app"],
  services: [bookings, payments, reports],
});

export async function run(request) {
  const user = await company.signIn(request);
  const order = await bookings.create(user);

  await payments.charge(order);
  await support.notify(user, order);

  return reports.record(order); // one system
}`;

export const files = [
  `// bookings.ts
export async function create(user, trip) {
  const flight = await flights.hold(trip);
  const hotel = await hotels.hold(trip);

  const booking = await db.bookings.insert({
    customer: user.id,
    flight: flight.id,
    hotel: hotel.id,
    status: "awaiting_payment",
  });

  await notify(user, booking);
  return booking;
}

export async function confirm(booking) {
  await payments.charge(booking);
  await flights.issue(booking.flight);
  return db.bookings.update(booking.id, {
    status: "confirmed",
  });
}
`,
  `// organisation.ts
export const teams = {
  sales: ["quotes", "customers"],
  bookings: ["flights", "hotels"],
  finance: ["invoices", "refunds"],
  support: ["messages", "returns"],
};

export function access(member) {
  const team = teams[member.team];
  if (!team) return "read_only";

  return team.map((area) => ({
    area,
    open: member.role !== "guest",
  }));
}

export const branches = await db.branches.list({
  orderBy: "opened_at",
});
`,
  `-- schema.sql
create table bookings (
  id          serial primary key,
  customer    integer not null,
  flight      integer,
  hotel       integer,
  total       integer not null,
  status      text default 'awaiting_payment',
  created_at  timestamptz default now()
);

create index on bookings (customer);

select team, count(*) as orders
from bookings
where status = 'confirmed'
group by team
order by orders desc;
`,
];

const words =
  /(\/\/.*|--.*)|("[^"]*"|'[^']*')|\b(const|export|async|function|await|return|if|new|create|table|index|on|select|from|where|group|order|by|as|desc|not|null|default|primary|key|count)\b|([\w$.]+(?=\())/g;

/** Splits a line into parts with a kind: 0 plain, 1 keyword, 2 text, 3 comment, 4 name of a function. */
export function parts(line: string) {
  const all: { text: string; kind: number }[] = [];
  let last = 0;
  for (const found of line.matchAll(words)) {
    if (found.index > last) all.push({ text: line.slice(last, found.index), kind: 0 });
    all.push({ text: found[0], kind: found[1] ? 3 : found[2] ? 2 : found[3] ? 1 : 4 });
    last = found.index + found[0].length;
  }
  if (last < line.length) all.push({ text: line.slice(last), kind: 0 });
  return all;
}
