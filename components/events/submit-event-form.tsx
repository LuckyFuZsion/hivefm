'use client'

import { useRef, useState } from 'react'
import { CheckCircle2, Loader2, Send } from 'lucide-react'
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, todayInLondon } from '@/lib/events'
import { linkButton } from '@/lib/ui'
import { cn } from '@/lib/utils'

/**
 * Sends events straight from the visitor's browser to Hive FM's own submission endpoint
 * (a Supabase function that checks, spam-filters and queues them for the team to approve).
 * It is not routed through Vercel, so limits apply per visitor and posters upload directly.
 */
const ENDPOINT = `${SUPABASE_URL}/functions/v1/whiteboard-submit`
const MAX_POSTER_BYTES = 10 * 1024 * 1024
const POSTER_TYPES = ['image/jpeg', 'image/png', 'application/pdf']
const MAX_DESCRIPTION = 4000

const input =
  'mt-2 block w-full rounded-xl border-2 border-border bg-background px-4 text-lg focus-visible:border-foreground'

type Status = { kind: 'idle' } | { kind: 'error'; message: string } | { kind: 'success'; message: string }

class SubmitError extends Error {}

/** Calls the endpoint and throws a SubmitError carrying the message written for the visitor. */
async function call(body: object) {
  let res: Response
  try {
    res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SUPABASE_PUBLISHABLE_KEY },
      body: JSON.stringify(body),
    })
  } catch {
    throw new SubmitError('We could not reach Hive FM just now. Please check your connection and try again.')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    let message = typeof data.error === 'string' && data.error ? data.error : 'Something went wrong. Please try again.'
    const retry = Number(res.headers.get('Retry-After'))
    if (res.status === 429 && retry > 0) message += ` (Please wait about ${Math.ceil(retry / 60)} minute(s).)`
    throw new SubmitError(message)
  }
  return data
}

function addYears(date: string, years: number) {
  const d = new Date(`${date}T12:00:00Z`)
  d.setUTCFullYear(d.getUTCFullYear() + years)
  return d.toISOString().slice(0, 10)
}

