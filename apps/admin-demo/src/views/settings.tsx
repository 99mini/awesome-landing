import { FormField, PageHeader, SettingsSection } from "@99mini/admin-ui";
import { useState, type FormEvent } from "react";
import * as css from "../app.css";

export interface StoreSettings {
  name: string;
  email: string;
  currency: string;
  lowStock: string;
  orderEmails: string;
  /** 달마다 매출 목표 (달러, 정수 문자열) — 개요의 Meter 가 쓴다 */
  goal: string;
}

export const DEFAULT_SETTINGS: StoreSettings = {
  name: "Larkspur Goods",
  email: "hello@larkspur.example",
  currency: "USD",
  lowStock: "5",
  orderEmails: "digest",
  goal: "15000",
};

type Errors = Partial<Record<keyof StoreSettings, string>>;

function validate(values: StoreSettings): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = "Enter a store name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
    errors.email = "Enter an email address like name@example.com.";
  const lowStock = Number(values.lowStock);
  if (values.lowStock.trim() === "" || !Number.isInteger(lowStock) || lowStock < 0)
    errors.lowStock = "Enter a whole number, 0 or more.";
  const goal = Number(values.goal);
  if (values.goal.trim() === "" || !Number.isInteger(goal) || goal <= 0)
    errors.goal = "Enter a whole number of dollars, more than 0.";
  return errors;
}

interface SettingsViewProps {
  saved: StoreSettings;
  onSave: (next: StoreSettings, changed: (keyof StoreSettings)[]) => void;
}

export function SettingsView({ saved, onSave }: SettingsViewProps) {
  const [values, setValues] = useState(saved);
  const [submitted, setSubmitted] = useState(false);
  const [notice, setNotice] = useState("");
  const errors = submitted ? validate(values) : {};
  const changed = (Object.keys(saved) as (keyof StoreSettings)[]).filter(
    (key) => values[key] !== saved[key],
  );

  const set = (key: keyof StoreSettings) => (value: string) => {
    setValues((all) => ({ ...all, [key]: value }));
    setNotice("");
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    const found = validate(values);
    if (Object.keys(found).length > 0) {
      setNotice("Fix the highlighted fields to save.");
      // 첫 오류 칸으로 — 오류 문구가 그 입력의 설명으로 읽힌다 (aria-invalid 는 다음 렌더에 붙는다)
      const form = event.currentTarget;
      requestAnimationFrame(() =>
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    if (changed.length === 0) {
      setNotice("No changes to save.");
      return;
    }
    onSave(values, changed);
    setSubmitted(false);
    setNotice("Settings saved.");
  };

  const footer = (
    <>
      <output className={css.count}>{notice}</output>
      <button
        type="button"
        className={css.button}
        disabled={changed.length === 0}
        onClick={() => {
          setValues(saved);
          setSubmitted(false);
          setNotice("Changes discarded.");
        }}
      >
        Discard
      </button>
      <button type="submit" className={css.primary}>
        Save changes
      </button>
    </>
  );

  return (
    <>
      <PageHeader
        title="Settings"
        titleClassName={css.title}
        description="How the store appears to customers and when you hear about orders."
      />
      <form className={css.settings} onSubmit={submit} noValidate>
        <SettingsSection title="Store" description="Shown on receipts and in emails to customers.">
          <FormField label="Store name" required error={errors.name}>
            {(control) => (
              <input
                {...control}
                className={css.input}
                value={values.name}
                autoComplete="organization"
                onChange={(e) => set("name")(e.target.value)}
              />
            )}
          </FormField>
          <FormField
            label="Support email"
            required
            hint="Customers reply to this address."
            error={errors.email}
          >
            {(control) => (
              <input
                {...control}
                type="email"
                className={css.input}
                value={values.email}
                autoComplete="email"
                onChange={(e) => set("email")(e.target.value)}
              />
            )}
          </FormField>
          <FormField
            label="Monthly revenue goal"
            required
            hint="In dollars. The overview shows paid revenue against it."
            error={errors.goal}
          >
            {(control) => (
              <input
                {...control}
                type="number"
                inputMode="numeric"
                min={1}
                step={100}
                className={css.input}
                value={values.goal}
                onChange={(e) => set("goal")(e.target.value)}
              />
            )}
          </FormField>
          <FormField label="Currency" hint="Used for new orders. Past orders keep theirs.">
            {(control) => (
              <select
                {...control}
                className={css.input}
                value={values.currency}
                onChange={(e) => set("currency")(e.target.value)}
              >
                <option value="USD">US dollar (USD)</option>
                <option value="EUR">Euro (EUR)</option>
                <option value="KRW">Korean won (KRW)</option>
              </select>
            )}
          </FormField>
        </SettingsSection>
        <hr className={css.divider} />
        <SettingsSection
          title="Notifications"
          description="When the store emails you."
          footer={footer}
        >
          <FormField label="Order emails">
            {(control) => (
              <select
                {...control}
                className={css.input}
                value={values.orderEmails}
                onChange={(e) => set("orderEmails")(e.target.value)}
              >
                <option value="every">For every order</option>
                <option value="digest">Once a day</option>
                <option value="off">Never</option>
              </select>
            )}
          </FormField>
          <FormField
            label="Low stock alert"
            hint="Email me when an item has this many left."
            error={errors.lowStock}
          >
            {(control) => (
              <input
                {...control}
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                className={css.input}
                value={values.lowStock}
                onChange={(e) => set("lowStock")(e.target.value)}
              />
            )}
          </FormField>
        </SettingsSection>
      </form>
    </>
  );
}
