import { createFileRoute } from '@tanstack/react-router'
import { PolicyPage } from '@/components/public/PolicyPage'

export const Route = createFileRoute('/_public/privacy-policy')({
  component: PrivacyComponent,
})

function PrivacyComponent() {
  return (
    <PolicyPage title="Privacy Policy">
      <p>
        We collect only the details needed to respond to enquiries and deliver services, such as
        name, phone number and address.
      </p>
      <p>
        We do not sell your information. It is shared only when required to provide the service or
        by law.
      </p>
    </PolicyPage>
  )
}
