import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  HeartHandshake,
  Lock,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  Truck,
  Users,
} from "lucide-react";
import { PageTransition } from "../components/layout/PageTransition";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";

const fadeInUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5, ease: "easeOut" as const },
};

const stats = [
  { label: "Happy Customers", value: "25,000+" },
  { label: "Curated Products", value: "1,800+" },
  { label: "On-Time Delivery", value: "99.2%" },
  { label: "Customer Rating", value: "4.9 / 5" },
];

const values = [
  {
    icon: Award,
    title: "Uncompromising Quality",
    description:
      "Every item in our catalog is carefully vetted for craftsmanship, durability, and everyday usefulness before it reaches your doorstep.",
  },
  {
    icon: HeartHandshake,
    title: "People-First Service",
    description:
      "Behind every order is a real person. We listen closely, respond quickly, and treat your experience as our highest priority.",
  },
  {
    icon: ShieldCheck,
    title: "Honest & Transparent",
    description:
      "Clear pricing, accurate descriptions, and zero hidden surprises. What you see is exactly what you receive.",
  },
  {
    icon: Sparkles,
    title: "Thoughtful Curation",
    description:
      "Instead of overwhelming you with clutter, we handpick products that bring genuine value, style, and joy to daily life.",
  },
];

const trustPillars = [
  {
    icon: Lock,
    title: "Secure Checkout",
    description:
      "Industry-standard encryption and trusted payment partners keep your personal and financial details protected.",
  },
  {
    icon: Truck,
    title: "Fast, Reliable Delivery",
    description:
      "Real-time order tracking and dependable logistics so your packages arrive safely and right on schedule.",
  },
  {
    icon: RefreshCw,
    title: "Hassle-Free Returns",
    description:
      "Changed your mind or something isn't quite right? Our straightforward return policy makes exchanges effortless.",
  },
  {
    icon: PackageCheck,
    title: "Verified Authenticity",
    description:
      "We partner directly with trusted makers and authorized suppliers so you can shop with complete peace of mind.",
  },
  {
    icon: Users,
    title: "Dedicated Human Support",
    description:
      "Friendly, knowledgeable support specialists ready to help you before, during, and long after your purchase.",
  },
  {
    icon: CheckCircle2,
    title: "Fair Everyday Value",
    description:
      "Thoughtfully priced collections that balance lasting quality with accessibility for every household.",
  },
];

