import type { ReactNode } from "react"
import { Footer } from "@/hooks/footer"
import { COMPANY } from "./siteInfo"
import "./public.css"

export function PolicyPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="pb">
      <div className="pb-wrap pb-section">
        <article className="pb-policy">
          <h1>{title}</h1>
          <div className="pb-policy-body">{children}</div>
          <p className="pb-policy-contact">
            Questions? Call <a href={COMPANY.phones[0].href}>{COMPANY.phones[0].display}</a> or{" "}
            <a href={COMPANY.phones[1].href}>{COMPANY.phones[1].display}</a>, or email{" "}
            <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
          </p>
        </article>
      </div>
      <Footer />
    </div>
  )
}
