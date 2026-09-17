import { ArrowLeft } from 'lucide-react';

export default function Terms({ onBack }) {
  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-[var(--c-text-muted)] hover:text-[var(--c-text)] mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <h1 className="text-2xl font-bold text-[var(--c-text)] mb-2">Terms of Use</h1>
      <p className="text-xs text-[var(--c-text-muted)] mb-8">Effective: May 2026</p>

      <div className="space-y-6 text-sm text-[var(--c-text)]">
        <section>
          <h2 className="font-semibold mb-2">1. Acceptance of Terms</h2>
          <p className="text-[var(--c-text-muted)]">
            By using BlowUp you agree to these Terms of Use. If you do not agree, please do not
            use this service.
          </p>
        </section>

        <section>
          <h2 className="font-semibold mb-2">2. Description of Service</h2>
          <p className="text-[var(--c-text-muted)]">
            BlowUp is a free, browser-based tool that lets you resize and tile images into
            printable multi-page PDFs with cut markers. All image processing happens locally in
            your browser. No images are uploaded to any server.
          </p>
        </section>

        <section>
          <h2 className="font-semibold mb-2">3. Permitted Use</h2>
          <p className="text-[var(--c-text-muted)]">
            You may use BlowUp to process images you own or have the right to use. You must not
            use this service for any unlawful purpose or in violation of third-party rights.
          </p>
        </section>

        <section>
          <h2 className="font-semibold mb-2">4. Intellectual Property</h2>
          <p className="text-[var(--c-text-muted)]">
            BlowUp and its source code are the property of New Media Studio / Tilman Richter. All
            rights reserved. Images you upload remain your property at all times.
          </p>
        </section>

        <section>
          <h2 className="font-semibold mb-2">5. No Warranty</h2>
          <p className="text-[var(--c-text-muted)]">
            The service is provided "as is" without warranty of any kind, express or implied. We
            do not guarantee that the service will be error-free, uninterrupted, or produce output
            suitable for any particular purpose.
          </p>
        </section>

        <section>
          <h2 className="font-semibold mb-2">6. Limitation of Liability</h2>
          <p className="text-[var(--c-text-muted)]">
            To the extent permitted by applicable law, Tilman Richter shall not be liable for any
            direct, indirect, incidental, or consequential damages arising from your use of this
            service.
          </p>
        </section>

        <section>
          <h2 className="font-semibold mb-2">7. Changes</h2>
          <p className="text-[var(--c-text-muted)]">
            We reserve the right to modify these terms at any time. Continued use of the service
            after changes are posted constitutes your acceptance of the updated terms.
          </p>
        </section>

        <section>
          <h2 className="font-semibold mb-2">8. Contact</h2>
          <p className="text-[var(--c-text-muted)]">
            Questions about these terms:{' '}
            <a
              href="mailto:hello@subnodes.net"
              className="text-[var(--c-accent)] hover:underline"
            >
              hello@subnodes.net
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
