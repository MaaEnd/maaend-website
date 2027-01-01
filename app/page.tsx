import Header from "./components/Header";
import Hero from "./components/Hero";
import Features from "./components/Features";
import About from "./components/About";
import Footer from "./components/Footer";
import { fetchDownloadOptions } from "./utils/release";

export const dynamic = "force-static";

export default async function Home() {
  const downloadOptions = await fetchDownloadOptions();

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="relative z-10">
        <Header />
        <Hero downloadOptions={downloadOptions} />
        <Features />
        <About />
        <Footer buildYear={new Date().getFullYear()} />
      </div>
    </main>
  );
}
