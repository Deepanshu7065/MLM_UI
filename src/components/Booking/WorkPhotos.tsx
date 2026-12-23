import type { ChangeEvent } from "react"
import { Camera } from "lucide-react"
import { toast } from "sonner"
import { useBookingAction } from "@/hooks/booking"
import type { Booking, PhotoKind } from "@/Apis/Booking/types"
import { timeLabel } from "./bookingFlow"

const MAX_PER_KIND = 5

export function WorkPhotos({ booking, canEdit }: { booking: Booking; canEdit: boolean }) {
    const add = useBookingAction("addPhoto", "Photo added")
    const remove = useBookingAction("removePhoto", "Photo removed")

    const upload = (kind: PhotoKind) => (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        e.target.value = ""
        if (!file) return
        if (file.size > 5 * 1024 * 1024) return toast.error("The photo must be under 5 MB")
        add.mutate([booking.orderId, kind, file])
    }

    // Before photos when they arrive, after photos once work has started.
    const canAdd = (kind: PhotoKind) =>
        canEdit && (kind === "before" ? ["on_the_way", "in_progress"] : ["in_progress"]).includes(booking.status)

    const group = (kind: PhotoKind, title: string) => {
        const photos = booking.photos.filter((p) => p.kind === kind)
        return (
            <div>
                <h3>{title}</h3>
                <div className="bk-shots">
                    {photos.map((p, i) => (
                        <figure key={p.id}>
                            <a href={p.url} target="_blank" rel="noopener noreferrer">
                                <img src={p.url} alt={`${title}, photo ${i + 1}`} loading="lazy" />
                            </a>
                            <figcaption>{timeLabel(p.at)}</figcaption>
                            {canEdit && booking.status !== "completed" && (
                                <button
                                    type="button" className="pb-btn pb-btn-sm" disabled={remove.isPending}
                                    onClick={() => remove.mutate([booking.orderId, p.id])}
                                >
                                    Remove
                                </button>
                            )}
                        </figure>
                    ))}
                    {canAdd(kind) && photos.length < MAX_PER_KIND ? (
                        <label className="bk-upload">
                            <Camera size={22} aria-hidden />
                            {add.isPending ? "Uploading..." : `Add ${kind} photo`}
                            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={add.isPending} onChange={upload(kind)} />
                        </label>
                    ) : photos.length === 0 && <p className="pb-muted">No photos yet.</p>}
                </div>
            </div>
        )
    }

    return (
        <section className="pb-panel">
            <h2>Work photos</h2>
            <div className="bk-photos">
                {group("before", "Before")}
                {group("after", "After")}
            </div>
        </section>
    )
}
