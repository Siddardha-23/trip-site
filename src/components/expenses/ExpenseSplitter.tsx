"use client";

import { useCallback, useMemo, useState } from "react";
import { remove, upsert } from "@/lib/data/repository";
import { useEditor } from "@/hooks/use-editor";
import { useEntityList } from "@/hooks/use-entity-list";
import { computeBalances, settleUp } from "@/lib/money/split";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { AddExpenseForm } from "@/components/expenses/AddExpenseForm";
import type { Expense, Person } from "@/lib/types";

function money(value: number): string {
  return `$${value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function initialOf(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "?";
}

/** Circular avatar seeded on the person's name + color. */
function Avatar({ name, color }: { name: string; color?: string }) {
  return (
    <span
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
      style={{ backgroundColor: color ?? "#64748b" }}
      aria-hidden
    >
      {initialOf(name)}
    </span>
  );
}

/**
 * Shared expense splitter. Lists expenses (payer, participants, amount), shows
 * each person's running balance and a settle-up suggestion. Editors can add and
 * remove expenses. Balance/settle-up math lives in src/lib/money/split.ts.
 */
export function ExpenseSplitter({
  seedExpenses,
  seedPeople,
}: {
  seedExpenses: Expense[];
  seedPeople: Person[];
}) {
  const { canEdit } = useEditor();
  const { items: expenses } = useEntityList("expenses", seedExpenses);
  const { items: people } = useEntityList("people", seedPeople);
  const [adding, setAdding] = useState(false);

  const personOf = useCallback(
    (id: string) => people.find((p) => p.id === id),
    [people],
  );
  const nameOf = useCallback(
    (id: string) => personOf(id)?.name ?? "Unknown",
    [personOf],
  );

  const balances = useMemo(
    () => computeBalances(expenses, people.map((p) => p.id)),
    [expenses, people],
  );
  const transfers = useMemo(() => settleUp(balances), [balances]);

  const addExpense = useCallback(async (expense: Expense) => {
    await upsert("expenses", expense);
    setAdding(false);
  }, []);

  const removeExpense = useCallback(async (id: string) => {
    await remove("expenses", id);
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <section>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">
          Running balances
        </h3>
        <Card className="flex flex-col gap-3">
          {balances.map((b) => {
            const person = personOf(b.personId);
            const owed = b.net > 0.005;
            const owes = b.net < -0.005;
            return (
              <div
                key={b.personId}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center gap-2.5">
                  <Avatar name={nameOf(b.personId)} color={person?.avatarColor} />
                  <span className="font-medium text-ink-900">
                    {nameOf(b.personId)}
                  </span>
                </div>
                {owed ? (
                  <Badge tone="success">is owed {money(b.net)}</Badge>
                ) : owes ? (
                  <Badge tone="ember">owes {money(-b.net)}</Badge>
                ) : (
                  <Badge tone="neutral">settled</Badge>
                )}
              </div>
            );
          })}
        </Card>
      </section>

      {transfers.length > 0 ? (
        <section>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">
            Settle up
          </h3>
          <Card className="flex flex-col gap-3">
            {transfers.map((t, i) => (
              <div
                key={`${t.fromId}-${t.toId}-${i}`}
                className="flex items-center gap-2.5 text-sm text-ink-900"
              >
                <Avatar name={nameOf(t.fromId)} color={personOf(t.fromId)?.avatarColor} />
                <span className="font-medium">{nameOf(t.fromId)}</span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 shrink-0 text-muted"
                  aria-label="pays"
                >
                  <path d="M4 12h14M13 7l5 5-5 5" />
                </svg>
                <Avatar name={nameOf(t.toId)} color={personOf(t.toId)?.avatarColor} />
                <span className="font-medium">{nameOf(t.toId)}</span>
                <span className="ml-auto font-semibold text-ember-600">
                  {money(t.amount)}
                </span>
              </div>
            ))}
          </Card>
        </section>
      ) : null}

      <section>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">
          Expenses
        </h3>
        {expenses.length === 0 ? (
          <EmptyState
            title="No expenses yet"
            description="Unlock editing to log who paid for what and split it across the group."
          />
        ) : (
          <ul className="flex flex-col gap-2">
            {expenses.map((expense) => (
              <li key={expense.id}>
                <Card className="flex items-start justify-between gap-3 p-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-ink-900">
                        {expense.description}
                      </span>
                      <Badge tone="neutral">{expense.category}</Badge>
                    </div>
                    <p className="text-sm text-muted">
                      {money(expense.amount)} paid by {nameOf(expense.payerId)},
                      split {expense.participantIds.length} way
                      {expense.participantIds.length === 1 ? "" : "s"}
                      {expense.participantIds.length > 0
                        ? ` (${expense.participantIds.map(nameOf).join(", ")})`
                        : ""}
                    </p>
                  </div>
                  {canEdit ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => void removeExpense(expense.id)}
                      aria-label={`Remove ${expense.description}`}
                      className="text-clay-700"
                    >
                      Remove
                    </Button>
                  ) : null}
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      {canEdit ? (
        adding ? (
          <Card>
            <AddExpenseForm
              people={people}
              onAdd={addExpense}
              onCancel={() => setAdding(false)}
            />
          </Card>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAdding(true)}
            disabled={people.length === 0}
          >
            + Add an expense
          </Button>
        )
      ) : null}
    </div>
  );
}
