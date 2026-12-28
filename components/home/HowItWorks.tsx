const steps = [
  {
    title: "Choose a Harvest",
    text: "Browse upcoming harvests from verified farmer groups.",
  },
  {
    title: "Pre-order in kg",
    text: "Pick the quantity you need before the harvest is picked.",
  },
  {
    title: "Pay Securely",
    text: "Pay online once your order is confirmed.",
  },
  {
    title: "Get It Delivered After Harvest",
    text: "Fresh produce reaches your door straight from the farm.",
  },
];

export default function HowItWorks() {
  return (
    <section className="w-full bg-ghost px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center text-3xl font-bold tracking-tight text-navy lg:text-4xl">
          How KrishiHaat Works
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-center text-base text-navy/70 sm:text-lg">
          From farm to your home in four simple steps.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="h-full rounded-2xl border border-navy/10 bg-white p-6"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-pear text-base font-bold text-navy">
                {index + 1}
              </div>
              <h3 className="mt-4 text-lg font-bold text-navy">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-navy/70">
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
