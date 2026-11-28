import { Analytics } from '@vercel/analytics/react';
import { CursorGlow, Grain, Preloader, ScrollProgress, SmoothScroll } from './components/fx';
import { CookieBanner, Modals, Toasts } from './components/modals';
import Nav from './sections/Nav';
import Hero from './sections/Hero';
import { Comparison, TypesMarquee } from './sections/Comparison';
import { Features, HowItWorks, Stats } from './sections/Features';
import Studio from './sections/Studio';
import { Contact, FAQ, FinalCTA, Footer, Pricing, Testimonials } from './sections/Bottom';

export default function App() {
    return (
        <>
            <SmoothScroll />
            <Preloader />
            <ScrollProgress />
            <CursorGlow />
            <Grain />
            <Nav />
            <main className="relative z-10">
                <Hero />
                <TypesMarquee />
                <Comparison />
                <Features />
                <HowItWorks />
                <Studio />
                <Stats />
                <Pricing />
                <Testimonials />
                <FAQ />
                <FinalCTA />
                <Contact />
            </main>
            <Footer />
            <Modals />
            <Toasts />
            <CookieBanner />
            <Analytics />
        </>
    );
}
