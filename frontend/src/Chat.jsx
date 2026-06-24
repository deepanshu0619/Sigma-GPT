import { useEffect, useState, useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MyContext } from "./MyContext.jsx";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

const parseThinkingAndReply = (text) => {
    if (!text) return { thinking: "", reply: "", isThinking: false, hasThinking: false };

    const thinkStart = text.indexOf("<think>");
    const thinkEnd = text.indexOf("</think>");

    if (thinkStart !== -1) {
        if (thinkEnd !== -1) {
            const thinking = text.slice(thinkStart + 7, thinkEnd).trim();
            const reply = text.slice(thinkEnd + 8).trim();
            return { thinking, reply, isThinking: false, hasThinking: true };
        } else {
            let thinking = text.slice(thinkStart + 7);
            const partialEndTags = ["</", "</t", "</th", "</thi", "</thin", "</think"];
            for (const p of partialEndTags) {
                if (thinking.endsWith(p)) {
                    thinking = thinking.slice(0, -p.length);
                    break;
                }
            }
            return { thinking: thinking.trim(), reply: "", isThinking: true, hasThinking: true };
        }
    } else {
        const partialTags = ["<", "<t", "<th", "<thi", "<thin", "<think"];
        if (partialTags.includes(text.trim())) {
            return { thinking: "", reply: "", isThinking: true, hasThinking: true };
        }
    }

    return { thinking: "", reply: text, isThinking: false, hasThinking: false };
};

