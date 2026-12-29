import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full bg-navy text-ghost">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-2xl font-bold tracking-tight text-ghost"
            >
              <span aria-hidden="true">🌿</span>
              KrishiHaat
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ghost/75">
              Fresh harvest, straight from the farmer.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-pear">
              Quick Links
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-ghost transition-colors hover:text-pear"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/batches"
                  className="text-ghost transition-colors hover:text-pear"
                >
                  Harvest Batches
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-ghost transition-colors hover:text-pear"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="text-ghost transition-colors hover:text-pear"
                >
                  Login
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="text-ghost transition-colors hover:text-pear"
                >
                  Register
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-pear">
              Crops
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-ghost/80">
              <li>Fruit</li>
              <li>Vegetable</li>
              <li>Rice &amp; Grain</li>
              <li>Fish</li>
              <li>Honey &amp; Dairy</li>
              <li>Spice</li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-pear">
              Contact
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-ghost/80">
              <li>
                <a
                  href="mailto:support@krishihaat.com"
                  className="transition-colors hover:text-pear"
                >
                  support@krishihaat.com
                </a>
              </li>
              <li>
                <a
                  href="tel:+8801700000000"
                  className="transition-colors hover:text-pear"
                >
                  +880 1700-000000
                </a>
              </li>
              <li>Rangpur, Bangladesh</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-ghost/15 pt-6 text-sm text-ghost/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 KrishiHaat. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <a
              href="#"
              aria-label="Facebook"
              title="Facebook"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ghost/15 text-ghost/75 transition-colors hover:border-pear hover:bg-pear hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pear focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M24 12.073C24 5.446 18.627.073 12 .073S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073Z" />
              </svg>
            </a>
            <a
              href="#"
              aria-label="Instagram"
              title="Instagram"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ghost/15 text-ghost/75 transition-colors hover:border-pear hover:bg-pear hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pear focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a
              href="#"
              aria-label="X"
              title="X"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ghost/15 text-ghost/75 transition-colors hover:border-pear hover:bg-pear hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pear focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
