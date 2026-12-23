import { Link } from "@tanstack/react-router"
import { PreviewBar } from "./PreviewBar"
import "@/components/public/public.css"

export function NoAccess({ who }: { who: string }) {
    return (
        <div className="pb">
            <div className="pb-wrap pb-app">
                <PreviewBar />
                <div className="pb-empty">
                    <h1>This page is for {who}</h1>
                    <p>Your account cannot open it.</p>
                    <Link className="pb-btn pb-btn-main" to="/dashboard">Go to dashboard</Link>
                </div>
            </div>
        </div>
    )
}
