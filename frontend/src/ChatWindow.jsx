import { useContext, useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MyContext } from "./MyContext.jsx";
import Chat from "./Chat.jsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function ChatWindow() {
    const { prompt, setPrompt, newChat, setNewChat, currThreadId, reply, setReply, isLoading, setIsLoading, prevChats, setPrevChats, user, setShowSidebar, logout, token, theme, toggleTheme, isTyping, setIsTyping, allThreads, setAllThreads } = useContext(MyContext);
    const [showDropdown, setShowDropdown] = useState(false);
    const abortRef = useRef(null);
    const chatEndRef = useRef(null);
    const stoppedRef = useRef(false);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [prevChats, reply]);

    const sendMessage = async () => {
        if (!prompt.trim()) return;
        stoppedRef.current = false;
        setIsLoading(true);
        setNewChat(false);

        const userMsg = { role: "user", content: prompt };
        setPrevChats(prev => [...prev, userMsg]);
        setReply(null);

        const controller = new AbortController();
        abortRef.current = controller;

        try {
            const response = await fetch("http://localhost:8080/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ prompt, threadId: currThreadId, title: prompt }),
                signal: controller.signal
            });
            if (stoppedRef.current) return;
            if (response.status === 401) {
                logout();
                return;
            }
            const data = await response.json();
            if (stoppedRef.current) return;
            if (data.reply) {
                setReply(data.reply);
                const aiMsg = { role: "assistant", content: data.reply, isNew: true };
                setPrevChats(prev => [...prev, aiMsg]);
                if (data.title && newChat) {
                    setAllThreads(prev => [{ threadId: currThreadId, title: data.title }, ...(prev || [])]);
                }
            }
        } catch (err) {
            if (err.name !== "AbortError") console.log(err);
        } finally {
            if (!stoppedRef.current) {
                setIsLoading(false);
                setPrompt("");
            }
            abortRef.current = null;
        }
    };

    const stopGeneration = () => {
        if (isLoading) {
            abortRef.current?.abort();
            setIsLoading(false);
        }
        if (isTyping) {
            setIsTyping(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (isLoading || isTyping) stopGeneration();
            else sendMessage();
        }
    };

    const handleLogout = () => {
        logout();
    };

    const initials = user?.username ? user.username.charAt(0).toUpperCase() : "?";

    return (
        <div className="flex-1 flex flex-col h-dvh">
            {/* Header */}
            <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="flex items-center justify-between px-3 sm:px-4 py-2 sm:py-3 border-b border-border bg-background/80 backdrop-blur-sm"
            >
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <Button variant="ghost" size="icon" className="lg:hidden shrink-0" onClick={() => setShowSidebar(true)}>
                          <motion.svg whileHover={{ rotate: 90 }} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" x2="21" y1="6" y2="6"/><line x1="3" x2="21" y1="12" y2="12"/><line x1="3" x2="21" y1="18" y2="18"/></motion.svg>
                    </Button>
                    <motion.h2
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="font-semibold text-base sm:text-lg truncate"
                    >
                        SigmaGPT
                    </motion.h2>
                </div>

                <div className="flex items-center gap-1">
                    <motion.div whileHover={{ rotate: 30 }} whileTap={{ scale: 0.9 }}>
                        <Button variant="ghost" size="icon" onClick={toggleTheme} title="Toggle theme">
                            {theme === "dark" ? (
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
                            )}
                        </Button>
                    </motion.div>

                    <div className="relative">
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                            <Button variant="ghost" size="icon" onClick={() => setShowDropdown(!showDropdown)} className="rounded-full">
                                <motion.div
                                    animate={{ scale: showDropdown ? [1, 1.2, 1] : 1 }}
                                    transition={{ duration: 0.3 }}
                                    className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold"
                                >
                                    {initials}
                                </motion.div>
                            </Button>
                        </motion.div>
                        <AnimatePresence>
                            {showDropdown && (
                                <motion.div
                                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: -8, scale: 0.95 }}
                                    transition={{ duration: 0.15 }}
                                    className="absolute right-0 mt-2 w-56 rounded-lg border border-border bg-card shadow-lg z-50"
                                >
                                    <div className="px-3 py-2 text-sm text-muted-foreground border-b border-border">
                                        {user?.email}
                                    </div>
                                    <motion.button
                                        whileHover={{ backgroundColor: "var(--accent)" }}
                                        onClick={handleLogout}
                                        className="w-full text-left px-3 py-2 text-sm text-destructive hover:bg-accent rounded-b-lg flex items-center gap-2"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
                                        Logout
                                    </motion.button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </motion.header>

            {/* Chat Area */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.4 }}
                className="flex-1 overflow-y-auto scrollbar-hide px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6 max-w-3xl mx-auto w-full"
            >
                <AnimatePresence>
                    {newChat && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center justify-center h-full text-center space-y-4"
                        >
                            <motion.img
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                                src="/whitelogo.png"
                                alt="logo"
                                className="w-20 h-20 sm:w-28 sm:h-28 md:w-36 md:h-36 rounded-full object-cover dark:invert"
                            />
                            <motion.h1
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="text-2xl font-bold"
                            >
                                SigmaGPT
                            </motion.h1>
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.35 }}
                                className="text-muted-foreground"
                            >
                                Ask me anything!
                            </motion.p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {prevChats?.map((chat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: i * 0.05 }}
                    >
                        <Chat role={chat.role} content={chat.content} isNew={chat.isNew} chatIndex={i} />
                    </motion.div>
                ))}

                <AnimatePresence>
                    {isLoading && (
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -15 }}
                        >
                            <Chat role="assistant" content="" />
                        </motion.div>
                    )}
                </AnimatePresence>


                <div ref={chatEndRef} />
            </motion.div>

            {/* Input Area */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.4 }}
                className="border-t border-border bg-background/80 backdrop-blur-sm"
            >
                <div className="max-w-3xl mx-auto w-full px-3 sm:px-4 py-2 sm:py-3">
                    <motion.div
                        whileFocus={{ scale: 1.005 }}
                        className="flex items-center gap-1.5 sm:gap-2 bg-muted rounded-lg px-2 sm:px-3 py-1.5 sm:py-2"
                    >
                        <Input
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Message SigmaGPT..."
                            className="flex-1 border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none px-0 text-sm sm:text-base"
                            disabled={isLoading}
                        />
                        <AnimatePresence mode="wait">
                            {(isLoading || isTyping) ? (
                                <motion.div
                                    key="stop"
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    exit={{ scale: 0 }}
                                >
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        onClick={stopGeneration}
                                        title="Stop generating"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect width="10" height="10" x="7" y="7" rx="1"/></svg>
                                    </Button>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="send"
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    exit={{ scale: 0 }}
                                >
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        onClick={sendMessage}
                                        disabled={!prompt.trim()}
                                        title="Send message"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
                                    </Button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                    <p className="text-[10px] text-muted-foreground text-center mt-1">SigmaGPT can make mistakes.</p>
                </div>
            </motion.div>
        </div>
    );
}

export default ChatWindow;
