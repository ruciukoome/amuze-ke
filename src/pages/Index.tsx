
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
    
    // Handle image lazy loading with better error handling
    const lazyImages = document.querySelectorAll('.lazy-image');
    
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target as HTMLImageElement;
            // Set loaded class on image load or immediately if already loaded
            if (img.complete) {
              img.classList.add('loaded');
            } else {
              img.onload = () => {
                img.classList.add('loaded');
              };
              
              // Handle image loading errors
              img.onerror = () => {
                console.warn('Failed to load image:', img.src);
                // Apply a fallback style or image
                img.classList.add('error-loading');
              };
            }
            imageObserver.unobserve(img);
          }
        });
      }, {
        rootMargin: '50px 0px', // Load images slightly before they come into view
        threshold: 0.01
      });
      
      lazyImages.forEach((img) => {
        imageObserver.observe(img);
      });
      
      return () => {
        lazyImages.forEach((img) => {
          imageObserver.unobserve(img);
        });
      };
    } else {
      // Fallback for browsers without IntersectionObserver
      const lazyLoadImages = () => {
        const lazyImagesArray = Array.from(lazyImages);
        lazyImagesArray.forEach((img) => {
          if (!(img instanceof HTMLImageElement)) return;
          
          if (img.getBoundingClientRect().top <= window.innerHeight && 
              img.getBoundingClientRect().bottom >= 0 &&
              getComputedStyle(img).display !== 'none') {
            
            if (img.complete) {
              img.classList.add('loaded');
            } else {
              img.onload = () => img.classList.add('loaded');
            }
          }
        });
      };
      
      // Initial load
      lazyLoadImages();
      
      // Add scroll listener for fallback
      // Fix: Ensure window is defined and use proper typing
      if (typeof window !== 'undefined') {
        window.addEventListener('scroll', lazyLoadImages);
        window.addEventListener('resize', lazyLoadImages);
        
        return () => {
          window.removeEventListener('scroll', lazyLoadImages);
          window.removeEventListener('resize', lazyLoadImages);
        };
      }
      
      // Return empty cleanup function if window is not defined
      return () => {};
    }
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
