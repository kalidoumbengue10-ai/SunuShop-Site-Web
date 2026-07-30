"use client";

import { ArrowUpRight, CheckCircle2, LoaderCircle } from "lucide-react";
import { FormEvent, useState } from "react";

type FormState = "idle" | "submitting" | "success" | "error";

const businessTypes = [
  "Mode & accessoires",
  "Beauté & bien-être",
  "Alimentation",
  "Maison & décoration",
  "Électronique",
  "Services",
  "Autre",
];

export function PrelaunchForm() {
  const [state, setState] = useState<FormState>("idle");
  const [feedback, setFeedback] = useState("");
  const [startedAt, setStartedAt] = useState(() => Date.now());

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("submitting");
    setFeedback("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("/api/prelaunch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          consent: formData.get("consent") === "on",
          startedAt,
        }),
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(result.message || "Le formulaire n’a pas pu être envoyé.");
      }

      setState("success");
      setFeedback(
        result.message ||
          "Merci ! Votre candidature a bien été reçue. Nous revenons vers vous rapidement.",
      );
      form.reset();
      setStartedAt(Date.now());
    } catch (error) {
      setState("error");
      setFeedback(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue. Réessayez dans quelques instants.",
      );
    }
  }

  if (state === "success") {
    return (
      <div className="ss-prelaunch-success" role="status">
        <span><CheckCircle2 /></span>
        <p className="ss-form-kicker">Candidature enregistrée</p>
        <h3>Merci de construire la suite avec nous.</h3>
        <p>{feedback}</p>
        <button type="button" onClick={() => setState("idle")}>
          Inscrire un autre commerce
        </button>
      </div>
    );
  }

  return (
    <form className="ss-prelaunch-form" onSubmit={handleSubmit} noValidate>
      <div className="ss-prelaunch-form__heading">
        <div>
          <span className="ss-form-kicker">Candidature pilote</span>
          <h3>Parlez-nous de votre commerce.</h3>
        </div>
        <span className="ss-form-step">2 min</span>
      </div>

      <div className="ss-form-grid">
        <label>
          <span>Votre nom *</span>
          <input name="name" type="text" autoComplete="name" required minLength={2} maxLength={80} />
        </label>
        <label>
          <span>Nom du commerce *</span>
          <input name="businessName" type="text" autoComplete="organization" required minLength={2} maxLength={100} />
        </label>
        <label>
          <span>E-mail professionnel *</span>
          <input name="email" type="email" autoComplete="email" required maxLength={160} />
        </label>
        <label>
          <span>Téléphone / WhatsApp</span>
          <input name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={30} />
        </label>
        <label>
          <span>Ville *</span>
          <input name="city" type="text" autoComplete="address-level2" required minLength={2} maxLength={80} />
        </label>
        <label>
          <span>Activité *</span>
          <select name="businessType" required defaultValue="">
            <option value="" disabled>Choisir une activité</option>
            {businessTypes.map((businessType) => (
              <option key={businessType} value={businessType}>{businessType}</option>
            ))}
          </select>
        </label>
        <label className="ss-form-grid__wide">
          <span>Où vendez-vous aujourd’hui ?</span>
          <input
            name="salesChannel"
            type="text"
            placeholder="WhatsApp, Instagram, boutique physique…"
            maxLength={160}
          />
        </label>
        <label className="ss-form-grid__wide">
          <span>Votre principal besoin</span>
          <textarea
            name="message"
            rows={3}
            placeholder="Ex. mieux suivre les commandes reçues sur WhatsApp"
            maxLength={1000}
          />
        </label>
      </div>

      <label className="ss-form-honeypot" aria-hidden="true">
        <span>Votre site</span>
        <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </label>

      <label className="ss-form-consent">
        <input name="consent" type="checkbox" required />
        <span>
          J’accepte que SunuShop utilise ces informations pour me contacter au sujet
          du programme pilote. *
        </span>
      </label>

      <button className="ss-form-submit" type="submit" disabled={state === "submitting"}>
        {state === "submitting" ? (
          <>
            Envoi en cours <LoaderCircle className="ss-form-spinner" />
          </>
        ) : (
          <>
            Rejoindre le pilote <span><ArrowUpRight /></span>
          </>
        )}
      </button>

      <p className="ss-form-privacy">
        Vos informations ne sont ni vendues ni partagées. Elles servent uniquement
        à préparer votre échange avec SunuShop.
      </p>
      {feedback && (
        <p className="ss-form-feedback" data-state={state} role="alert">{feedback}</p>
      )}
    </form>
  );
}
