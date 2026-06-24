import { useContext, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MyContext } from "./MyContext.jsx";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { v1 as uuidv1 } from "uuid";

const formatTitle = (title) => {
    if (!title) return "";
    let cleaned = title.trim();

    // Remove common greeting and request phrases
    cleaned = cleaned.replace(/^(hello|hi|hey|greetings|please|can you|can you write|write|explain|tell me|give me|show me|create|generate|make)\b\s*/i, "");
    
    // Remove templates like "an essay on", "a joke about", "code for", "program for"
    cleaned = cleaned.replace(/^(a\s+|an\s+|the\s+)?(essay|paragraph|poem|story|joke|code|program|script|explanation)(\s+in\s+\d+\s+words)?\s+(on|about|of|for|in)\s+/i, "");
    cleaned = cleaned.replace(/^(an essay on|a paragraph on|a short essay on|a long essay on|an essay about|a paragraph about|a poem on|a story about|a joke about|a joke on|code for|a program for|a script for|an explanation of|information about|what is|what recursion is in)\b\s*/i, "");
    cleaned = cleaned.replace(/^(essay\s+in\s+\d+\s+words\s+on|essay\s+on|paragraph\s+on|poem\s+on|story\s+on|joke\s+on|code\s+on)\b\s*/i, "");
    
    // Remove word count limits
    cleaned = cleaned.replace(/\b(in \d+ words|in 10 words|in 100 words|step by step)\b/i, "");
    
    // Remove trailing punctuation
    cleaned = cleaned.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");

    cleaned = cleaned.trim();

    // Capitalize
    if (cleaned) {
        cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    } else {
        cleaned = title;
    }

    // Limit title length to 6 words if still extremely long
    const words = cleaned.split(/\s+/);
    if (words.length > 6) {
        cleaned = words.slice(0, 6).join(" ");
    }

    return cleaned;
};

