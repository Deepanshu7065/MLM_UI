import { useState, type FormEvent } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useStore } from '@tanstack/react-store'
import { toast } from 'sonner'
import { useCreateCourseApi } from '@/hooks/courseApi'
import { userStore } from '@/store/user.store'
import { appendRates, rateProblem, ratesOf } from '@/components/Courses/rateRows'
import { RateFields } from '@/components/Courses/RateFields'
import { SERVICES } from '@/components/public/siteInfo'
import '@/components/public/public.css'

export const Route = createFileRoute('/_protected/add-service')({
  component: RouteComponent,
})

function RouteComponent() {
  const user = useStore(userStore, (s) => s.user)
  const { mutateAsync, isPending } = useCreateCourseApi()
  const [preview, setPreview] = useState('')
  const [rates, setRates] = useState(() => ratesOf())

  // Field names match the API, which stores services as courses.
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const problem = rateProblem(rates)
    if (problem) return void toast.error(problem)
    const fd = new FormData()
    new FormData(form).forEach((value, key) => {
      const empty = typeof value === 'string' ? !value.trim() : value.size === 0
      if (!empty) fd.append(key, typeof value === 'string' ? value.trim() : value)
    })
    appendRates(fd, rates)
    if (user?.userId) fd.append('user_id', user.userId)

    try {
      await mutateAsync({ data: fd })
      toast.success('Service added')
      form.reset()
      setPreview('')
      setRates(ratesOf())
    } catch (error: any) {
      toast.error(error?.response?.data?.error || 'Could not add the service')
    }
  }

  return (
    <div className="pb">
      <div className="pb-wrap pb-app" style={{ maxWidth: '52rem' }}>
        <div className="pb-top">
          <div>
            <h1>Add a service</h1>
            <p>Customers can book it as soon as you save.</p>
          </div>
        </div>
        <form className="pb-form" onSubmit={handleSubmit}>
          <div className="pb-fields" style={{ marginTop: 0 }}>
            <label className="pb-full">
              Service name
              <input name="course_name" list="service-names" required />
              <datalist id="service-names">
                {SERVICES.map((s) => <option key={s.title} value={s.title} />)}
              </datalist>
            </label>
            <RateFields rows={rates} onChange={setRates} />
            <label>
              SAC code
              <input name="category_id" inputMode="numeric" required />
            </label>
            <label>
              Time on site (hours)
              <input name="duration" type="number" min="1" inputMode="numeric" required />
            </label>
            <label>
              Number of staff
              <input name="lesson" type="number" min="1" inputMode="numeric" required />
            </label>
            <label className="pb-full">
              What is included
              <textarea name="description" maxLength={255} required />
            </label>
            <label className="pb-full">
              Photo
              <input
                name="image"
                type="file"
                accept="image/*"
                required
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  setPreview(file ? URL.createObjectURL(file) : '')
                }}
              />
            </label>
            {preview && (
              <img className="pb-full" src={preview} alt="Selected service" style={{ maxHeight: '16rem', borderRadius: 12 }} />
            )}
          </div>
          <button type="submit" className="pb-btn pb-btn-main" disabled={isPending}>
            {isPending ? 'Saving...' : 'Add service'}
          </button>
        </form>
      </div>
    </div>
  )
}
