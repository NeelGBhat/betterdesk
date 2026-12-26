import { Bench } from "./Bench";
import { Buttons } from "./ui";

/** What BetterDesk does, in one sentence and the four jobs, in front of the goods it is about. */
export function Opening() {
  return (
    <Bench alt="A wooden packing bench in morning light. An email on a clipboard leans against two cartons of tape, beside stacks of flat cardboard boxes strapped in bundles.">
      <h1 className="bench-title print">Spend less time entering orders and checking supplier bills.</h1>
      <p className="bench-lead">BetterDesk is a service for wholesale distributors. It prepares quotes, fills in emailed orders, checks supplier bills and drafts payment reminders, and your team approves the work.</p>
      <Buttons demoHref="#demo" />
    </Bench>
  );
}