function Sidebar() {
    const { allThreads, setAllThreads, currThreadId, setNewChat, setPrompt, setReply, setCurrThreadId, setPrevChats, showSidebar, setShowSidebar, token, logout, sidebarWidth, setSidebarWidth } = useContext(MyContext);
    const [pinnedThreads, setPinnedThreads] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("pinnedThreads") || "[]");
        } catch {
            return [];
        }
    });
    const [menuOpenThreadId, setMenuOpenThreadId] = useState(null);

    useEffect(() => {
        localStorage.setItem("pinnedThreads", JSON.stringify(pinnedThreads));
    }, [pinnedThreads]);

    const togglePin = (threadId) => {
        setPinnedThreads(prev => 
            prev.includes(threadId) ? prev.filter(id => id !== threadId) : [...prev, threadId]
        );
    };

    const handleRename = async (threadId, currentTitle) => {
        const newTitle = window.prompt("Rename chat:", currentTitle);
        if (!newTitle || !newTitle.trim() || newTitle === currentTitle) return;

        try {
            const response = await fetch(`http://localhost:8080/api/thread/${threadId}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ title: newTitle.trim() })
            });
            if (response.ok) {
                setAllThreads(prev => prev.map(t => t.threadId === threadId ? { ...t, title: newTitle.trim() } : t));
            }
        } catch (err) {
            console.log(err);
        }
    };

    const handleMouseDown = (e) => {
        e.preventDefault();
        document.body.style.cursor = "col-resize";
        document.body.style.userSelect = "none";
        
        const handleMouseMove = (moveEvent) => {
            const newWidth = moveEvent.clientX;
            if (newWidth >= 200 && newWidth <= 480) {
                setSidebarWidth(newWidth);
            }
        };
        
        const handleMouseUp = () => {
            document.body.style.cursor = "";
            document.body.style.userSelect = "";
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
        };
        
        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mouseup", handleMouseUp);
    };

    const getAllThreads = async () => {
        if (!token) return;
        try {
            const response = await fetch("http://localhost:8080/api/thread", {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (response.status === 401) {
                logout();
                return;
            }
            const res = await response.json();
            const filteredData = res.map(thread => ({ threadId: thread.threadId, title: thread.title }));
            setAllThreads(filteredData);
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        getAllThreads();
    }, [currThreadId, token]);

    const createNewChat = () => {
        setNewChat(true);
        setPrompt("");
        setReply(null);
        setCurrThreadId(uuidv1());
        setPrevChats([]);
        setShowSidebar(false);
    };

    const changeThread = async (newThreadId) => {
        setCurrThreadId(newThreadId);
        setShowSidebar(false);
        try {
            const response = await fetch(`http://localhost:8080/api/thread/${newThreadId}`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (response.status === 401) {
                logout();
                return;
            }
            const res = await response.json();
            setPrevChats(res);
            setNewChat(false);
            setReply(null);
        } catch (err) {
            console.log(err);
        }
    };

    const deleteThread = async (threadId) => {
        try {
            const response = await fetch(`http://localhost:8080/api/thread/${threadId}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (response.status === 401) {
                logout();
                return;
            }
            const res = await response.json();
            setAllThreads(prev => prev.filter(t => t.threadId !== threadId));
            if (threadId === currThreadId) createNewChat();
        } catch (err) {
            console.log(err);
        }
    };


    return (
        <>
            <AnimatePresence>
                {showSidebar && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                        onClick={() => setShowSidebar(false)}
                    />
                )}
            </AnimatePresence>
            <aside
                style={{ "--sidebar-width": `${sidebarWidth}px` }}
                className={`
                    fixed lg:static inset-y-0 left-0 z-50 relative
                    w-[288px] lg:w-[var(--sidebar-width)]
                    bg-card border-r border-border
                    flex flex-col
                    transition-transform duration-300
                    ${showSidebar ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
                `}
            >
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="flex items-center justify-between p-3 gap-2"
                >
                    <img 
                        src="/whitelogo.png" 
                        alt="SigmaGPT Logo" 
                        className="h-8 w-8 rounded-full shrink-0 object-cover border border-border bg-accent/20 p-1 dark:invert"
                    />
                    <motion.div className="flex-1 min-w-0" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
                        <Button variant="outline" className="w-full gap-2 justify-center" onClick={createNewChat}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
                            New Chat
                        </Button>
                    </motion.div>
                    <Button variant="ghost" size="icon" className="lg:hidden shrink-0" onClick={() => setShowSidebar(false)}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                    </Button>
                </motion.div>

                <ScrollArea className="flex-1 px-2">
                    <div className="px-3 py-1.5 flex items-center gap-1 text-xs font-semibold text-muted-foreground/80 select-none">
                        <span>Recents</span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="opacity-80"><path d="m6 9 6 6 6-6"/></svg>
                    </div>
                    <div className="space-y-1 py-1">
                        <AnimatePresence>
                            {[...(allThreads || [])].sort((a, b) => {
                                const aPinned = pinnedThreads.includes(a.threadId);
                                const bPinned = pinnedThreads.includes(b.threadId);
                                if (aPinned && !bPinned) return -1;
                                if (!aPinned && bPinned) return 1;
                                return 0;
                            })?.map((thread, i) => (
                                <motion.div
                                    key={thread.threadId}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
                                    transition={{ duration: 0.3, delay: i * 0.03 }}
                                    className="group relative overflow-hidden rounded-md"
                                >
                                    <div
                                        onClick={() => changeThread(thread.threadId)}
                                        className={`
                                            w-full text-left px-3 py-2 rounded-md text-sm transition-colors cursor-pointer
                                            flex items-center justify-between gap-2 relative group
                                            ${thread.threadId === currThreadId
                                                ? "bg-accent text-accent-foreground animate-none"
                                                : "hover:bg-accent/50 text-muted-foreground hover:text-foreground"
                                            }
                                        `}
                                    >
                                        <span className="flex-1 min-w-0 text-left truncate select-none">
                                            {formatTitle(thread.title)}
                                        </span>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            {/* Pin Button */}
                                            <motion.button
                                                whileHover={{ scale: 1.15 }}
                                                whileTap={{ scale: 0.95 }}
                                                className={`p-0.5 rounded transition-all duration-200 shrink-0 ${
                                                    pinnedThreads.includes(thread.threadId)
                                                        ? "text-primary hover:text-primary/80 opacity-100"
                                                        : "text-muted-foreground/60 hover:text-foreground opacity-0 group-hover:opacity-100 focus:opacity-100"
                                                }`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    togglePin(thread.threadId);
                                                }}
                                                title={pinnedThreads.includes(thread.threadId) ? "Unpin Chat" : "Pin Chat"}
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="13"
                                                    height="13"
                                                    viewBox="0 0 24 24"
                                                    fill={pinnedThreads.includes(thread.threadId) ? "currentColor" : "none"}
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    className={pinnedThreads.includes(thread.threadId) ? "" : "rotate-45"}
                                                >
                                                    <line x1="12" x2="12" y1="17" y2="22" />
                                                    <path d="M5 17h14v-1.76a2 2 0 0 0-.44-1.24l-2.32-2.9A2 2 0 0 1 15.8 9.86V5a1 1 0 0 0-1-1H9.2a1 1 0 0 0-1 1v4.86c0 .42-.13.83-.38 1.17l-2.38 3.16a2 2 0 0 0-.44 1.24Z" />
                                                </svg>
                                            </motion.button>

                                            {/* Delete Button */}
                                            <motion.button
                                                whileHover={{ scale: 1.15 }}
                                                whileTap={{ scale: 0.95 }}
                                                className={`p-0.5 rounded text-muted-foreground/60 hover:text-destructive hover:bg-destructive/10 transition-all duration-200 shrink-0 ${
                                                    thread.threadId === currThreadId
                                                        ? "opacity-100"
                                                        : "opacity-0 group-hover:opacity-100 focus:opacity-100"
                                                }`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    deleteThread(thread.threadId);
                                                }}
                                                title="Delete Chat"
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="13"
                                                    height="13"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                >
                                                    <path d="M3 6h18" />
                                                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                                                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                                                </svg>
                                            </motion.button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </ScrollArea>

                <div className="p-3">
                    <Separator className="mb-3" />
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="text-xs text-center text-muted-foreground"
                    >
                        BY SIGMA'S 🚀🔥
                    </motion.p>
                </div>

                {/* Drag Handle */}
                <div 
                    onMouseDown={handleMouseDown}
                    className="hidden lg:block absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-primary/30 active:bg-primary/60 transition-colors z-50"
                />
            </aside>
        </>
    );
}

export default Sidebar;
