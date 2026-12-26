"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useEffectEvent } from "react";
import { topicNamed, type Topic } from "@/lib/topics";

function Read({ on }: { on: (t: Topic | null) => void }) {
  const about = useSearchParams().get("about");
  const tell = useEffectEvent(on);
  useEffect(() => tell(topicNamed(about)), [about]);
  return null;
}

/** Tells the contact page what the link here was about, and tells it again when that changes. It draws nothing, so the page itself is in the HTML and the same for everybody. */
export const TopicLink = (p: { on: (t: Topic | null) => void }) => <Suspense fallback={null}><Read {...p} /></Suspense>;
