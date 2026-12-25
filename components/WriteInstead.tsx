import { HELPER_TEXT } from "@/lib/inquiry/schema";

const ASKS = ["Your name and company, and what you sell", "About how many orders arrive by email each day", "The system you type them into", "The best way to reach you"];

/** Stands in for the form until there is somewhere safe to store what people send. It opens the visitor's own email. */
export function WriteInstead({ email }: { email: string }) {
  const body = ["Hi,", "", ...ASKS.flatMap((a) => [`${a}:`, "", ""])].join("\r\n");
  return (
    <div className="paper rounded-[1.75rem] p-7 sm:p-10">
      <h2 className="h2">Or write.</h2>
      <p className="soft mt-4">Four things help us give you a straight answer:</p>
      <ul className="grid-rows mt-4 border-y border-rule">{ASKS.map((a) => <li key={a} className="py-3.5">{a}</li>)}</ul>
      <p className="mt-6"><a className="btn btn-primary btn-large" href={`mailto:${email}?subject=${encodeURIComponent("Our order desk")}&body=${encodeURIComponent(body)}`}>Start an email</a></p>
      <p className="mt-4">It opens your own email with these questions filled in. Or write to <a className="link" href={`mailto:${email}`}>{email}</a>.</p>
      <p className="hint mt-3">{HELPER_TEXT}</p>
    </div>
  );
}
