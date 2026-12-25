import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { classes, frame, text, trace, vars, type ClassSpecs, type NamedMarks } from "../builders";

const ALL: ClassSpecs = {
  lot: { name: "ParkingLot", at: [1, 0], fields: ["policy"], methods: ["enter(vehicle)", "leave(ticket)"] },
  level: { name: "Level", at: [0, 1], methods: ["free_for(vehicle)"] },
  ticket: { name: "Ticket", at: [1, 1], fields: ["vehicle", "entered_at"] },
  policy: { name: "FeePolicy", type: "interface", at: [2, 1], methods: ["fee(ticket)"] },
  spot: { name: "ParkingSpot", at: [0, 2], fields: ["size"], methods: ["fits(vehicle)"] },
  hourly: { name: "HourlyFee", at: [1, 2], fields: ["rates"], methods: ["fee(ticket)"] },
  grace: { name: "GracePeriod", at: [2, 2], fields: ["base", "minutes"], methods: ["fee(ticket)"] },
  vehicle: { name: "Vehicle", at: [0, 3], fields: ["plate", "type"] },
};
const LINKS = [
  "lot composition level: 1..*",
  "level composition spot: 1..*",
  "spot association vehicle: 0..1",
  "lot association ticket",
  "ticket association spot: 1",
  "ticket association policy: 1",
  "hourly implements policy",
  "grace implements policy",
];

function part(ids: readonly string[], marks: NamedMarks = {}) {
  const specs = Object.fromEntries(Object.entries(ALL).filter(([id]) => ids.includes(id)));
  const links = LINKS.filter((link) => {
    const [from, , to] = link.split(": ")[0].split(" ");
    return ids.includes(from) && ids.includes(to);
  });
  return classes(specs, links, marks);
}

const PLACE = ["lot", "level", "spot", "vehicle"];
const FIRST = [...PLACE, "ticket", "policy", "hourly"];
const SECOND = [...FIRST, "grace"];

const CAR_RATE = 50;
const minutes = (clock: string) => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
const hourly = (from: string, to: string) => CAR_RATE * Math.max(1, Math.ceil((minutes(to) - minutes(from)) / 60));
const grace = (from: string, to: string) => (minutes(to) - minutes(from) <= 15 ? 0 : hourly(from, to));

const NONE = "-";
const stay = (values: { rule: string; in: string; out?: string; fee?: number }, changed: string[] = []) =>
  vars({ rule: values.rule, entered: values.in, left: values.out ?? NONE, fee: values.fee ?? NONE }, changed);

