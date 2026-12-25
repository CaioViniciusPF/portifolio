"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Text } from "@/components/ui/Text";
import type { ContactFormContent } from "@/types";

interface ContactFormProps {
  content: ContactFormContent;
}

type Status = "idle" | "sending" | "success" | "error";

const SENT_FOR = 3200;
const MIN_SENDING = 700;

export default function ContactForm({ content }: ContactFormProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [delivered, setDelivered] = useState(false);
  const busyLabel = status === "error" ? "idle" : status;

  useEffect(() => {
    if (status !== "success") return;
    const timer = window.setTimeout(() => setStatus("idle"), SENT_FOR);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    setStatus("sending");
    setErrorMessage(null);
    setDelivered(false);
    // Segura o "enviando" por um instante para o botão não piscar quando a resposta é imediata.
    const pause = new Promise((resolve) => setTimeout(resolve, MIN_SENDING));

    try {
      const request = fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          message: formData.get("message"),
          company: formData.get("company"),
        }),
      });
      const [response] = await Promise.all([request, pause]);

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setErrorMessage(data?.error ?? content.error);
        setStatus("error");
        return;
      }

      form.reset();
      setStatus("success");
      setDelivered(true);
    } catch {
      setErrorMessage(content.error);
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate={false} className="space-y-5">
      <Text as="h3" text={content.title} className="font-display text-2xl font-bold" />

      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <Text as="label" htmlFor="contact-name" text={content.fields.name.label} className="field-label" />
          <input
            id="contact-name"
            type="text"
            name="name"
            required
            maxLength={100}
            placeholder={content.fields.name.placeholder}
            className="field"
          />
        </div>
        <div>
          <Text as="label" htmlFor="contact-email" text={content.fields.email.label} className="field-label" />
          <input
            id="contact-email"
            type="email"
            name="email"
            required
            maxLength={200}
            placeholder={content.fields.email.placeholder}
            className="field"
          />
        </div>
      </div>

      <div>
        <Text as="label" htmlFor="contact-message" text={content.fields.message.label} className="field-label" />
        <textarea
          id="contact-message"
          name="message"
          required
          maxLength={5000}
          rows={5}
          placeholder={content.fields.message.placeholder}
          className="field min-h-[120px] resize-y"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          data-status={status}
          aria-busy={status === "sending"}
          aria-disabled={status === "sending"}
          className="fill button button-solid submit-button"
        >
          <span data-for="idle" aria-hidden={busyLabel !== "idle"}>
            <Text text={content.submit} />
          </span>
          <span data-for="sending" aria-hidden={busyLabel !== "sending"}>
            <span aria-hidden className="submit-orbit" />
            <Text text={content.sending} />
          </span>
          <span data-for="success" aria-hidden={busyLabel !== "success"}>
            <svg aria-hidden viewBox="0 0 20 20" className="submit-check">
              <path pathLength={1} d="M4 10.5l4 4 8-9" />
            </svg>
            <Text text={content.sent} />
          </span>
        </button>

        {delivered && (
          <p role="status" className="form-note font-medium">
            {content.success}
          </p>
        )}
        {status === "error" && (
          <p role="alert" className="form-note font-medium">
            {errorMessage ?? content.error}
          </p>
        )}
      </div>
    </form>
  );
}
