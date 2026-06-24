import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useContext } from "react";
import { MyContext } from "./MyContext.jsx";
import { Button } from "@/components/ui/button";

const fadeUp = {
    initial: { opacity: 0, y: 40 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-100px" },
    transition: { duration: 0.6 }
};

const stagger = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.4, staggerChildren: 0.1 }
};

const features = [
    {
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg>
        ),
        title: "Powered by NVIDIA",
        desc: "Built on NVIDIA's Llama 3.1 8B model for fast, intelligent responses right out of the box."
    },
    {
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
        ),
        title: "Smart Threads",
        desc: "Conversations organized into threads. Pick up exactly where you left off, anytime."
    },
    {
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 0C1.46 6.7 1.33 10.28 4 13l8 8 8-8c2.67-2.72 2.54-6.3.42-8.42z"/></svg>
        ),
        title: "Light & Dark Mode",
        desc: "Seamless theme switching with persistent preferences. Easy on the eyes, day or night."
    },
    {
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/></svg>
        ),
        title: "Free & Open",
        desc: "No hidden costs. Powered by NVIDIA's free API tier — just sign up and start chatting."
    },
    {
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
        ),
        title: "Markdown Support",
        desc: "Full markdown rendering with syntax highlighting. Code blocks, lists, headings — all rendered beautifully."
    },
    {
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        ),
        title: "Multi-User Ready",
        desc: "Full authentication system with user accounts. Secure, private, and ready for teams."
    }
];

const steps = [
    { num: "01", title: "Create Account", desc: "Sign up in seconds — no credit card needed." },
    { num: "02", title: "Start a Chat", desc: "Type anything and get instant AI-powered responses." },
    { num: "03", title: "Organize & Continue", desc: "Threads keep your conversations organized. Pick up anytime." }
];

