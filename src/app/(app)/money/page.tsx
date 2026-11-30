import { SectionHeader } from "@/components/ui/SectionHeader";
import { ExpenseSplitter } from "@/components/expenses/ExpenseSplitter";
import { BudgetTracker } from "@/components/budget/BudgetTracker";
import { DriverRotationPanel } from "@/components/drivers/DriverRotationPanel";
import { Scene3D } from "@/components/three/Scene3D";
import { budgetItems, people } from "@/lib/seed/trip-seed";

export default function MoneyPage() {
  return (
    <div className="flex flex-col gap-10">
      <Scene3D type="coins" color="#dd6b35" className="h-40 sm:h-48" />

      <section>
        <SectionHeader
          title="Expense split"
          subtitle="Log who paid for what. Balances and settle-up update automatically."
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
          subtitle="Who can take the wheel. Tap the note for the long Day 1 I-8 leg."
        />
        <DriverRotationPanel seedPeople={people} />
      </section>
    </div>
  );
}
