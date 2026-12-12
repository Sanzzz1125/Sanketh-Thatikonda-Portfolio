import { useState } from "react";
import { ArrowUpRight, Check, Copy, FileDown, Github, Linkedin, Mail, Phone } from "lucide-react";
import { CONTACT } from "../data/content";
import { RESUME_URL as resume } from "../data/content";

export function useCopy() {
    const [copied, setCopied] = useState(false);
    const copy = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        } catch {
            window.location.href = `mailto:${text}`;
        }
    };
    return { copied, copy };
}

export default function Contact() {
    const { copied, copy } = useCopy();

    return (
        <section id="contact" className="contact" data-blob="0.86,0.27,0.13" data-blob-m="0.8,0.22,0.09">
            <div className="section contact-inner">
                <p className="eyebrow mono" data-reveal>
                    (05) Contact
                </p>
                <h2 className="contact-title" data-lens="0.13" data-cursor="Bend">
                    <span className="sr-only">Let's talk</span>
                    <span className="contact-line display gl-text" data-gl-text="contact-1" aria-hidden="true">
                        LET’S
                    </span>
                    <span className="contact-line display gl-text indent" data-gl-text="contact-2" aria-hidden="true">
                        TALK
                    </span>
                </h2>
                <p className="contact-lede" data-reveal>
                    Internships, freelance work, or just a good idea. My inbox is always open, and I reply fast.
                </p>

                <div className="contact-grid">
                    <div className="contact-card glass email-card" data-reveal>
                        <Mail size={18} strokeWidth={1.6} />
                        <a href={`mailto:${CONTACT.email}`} className="contact-value" data-cursor="Write">
                            {CONTACT.email}
                        </a>
                        <button className="icon-btn" onClick={() => copy(CONTACT.email)} data-cursor={copied ? "Copied" : "Copy"} aria-label="Copy email address">
                            {copied ? <Check size={16} /> : <Copy size={16} />}
                            <span className="mono">{copied ? "Copied" : "Copy"}</span>
                        </button>
                    </div>
                    <a className="contact-card glass" href={`tel:${CONTACT.phone.replace(/\s/g, "")}`} data-reveal data-cursor="Call">
                        <Phone size={18} strokeWidth={1.6} />
                        <span className="contact-value">{CONTACT.phone}</span>
                        <ArrowUpRight size={18} className="contact-arrow" />
                    </a>
                    <a className="contact-card glass" href={CONTACT.linkedin} target="_blank" rel="noreferrer" data-reveal data-cursor="Connect">
                        <Linkedin size={18} strokeWidth={1.6} />
                        <span className="contact-value">LinkedIn</span>
                        <ArrowUpRight size={18} className="contact-arrow" />
                    </a>
                    <a className="contact-card glass" href={CONTACT.github} target="_blank" rel="noreferrer" data-reveal data-cursor="Follow">
                        <Github size={18} strokeWidth={1.6} />
                        <span className="contact-value">GitHub</span>
                        <ArrowUpRight size={18} className="contact-arrow" />
                    </a>
                    <a className="contact-card glass" href={resume} download="Sanketh_Thatikonda_Resume.pdf" data-reveal data-cursor="Save">
                        <FileDown size={18} strokeWidth={1.6} />
                        <span className="contact-value">Résumé (PDF)</span>
                        <ArrowUpRight size={18} className="contact-arrow" />
                    </a>
                </div>
            </div>

            <footer className="footer section">
                <span className="mono dim">© 2026 Sanketh Thatikonda</span>
                <span className="mono dim hide-sm">
                    Built with React Three Fiber, GSAP and a lot of glass · press <kbd>⌘K</kbd>
                </span>
                <a href="#top" className="mono" data-cursor="Up">
                    Back to top ↑
                </a>
            </footer>
        </section>
    );
}
