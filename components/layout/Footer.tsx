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
          <div className="flex items-center gap-6">
            <a href="#" className="transition-colors hover:text-pear">
              Facebook
            </a>
            <a href="#" className="transition-colors hover:text-pear">
              Instagram
            </a>
            <a href="#" className="transition-colors hover:text-pear">
              X
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
