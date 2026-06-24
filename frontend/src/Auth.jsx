import { useState, useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MyContext } from "./MyContext.jsx";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

function Auth() {
    const { setUser, setToken } = useContext(MyContext);
    const [isLogin, setIsLogin] = useState(true);
    const [form, setForm] = useState({ username: "", email: "", password: "" });
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const endpoint = isLogin ? "login" : "register";
        const body = isLogin
            ? { email: form.email, password: form.password }
            : { username: form.username, email: form.email, password: form.password };

        try {
            const res = await fetch(`http://localhost:8080/api/auth/${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body)
            });
            const data = await res.json();
            if(!res.ok) return setError(data.error);
            setToken(data.token);
            setUser(data.user);
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));
        } catch(err) {
            setError("Connection failed. Is the server running?");
        }
    };

    const fillDemo = () => {
        setForm({ username: "", email: "demo@sigma.com", password: "demo123" });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-3 sm:p-4">
            <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="w-full max-w-sm"
            >
                <Card>
                    <CardHeader className="text-center px-4 sm:px-6">
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.15, duration: 0.4 }}
                        >
                            <CardTitle className="text-xl sm:text-2xl">SigmaGPT</CardTitle>
                            <CardDescription>{isLogin ? "Sign in to your account" : "Create a new account"}</CardDescription>
                        </motion.div>
                    </CardHeader>
                    <CardContent className="px-4 sm:px-6">
                        <AnimatePresence mode="wait">
                            <motion.form
                                key={isLogin ? "login" : "register"}
                                initial={{ opacity: 0, x: isLogin ? -20 : 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: isLogin ? 20 : -20 }}
                                transition={{ duration: 0.25 }}
                                onSubmit={handleSubmit}
                                className="space-y-3 sm:space-y-4"
                            >
                                {!isLogin && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="space-y-2"
                                    >
                                        <Label htmlFor="username">Username</Label>
                                        <Input id="username" name="username" placeholder="username" value={form.username} onChange={handleChange} required />
                                    </motion.div>
                                )}
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input id="email" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="password">Password</Label>
                                    <Input id="password" name="password" type="password" placeholder="••••••••" value={form.password} onChange={handleChange} required minLength={6} />
                                </div>
                                <AnimatePresence>
                                    {error && (
                                        <motion.p
                                            initial={{ opacity: 0, y: -5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            className="text-sm text-destructive text-center"
                                        >
                                            {error}
                                        </motion.p>
                                    )}
                                </AnimatePresence>
                                <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
                                    <Button type="submit" className="w-full">{isLogin ? "Sign In" : "Register"}</Button>
                                </motion.div>
                            </motion.form>
                        </AnimatePresence>

                        <AnimatePresence>
                            {isLogin && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ delay: 0.2 }}
                                    className="mt-4 space-y-2"
                                >
                                    <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
                                        <Button type="button" variant="outline" className="w-full" onClick={fillDemo}>Use Demo Account</Button>
                                    </motion.div>
                                    <p className="text-xs text-muted-foreground text-center">demo@sigma.com / demo123</p>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="mt-4 text-sm text-center text-muted-foreground"
                        >
                            <button type="button" className="text-primary hover:underline bg-transparent border-none cursor-pointer p-0" onClick={() => { setIsLogin(!isLogin); setError(""); }}>
                                {isLogin ? "Don't have an account? Register" : "Already have an account? Sign In"}
                            </button>
                        </motion.p>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}

export default Auth;
