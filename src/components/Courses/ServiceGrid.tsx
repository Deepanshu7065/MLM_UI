import { useState, type ReactNode } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { Pencil } from "lucide-react"
import { CourseApi } from "@/Apis/Courses/courseApi"
import { EditCourseModal } from "./EditCourseModal"
import { hours, onImageError, rupees, serviceImage, useIsAdmin } from "./serviceUtils"

export function ServiceGrid({ detailPath, action }: {
    detailPath: "/services/$id" | "/book-service/$id"
    action: (service: any) => ReactNode
}) {
    const isAdmin = useIsAdmin()
    const [editing, setEditing] = useState<any | null>(null)
    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ["courses"],
        queryFn: () => CourseApi.getCourses(),
    })

    if (isLoading) {
        return (
            <div className="sv-grid" aria-label="Loading services" aria-busy="true">
                {Array.from({ length: 6 }, (_, i) => <div key={i} className="sv-skel" />)}
            </div>
        )
    }

    if (isError) {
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

    return (
        <>
            <div className="sv-grid">
                {services.map((s) => (
                    <article key={s.id} className="sv-card">
                        <img src={serviceImage(s.image)} onError={onImageError} alt="" loading="lazy" />
                        {isAdmin && (
                            <button type="button" className="pb-btn pb-btn-sm sv-edit" onClick={() => setEditing(s)}>
                                <Pencil size={14} aria-hidden /> Edit
                            </button>
                        )}
                        <div className="sv-body">
                            <h3><Link to={detailPath} params={{ id: String(s.id) }}>{s.course_name}</Link></h3>
                            <p className="pb-muted">{s.description}</p>
                            <div className="sv-foot">
                                <div>
                                    <div className="sv-price">{rupees(s.price)}</div>
                                    <small className="pb-muted">{hours(s.duration)}</small>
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