const design = trace(
  text("The parking lot, one visit and one new rule", "Parking lot, একটি গাড়ির আসা-যাওয়া, আর একটি নতুন নিয়ম"),
  {
    active: text("Added, or working in this step", "এই ধাপে যোগ হলো বা কাজ করছে"),
    window: text("Used for information", "যেখান থেকে তথ্য আসছে"),
    done: text("New code", "নতুন code"),
    muted: text("Not touched by the change", "এই বদলে যাতে হাত পড়েনি"),
  },
  [
    {
      id: "build",
      label: text("The classes", "Class-গুলো"),
      frames: [
        frame(
          text("The building", "আগে দালানটি"),
          text(
            "A lot has levels, and a level has spots. Neither makes sense without its parent, so both links are composition.",
            "Lot-এর ভেতরে level, level-এর ভেতরে spot। দালান ছাড়া তলা হয় না, তলা ছাড়া spot-ও নয়। তাই দুটি সম্পর্কই composition।",
          ),
          [part(["lot", "level", "spot"], { active: ["lot", "level", "spot", "lot>level", "level>spot"] })],
        ),
        frame(
          text("The spot decides who fits", "কে আঁটবে, বলে spot"),
          text(
            "A spot knows its size and whether it is taken. `fits(vehicle)` compares the two sizes, so nobody else needs that rule.",
            "Spot জানে সে কত বড়, আর সে খালি কি না। `fits(vehicle)` মাপ মিলিয়ে উত্তর দেয়, নিয়মটি আর কোথাও লিখতে হয় না।",
          ),
          [part(PLACE, { active: ["vehicle", "spot>vehicle", "spot.fits(vehicle)"], window: ["spot"] })],
        ),
        frame(
          text("The ticket remembers one stay", "Ticket মনে রাখে একবারের থাকা"),
          text(
            "Entry time belongs to neither the car, which comes back tomorrow, nor the spot, which has many cars a day. It belongs to the `Ticket`.",
            "ঢোকার সময়টি গাড়ির নয়, কারণ গাড়িটি কাল আবার আসবে। Spot-এরও নয়, সেখানে দিনে অনেক গাড়ি দাঁড়ায়। এটি থাকবে `Ticket`-এ।",
          ),
          [part([...PLACE, "ticket"], { active: ["ticket", "ticket.entered_at", "lot>ticket", "ticket>spot"] })],
        ),
        frame(
          text("The price rule stands apart", "ভাড়ার নিয়ম আলাদা"),
          text(
            "Prices change far more often than buildings. So the calculation sits behind `FeePolicy`, and each ticket keeps the policy it was issued under.",
            "দালান সহজে বদলায় না, কিন্তু ভাড়া বদলায় প্রায়ই। তাই হিসাবটি থাকে `FeePolicy`-র আড়ালে, আর প্রতিটি ticket মনে রাখে সে কোন নিয়মে কাটা হয়েছিল।",
          ),
          [part(FIRST, { active: ["policy", "hourly", "hourly>policy", "ticket>policy"] })],
        ),
      ],
    },
    {
      id: "visit",
      label: text("One car's visit", "একটি গাড়ির আসা-যাওয়া"),
      frames: [
        frame(
          text("A car arrives at 09:00", "09:00-টায় একটি গাড়ি এলো"),
          text(
            "The lot asks every level for free spots that fit. Two answers come back, a medium spot and a large one.",
            "Lot প্রতিটি level-এর কাছে জানতে চায়, এই গাড়ির মাপে কোন spot খালি। পাওয়া গেল দুটি: একটি medium, একটি large।",
          ),
          [
            part(FIRST, { active: ["lot", "lot.enter(vehicle)"], window: ["level", "level.free_for(vehicle)", "spot", "spot.fits(vehicle)"] }),
            stay({ rule: "HourlyFee", in: "09:00" }, ["entered"]),
          ],
        ),
        frame(
          text("It gets the smallest spot that fits", "আঁটে এমন সবচেয়ে ছোট spot-টি পেল"),
          text(
            "The car takes the medium spot, which keeps the large one for a bus. The new ticket stores the spot, the time and today's policy.",
            "গাড়িটি পেল medium spot, large-টি রইল bus-এর জন্য। নতুন ticket-এ লেখা থাকল spot, সময় আর আজকের policy।",
          ),
          [
            part(FIRST, { active: ["ticket", "spot", "spot>vehicle", "ticket>spot", "ticket>policy"] }),
            stay({ rule: "HourlyFee", in: "09:00" }),
          ],
        ),
        frame(
          text("It leaves at 11:20", "11:20-এ বেরোচ্ছে"),
          text(
            "The lot asks the ticket's own policy for the fee. 2 hours 20 minutes counts as 3 started hours: 3 × 50 = 150 taka. Only then is the ticket closed and the spot freed.",
            "Lot ভাড়া জানতে চাইল ticket-এর নিজের policy-র কাছে। 2 ঘণ্টা 20 মিনিট মানে শুরু হওয়া ঘণ্টা 3টি: 3 × 50 = 150 টাকা। Ticket বন্ধ হয় আর spot খালি হয় এর পরেই।",
          ),
          [
            part(FIRST, {
              active: ["lot", "lot.leave(ticket)", "hourly", "hourly.fee(ticket)"],
              window: ["ticket", "ticket>policy"],
            }),
            stay({ rule: "HourlyFee", in: "09:00", out: "11:20", fee: hourly("09:00", "11:20") }, ["left", "fee"]),
          ],
          "success",
        ),
      ],
    },
    {
      id: "new-rule",
      label: text("First 15 minutes free", "প্রথম 15 মিনিট ফ্রি"),
      frames: [
        frame(
          text("The rule is one new class", "নিয়মটি নতুন একটি class"),
          text(
            "`GracePeriod` answers 0 for a short stay and otherwise asks the policy it wraps. Spots, levels, tickets and `HourlyFee` are not opened.",
            "অল্প সময়ের থাকায় `GracePeriod` উত্তর দেয় 0, না হলে ভেতরে রাখা policy-কে জিজ্ঞেস করে। Spot, level, ticket বা `HourlyFee`, কোনোটিই খুলতে হলো না।",
          ),
          [
            part(SECOND, { done: ["grace", "grace>policy"], muted: ["lot", "level", "spot", "vehicle", "ticket", "policy", "hourly"] }),
            stay({ rule: "HourlyFee", in: NONE }),
          ],
        ),
        frame(
          text("At 10:00 the lot switches", "10:00-টায় lot নতুন নিয়মে গেল"),
          text(
            "Somebody still has to choose the new policy. One line changes, where the lot gets its `policy`. Tickets issued from now on carry it.",
            "নতুন policy-টি বেছে নেওয়ার কাজ কাউকে করতেই হয়। বদলায় একটি লাইন, যেখানে lot-কে তার `policy` দেওয়া হয়। এখন থেকে কাটা ticket-এ এটিই থাকবে।",
          ),
          [
            part(SECOND, { active: ["lot", "lot.policy"], done: ["grace"] }),
            stay({ rule: "GracePeriod", in: NONE }, ["rule"]),
          ],
        ),
        frame(
          text("In at 10:10, out at 10:20", "10:10-এ ঢুকে 10:20-এ বেরোল"),
          text(
            "This car's ticket holds the new policy. Ten minutes is within the free time, so the fee is 0.",
            "এই গাড়ির ticket-এ আছে নতুন policy। 10 মিনিট ফ্রি সময়ের মধ্যেই পড়ে, তাই ভাড়া 0।",
          ),
          [
            part(SECOND, { active: ["grace", "grace.fee(ticket)"], window: ["ticket", "ticket>policy"] }),
            stay({ rule: "GracePeriod", in: "10:10", out: "10:20", fee: grace("10:10", "10:20") }, ["entered", "left", "fee"]),
          ],
          "success",
        ),
        frame(
          text("In at 09:55, out at 10:05", "09:55-এ ঢুকে 10:05-এ বেরোল"),
          text(
            "Also ten minutes, but this ticket was issued before the change. Its own policy still answers: one started hour, 50 taka.",
            "এটিও 10 মিনিট, তবে ticket কাটা হয়েছিল নিয়ম বদলানোর আগে। তাই হিসাব করল তার পুরোনো policy-ই: শুরু হওয়া একটি ঘণ্টা, 50 টাকা।",
          ),
          [
            part(SECOND, { active: ["hourly", "hourly.fee(ticket)"], window: ["ticket", "ticket>policy"] }),
            stay({ rule: "HourlyFee", in: "09:55", out: "10:05", fee: hourly("09:55", "10:05") }, ["rule", "entered", "left", "fee"]),
          ],
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "A `ParkingLot` has `Level` objects, and each level has `ParkingSpot` objects that know their size and whether a vehicle fits. On entry the lot picks the smallest free spot that fits and issues a `Ticket` with the spot, the entry time and the fee policy in force. On exit it asks that policy for the fee and frees the spot. The policy is an interface, `FeePolicy`, with `HourlyFee` as the first version. A new pricing rule is then a new policy class, plus the one place that chooses which policy the lot uses. Spots, levels and tickets stay as they are, unless the rule needs a fact that nobody records yet.",
    "`ParkingLot`-এর ভেতরে থাকে `Level`, প্রতিটি level-এ থাকে `ParkingSpot`। Spot নিজের মাপ জানে, কোন গাড়ি তাতে আঁটবে সেটিও বলতে পারে। গাড়ি ঢুকলে lot খালি spot-গুলোর মধ্যে আঁটে এমন সবচেয়ে ছোটটি বেছে নেয়, আর একটি `Ticket` কাটে। Ticket-এ থাকে spot, ঢোকার সময় আর তখনকার ভাড়ার নিয়ম। বেরোনোর সময় সেই নিয়ম দিয়েই ভাড়া হিসাব হয়, তারপর spot খালি হয়। নিয়মটি একটি interface, `FeePolicy`, যার প্রথম version `HourlyFee`। নতুন pricing rule মানে তাই নতুন একটি policy class, সঙ্গে শুধু সেই এক জায়গায় বদল, যেখানে ঠিক হয় lot কোন policy চালাবে। Spot, level, ticket যেমন ছিল তেমনই থাকে। ব্যতিক্রম হলো এমন নিয়ম, যাতে নতুন কোনো তথ্য লাগে যা এখনও কেউ লিখে রাখে না।",
  ),
  sections: [
    {
      id: "requirements",
      title: text("Assumptions to state", "শুরুতে যা ধরে নিচ্ছি"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "Spots are small, medium or large. A motorcycle fits anywhere, a car needs medium or large, a bus needs large.",
              "Spot তিন মাপের: small, medium, large। Motorcycle সবখানেই আঁটে, car-এর লাগে medium বা large, bus-এর শুধু large।",
            ),
            text(
              "**One bus takes one large spot.** In a popular version of this exercise a bus takes five large spots in a row. Ask which one is meant, because it changes the design.",
              "**একটি bus নেয় একটি large spot।** এই প্রশ্নের একটি জনপ্রিয় রূপে bus পাশাপাশি পাঁচটি large spot নেয়। কোনটি চাওয়া হচ্ছে জিজ্ঞেস করে নিন, কারণ design বদলে যায়।",
            ),
            text(
              "The fee is paid on exit, by vehicle type and time. A started hour counts as a full one.",
              "ভাড়া দিতে হয় বেরোনোর সময়, গাড়ির ধরন আর সময় হিসাবে। ঘণ্টা একবার শুরু হলে পুরো ঘণ্টাই ধরা হয়।",
            ),
          ],
        },
      ],
    },
    {
      id: "classes",
      title: text("The classes, step by step", "ধাপে ধাপে class-গুলো"),
      blocks: [design],
    },
    {
      id: "assigning",
      title: text("Assigning a suitable space", "ঠিক জায়গাটি বেছে দেওয়া"),
      blocks: [
        {
          type: "code",
          language: "python",
          title: text("Who fits where", "কে কোথায় আঁটে"),
          code: `from dataclasses import dataclass
from datetime import datetime, timedelta
from enum import Enum, IntEnum
from math import ceil
from typing import Protocol

class Size(IntEnum):
    SMALL = 1
    MEDIUM = 2
    LARGE = 3

class VehicleType(Enum):  # the value is the smallest spot that works
    MOTORCYCLE = Size.SMALL
    CAR = Size.MEDIUM
    BUS = Size.LARGE

@dataclass(frozen=True)
class Vehicle:
    plate: str
    type: VehicleType

@dataclass
class ParkingSpot:
    size: Size
    vehicle: Vehicle | None = None

    def fits(self, vehicle: Vehicle) -> bool:
        return self.vehicle is None and vehicle.type.value <= self.size

@dataclass
class Level:
    spots: list[ParkingSpot]

    def free_for(self, vehicle: Vehicle) -> list[ParkingSpot]:
        return [spot for spot in self.spots if spot.fits(vehicle)]`,
        },
        {
          type: "code",
          language: "python",
          title: text("Entry and exit", "ঢোকা আর বেরোনো"),
          code: `@dataclass
class Ticket:
    vehicle: Vehicle
    spot: ParkingSpot
    entered_at: datetime
    policy: "FeePolicy"
    left_at: datetime | None = None

class ParkingLot:
    def __init__(self, levels: list[Level], policy: "FeePolicy") -> None:
        self.levels = levels
        self.policy = policy

    def enter(self, vehicle: Vehicle, now: datetime) -> Ticket:
        free = [s for level in self.levels for s in level.free_for(vehicle)]
        if not free:
            raise RuntimeError(f"No space for a {vehicle.type.name}")
        spot = min(free, key=lambda s: s.size)  # keeps large spots for buses
        spot.vehicle = vehicle
        return Ticket(vehicle, spot, now, self.policy)

    def leave(self, ticket: Ticket, now: datetime) -> int:
        if ticket.left_at is not None:
            raise ValueError("This ticket has already been used")
        fee = ticket.policy.fee(ticket, now)  # can fail, so it comes first
        ticket.left_at = now
        ticket.spot.vehicle = None
        return fee`,
        },
        {
          type: "text",
          text: text(
            "**The order inside `leave` matters.** A policy can fail, for example when nobody entered a rate for a new vehicle type. The fee is therefore worked out before anything is changed. If it fails, the ticket is still open, the spot is still taken, and the driver can try again once the rate is added.",
            "**`leave`-এর ভেতরে কোনটির পর কোনটি, সেটি গুরুত্বপূর্ণ।** Policy ব্যর্থ হতে পারে, যেমন নতুন ধরনের গাড়ির ভাড়ার হার কেউ বসাতে ভুলে গেছেন। তাই কিছু বদলানোর আগেই ভাড়া হিসাব করা হয়। হিসাব ব্যর্থ হলেও ticket তখনও খোলা, spot-ও গাড়িটির নামেই আছে। হার বসানোর পর আবার চেষ্টা করলেই চালক বেরোতে পারবেন।",
          ),
        },
        {
          type: "text",
          text: text(
            "**Why no `Car` and `Bus` subclasses?** Many published solutions have them. Here the three types differ in one value, the spot they need, and in the rate, which the policy looks up. A value does not need a class. Add subclasses on the day a bus really behaves differently.",
            "**`Car` আর `Bus`-এর আলাদা subclass নেই কেন?** প্রকাশিত অনেক সমাধানেই এগুলো আছে। কিন্তু এখানে তিন ধরনের গাড়ির তফাত মোটে একটি মানে, কত বড় spot লাগে। ভাড়ার হারও আলাদা, তবে সেটি policy নিজেই দেখে নেয়। একটি মানের জন্য class লাগে না। যেদিন bus-এর আচরণ সত্যিই আলাদা হবে, subclass সেদিন আনুন।",
          ),
        },
        {
          type: "text",
          text: text(
            "**If a bus needs five spots in a row**, `Ticket` keeps a list of spots and `Level` has to search for free neighbors, which means spots need a row and a position. `enter` and `leave` then work with that list. The fee policies do not notice.",
            "**Bus-এর যদি পাশাপাশি পাঁচটি spot লাগে**, তাহলে `Ticket`-এ থাকবে spot-এর list, আর `Level`-কে খুঁজতে হবে পরপর খালি spot। তার জন্য প্রতিটি spot-এর সারি আর অবস্থান জানা চাই। `enter` আর `leave`-ও তখন ওই list নিয়ে কাজ করবে। ভাড়ার policy-তে কিন্তু কিছুই বদলাতে হবে না।",
          ),
        },
      ],
    },
    {
      id: "new-rule",
      title: text("When a new pricing rule arrives", "নতুন pricing rule এলে"),
      blocks: [
        {
          type: "text",
          text: text(
            "This is the Strategy pattern: the lot asks for a fee without knowing which formula runs. Suppose the owner now wants the first 15 minutes to be free.",
            "এটিই Strategy pattern: lot শুধু ভাড়া জানতে চায়, ভেতরে কোন সূত্র চলছে তা তার জানা নেই। এবার ধরুন মালিক চাইলেন, প্রথম 15 মিনিট ফ্রি থাকবে।",
          ),
        },
        {
          type: "code",
          language: "python",
          title: text("The old rule stays, the new one wraps it", "পুরোনো নিয়ম থাকল, নতুনটি তাকে মুড়ে নিল"),
          code: `class FeePolicy(Protocol):
    def fee(self, ticket: Ticket, now: datetime) -> int: ...

class HourlyFee:
    def __init__(self, rates: dict[VehicleType, int]) -> None:
        self.rates = rates  # whole taka for each started hour

    def fee(self, ticket: Ticket, now: datetime) -> int:
        parked = now - ticket.entered_at
        hours = max(1, ceil(parked / timedelta(hours=1)))
        return hours * self.rates[ticket.vehicle.type]

# New: nothing above this line was edited.
class GracePeriod:
    def __init__(self, base: FeePolicy, minutes: int) -> None:
        self.base = base
        self.free = timedelta(minutes=minutes)

    def fee(self, ticket: Ticket, now: datetime) -> int:
        if now - ticket.entered_at <= self.free:
            return 0
        return self.base.fee(ticket, now)`,
        },
        {
          type: "text",
          text: text(
            "The one line that changes is where the lot is set up: `lot.policy = GracePeriod(hourly, 15)`. Because a ticket keeps its policy, drivers already inside pay by the rule that was on the board when they came in. In a database, store a policy id and version on the ticket, and never edit an old version.",
            "বদলায় একটিই লাইন, যেখানে lot সাজানো হয়: `lot.policy = GracePeriod(hourly, 15)`। Ticket নিজের policy মনে রাখে, তাই যাঁরা আগেই ঢুকেছেন তাঁরা ভাড়া দেবেন ঢোকার সময় board-এ যে নিয়ম লেখা ছিল সেই নিয়মে। Database-এ ticket-এর সঙ্গে policy-র id আর version রাখুন, আর পুরোনো version-এ কখনও হাত দেবেন না।",
          ),
        },
        {
          type: "text",
          text: text(
            "“Only a new class” is true for one kind of change. Be honest about the others:",
            "“শুধু একটি নতুন class” কথাটি এক ধরনের বদলের বেলায় সত্যি। বাকিগুলোর কথাও খোলাখুলি বলুন:",
          ),
        },
        {
          type: "table",
          caption: text("How far a new rule reaches", "নতুন নিয়ম এলে কতটা বদলাতে হয়"),
          headers: [text("The new rule", "নতুন নিয়ম"), text("What changes", "যা বদলায়")],
          rows: [
            [
              text("A car costs 60 instead of 50", "Car-এর ভাড়া 50-এর বদলে 60"),
              text("Only data: another `HourlyFee` with new rates.", "শুধু data: নতুন হার দিয়ে আরেকটি `HourlyFee`।"),
            ],
            [
              text("First 15 minutes free, or a daily maximum", "প্রথম 15 মিনিট ফ্রি, বা দিনে সর্বোচ্চ ভাড়া"),
              text("One new policy class, and the line that selects it.", "নতুন একটি policy class, আর তাকে বেছে নেওয়ার লাইনটি।"),
            ],
            [
              text("Weekend prices", "ছুটির দিনে আলাদা ভাড়া"),
              text(
                "A policy that splits the stay by day, since a car can arrive on a working day and leave on a day off.",
                "এমন একটি policy, যা থাকার সময়টিকে দিন ধরে ভাগ করে। কাজের দিনে ঢুকে গাড়ি ছুটির দিনে বেরোতেই পারে।",
              ),
            ],
            [
              text("Electric cars pay for charging", "Electric গাড়ির charge-এর দাম"),
              text(
                "More than a class. Someone must record the energy used, so `Ticket` grows too.",
                "একটি class-এ কুলাবে না। কতটুকু বিদ্যুৎ গেল তা লিখে রাখতে হবে, তাই `Ticket`-ও বাড়বে।",
              ),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "`fee` receives the whole ticket rather than a number of hours for the same reason: a rule can use a new fact about the stay without changing the signature of every policy. And if the owner had only one price that never changed, a single method would do. The interface pays for itself at the second formula.",
            "`fee`-র হাতে শুধু ঘণ্টার সংখ্যা না দিয়ে পুরো ticket দেওয়ার কারণও এটি। কোনো নিয়মে নতুন তথ্য লাগলে সব policy-র method বদলাতে হয় না। আর ভাড়া যদি একটিই হতো এবং কখনও না বদলাত, তাহলে একটি method-ই যথেষ্ট ছিল। Interface রাখার লাভ পাওয়া যায় দ্বিতীয় সূত্রটি এলে।",
          ),
        },
      ],
    },
    {
      id: "next",
      title: text("What I would add next", "এরপর যা যোগ করতাম"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**Two gates at once.** Both can find the same free spot. Claiming it must be one atomic step, with a lock or a conditional update in the database.",
              "**একসঙ্গে দুটি gate।** দুটিই একই খালি spot খুঁজে পেতে পারে। Spot দখল করাটা হতে হবে এক ধাপে, lock দিয়ে বা database-এ শর্তসহ update করে।",
            ),
            text(
              "**Payment between the fee and the exit.** The spot should be freed when the vehicle has really left, not when the amount is shown.",
              "**ভাড়া দেখানো আর বেরোনোর মাঝে payment।** টাকার অঙ্ক দেখানোর সময় নয়, spot খালি হবে গাড়ি সত্যিই বেরিয়ে গেলে।",
            ),
            text(
              "**Times in UTC**, so that a clock change does not add an hour to a bill. The code already receives `now` as a parameter, so a test can park a car for three hours without waiting.",
              "**সময় রাখুন UTC-তে।** যেসব দেশে ঘড়ির কাঁটা এগোনো-পেছানো হয়, সেখানে তা না হলে বিলে এক ঘণ্টা বেড়ে যেতে পারে। Code-এ `now` আগে থেকেই বাইরে থেকে আসে, তাই test-এ তিন ঘণ্টার parking দেখতে তিন ঘণ্টা বসে থাকতে হয় না।",
            ),
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "The spot knows what fits, the lot chooses the spot, the ticket remembers the stay, the policy knows the price.",
      "কী আঁটে তা জানে spot, কোনটি দেওয়া হবে ঠিক করে lot, থাকার হিসাব রাখে ticket, আর দাম জানে policy।",
    ),
    text(
      "A new formula is a new `FeePolicy` class and one line that selects it.",
      "নতুন সূত্র মানে নতুন একটি `FeePolicy` class, আর তাকে বেছে নেওয়ার একটি লাইন।",
    ),
    text(
      "Keep the policy on the ticket, so a price change does not surprise anyone who is already parked.",
      "Policy-টি ticket-এ রাখুন। তাহলে মাঝপথে দাম বদলালেও যাঁরা আগেই ঢুকেছেন তাঁদের ভাড়ার নিয়ম বদলায় না।",
    ),
    text(
      "A rule that needs a new fact reaches further than the policy. Say so before you are asked.",
      "যে নিয়মে নতুন তথ্য লাগে, তার জন্য policy-র বাইরেও বদলাতে হয়। জিজ্ঞেস করার আগেই সেটি বলে দিন।",
    ),
  ],
  references: cite("gfg-parking", "sdp-parking", "rg-strategy", "martin-ocp", "java-clock"),
};
