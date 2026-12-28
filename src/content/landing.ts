/**
 * Every word on the landing page. Numbers here describe what the app really contains,
 * so update them together with the feature they describe.
 */
import type { LOADS } from "@/components/landing/barbellTimeline";

export type Tone = (typeof LOADS)[number]["tone"];

export const hero = {
  title: "Load the bar.",
  text: "Workouts, coaches and meals in one place. Scroll to add the first plate.",
  primary: "Create your account",
  secondary: "Sign in",
};

/** One beat per pair of plates, in the order they go on. */
export const beats = [
  {
    title: "Train with a plan.",
    text: "Six programmes from 25 to 50 minutes, beginner to advanced. Every lift lists the muscles it works and how to do it.",
    link: { label: "See workouts", to: "/workouts" },
  },
  {
    title: "Book a coach.",
    text: "Compare trainers by specialty and price per session. Pick an hour between 9 AM and 8 PM and pay in rupees.",
    link: { label: "Find a coach", to: "/trainers" },
  },
  {
    title: "Eat for the lift.",
    text: "Enter your goal, weight and height. Get daily calories, protein and four meals to match.",
    link: { label: "Build a diet plan", to: "/ai-diet-plan" },
  },
  {
    title: "Keep showing up.",
    text: "Each daily check-in earns 10 points. A 30-day streak pays 250 more. Spend them on coaching and discounts.",
    link: { label: "See rewards", to: "/rewards" },
  },
];

export const lift = { title: "160 kg. Your turn." };

export const week = {
  title: "One week, already written",
  text: "Your dashboard opens on today's session and today's meals. This is the week it starts you on.",
};

export const pricing = {
  title: "Choose your load",
  text: "Monthly, in rupees. Your account is free to create.",
  plans: [
    {
      name: "Basic",
      price: 199,
      tone: "green" as Tone,
      summary: "Look around and start tracking.",
      features: ["Trainer profiles", "Basic workout tracking", "Community access", "1 trainer booking a month"],
    },
    {
      name: "Pro",
      price: 499,
      tone: "blue" as Tone,
      popular: true,
      summary: "For training every week with a coach.",
      features: ["Everything in Basic", "Unlimited trainer bookings", "Advanced workout plans", "Diet and nutrition tracking", "Priority support"],
    },
    {
      name: "Elite",
      price: 999,
      tone: "red" as Tone,
      summary: "First call on trainers, and a plan made for you.",
      features: ["Everything in Pro", "Priority trainer access", "Exclusive programmes", "Monthly 1-on-1 consultation", "Dedicated support", "Custom meal plans"],
    },
  ],
};

export const members = {
  title: "From the floor",
  quotes: [
    { name: "Rahul", quote: "EVO Fitness completely transformed my fitness journey. The AI recommendations are incredibly accurate!" },
    { name: "Muskan", quote: "Lost 30 pounds in 4 months following the AI diet plan. The tracking dashboard kept me motivated." },
    { name: "Biswa", quote: "As a beginner, the structured workout plans made it easy to get started without feeling overwhelmed." },
  ],
};

export const coaches = {
  title: "Coach here",
  text: "List your specialty and set your own price per session. Paid bookings land in your dashboard, next to what you've earned.",
  action: "Create a trainer account",
};

export const contact = {
  email: "support@evofitness.com",
  phone: "+91 9876543210",
  place: "India",
};

/** A bigger plan is a heavier bar. */
export const PLAN_PLATES: Record<string, Tone[]> = { Basic: ["green"], Pro: ["blue", "green"], Elite: ["red", "blue", "green"] };
