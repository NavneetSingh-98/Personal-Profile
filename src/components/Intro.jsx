
import { useEffect, useState } from "react";

import { motion, AnimatePresence } from "framer-motion";
import { hellos } from "../config";

export default function Intro({ done }) {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        if (!hellos.length) {
            done();
            return;
        }

        const timer = setTimeout(() => {
            if (index === hellos.length - 1) {
                done();
            } else {
                setIndex((prev) => prev + 1);
            }
        }, 450);

        return () => clearTimeout(timer);
    }, [index, done]);

    if (!hellos.length) return null;

    return (
        <motion.div
            className="intro"
            initial={{ opacity: 1 }}
            exit={{
                opacity: 0,
                y: -30,
                transition: {
                    duration: 0.45,
                    ease: "easeInOut",
                },
            }}
        >
            <div className="intro-content">

                <AnimatePresence mode="wait">
                    <motion.h1
                        key={index}
                        initial={{
                            opacity: 0,
                            y: 15,
                        }}
                        animate={{
                            opacity: 1,
                            y: 0,
                        }}
                        exit={{
                            opacity: 0,
                            y: -12,
                        }}
                        transition={{
                            duration: 0.3,
                            ease: "easeOut",
                        }}
                    >
                        <span className="" />
                        {hellos[index]}
                    </motion.h1>
                </AnimatePresence>

                <motion.div
                    className="intro-progress"
                    initial={{ scaleX: 0 }}
                    animate={{
                        scaleX: (index + 1) / hellos.length,
                    }}
                    transition={{
                        duration: 0.3,
                        ease: "easeOut",
                    }}
                />

            </div>
        </motion.div>
    );


}
