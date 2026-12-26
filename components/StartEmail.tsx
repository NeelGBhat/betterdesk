"use client";

import { useState } from "react";
import { TopicLink } from "./TopicLink";
import { mailTo, NOT_YET, TOPICS, type Topic } from "@/lib/topics";

/** Opens the visitor's own email with the questions filled in. A link from one of the examples also fills in what it is about. */
export function StartEmail({ email }: { email: string }) {
  const [topic, setTopic] = useState<Topic | null>(null);
  return (
    <>
      <TopicLink on={setTopic} />
      {topic && <p className="mt-6" data-testid="topic"><b>{TOPICS[topic].subject}.</b> {TOPICS[topic].planned && NOT_YET}</p>}
      <p className={topic ? "mt-3" : "mt-6"}><a className="btn btn-primary btn-large" href={mailTo(email, topic)}>Start an email</a></p>
    </>
  );
}
