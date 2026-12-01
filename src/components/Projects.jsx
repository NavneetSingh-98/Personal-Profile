

import { motion } from "framer-motion";
import Reveal from "./Reveal";
import { FEATURED } from "../config";

export default function Projects({ gh }) {
    const repositories = gh?.r || [];

    return (
        <section id="projects" data-n="Projects">
            <div className="wrap">

                <Reveal>
                    <h2>My Projects</h2>
                </Reveal>

                <div
                    className="grid"
                    style={{
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
                    }}
                >
                    {FEATURED.map((p, i) => {

                        const live = repositories.find(
                            (repo) => repo.name === p.name
                        );

                        return (
                            <Reveal key={p.name} delay={i * 0.12}>
                                <motion.div
                                    className="card proj"
                                    whileHover={{ y: -6 }}
                                    transition={{ duration: 0.25 }}
                                >
                                    <h3>{p.title}</h3>

                                    <p className="mut">{p.desc}</p>

                                    {/* Tech Stack */}
                                    <div className="tags">
                                        {p.tags.map((t) => (
                                            <span className="tag" key={t}>
                                                {t}
                                            </span>
                                        ))}

                                        {live && (
                                            <span className="tag">
                                                ★ {live.stargazers_count}
                                            </span>
                                        )}
                                    </div>

                                    {/* Project Links */}
                                    <div
                                        style={{
                                            display: "flex",
                                            gap: ".5rem",
                                            flexWrap: "wrap",
                                        }}
                                    >
                                        {/* GitHub Source Code */}
                                        {p.url && (
                                            <a
                                                className="btn sm"
                                                href={p.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Source Code ↗
                                            </a>
                                        )}

                                        {/* Live Preview from config.js */}
                                        {p.liveUrl && (
                                            <a
                                                className="btn sm"
                                                href={p.liveUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Live Preview ↗
                                            </a>
                                        )}

                                        {/* Additional GitHub Live Demo */}
                                        {/* {live?.homepage && (
                                            <a
                                                className="btn sm ghost"
                                                href={live.homepage}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Live Demo ↗
                                            </a>
                                        )} */}
                                    </div>

                                </motion.div>
                            </Reveal>
                        );
                    })}
                </div>
                
            </div>
        </section>
    );
}
