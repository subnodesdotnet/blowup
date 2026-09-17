import { ArrowLeft } from 'lucide-react';

export default function Privacy({ onBack }) {
  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-[var(--c-text-muted)] hover:text-[var(--c-text)] mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <h1 className="text-2xl font-bold text-[var(--c-text)] mb-2">Privacy Policy</h1>
      <p className="text-xs text-[var(--c-text-muted)] mb-8">Last updated: May 2026</p>

      <div className="space-y-6 text-sm text-[var(--c-text)]">
        <section>
          <h2 className="font-semibold mb-2">1. Overview</h2>
          <p className="text-[var(--c-text-muted)]">
            BlowUp is a privacy-first, browser-based image tiling tool. Your images are never
            uploaded to any server — all processing happens entirely in your browser on your own
            device.
          </p>
        </section>

        <section>
          <h2 className="font-semibold mb-2">2. Data Controller</h2>
          <p className="text-[var(--c-text-muted)]">
            Tilman Richter<br />
            Auf den Häfen 5, 28203 Bremen, Germany<br />
            <a href="mailto:hello@subnodes.net" className="text-[var(--c-accent)] hover:underline">
              hello@subnodes.net
            </a>
          </p>
        </section>

        <section>
          <h2 className="font-semibold mb-2">3. Analytics</h2>
          <p className="text-[var(--c-text-muted)]">
            We use sub.analytics, a privacy-first analytics tool self-hosted at{' '}
            <span className="text-[var(--c-text)]">analytics.subnodes.net</span>. It collects:
          </p>
          <ul className="mt-2 ml-4 space-y-1 text-[var(--c-text-muted)] list-disc">
            <li>Page views and navigation events</li>
            <li>Referring website (if any)</li>
            <li>Browser type and operating system (aggregated only)</li>
            <li>Country of origin (derived from IP address; the IP itself is not stored)</li>
          </ul>
          <p className="mt-2 text-[var(--c-text-muted)]">
            No cookies are used. No individual users are tracked or identified. No personal data
            is stored or shared with third parties.
          </p>
        </section>

        <section>
          <h2 className="font-semibold mb-2">4. Image Data</h2>
          <p className="text-[var(--c-text-muted)]">
            Images you upload are processed exclusively in your browser using the Canvas API. They
            are never transmitted to our servers and we never have access to them.
          </p>
        </section>

        <section>
          <h2 className="font-semibold mb-2">5. Legal Basis (GDPR)</h2>
          <p className="text-[var(--c-text-muted)]">
            Analytics data is processed on the basis of our legitimate interest in understanding
            aggregate usage patterns (Art. 6(1)(f) GDPR). No personal data is involved.
          </p>
        </section>

        <section>
          <h2 className="font-semibold mb-2">6. Your Rights</h2>
          <p className="text-[var(--c-text-muted)]">
            Under GDPR you have the right to access, rectify, erase, and port personal data we
            hold about you, as well as to object to processing. Since we do not collect personal
            data, there is nothing to access or delete. For any privacy questions, contact{' '}
            <a href="mailto:hello@subnodes.net" className="text-[var(--c-accent)] hover:underline">
              hello@subnodes.net
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="font-semibold mb-2">7. Changes to This Policy</h2>
          <p className="text-[var(--c-text-muted)]">
            We may update this policy from time to time. Changes will be posted on this page with
            an updated date.
          </p>
        </section>
      </div>
    </div>
  );
}
