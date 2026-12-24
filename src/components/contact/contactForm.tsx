import { useState, type FormEvent } from 'react'
import { COMPANY, SERVICES } from '@/components/public/siteInfo'

/**
 * There is no public enquiry endpoint, so this opens the visitor's email app
 * with the enquiry already filled in and addressed to the company.
 */
export const ContactForm = () => {
    const [opened, setOpened] = useState(false)

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const get = (key: string) => String(data.get(key) ?? '').trim()

        const subject = `${get('service')} enquiry from ${get('name')}`
        const body = [
            `Name: ${get('name')}`,
            `Phone: ${get('phone')}`,
            `Service: ${get('service')}`,
            `Location: ${get('location')}`,
            '',
            get('message'),
        ].join('\r\n')

        window.location.href =
            `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
        setOpened(true)
    }

    return (
        <form className="pb-form" onSubmit={handleSubmit}>
            <h2>Send an enquiry</h2>
            <div className="pb-fields">
                <label>
                    Name
                    <input name="name" autoComplete="name" pattern=".*\S.*" title="Enter your name" required />
                </label>
                <label>
                    Phone number
                    <input
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        pattern="[0-9+ ]{10,16}"
                        title="Enter a phone number of at least 10 digits"
                        required
                    />
                </label>
                <label>
                    Service
                    <select name="service">
                        {SERVICES.map((s) => <option key={s.title}>{s.title}</option>)}
                    </select>
                </label>
                <label>
                    Area or address
                    <input name="location" autoComplete="street-address" />
                </label>
                <label className="pb-full">
                    What do you need?
                    <textarea name="message" placeholder="For example: 2 BHK flat, monthly cleaning" />
                </label>
            </div>
            <button type="submit" className="pb-btn pb-btn-main">Send by email</button>
            <p className="pb-note" role="status">
                {opened
                    ? `Press send in your email app to finish. If it did not open, call ${COMPANY.phones.map((p) => p.display).join(' or ')}.`
                    : 'This opens your email app with the details filled in.'}
            </p>
        </form>
    )
}
