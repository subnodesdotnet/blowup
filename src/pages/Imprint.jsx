import { ArrowLeft } from 'lucide-react';

export default function Imprint({ onBack }) {
  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-[var(--c-text-muted)] hover:text-[var(--c-text)] mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <h1 className="text-2xl font-bold text-[var(--c-text)] mb-6">Imprint</h1>

      <div className="space-y-6 text-sm text-[var(--c-text)]">
        <section>
          <h2 className="font-semibold mb-2">Information according to § 5 TMG</h2>
          <p>Tilman Richter</p>
          <p>Auf den Häfen 5</p>
          <p>28203 Bremen</p>
          <p>Germany</p>
        </section>

        <section>
          <h2 className="font-semibold mb-2">Contact</h2>
          <p>
            Email:{' '}
            <a
              href="mailto:hello@subnodes.net"
              className="text-[var(--c-accent)] hover:underline"
            >
              hello@subnodes.net
            </a>
          </p>
          <p>
            Website:{' '}
            <a
              href="https://subnodes.net"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--c-accent)] hover:underline"
            >
              subnodes.net
            </a>
          </p>
        </section>

        <section>
          <h2 className="font-semibold mb-2">Responsible for content</h2>
          <p>According to § 55 Abs. 2 RStV:</p>
          <p>Tilman Richter (address as above)</p>
        </section>

        <section>
          <h2 className="font-semibold mb-2">Disclaimer</h2>
          <p className="text-[var(--c-text-muted)]">
            Despite careful content control, we assume no liability for the content of external
            links. The operators of linked pages are solely responsible for their content.
          </p>
        </section>
      </div>
    </div>
  );
}
