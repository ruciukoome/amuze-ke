
import React, { useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import AboutSection from '@/components/AboutSection';
import ProgramHighlights from '@/components/ProgramHighlights';
import Announcements from '@/components/Announcements';
import YearlyCalendar from '@/components/YearlyCalendar';
import TeamSection from '@/components/TeamSection';
import Gallery from '@/components/Gallery';
import Testimonials from '@/components/Testimonials';
import ContactForm from '@/components/ContactForm';
import Footer from '@/components/Footer';
import { loadFromLocalStorage } from '@/services/dataService';

const Index = () => {
  useEffect(() => {
    // Load data from local storage on page load
    loadFromLocalStorage();
    
    // Handle image lazy loading
    const lazyImages = document.querySelectorAll('.lazy-image');
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          if (img.complete) {
            img.classList.add('loaded');
          } else {
            img.onload = () => {
              img.classList.add('loaded');
            };
          }
          observer.unobserve(img);
        }
      });
    });
    
    lazyImages.forEach((img) => {
      observer.observe(img);
    });
    
    return () => {
      lazyImages.forEach((img) => {
        observer.unobserve(img);
      });
    };
  }, []);
  
  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      <AboutSection />
      <ProgramHighlights />
      <YearlyCalendar />
      <TeamSection />
      <Announcements />
      <Gallery />
      <Testimonials />
      <ContactForm />
      <Footer />
    </div>
  );
};

export default Index;
