import { StartEmail } from "./StartEmail";
import { HELPER_TEXT } from "@/lib/inquiry/schema";
import { ASKS } from "@/lib/topics";

/** Stands in for the form until there is somewhere safe to store what people send. It opens the visitor's own email. */
export function WriteInstead({ email }: { email: string }) {
  return (
    <div className="light card lift p-7 sm:p-10">
      <h2 className="h2">Or write.</h2>
      <p className="soft mt-4">Four things help us give you a straight answer:</p>
      <ul className="grid-rows mt-4 border-y border-rule">{ASKS.map((a) => <li key={a} className="py-3.5">{a}</li>)}</ul>
      <StartEmail email={email} />
      <p className="mt-4">It opens your own email with these questions filled in. No email app here? Copy the address: <a className="link select-all" href={`mailto:${email}`}>{email}</a>.</p>
      <p className="hint mt-3">{HELPER_TEXT}</p>
    </div>
  );
}
