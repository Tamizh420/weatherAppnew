import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import imgOrders from '../assets/images/cinematic_food_orders_1787217946940.png';
import imgLocation from '../assets/images/cinematic_location_map_1787217969119.png';
import imgDelivery from '../assets/images/cinematic_food_delivery_1787217983039.png';
import imgHero from '../assets/images/cinematic_hero_bg_1787228521494.png';

gsap.registerPlugin(ScrollTrigger);

const Home = () => {
  const containerRef = useRef(null);

  useEffect(() => {
    // Initialize Lenis for smooth scrolling
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
    });

    // Synchronize Lenis with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    // Set up cinematic cross-fade animations
    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray('.panel');
      
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          pin: true,
          start: 'top top',
          end: '+=4000',
          scrub: 1,
        }
      });

      // Animate each panel appearing sequentially
      panels.forEach((panel, i) => {
        if (i === 0) return; // First panel is already visible
        
        // We add a label for timing or just sequence them
        // Fade in
        tl.to(panel, { autoAlpha: 1, duration: 1, ease: "none" }, i > 1 ? "+=0.5" : "+=0");
        // We don't fade out the previous panel because they stack on top of each other
      });
    }, containerRef);

    return () => {
      ctx.revert();
      lenis.destroy();
    };
  }, []);

  return (
    <div className="bg-[#0b1a14] text-white min-h-screen">
      {/* Top Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 p-6 flex justify-between items-center bg-transparent mix-blend-difference">
        <h1 className="text-2xl font-brand font-bold text-white tracking-widest uppercase">SurplusBridge</h1>
        <div className="flex gap-4">
          <Link to="/login" className="px-6 py-2 rounded-full border border-white/30 text-white hover:bg-white hover:text-black transition-colors font-medium">Sign In</Link>
          <Link to="/register" className="px-6 py-2 rounded-full bg-white text-black hover:bg-gray-200 transition-colors font-medium">Join Us</Link>
        </div>
      </nav>

      {/* Cinematic Pinned Container */}
      <div ref={containerRef} className="relative w-full h-screen">
        
        {/* Panel 1: Hero */}
        <div className="panel absolute inset-0 w-full h-full flex flex-col items-center justify-center bg-[#0b1a14] z-10">
          <img src={imgHero} alt="Luxury Food Pantry" className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay" />
          <div className="relative z-10 flex flex-col items-center">
            <h2 className="text-6xl md:text-8xl font-brand font-bold text-center mb-6 max-w-4xl tracking-tighter">
              Bridging the <br/><span className="text-[#c1571f] italic">Food Gap.</span>
            </h2>
            <p className="text-xl md:text-2xl text-gray-400 font-mono text-center max-w-2xl">
              A premium, intelligent platform connecting surplus food with those who need it most. Scroll to experience.
            </p>
          </div>
          <div className="absolute bottom-12 flex flex-col items-center animate-bounce z-10">
            <span className="text-sm font-mono uppercase tracking-widest text-gray-500 mb-2">Scroll Down</span>
            <div className="w-[1px] h-12 bg-gradient-to-b from-gray-500 to-transparent"></div>
          </div>
        </div>

        {/* Panel 2: Orders */}
        <div className="panel absolute inset-0 w-full h-full flex items-center justify-center bg-[#0b1a14] z-20 invisible">
          <img src={imgOrders} alt="Food Orders Dashboard" className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-overlay" />
          <div className="relative z-10 w-full max-w-7xl mx-auto px-8 flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 space-y-6">
              <span className="text-[#c1571f] font-mono tracking-widest uppercase text-sm border border-[#c1571f]/30 px-3 py-1 rounded-full">Intelligent Tracking</span>
              <h3 className="text-5xl md:text-7xl font-brand font-bold leading-tight text-white">Live Docket <br/>Management.</h3>
              <p className="text-lg text-gray-300 font-medium max-w-md">Our advanced dashboard gives suppliers complete visibility over their surplus inventory, ensuring every meal is accounted for in real-time.</p>
            </div>
            <div className="flex-1 relative aspect-square md:aspect-video rounded-3xl overflow-hidden shadow-2xl border border-white/10 transform rotate-2 hover:rotate-0 transition-transform duration-700">
               <img src={imgOrders} alt="Orders" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>

        {/* Panel 3: Location */}
        <div className="panel absolute inset-0 w-full h-full flex items-center justify-center bg-[#132920] z-30 invisible">
          <img src={imgLocation} alt="Location Map" className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay" />
          <div className="relative z-10 w-full max-w-7xl mx-auto px-8 flex flex-col-reverse md:flex-row items-center gap-12">
            <div className="flex-1 relative aspect-square md:aspect-video rounded-3xl overflow-hidden shadow-2xl border border-white/10 transform -rotate-2 hover:rotate-0 transition-transform duration-700">
               <img src={imgLocation} alt="Location" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 space-y-6">
              <span className="text-[#5b7f5e] font-mono tracking-widest uppercase text-sm border border-[#5b7f5e]/30 px-3 py-1 rounded-full">Geo-Spatial Discovery</span>
              <h3 className="text-5xl md:text-7xl font-brand font-bold leading-tight text-white">Precision <br/>Location.</h3>
              <p className="text-lg text-gray-300 font-medium max-w-md">Buyers and NGOs can instantly discover nearby food sources through our interactive, high-performance mapping engine.</p>
            </div>
          </div>
        </div>

        {/* Panel 4: Delivery */}
        <div className="panel absolute inset-0 w-full h-full flex items-center justify-center bg-[#0b1a14] z-40 invisible">
          <img src={imgDelivery} alt="Food Delivery" className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-overlay" />
          <div className="relative z-10 w-full max-w-5xl mx-auto px-8 text-center flex flex-col items-center">
            <span className="text-[#e3dcd1] font-mono tracking-widest uppercase text-sm border border-[#e3dcd1]/30 px-3 py-1 rounded-full mb-6">Seamless Handoff</span>
            <h3 className="text-6xl md:text-8xl font-brand font-bold leading-tight mb-8 text-white">Ready to Make <br/>an Impact?</h3>
            <p className="text-xl text-gray-300 font-medium max-w-2xl mb-12">Join our network of premium suppliers and dedicated NGOs today. Together, we can eliminate waste and feed communities.</p>
            <div className="flex gap-6">
               <Link to="/login" className="px-10 py-4 rounded-full border border-white/30 text-white hover:bg-white hover:text-black transition-all font-semibold text-lg hover:scale-105 active:scale-95">Sign In</Link>
               <Link to="/register" className="px-10 py-4 rounded-full bg-[#c1571f] text-white hover:bg-[#a64919] transition-all font-semibold text-lg shadow-[0_0_30px_rgba(193,87,31,0.4)] hover:scale-105 active:scale-95">Start Your Journey</Link>
            </div>
          </div>
        </div>

      </div>

      {/* Footer */}
      <footer className="bg-[#132920] text-gray-400 py-12 px-8 border-t border-white/10 relative z-50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start">
            <h2 className="text-2xl font-brand font-bold text-white tracking-widest uppercase mb-2">SurplusBridge</h2>
            <p className="text-sm">Empowering communities through sustainable food distribution.</p>
          </div>
          
          <div className="flex gap-6 text-sm">
            <Link to="/login" className="hover:text-white transition-colors">Sign In</Link>
            <Link to="/register" className="hover:text-white transition-colors">Join Us</Link>
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
        <div className="text-center text-xs mt-12 opacity-50">
          &copy; {new Date().getFullYear()} SurplusBridge. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Home;
