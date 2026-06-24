import Sidebar from "./Sidebar.jsx";
import ChatWindow from "./ChatWindow.jsx";
import Auth from "./Auth.jsx";
import Landing from "./Landing.jsx";
import { MyContext } from "./MyContext.jsx";
import { useState, useEffect } from "react";
import { v1 as uuidv1 } from "uuid";

function App() {
    const [prompt, setPrompt] = useState("");
    const [reply, setReply] = useState(null);
    const [currThreadId, setCurrThreadId] = useState(uuidv1());
    const [prevChats, setPrevChats] = useState([]);
    const [newChat, setNewChat] = useState(true);
    const [allThreads, setAllThreads] = useState([]);
    const [showSidebar, setShowSidebar] = useState(false);
    const [animating, setAnimating] = useState(false);
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");
    const [showLanding, setShowLanding] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [sidebarWidth, setSidebarWidth] = useState(() => {
        const saved = localStorage.getItem("sidebarWidth");
        return saved ? parseInt(saved, 10) : 288;
    });

    useEffect(() => {
        const savedToken = localStorage.getItem("token");
        const savedUser = localStorage.getItem("user");
        if (savedToken && savedUser) {
            setToken(savedToken);
            setUser(JSON.parse(savedUser));
            setShowLanding(false);
        }
    }, []);

    useEffect(() => {
        document.documentElement.classList.toggle("dark", theme === "dark");
        localStorage.setItem("theme", theme);
    }, [theme]);

    useEffect(() => {
        localStorage.setItem("sidebarWidth", sidebarWidth);
    }, [sidebarWidth]);

    const toggleTheme = () => setTheme(prev => prev === "dark" ? "light" : "dark");

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setPrevChats([]);
        setCurrThreadId(uuidv1());
        setNewChat(true);
        setAllThreads([]);
        setShowLanding(true);
    };

    const providerValues = {
        prompt, setPrompt, reply, setReply,
        currThreadId, setCurrThreadId, newChat, setNewChat,
        prevChats, setPrevChats, allThreads, setAllThreads,
        showSidebar, setShowSidebar, animating, setAnimating,
        user, setUser, token, setToken, theme, toggleTheme, logout,
        showLanding, setShowLanding,
        isLoading, setIsLoading,
        isTyping, setIsTyping,
        sidebarWidth, setSidebarWidth
    };

    return (
        <MyContext.Provider value={providerValues}>
            {showLanding ? (
                <Landing />
            ) : !user ? (
                <Auth />
            ) : (
                <div className="flex h-screen bg-background text-foreground">
                    <Sidebar />
                    <ChatWindow />
                </div>
            )}
        </MyContext.Provider>
    );
}

export default App;
