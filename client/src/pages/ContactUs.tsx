import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  Globe,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Share2,
  Tag,
  User,
  X,
} from "lucide-react";
import type { RootState } from "../redux/store";
import { PageTransition } from "../components/layout/PageTransition";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Input } from "../components/ui/input";
import {
  contactService,
  type ContactCategory,
} from "../services/contactService";

const CATEGORIES: Array<{ value: ContactCategory; label: string }> = [
  { value: "general", label: "General Inquiry" },
  { value: "order_inquiry", label: "Order & Shipping" },
  { value: "returns_refunds", label: "Returns & Refunds" },
  { value: "product_question", label: "Product Question" },
  { value: "partnership", label: "Partnerships" },
  { value: "feedback", label: "Feedback & Suggestions" },
  { value: "other", label: "Other" },
];

export function ContactUs() {
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);

  const [name, setName] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<ContactCategory>("general");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const displayName = name ?? user?.name ?? "";
  const displayEmail = email ?? user?.email ?? "";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (displayName.trim().length < 2) {
      setErrorMessage("Please enter your name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(displayEmail.trim())) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    if (subject.trim().length < 3) {
      setErrorMessage("Please enter a subject (at least 3 characters).");
      return;
    }
    if (message.trim().length < 10) {
      setErrorMessage("Please write a message of at least 10 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await contactService.submitMessage({
        name: displayName.trim(),
        email: displayEmail.trim(),
        subject: subject.trim(),
        category,
        message: message.trim(),
        website,
      });
      setSuccessMessage(
        res?.message ||
          "Thank you for reaching out! Our team will get back to you shortly.",
      );
      setSubject("");
      setMessage("");
      setCategory("general");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        "Something went wrong while sending your message. Please try again.";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const trimmedMessageLength = message.trim().length;

  return (
    <PageTransition>
      <div className="min-h-screen bg-background text-foreground">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border/70 bg-muted/25">
          {/* Ambient background decoration */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          >
            <div className="absolute inset-0 bg-[radial-gradient(currentColor_0.75px,transparent_0.75px)] text-primary [background-size:24px_24px] opacity-[0.04] dark:opacity-[0.08]" />
            <div className="absolute -top-28 left-1/4 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
            <div className="absolute -bottom-24 right-1/4 h-[22rem] w-[22rem] translate-x-1/2 rounded-full bg-primary/10 blur-3xl opacity-70" />
          </div>

          <div className="container mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5 lg:col-span-6"
              >
                <Badge
                  variant="secondary"
                  className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-sm"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                  </span>
                  Contact Us
                </Badge>

                <h1 className="text-4xl font-bold tracking-tight leading-[1.1] sm:text-5xl lg:text-[3.25rem]">
                  We’d love to hear from{" "}
                  <span className="text-primary">you.</span>
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                  Have a question about an order, a product, or just want to say
                  hello? Our friendly team at Sheger Gebeya is here to help.
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-2 text-xs font-medium text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/80 px-3 py-1.5 shadow-sm backdrop-blur-sm">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    Mon – Sat: 8:30 AM – 6:30 PM
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/80 px-3 py-1.5 shadow-sm backdrop-blur-sm">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    Bole, Addis Ababa
                  </span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{
                  duration: 0.55,
                  delay: 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group relative lg:col-span-6"
              >
                <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-card shadow-2xl shadow-black/5 dark:shadow-black/40">
                  <img
                    src="https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1200&q=80"
                    alt="Friendly customer support team ready to assist"
                    loading="eager"
                    className="h-[260px] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] sm:h-[330px] lg:h-[360px]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
                  />

                  <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-black/45 px-4 py-3 text-white backdrop-blur-md">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                        <MessageSquare className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold leading-tight">
                          Sheger Gebeya Support
                        </p>
                        <p className="truncate text-xs text-white/80">
                          We typically respond within 1 business day.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Main Content: Contact Info + Form */}
        <section className="container mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-20">
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Column: Info, Hours, Socials */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:sticky lg:top-24 lg:col-span-5"
            >
              <Card className="overflow-hidden rounded-2xl border-border/70 bg-card shadow-xl shadow-black/[0.03] dark:shadow-black/30">
                <CardContent className="space-y-6 p-6 sm:p-7">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight">
                      Get in Touch
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      Reach us through any of the channels below or send us a
                      direct message.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <a
                      href="mailto:support@shegergebeya.com"
                      className="group flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/60 p-3.5 transition-all duration-200 hover:border-primary/35 hover:bg-primary/[0.04]"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                          <Mail className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            Email
                          </p>
                          <p className="truncate text-sm font-medium text-foreground">
                            support@shegergebeya.com
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                    </a>

                    <a
                      href="tel:+251110000000"
                      className="group flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/60 p-3.5 transition-all duration-200 hover:border-primary/35 hover:bg-primary/[0.04]"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                          <Phone className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            Phone
                          </p>
                          <p className="truncate text-sm font-medium text-foreground">
                            +251 11 000 0000
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                    </a>

                    <div className="flex items-center gap-3.5 rounded-xl border border-border/70 bg-background/60 p-3.5">
                      <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
                        <MapPin className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                          Location
                        </p>
                        <p className="text-sm font-medium text-foreground">
                          Bole, Addis Ababa, Ethiopia
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border/70 bg-muted/40 p-4">
                      <div className="mb-3 flex items-center gap-2.5">
                        <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Clock className="h-4 w-4" />
                        </div>
                        <p className="text-sm font-semibold text-foreground">
                          Business Hours
                        </p>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-muted-foreground">
                            Mon – Sat
                          </span>
                          <span className="font-medium tabular-nums text-foreground">
                            8:30 AM – 6:30 PM
                          </span>
                        </div>
                        <div className="h-px bg-border/60" />
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-muted-foreground">Sunday</span>
                          <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                            Closed
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-border/70 pt-5">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Follow Us
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href="#facebook"
                        aria-label="Facebook"
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border/80 bg-background/60 px-3.5 text-xs font-medium text-muted-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        Facebook
                      </a>
                      <a
                        href="#instagram"
                        aria-label="Instagram"
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border/80 bg-background/60 px-3.5 text-xs font-medium text-muted-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                      >
                        <Globe className="h-3.5 w-3.5" />
                        Instagram
                      </a>
                      <a
                        href="#twitter"
                        aria-label="Twitter"
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border/80 bg-background/60 px-3.5 text-xs font-medium text-muted-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        X / Twitter
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Right Column: Contact Form */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{
                duration: 0.45,
                delay: 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="lg:col-span-7"
            >
              <Card className="overflow-hidden rounded-2xl border-border/70 bg-card shadow-xl shadow-black/[0.03] dark:shadow-black/30">
                <div
                  aria-hidden="true"
                  className="h-1 w-full bg-gradient-to-r from-primary/50 via-primary to-primary/50"
                />
                <CardContent className="p-6 sm:p-8 lg:p-9">
                  <div className="mb-7 flex items-start gap-3.5">
                    <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
                      <MessageSquare className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                        Send us a Message
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        We typically respond within 1 business day.
                      </p>
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    {errorMessage && (
                      <motion.div
                        key="contact-error"
                        role="alert"
                        initial={{ opacity: 0, y: -8, scale: 0.99 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.99 }}
                        transition={{ duration: 0.2 }}
                        className="mb-5 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-sm text-destructive"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span className="flex-1 leading-relaxed">
                          {errorMessage}
                        </span>
                        <button
                          type="button"
                          aria-label="Dismiss error message"
                          onClick={() => setErrorMessage(null)}
                          className="rounded-md p-0.5 text-destructive/70 transition-colors hover:bg-destructive/10 hover:text-destructive"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </motion.div>
                    )}

                    {successMessage && (
                      <motion.div
                        key="contact-success"
                        role="status"
                        initial={{ opacity: 0, y: -8, scale: 0.99 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.99 }}
                        transition={{ duration: 0.2 }}
                        className="mb-5 flex items-start gap-2.5 rounded-xl border border-primary/25 bg-primary/[0.08] p-3.5 text-sm text-foreground"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span className="flex-1 leading-relaxed">
                          {successMessage}
                        </span>
                        <button
                          type="button"
                          aria-label="Dismiss success message"
                          onClick={() => setSuccessMessage(null)}
                          className="rounded-md p-0.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-foreground"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {!isAuthenticated ? (
                    <div className="rounded-xl border border-border bg-muted/30 p-6 text-center space-y-4">
                      <p className="text-sm text-muted-foreground">
                        Please sign in to your Sheger Gebeya account to send us
                        a message so we can link it to your account and follow
                        up with you directly.
                      </p>
                      <Button asChild size="lg">
                        <Link to="/login">Sign In to Send Message</Link>
                      </Button>
                    </div>
                  ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Honeypot field for spam protection */}
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="website">Website</label>
                      <input
                        id="website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-name"
                          className="block text-sm font-medium text-foreground"
                        >
                          Full Name
                        </label>
                        <div className="group relative">
                          <User
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary"
                          />
                          <Input
                            id="contact-name"
                            placeholder="Your name"
                            value={displayName}
                            onChange={(e) => setName(e.target.value)}
                            required
                            className="h-11 rounded-xl border-border/80 bg-background/50 pl-10 transition-all duration-200 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-email"
                          className="block text-sm font-medium text-foreground"
                        >
                          Email Address
                        </label>
                        <div className="group relative">
                          <Mail
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary"
                          />
                          <Input
                            id="contact-email"
                            type="email"
                            placeholder="you@example.com"
                            value={displayEmail}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="h-11 rounded-xl border-border/80 bg-background/50 pl-10 transition-all duration-200 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-category"
                          className="block text-sm font-medium text-foreground"
                        >
                          Inquiry Category
                        </label>
                        <div className="group relative">
                          <Tag
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary"
                          />
                          <select
                            id="contact-category"
                            value={category}
                            onChange={(e) =>
                              setCategory(e.target.value as ContactCategory)
                            }
                            className="flex h-11 w-full appearance-none rounded-xl border border-border/80 bg-background/50 pl-10 pr-10 text-sm text-foreground ring-offset-background transition-all duration-200 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
                          >
                            {CATEGORIES.map((cat) => (
                              <option
                                key={cat.value}
                                value={cat.value}
                                className="bg-background text-foreground"
                              >
                                {cat.label}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            aria-hidden="true"
                            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-subject"
                          className="block text-sm font-medium text-foreground"
                        >
                          Subject
                        </label>
                        <div className="group relative">
                          <FileText
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary"
                          />
                          <Input
                            id="contact-subject"
                            placeholder="How can we help?"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            required
                            className="h-11 rounded-xl border-border/80 bg-background/50 pl-10 transition-all duration-200 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="contact-message"
                          className="text-sm font-medium text-foreground"
                        >
                          Message
                        </label>
                        <span
                          className={`text-[11px] tabular-nums transition-colors ${
                            trimmedMessageLength > 0 && trimmedMessageLength < 10
                              ? "text-amber-600 dark:text-amber-400"
                              : trimmedMessageLength >= 10
                                ? "text-primary"
                                : "text-muted-foreground"
                          }`}
                        >
                          {trimmedMessageLength > 0
                            ? `${trimmedMessageLength} / 10+ chars`
                            : "Min 10 characters"}
                        </span>
                      </div>
                      <textarea
                        id="contact-message"
                        rows={5}
                        placeholder="Tell us more about your question or request..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        required
                        className="flex min-h-[140px] w-full resize-y rounded-xl border border-border/80 bg-background/50 px-3.5 py-3 text-sm leading-relaxed text-foreground ring-offset-background placeholder:text-muted-foreground transition-all duration-200 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
                      />
                    </div>

                    <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-muted-foreground">
                        All fields are required to route your request properly.
                      </p>
                      <Button
                        type="submit"
                        size="lg"
                        disabled={isSubmitting}
                        className="group h-11 w-full rounded-xl px-7 font-semibold shadow-lg shadow-primary/20 transition-all duration-200 hover:shadow-primary/30 active:scale-[0.99] disabled:opacity-70 sm:h-12 sm:w-auto"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Sending...
                          </>
                        ) : (
                          <>
                            Send Message
                            <Send className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
