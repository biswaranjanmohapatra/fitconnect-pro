import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Bot, User } from "lucide-react";
import { useLocation } from "react-router-dom";

interface Message {
  role: "user" | "bot";
  content: string;
}

const quickReplies = [
  "Suggest a workout plan",
  "How to lose weight?",
  "Best diet for muscle gain",
  "How many calories should I eat?",
];

const botResponses: Record<string, string> = {
  "suggest a workout plan": "Here's a beginner-friendly plan:\n\n**Mon:** Chest & Triceps\n**Tue:** Back & Biceps\n**Wed:** Rest / Cardio\n**Thu:** Shoulders & Abs\n**Fri:** Legs\n**Sat:** Full Body\n**Sun:** Rest\n\nStart with 3 sets of 12 reps for each exercise. Gradually increase weight!",
  "how to lose weight?": "Weight loss comes down to a caloric deficit. Here are key tips:\n\n1. **Track calories** - eat 300-500 fewer than maintenance\n2. **Protein** - aim for 1.6g per kg bodyweight\n3. **Cardio** - 3-4x per week, mix HIIT and steady-state\n4. **Sleep** - 7-9 hours per night\n5. **Water** - drink 3-4 liters daily\n\nConsistency is key! 💪",
  "best diet for muscle gain": "For muscle gain, follow these guidelines:\n\n1. **Caloric surplus** - eat 300-500 extra calories\n2. **Protein** - 2g per kg bodyweight\n3. **Carbs** - fuel your workouts with complex carbs\n4. **Meals** - eat 4-6 meals per day\n5. **Post-workout** - protein shake + fast carbs within 30min\n\nSample: Chicken, rice, broccoli, eggs, oats, whey protein.",
  "how many calories should i eat?": "It depends on your goals! A rough guide:\n\n**Maintenance:** Bodyweight (kg) × 30-35\n**Fat Loss:** Maintenance - 500\n**Muscle Gain:** Maintenance + 300-500\n\nFor example, a 70kg person:\n- Maintenance: ~2,100-2,450 cal\n- Fat loss: ~1,600-1,950 cal\n- Muscle gain: ~2,400-2,950 cal\n\nAdjust based on your activity level!",
};

const getResponse = (input: string): string => {
  const lower = input.toLowerCase().trim();
  for (const [key, value] of Object.entries(botResponses)) {
    if (lower.includes(key) || key.includes(lower)) return value;
  }
  if (lower.includes("workout") || lower.includes("exercise")) {
    return "I'd recommend starting with compound movements like squats, deadlifts, bench press, and pull-ups. Check out our Workouts page for structured plans! 🏋️";
  }
  if (lower.includes("diet") || lower.includes("food") || lower.includes("eat") || lower.includes("nutrition")) {
    return "Nutrition is crucial! Focus on whole foods, lean proteins, complex carbs, and healthy fats. Visit our Diet Plans page for AI-generated meal plans! 🥗";
  }
  if (lower.includes("trainer") || lower.includes("coach")) {
    return "We have certified trainers ready to help! Browse our Trainers page to find one that matches your goals and book a session. 💪";
  }
  return "I'm your AI fitness assistant! Ask me about workouts, diet, calories, or training tips. I'm here to help you reach your fitness goals! 🔥";
};

export const AIChatbot = () => {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", content: "Hey! 👋 I'm your AI fitness coach. Ask me anything about workouts, diet, or training!" },
  ]);
  const [input, setInput] = useState("");
  const messagesEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    setTimeout(() => {
      const botMsg: Message = { role: "bot", content: getResponse(text) };
      setMessages((prev) => [...prev, botMsg]);
    }, 600);
  };

  // Keep the sign-in forms clear.
  if (/-login$|^\/reset-password$/.test(pathname)) return null;

  return (
    <>
      {/* FAB */}
      <button
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close fitness coach chat" : "Open fitness coach chat"}
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:opacity-90 flex items-center justify-center transition-all hover:scale-105"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {/* Chat Window */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-[min(380px,calc(100vw-3rem))] max-h-[520px] rounded-2xl border border-border bg-card shadow-2xl flex flex-col overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="bg-primary/10 border-b border-border px-5 py-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Bot className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-sm">AI Fitness Coach</p>
              <p className="text-xs text-primary">Online • Ready to help</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[320px]">
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-2 ${m.role === "user" ? "justify-end" : ""}`}>
                {m.role === "bot" && (
                  <div className="h-7 w-7 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-1">
                    <Bot className="h-3.5 w-3.5 text-primary" />
                  </div>
                )}
                <div className={`max-w-[75%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                  m.role === "user"
                    ? "bg-primary text-primary-foreground rounded-br-sm"
                    : "bg-secondary text-foreground rounded-bl-sm"
                }`}>
                  {m.content}
                </div>
                {m.role === "user" && (
                  <div className="h-7 w-7 rounded-full bg-secondary flex items-center justify-center shrink-0 mt-1">
                    <User className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEnd} />
          </div>

          {/* Quick Replies */}
          {messages.length <= 2 && (
            <div className="px-4 pb-2 flex flex-wrap gap-1.5">
              {quickReplies.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="text-xs px-3 py-1.5 rounded-full border border-primary/30 text-primary hover:bg-primary/10 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="border-t border-border p-3 flex gap-2">
            <input
              type="text"
              placeholder="Ask about fitness..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
              className="flex-1 rounded-lg bg-secondary border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
            />
            <button
              onClick={() => sendMessage(input)}
              className="h-10 w-10 rounded-lg bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
