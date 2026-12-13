import { SectionHeader } from "@/components/ui/SectionHeader";
import { ExpenseSplitter } from "@/components/expenses/ExpenseSplitter";
import { BudgetTracker } from "@/components/budget/BudgetTracker";
import { DriverRotationPanel } from "@/components/drivers/DriverRotationPanel";
import { budgetItems, people } from "@/lib/seed/trip-seed";

export default function MoneyPage() {
  return (
    <div className="flex flex-col gap-10">

      <section>
        <SectionHeader
          title="Expenses"
          subtitle="Anyone with the link can add one: split it equally, by exact amounts, shares or percent, and attach the receipt. Updates live on everyone's phone."
        />
        <ExpenseSplitter seedExpenses={[]} seedPeople={people} />
      </section>

      <section>
        <SectionHeader
          title="Budget"
          subtitle="The document's priced and not-yet-priced costs. No whole-trip total yet."
        />
        <BudgetTracker seed={budgetItems} />
      </section>

      <section>
        <SectionHeader
          title="Driver rotation"
          subtitle="Who can take the wheel. Tap the note for the long Day 1 desert leg."
        />
        <DriverRotationPanel seedPeople={people} />
      </section>
    </div>
  );
}