export function AboutUs() {
  return (
    <PageTransition>
      <div className="bg-background text-foreground">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border bg-muted/30">
          <div className="container mx-auto px-4 py-16 md:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="space-y-6"
              >
                <Badge variant="secondary" className="px-3.5 py-1 text-xs font-medium">
                  About Sheger Gebeya
                </Badge>
                <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                  Crafted for everyday life,{" "}
                  <span className="text-primary">built on trust.</span>
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                  Sheger Gebeya started with a simple belief: shopping online
                  should feel personal, dependable, and inspiring. We bring
                  together thoughtfully curated products, transparent pricing,
                  and care that stays with you long after checkout.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button asChild size="lg">
                    <Link to="/collections">
                      Explore Collections
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link to="/contact">Get in Touch</Link>
                  </Button>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
                className="relative"
              >
                <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
                  <img
                    src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80"
                    alt="Sheger Gebeya team preparing curated customer orders"
                    className="h-[340px] w-full object-cover sm:h-[420px]"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Stats Strip */}
        <section className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-10">
            <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                  className="text-center"
                >
                  <div className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-sm font-medium text-muted-foreground">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Our Story */}
        <section className="container mx-auto px-4 py-16 md:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <motion.div {...fadeInUp} className="order-2 lg:order-1">
              <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-md">
                <img
                  src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80"
                  alt="Curated lifestyle and fashion products displayed in store"
                  className="h-[320px] w-full object-cover sm:h-[400px]"
                />
              </div>
            </motion.div>

            <motion.div {...fadeInUp} className="order-1 space-y-5 lg:order-2">
              <Badge variant="outline">Our Story</Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                From a small idea to a community-first marketplace
              </h2>
              <p className="leading-relaxed text-muted-foreground">
                We noticed how exhausting online shopping had become—endless
                pages of lookalike items, uncertain quality, and impersonal
                support. We wanted to build a store we would genuinely love
                shopping from ourselves.
              </p>
              <p className="leading-relaxed text-muted-foreground">
                At Sheger Gebeya, every product earns its place on our shelves.
                We work closely with reliable makers and suppliers, test what we
                sell, and obsess over the small details—from how an item is
                packaged to how quickly we answer your questions.
              </p>
              <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
                <div className="flex items-center gap-2.5 text-sm font-medium">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
                  <span>Handpicked, quality-checked catalog</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm font-medium">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
                  <span>Customer-first support every day</span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="border-y border-border bg-muted/30 py-16 md:py-24">
          <div className="container mx-auto px-4">
            <motion.div {...fadeInUp} className="mx-auto mb-12 max-w-2xl text-center">
              <Badge variant="secondary" className="mb-3">
                Purpose & Direction
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Driven by purpose, focused on you
              </h2>
            </motion.div>

            <div className="grid gap-6 md:grid-cols-2">
              <motion.div {...fadeInUp}>
                <Card className="h-full border-border bg-card transition-shadow hover:shadow-md">
                  <CardContent className="p-8 space-y-4">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Target className="h-6 w-6" />
                    </div>
                    <h3 className="text-2xl font-semibold">Our Mission</h3>
                    <p className="leading-relaxed text-muted-foreground">
                      To make quality, thoughtfully designed products accessible
                      through an effortless, honest, and welcoming shopping
                      experience—backed by service that puts people first.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                {...fadeInUp}
                transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
              >
                <Card className="h-full border-border bg-card transition-shadow hover:shadow-md">
                  <CardContent className="p-8 space-y-4">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Compass className="h-6 w-6" />
                    </div>
                    <h3 className="text-2xl font-semibold">Our Vision</h3>
                    <p className="leading-relaxed text-muted-foreground">
                      To become the most trusted everyday destination for modern
                      shoppers—known not just for what we sell, but for how we
                      make every customer feel valued and understood.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Core Values */}
        <section className="container mx-auto px-4 py-16 md:py-24">
          <motion.div {...fadeInUp} className="mx-auto mb-12 max-w-2xl text-center">
            <Badge variant="outline" className="mb-3">
              Our Values
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              What we stand for
            </h2>
            <p className="mt-3 text-muted-foreground">
              The principles that guide every product we curate and every
              interaction we have.
            </p>
          </motion.div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                >
                  <Card className="h-full border-border bg-card transition-all hover:-translate-y-1 hover:shadow-md">
                    <CardContent className="p-6 space-y-3">
                      <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-lg font-semibold">{item.title}</h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Why Customers Trust Us */}
        <section className="border-t border-border bg-muted/30 py-16 md:py-24">
          <div className="container mx-auto px-4">
            <motion.div {...fadeInUp} className="mx-auto mb-12 max-w-2xl text-center">
              <Badge variant="secondary" className="mb-3">
                The Sheger Gebeya Promise
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Why shoppers choose and trust us
              </h2>
              <p className="mt-3 text-muted-foreground">
                We’ve designed every step of your journey to be smooth,
                transparent, and worry-free.
              </p>
            </motion.div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {trustPillars.map((pillar, index) => {
                const Icon = pillar.icon;
                return (
                  <motion.div
                    key={pillar.title}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.06 }}
                  >
                    <Card className="h-full border-border bg-card">
                      <CardContent className="flex gap-4 p-6">
                        <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="space-y-1.5">
                          <h3 className="font-semibold">{pillar.title}</h3>
                          <p className="text-sm leading-relaxed text-muted-foreground">
                            {pillar.description}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="container mx-auto px-4 py-16 md:py-20">
          <motion.div {...fadeInUp}>
            <Card className="overflow-hidden border-border bg-card shadow-sm">
              <CardContent className="flex flex-col items-center justify-between gap-6 p-8 text-center md:flex-row md:p-12 md:text-left">
                <div className="max-w-xl space-y-2">
                  <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    Ready to discover something you’ll love?
                  </h2>
                  <p className="text-muted-foreground">
                    Browse our latest collections or reach out to our team—we’re
                    always happy to help.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  <Button asChild size="lg">
                    <Link to="/collections">
                      Shop Now
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link to="/contact">Contact Us</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </section>
      </div>
    </PageTransition>
  );
}
