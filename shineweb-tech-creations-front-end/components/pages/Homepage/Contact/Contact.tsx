
"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Globe2,
  Mail,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import styles from "./Contact.module.css";

const enquiryTypes = [
  "Hardware & IT Products",
  "Website Development",
  "Custom Software",
  "Networking & Cybersecurity",
  "Microsoft Licensing",
  "IT Support & AMC",
  "Other Enquiry",
];

interface EnquiryResponse {
  success: boolean;
  message?: string;
  data?: unknown;
}

export default function Contact() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    const form = event.currentTarget;

    if (!form.reportValidity()) return;

    const formData = new FormData(form);

    const payload = {
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "")
        .trim()
        .toLowerCase(),
      phone: String(formData.get("phone") ?? "").trim(),
      company: String(formData.get("company") ?? "").trim(),
      service: String(formData.get("service") ?? "").trim(),
      budget: String(formData.get("budget") ?? "").trim(),
      message: String(formData.get("message") ?? "").trim(),
      source: "contact",
    };

    if (
      payload.name.length < 2 ||
      !/^\S+@\S+\.\S+$/.test(payload.email) ||
      !payload.service ||
      payload.message.length < 10
    ) {
      setError("Please provide valid contact details and project information.");
      return;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

    if (!apiUrl) {
      setError("The enquiry service is not configured. Please try again later.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setSubmitted(false);

    try {
      const response = await fetch(`${apiUrl}/api/enquiries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json().catch(() => null)) as
        | EnquiryResponse
        | null;

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || "Unable to submit your enquiry. Please try again."
        );
      }

      setSubmitted(true);
      form.reset();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      className={styles.contact}
      id="contact"
      aria-labelledby="contact-title"
    >
      <div className={styles.orb} aria-hidden="true" />
      <div className={styles.gridPattern} aria-hidden="true" />

      <div className={styles.container}>
        <div className={styles.heading}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowIcon}>
              <Sparkles size={15} />
            </span>
            <span>LET&apos;S BUILD SOMETHING BETTER</span>
            <span className={styles.eyebrowLine} />
          </div>

          <h2 id="contact-title" className={styles.title}>
            Your next big idea
            <br />
            starts <span>with a conversation.</span>
          </h2>

          <p className={styles.subtitle}>
            From business technology and IT infrastructure to websites,
            software, and cybersecurity, we help you find the right solution
            for your business.
          </p>
        </div>

        <div className={styles.layout}>
          <aside className={styles.info}>
            <div className={styles.infoHeader}>
              <span className={styles.infoLabel}>
                <MessageSquare size={16} />
                TALK TO OUR TEAM
              </span>

              <h3>
                Let&apos;s understand
                <br />
                <span>your requirements.</span>
              </h3>

              <p>
                Tell us what you are planning. We&apos;ll help you explore the
                right technology, services, and next steps.
              </p>
            </div>

            <div className={styles.contactLinks}>
              <a
                className={styles.contactLink}
                href="mailto:kunalsarma@shinewebtechcreations.in"
              >
                <span className={styles.contactIcon}>
                  <Mail size={19} />
                </span>

                <span className={styles.contactText}>
                  <span className={styles.contactLabel}>EMAIL US</span>
                  <span className={styles.contactValue}>
                    kunalsarma@shinewebtechcreations.in
                  </span>
                </span>

                <ArrowUpRight size={17} className={styles.linkArrow} />
              </a>

              <div className={styles.contactLink}>
                <span className={styles.contactIcon}>
                  <MapPin size={19} />
                </span>

                <span className={styles.contactText}>
                  <span className={styles.contactLabel}>OUR LOCATION</span>
                  <span className={styles.contactValue}>
                    Guwahati, Assam, India
                  </span>
                </span>

                <Globe2 size={17} className={styles.linkArrow} />
              </div>
            </div>

            <div className={styles.responseCard}>
              <span className={styles.responseIcon}>
                <Clock3 size={19} />
              </span>

              <div>
                <strong>Every project starts with clarity.</strong>
                <p>
                  Share your requirements and we&apos;ll discuss the scope,
                  suitable solutions, and quotation.
                </p>
              </div>
            </div>

            <div className={styles.trustNote}>
              <ShieldCheck size={17} />
              <span>
                Your project enquiry stays between you and our team.
              </span>
            </div>

            <div className={styles.infoBottom}>
              <span>SHINEWEB TECH CREATIONS</span>
              <ArrowDownRight size={21} />
            </div>
          </aside>

          <div className={styles.formPanel}>
            <div className={styles.formTop}>
              <div>
                <span className={styles.formEyebrow}>PROJECT ENQUIRY</span>
                <h3>Tell us about your project</h3>
                <p>Fill in the details below to submit your enquiry.</p>
              </div>

              <div className={styles.formBadge}>
                <MessageSquare size={19} />
              </div>
            </div>

            {submitted ? (
              <div className={styles.successPanel} role="status">
                <CheckCircle2 size={42} />
                <h3>Enquiry submitted successfully!</h3>
                <p>
                  Thank you for contacting Shineweb Tech Creations. Your
                  enquiry has been received by our team.
                </p>

                <button
                  type="button"
                  className={styles.submitButton}
                  onClick={() => setSubmitted(false)}
                >
                  <span>Submit another enquiry</span>
                  <ArrowRight size={19} />
                </button>
              </div>
            ) : (
              <form
                className={styles.form}
                onSubmit={handleSubmit}
                noValidate
              >
                <div className={styles.fieldRow}>
                  <div className={styles.field}>
                    <label htmlFor="contact-name">
                      Full name <span>*</span>
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      placeholder="Your full name"
                      autoComplete="name"
                      minLength={2}
                      maxLength={100}
                      required
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="contact-email">
                      Work email <span>*</span>
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      placeholder="you@company.com"
                      autoComplete="email"
                      maxLength={254}
                      required
                    />
                  </div>
                </div>

                <div className={styles.fieldRow}>
                  <div className={styles.field}>
                    <label htmlFor="contact-phone">Phone number</label>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      placeholder="+91 XXXXX XXXXX"
                      autoComplete="tel"
                      maxLength={30}
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="contact-company">Company name</label>
                    <input
                      id="contact-company"
                      name="company"
                      type="text"
                      placeholder="Your company name"
                      autoComplete="organization"
                      maxLength={150}
                    />
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="contact-service">
                    Interested in <span>*</span>
                  </label>
                  <select
                    id="contact-service"
                    name="service"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>
                      Select a service
                    </option>
                    {enquiryTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor="contact-budget">Estimated budget</label>
                  <select id="contact-budget" name="budget" defaultValue="">
                    <option value="">Select your budget (optional)</option>
                    <option value="Below ₹25,000">Below ₹25,000</option>
                    <option value="₹25,000 - ₹50,000">
                      ₹25,000 - ₹50,000
                    </option>
                    <option value="₹50,000 - ₹1,00,000">
                      ₹50,000 - ₹1,00,000
                    </option>
                    <option value="₹1,00,000 - ₹5,00,000">
                      ₹1,00,000 - ₹5,00,000
                    </option>
                    <option value="Above ₹5,00,000">Above ₹5,00,000</option>
                    <option value="Not decided">Not decided</option>
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor="contact-message">
                    Project details <span>*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    placeholder="Tell us what you need, your goals, project scope, or any specific requirements..."
                    rows={5}
                    minLength={10}
                    maxLength={5000}
                    required
                  />
                  <span className={styles.fieldHint}>
                    A little detail helps us understand your requirements.
                  </span>
                </div>

                {error && (
                  <p className={styles.formError} role="alert">
                    {error}
                  </p>
                )}

                <button
                  className={styles.submitButton}
                  type="submit"
                  disabled={isSubmitting}
                >
                  <span>
                    {isSubmitting
                      ? "Submitting enquiry..."
                      : "Let's discuss your project"}
                  </span>

                  <ArrowRight size={19} />
                </button>

                <p className={styles.formFootnote}>
                  <CheckCircle2 size={15} />
                  No commitment required. Just a conversation about your
                  project.
                </p>
              </form>
            )}

            <div className={styles.formFooter}>
              <span>HAVE A QUICK QUESTION?</span>
              <Link href="/contact">
                Visit our contact page
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </div>

        <div className={styles.bottomCta}>
          <div className={styles.bottomCtaText}>
            <span className={styles.bottomCtaDot} />
            <p>
              <strong>Have a bigger project in mind?</strong> Let&apos;s plan
              the right solution for your business.
            </p>
          </div>

          <Link href="/contact?type=quote" className={styles.quoteLink}>
            Request a quotation
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