function Landing() {
    const { theme, toggleTheme, setShowLanding } = useContext(MyContext);
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
    const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);

    return (
        <div className="min-h-screen bg-background text-foreground overflow-hidden">
            {/* Nav */}
            <motion.nav
                initial={{ y: -60, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-md"
            >
                <div className="max-w-6xl mx-auto flex items-center justify-between px-4 sm:px-6 h-14">
                    <span className="font-bold text-base sm:text-lg">SigmaGPT</span>
                    <div className="flex items-center gap-1 sm:gap-3">
                        <Button variant="ghost" size="icon" onClick={toggleTheme}>
                            {theme === "dark" ? (
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
                            )}
                        </Button>
                        <Button variant="ghost" size="sm" className="hidden sm:inline-flex" onClick={() => setShowLanding(false)}>Sign In</Button>
                        <Button size="sm" className="sm:hidden px-2 text-xs" onClick={() => setShowLanding(false)}>Sign In</Button>
                        <Button size="sm" onClick={() => setShowLanding(false)} className="px-3 sm:px-4 text-xs sm:text-sm">Get Started</Button>
                    </div>
                </div>
            </motion.nav>

            {/* Hero */}
            <section ref={ref} className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 pt-14">
                <motion.div style={{ y: bgY }} className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />
                <div className="max-w-4xl mx-auto text-center relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.2 }}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5 }}
                            className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full border border-border bg-muted/50 text-xs sm:text-sm text-muted-foreground mb-6"
                        >
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                            Powered by NVIDIA AI
                        </motion.div>

                        <h1 className="text-3xl sm:text-5xl md:text-7xl font-bold tracking-tight leading-tight">
                            Chat Smarter with{" "}
                            <span className="text-primary">SigmaGPT</span>
                        </h1>
                        <p className="mt-4 sm:mt-6 text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed px-2 sm:px-0">
                            A modern AI chat experience powered by NVIDIA's Llama 3.1. Fast responses, smart threads, and a clean interface — all free.
                        </p>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.6 }}
                            className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4"
                        >
                            <Button size="lg" className="text-base px-8 h-12 w-full sm:w-auto" onClick={() => setShowLanding(false)}>
                                Start Chatting Free
                            </Button>
                            <Button variant="outline" size="lg" className="text-base px-8 h-12 w-full sm:w-auto" onClick={() => setShowLanding(false)}>
                                Sign In
                            </Button>
                        </motion.div>
                    </motion.div>

                    {/* Hero mockup */}
                    <motion.div
                        initial={{ opacity: 0, y: 60 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.8 }}
                        className="mt-16 relative"
                    >
                        <div className="rounded-xl border border-border bg-card shadow-2xl overflow-hidden">
                            <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-border bg-muted/30">
                                <span className="w-3 h-3 rounded-full bg-red-500" />
                                <span className="w-3 h-3 rounded-full bg-yellow-500" />
                                <span className="w-3 h-3 rounded-full bg-green-500" />
                                <span className="ml-3 text-xs text-muted-foreground">SigmaGPT</span>
                            </div>
                            <div className="p-4 sm:p-6 space-y-4 text-left">
                                <div className="flex justify-end">
                                    <div className="bg-primary/10 text-foreground px-3 sm:px-4 py-2 rounded-2xl max-w-[75%] sm:max-w-[70%] text-xs sm:text-sm">
                                        What is quantum computing?
                                    </div>
                                </div>
                                <div className="flex justify-start">
                                    <div className="bg-muted text-foreground px-3 sm:px-4 py-2 rounded-2xl max-w-[90%] sm:max-w-[80%] text-xs sm:text-sm leading-relaxed">
                                        Quantum computing uses quantum bits (qubits) to process information in ways classical computers can't. Unlike binary bits (0 or 1), qubits can exist in superposition — both 0 and 1 simultaneously — enabling exponential speedups for certain problems.
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Features */}
            <section className="py-16 sm:py-24 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto">
                    <motion.div {...fadeUp} className="text-center mb-12 sm:mb-16">
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold px-2">Built for Modern Conversations</h2>
                        <p className="mt-3 sm:mt-4 text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto px-4">
                            Everything you need from an AI chat app — and nothing you don't.
                        </p>
                    </motion.div>

                    <motion.div {...stagger} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                        {features.map((f, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: i * 0.05 }}
                                whileHover={{ y: -4 }}
                                className="group rounded-xl border border-border bg-card p-6 hover:shadow-lg hover:border-primary/30 transition-all duration-300"
                            >
                                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                                    {f.icon}
                                </div>
                                <h3 className="font-semibold mb-2">{f.title}</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* How it works */}
            <section className="py-16 sm:py-24 px-4 sm:px-6 bg-muted/30">
                <div className="max-w-5xl mx-auto">
                    <motion.div {...fadeUp} className="text-center mb-12 sm:mb-16">
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold">How It Works</h2>
                        <p className="mt-3 sm:mt-4 text-muted-foreground text-base sm:text-lg">Three simple steps to get started.</p>
                    </motion.div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-8 relative">
                        {steps.map((s, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: i * 0.15 }}
                                className="text-center relative"
                            >
                                {i < steps.length - 1 && (
                                    <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-px border-t border-dashed border-border" />
                                )}
                                <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xl font-bold mx-auto mb-4">
                                    {s.num}
                                </div>
                                <h3 className="font-semibold text-lg mb-2">{s.title}</h3>
                                <p className="text-sm text-muted-foreground">{s.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-16 sm:py-24 px-4 sm:px-6">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="max-w-3xl mx-auto text-center rounded-2xl border border-border bg-card p-6 sm:p-12 md:p-16 shadow-xl"
                >
                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">Ready to Try It?</h2>
                    <p className="text-base sm:text-lg text-muted-foreground mb-6 sm:mb-8 max-w-lg mx-auto px-2">
                        No credit card. No setup. Just sign up and start chatting with AI.
                    </p>
                    <Button size="lg" className="text-base px-8 sm:px-10 h-12 w-full sm:w-auto" onClick={() => setShowLanding(false)}>
                        Get Started Free
                    </Button>
                </motion.div>
            </section>

            {/* Footer */}
            <footer className="border-t border-border py-6 sm:py-8 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4">
                    <span className="font-semibold text-xs sm:text-sm">SigmaGPT</span>
                    <p className="text-[10px] sm:text-xs text-muted-foreground">BY SIGMA'S 🚀🔥</p>
                </div>
            </footer>
        </div>
    );
}

export default Landing;
