import { Link } from '@tanstack/react-router'
import { COMPANY, MAP_URL } from '@/components/public/siteInfo'
import '@/components/public/public.css'

export function Footer() {
    return (
        <footer className="pb-foot">
            <div className="pb-wrap pb-foot-grid">
                <div>
                    <img src="/assets/dm-logo.webp" alt="DM Advance Tech" width={1080} height={337} loading="lazy" />
                    <p style={{ marginTop: '1rem', maxWidth: '20rem' }}>
                        Housekeeping, cleaning and manpower solutions in Gurugram.
                    </p>
                </div>
                <nav aria-label="Company">
                    <p className="pb-foot-title">Company</p>
                    <Link to="/home">Home</Link>
                    <Link to="/about">About Us</Link>
                    <Link to="/home" hash="services">Services</Link>
                    <Link to="/contact">Contact Us</Link>
                </nav>
                <nav aria-label="Policies">
                    <p className="pb-foot-title">Policies</p>
                    <Link to="/privacy-policy">Privacy Policy</Link>
                    <Link to="/terms">Terms of Use</Link>
                    <Link to="/refund-policy">Payment &amp; Refund</Link>
                </nav>
                <div>
                    <p className="pb-foot-title">Contact</p>
                    {COMPANY.phones.map((p) => <a key={p.href} href={p.href}>{p.display}</a>)}
                    <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
                    <a href={MAP_URL} target="_blank" rel="noopener noreferrer">{COMPANY.address}</a>
                </div>
            </div>
            <div className="pb-wrap pb-foot-bar">
                © {new Date().getFullYear()} {COMPANY.name}. All rights reserved.
            </div>
        </footer>
    )
}
