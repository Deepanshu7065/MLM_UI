import { useState, type ReactNode } from "react"
import { Link } from "@tanstack/react-router"
import { Clock, Pencil, Tag, Users } from "lucide-react"
import { useServices } from "@/hooks/courseApi"
import { EditCourseModal } from "./EditCourseModal"
import { hours, onImageError, ratesFor, rupees, serviceImage, useIsAdmin } from "./serviceUtils"

export function ServiceGrid({ detailPath, action, limit, exclude, searchable, phone }: {
    detailPath: "/services/$id" | "/book-service/$id"
    action: (service: any) => ReactNode
    limit?: number
    exclude?: number
    searchable?: boolean
    /** How the cards sit on phones: short rows, or one line to swipe through that shows every service. */
    phone?: "list" | "swipe"
}) {
    const isAdmin = useIsAdmin()
    const [search, setSearch] = useState("")
    const [editing, setEditing] = useState<any | null>(null)
    const { data, isLoading, isError, refetch } = useServices()
    const grid = `sv-grid${phone ? ` sv-${phone}` : ""}`

    if (isLoading) {
        return (
            <div className={grid} aria-label="Loading services" aria-busy="true">
                {Array.from({ length: limit ?? 6 }, (_, i) => <div key={i} className="sv-skel" />)}
            </div>
        )
    }

    if (isError && !data) {
        return (
            <div className="pb-empty">
                <h2>Services did not load</h2>
                <p>Check your internet connection and try again.</p>
                <button className="pb-btn pb-btn-main" onClick={() => refetch()}>Try again</button>
            </div>
        )
    }

    const services: any[] = data?.courses ?? []
    if (services.length === 0) {
        return (
            <div className="pb-empty">
                <h2>No services listed yet</h2>
                <p>Please check back soon.</p>
            </div>
        )
    }

    const words = search.toLowerCase().split(/\s+/).filter(Boolean)
    const shown = services
        .filter((s) => s.id !== exclude)
        .filter((s) => words.every((w) => `${s.course_name} ${s.description ?? ""}`.toLowerCase().includes(w)))
        .slice(0, phone === "swipe" ? undefined : limit)

    return (
        <>
            {searchable && services.length > 3 && (
                <div className="sv-search">
                    <input
                        type="search" value={search} onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search, for example kitchen" aria-label="Search services"
                    />
                    <span className="pb-muted" role="status">{shown.length} {shown.length === 1 ? "service" : "services"}</span>
                </div>
            )}
            {shown.length === 0 && words.length > 0 && (
                <div className="pb-empty">
                    <h2>No match for "{search.trim()}"</h2>
                    <p>Try another word, or see everything we offer.</p>
                    <button type="button" className="pb-btn pb-btn-main" onClick={() => setSearch("")}>Show all services</button>
                </div>
            )}
            <div className={grid}>
                {shown.map((s, i) => (
                    <article key={s.id} className={`sv-card${limit && i >= limit ? " sv-phone-only" : ""}`}>
                        <img src={serviceImage(s.image)} onError={onImageError} alt="" loading="lazy" />
                        {isAdmin && (
                            <button type="button" className="pb-btn pb-btn-sm sv-edit" aria-label={`Edit ${s.course_name}`} onClick={() => setEditing(s)}>
                                <Pencil size={14} aria-hidden /> <span className="web-only">Edit</span>
                            </button>
                        )}
                        <div className="sv-body">
                            <h3><Link to={detailPath} params={{ id: String(s.id) }}>{s.course_name}</Link></h3>
                            <p className="pb-muted">{s.description}</p>
                            <ul className="sv-tags">
                                {hours(s.duration) && <li><Clock size={15} aria-hidden /> {hours(s.duration)}</li>}
                                {Number(s.lesson) > 0 && <li><Users size={15} aria-hidden /> {s.lesson} staff</li>}
                                {ratesFor(s).length > 0 && <li className="rates"><Tag size={15} aria-hidden /> {ratesFor(s).length} rates</li>}
                            </ul>
                            <div className="sv-foot">
                                <div>
                                    <div className="sv-price">{ratesFor(s).length > 0 && <small>From </small>}{rupees(s.price)}</div>
                                    <small className="pb-muted">Including GST</small>
                                </div>
                                {action(s)}
                            </div>
                        </div>
                    </article>
                ))}
            </div>
            <EditCourseModal
                course={editing}
                open={Boolean(editing)}
                onOpenChange={(open) => !open && setEditing(null)}
            />
        </>
    )
}
