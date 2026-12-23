import { Link } from "@tanstack/react-router"
import "@/components/public/public.css"

const Message = ({ title, text, children }: { title: string; text: string; children: React.ReactNode }) => (
    <div className="pb">
        <div className="pb-wrap pb-app">
            <div className="pb-empty">
                <h1>{title}</h1>
                <p>{text}</p>
                {children}
            </div>
        </div>
    </div>
)

export const NotFound = () => {
    const loggedIn = Boolean(localStorage.getItem("token"))
    return (
        <Message title="Page not found" text="This link is old or was typed incorrectly.">
            <Link className="pb-btn pb-btn-main" to={loggedIn ? "/dashboard" : "/home"}>
                {loggedIn ? "Go to dashboard" : "Go to home page"}
            </Link>
        </Message>
    )
}

export const PageError = () => (
    <Message title="This page did not load" text="Check your internet connection and try again.">
        <button type="button" className="pb-btn pb-btn-main" onClick={() => window.location.reload()}>Try again</button>
    </Message>
)