function Chat({ role, content, parts, reply, isNew, chatIndex }) {
    const { isLoading, token, currThreadId, prevChats, setPrevChats, isTyping, setIsTyping } = useContext(MyContext);
    const [displayedText, setDisplayedText] = useState("");
    const [isThoughtCollapsed, setIsThoughtCollapsed] = useState(false);
    const [intervalId, setIntervalId] = useState(null);
    const fullText = reply || content || (parts?.[0]?.text || "");

    useEffect(() => {
        if (role !== "assistant" || !isNew) {
            setDisplayedText(fullText);
            return;
        }

        setDisplayedText("");
        setIsTyping(true);
        const tokens = fullText.split(/(\s+)/).filter(Boolean);
        let idx = 0;
        const interval = setInterval(() => {
            idx++;
            setDisplayedText(tokens.slice(0, idx).join(""));
            if (idx >= tokens.length) {
                clearInterval(interval);
                setIsTyping(false);
            }
        }, 35);
        setIntervalId(interval);

        return () => {
            clearInterval(interval);
            setIsTyping(false);
        };
    }, [fullText, isNew, role]);

    useEffect(() => {
        if (isTyping === false && intervalId) {
            clearInterval(intervalId);
        }
    }, [isTyping, intervalId]);

    const isUser = role === "user";
    const { thinking, reply: replyText, isThinking, hasThinking } = parseThinkingAndReply(displayedText);
    const [liked, setLiked] = useState(false);
    const [disliked, setDisliked] = useState(false);
    const [isRegenerating, setIsRegenerating] = useState(false);
    
    const showSpinner = (isLoading && !displayedText) || isRegenerating;
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(replyText || fullText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleLike = () => {
        setLiked(prev => !prev);
        if (disliked) setDisliked(false);
    };

    const handleDislike = () => {
        setDisliked(prev => !prev);
        if (liked) setLiked(false);
    };

    const handleRegenerate = async () => {
        if (chatIndex === undefined || chatIndex <= 0) return;
        const userPrompt = prevChats[chatIndex - 1]?.content;
        if (!userPrompt) return;

        setIsRegenerating(true);
        setDisplayedText("");

        try {
            const response = await fetch("http://localhost:8080/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ prompt: userPrompt, threadId: currThreadId })
            });
            const data = await response.json();
            if (data.reply) {
                setPrevChats(prev => {
                    const next = [...prev];
                    next[chatIndex] = {
                        role: "assistant",
                        content: data.reply,
                        isNew: true
                    };
                    return next;
                });
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsRegenerating(false);
        }
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className={`flex w-full ${isUser ? "justify-end" : "justify-start"}`}
        >
            <motion.div
                layout
                className={`
                    w-full py-2 sm:py-3 px-1 sm:px-2
                    ${isUser
                        ? "max-w-[85%] sm:max-w-[70%] bg-muted/60 text-foreground rounded-2xl px-4 py-2.5 ml-auto"
                        : "bg-transparent text-foreground"
                    }
                `}
            >
                {!isUser && (
                    <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="flex items-center gap-2 mb-2"
                    >
                        <motion.img
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 300, damping: 15 }}
                            src="/whitelogo.png"
                            alt="SigmaGPT"
                            className="h-5 w-5 rounded-full object-cover dark:invert"
                        />
                        <span className="text-xs font-semibold opacity-80">SigmaGPT</span>
                    </motion.div>
                )}
                <AnimatePresence mode="wait">
                    <div className="text-sm leading-relaxed break-words">
                        {showSpinner ? (
                            <div className="flex items-center gap-3 py-1">
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                                    className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full shrink-0"
                                />
                                <span className="text-sm text-muted-foreground">
                                    Thinking
                                    <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>.</motion.span>
                                    <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}>.</motion.span>
                                    <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}>.</motion.span>
                                </span>
                            </div>
                        ) : isUser ? (
                            <p className="whitespace-pre-wrap break-words">
                                {content}
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {hasThinking && (
                                    <div className="border-l-2 border-muted-foreground/30 pl-3 py-1.5 text-muted-foreground bg-muted/20 rounded-r-md">
                                        <div 
                                            className="flex items-center justify-between cursor-pointer select-none text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-1"
                                            onClick={() => setIsThoughtCollapsed(!isThoughtCollapsed)}
                                        >
                                            <div className="flex items-center gap-1.5">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500 animate-pulse"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A5 5 0 0 0 8 8c0 1 .3 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>
                                                <span>{isThinking ? "Thinking Process..." : "Thought Process"}</span>
                                            </div>
                                            <span>{isThoughtCollapsed ? "Show" : "Hide"}</span>
                                        </div>
                                        
                                        {!isThoughtCollapsed && (
                                            <div className="text-xs sm:text-sm italic whitespace-pre-wrap break-words opacity-80">
                                                {thinking}
                                            </div>
                                        )}
                                    </div>
                                )}
                                
                                {replyText && (
                                    <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed break-words text-current">
                                        <ReactMarkdown rehypePlugins={[rehypeHighlight]}>
                                            {replyText}
                                        </ReactMarkdown>
                                    </div>
                                )}
                                
                                {isNew && displayedText.length < fullText.length && (
                                    <motion.span
                                        animate={{ opacity: [0, 1] }}
                                        transition={{ duration: 0.5, repeat: Infinity }}
                                        className="inline-block w-1.5 h-4 bg-current ml-0.5 align-text-bottom"
                                    />
                                )}

                                {!isLoading && replyText && (
                                    <div className="flex items-center gap-2.5 mt-2.5 text-muted-foreground/50 text-[10px] sm:text-xs">
                                        <button 
                                            onClick={handleCopy}
                                            className="p-1 hover:text-foreground rounded transition-colors"
                                            title="Copy response"
                                        >
                                            {copied ? (
                                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500"><polyline points="20 6 9 17 4 12"/></svg>
                                            ) : (
                                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                                            )}
                                        </button>
                                        <button 
                                            onClick={handleLike} 
                                            className={`p-1 rounded transition-colors ${liked ? "text-green-500 bg-green-500/10" : "hover:text-foreground"}`} 
                                            title="Good response"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
                                        </button>
                                        <button 
                                            onClick={handleDislike} 
                                            className={`p-1 rounded transition-colors ${disliked ? "text-red-500 bg-red-500/10" : "hover:text-foreground"}`} 
                                            title="Bad response"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill={disliked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm4-13h3a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-3"/></svg>
                                        </button>
                                        <button 
                                            onClick={handleRegenerate} 
                                            disabled={isRegenerating}
                                            className={`p-1 rounded transition-colors ${isRegenerating ? "text-primary animate-spin" : "hover:text-foreground"}`} 
                                            title="Regenerate"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </AnimatePresence>
            </motion.div>
        </motion.div>
    );
}

export default Chat;


