import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[320px_1fr_360px] gap-4 p-4">
        <section className="bg-bg-card rounded-lg p-6 border border-border">
          <h2 className="text-text-primary text-lg font-semibold mb-2">
            Input
          </h2>
          <p className="text-text-secondary text-sm">
            Placeholder for Cycle N+
          </p>
        </section>
        <section className="bg-bg-card rounded-lg p-6 border border-border">
          <h2 className="text-text-primary text-lg font-semibold mb-2">
            Visualization
          </h2>
          <p className="text-text-secondary text-sm">
            Placeholder for Cycle N+
          </p>
        </section>
        <section className="bg-bg-card rounded-lg p-6 border border-border">
          <h2 className="text-text-primary text-lg font-semibold mb-2">
            Results
          </h2>
          <p className="text-text-secondary text-sm">
            Placeholder for Cycle N+
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
