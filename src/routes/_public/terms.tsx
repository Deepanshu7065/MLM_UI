import { createFileRoute } from '@tanstack/react-router'
import { PolicyPage } from '@/components/public/PolicyPage'

export const Route = createFileRoute('/_public/terms')({
  component: TermsComponent,
})

function TermsComponent() {
  return (
    <PolicyPage title="Terms of Use">
      <p>Website information is for general guidance.</p>
      <p>
        Service scope, charges and applicable GST are confirmed through a quotation or agreement.
      </p>
      <p>Website content may not be copied without permission.</p>
    </PolicyPage>
  )
}