export function SubmitEventForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const startedAt = useRef(Date.now())
  const [pending, setPending] = useState(false)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [length, setLength] = useState(0)
  const today = todayInLondon()

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const form = new FormData(event.currentTarget)
    const get = (key: string) => String(form.get(key) ?? '').trim()

    setPending(true)
    setStatus({ kind: 'idle' })
    try {
      let poster_path: string | null = null
      const file = form.get('poster')
      if (file instanceof File && file.size > 0) {
        if (!POSTER_TYPES.includes(file.type)) throw new SubmitError('The poster must be a JPG, PNG or PDF file.')
        if (file.size > MAX_POSTER_BYTES) throw new SubmitError('The poster must be 10 MB or smaller.')
        const { upload_url, path } = await call({ action: 'upload_url', filename: file.name, size: file.size })
        let put: Response
        try {
          put = await fetch(upload_url, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file })
        } catch {
          throw new SubmitError('The poster upload failed. Please try again.')
        }
        if (!put.ok) throw new SubmitError('The poster upload failed. Please try again.')
        poster_path = path
      }

      const { message } = await call({
        action: 'submit',
        submitter_name: get('submitter_name'),
        submitter_email: get('submitter_email'),
        submitter_phone: get('submitter_phone'),
        event_name: get('event_name'),
        event_date: get('event_date'),
        start_time: get('start_time'),
        location: get('location'),
        cost: get('cost'),
        raw_description: get('raw_description'),
        contact_email: get('contact_email'),
        contact_phone: get('contact_phone'),
        website: get('website'),
        poster_path,
        extra_info: get('extra_info'),
        form_started_at: startedAt.current,
      })
      setStatus({
        kind: 'success',
        message: typeof message === 'string' && message ? message : 'Thank you! Your event has been sent to Hive FM.',
      })
      formRef.current?.reset()
      setLength(0)
      startedAt.current = Date.now()
    } catch (error) {
      setStatus({
        kind: 'error',
        message: error instanceof SubmitError ? error.message : 'Something went wrong. Please try again.',
      })
    } finally {
      setPending(false)
    }
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-10">
      <fieldset className="space-y-5">
        <legend className="text-2xl font-bold">About you</legend>
        <p className="text-muted-foreground">
          These details are private. We use them only to contact you about your event, and they are never published.
        </p>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="submitter_name" className="font-semibold">Your name or organisation</label>
            <input id="submitter_name" name="submitter_name" autoComplete="name" required maxLength={120} className={cn(input, 'h-12')} />
          </div>
          <div>
            <label htmlFor="submitter_email" className="font-semibold">Your email address</label>
            <input id="submitter_email" name="submitter_email" type="email" autoComplete="email" required maxLength={200} className={cn(input, 'h-12')} />
          </div>
          <div>
            <label htmlFor="submitter_phone" className="font-semibold">
              Your phone <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <input id="submitter_phone" name="submitter_phone" type="tel" autoComplete="tel" maxLength={30} className={cn(input, 'h-12')} />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="text-2xl font-bold">The event</legend>
        <div>
          <label htmlFor="event_name" className="font-semibold">Event name</label>
          <input id="event_name" name="event_name" required maxLength={150} className={cn(input, 'h-12')} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="event_date" className="font-semibold">Date</label>
            <input
              id="event_date"
              name="event_date"
              type="date"
              required
              min={today}
              max={addYears(today, 2)}
              className={cn(input, 'h-12')}
            />
          </div>
          <div>
            <label htmlFor="start_time" className="font-semibold">
              Start time <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <input id="start_time" name="start_time" type="time" className={cn(input, 'h-12')} />
          </div>
          <div>
            <label htmlFor="location" className="font-semibold">
              Where is it? <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <input id="location" name="location" maxLength={200} className={cn(input, 'h-12')} />
          </div>
          <div>
            <label htmlFor="cost" className="font-semibold">
              Cost <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <input id="cost" name="cost" maxLength={100} placeholder="e.g. Free, or £5 on the door" className={cn(input, 'h-12')} />
          </div>
        </div>
        <div>
          <label htmlFor="raw_description" className="font-semibold">What is the event?</label>
          <textarea
            id="raw_description"
            name="raw_description"
            required
            rows={6}
            maxLength={MAX_DESCRIPTION}
            onChange={(e) => setLength(e.target.value.length)}
            aria-describedby="description-help"
            className={cn(input, 'py-3')}
          />
          <p id="description-help" className="mt-1 text-sm text-muted-foreground">
            Tell us what&apos;s happening. Our team will tidy this up before publishing. Please include no more than
            3 web links. {length}/{MAX_DESCRIPTION}
          </p>
        </div>
        <div>
          <label htmlFor="poster" className="font-semibold">
            Poster <span className="font-normal text-muted-foreground">(optional, JPG, PNG or PDF up to 10 MB)</span>
          </label>
          <input
            id="poster"
            name="poster"
            type="file"
            accept="image/jpeg,image/png,application/pdf"
            className={cn(input, 'py-3 file:mr-4 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-2 file:font-semibold file:text-primary-foreground')}
          />
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="text-2xl font-bold">Public contact details</legend>
        <p className="rounded-2xl border-2 border-primary bg-card p-4 font-medium">
          Anything you enter in this section will be shown on hivefm.org with your event. Leave it blank if you
          don&apos;t want it published.
        </p>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact_email" className="font-semibold">
              Contact email <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <input id="contact_email" name="contact_email" type="email" maxLength={200} className={cn(input, 'h-12')} />
          </div>
          <div>
            <label htmlFor="contact_phone" className="font-semibold">
              Contact phone <span className="font-normal text-muted-foreground">(optional, UK numbers)</span>
            </label>
            <input id="contact_phone" name="contact_phone" type="tel" maxLength={30} className={cn(input, 'h-12')} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="website" className="font-semibold">
              Website <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <input id="website" name="website" inputMode="url" maxLength={200} placeholder="www.example.org" className={cn(input, 'h-12')} />
          </div>
        </div>
      </fieldset>

      {/* Spam trap: people never see this. Bots fill it in and their submission is quietly discarded. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor="extra_info">Leave this field empty</label>
        <input id="extra_info" name="extra_info" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={linkButton('default', 'h-14 px-8 text-lg disabled:opacity-70')}>
          {pending ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Send className="size-5" aria-hidden="true" />}
          {pending ? 'Sending…' : 'Send my event'}
        </button>
        <p
          role="status"
          aria-live="polite"
          className={cn('max-w-xl text-lg font-semibold', status.kind === 'error' && 'text-destructive')}
        >
          {status.kind === 'success' && <CheckCircle2 className="mr-2 inline size-5 text-green-700" aria-hidden="true" />}
          {status.kind !== 'idle' && status.message}
        </p>
      </div>
    </form>
  )
}
