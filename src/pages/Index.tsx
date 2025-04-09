
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from "@/components/ui/use-toast";
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Announcements from '@/components/Announcements';
import AboutSection from '@/components/AboutSection';
import ProgramHighlights from '@/components/ProgramHighlights';
import YearlyCalendar from '@/components/YearlyCalendar';
import TeamSection from '@/components/TeamSection';
import Gallery from '@/components/Gallery';
import Testimonials from '@/components/Testimonials';
import ContactForm from '@/components/ContactForm';
import Footer from '@/components/Footer';
import { loadFromLocalStorage } from '@/services/dataService';
import { loadEvents } from '@/services/calendarService';
import { Button } from '@/components/ui/button';
import { LockKeyhole } from 'lucide-react';

const Index = () => {
  const [secretClicks, setSecretClicks] = useState(0);
  const [secretVisible, setSecretVisible] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Load data from local storage on page load
    const data = loadFromLocalStorage();
    console.log('Data loaded on Index page:', data);
    
    // Load calendar events
    const events = loadEvents();
    console.log('Calendar events loaded:', events.length);
    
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
        rootMargin: '100px 0px', // Increased threshold to load images earlier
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
      // Fix: Properly type the window object to avoid TypeScript errors
      if (typeof window !== 'undefined') {
        const win = window as Window;
        win.addEventListener('scroll', lazyLoadImages);
        win.addEventListener('resize', lazyLoadImages);
        
        return () => {
          win.removeEventListener('scroll', lazyLoadImages);
          win.removeEventListener('resize', lazyLoadImages);
        };
      }
      
      // Return empty cleanup function if window is not defined
      return () => {};
    }
  }, []);

  const handleSecretClick = () => {
    setSecretClicks(prev => {
      const newCount = prev + 1;
      if (newCount === 5) {
        setSecretVisible(true);
        toast({
          title: "Secret Access Unlocked!",
          description: "You've found the admin portal access.",
          duration: 3000,
        });
      }
      return newCount;
    });
  };

  const handleAdminAccess = () => {
    navigate('/admin');
  };
  
  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      <Announcements />
      <AboutSection />
      <div className="bg-forest-50">
        <ProgramHighlights />
        <YearlyCalendar />
      </div>
      <TeamSection />
      <Gallery />
      <Testimonials />
      <ContactForm />
      <Footer />

      {/* Secret button that appears in the corner */}
      <div 
        className="fixed bottom-6 right-6 z-10 w-12 h-12 flex items-center justify-center rounded-full cursor-pointer opacity-20 hover:opacity-100 transition-opacity"
        onClick={handleSecretClick}
      >
        <LockKeyhole size={20} className="text-gray-500" />
      </div>

      {/* Admin access button that appears after 5 clicks */}
      {secretVisible && (
        <div className="fixed bottom-24 right-6 z-10">
          <Button 
            variant="outline" 
            className="bg-white text-forest-700 border-forest-500 shadow-lg"
            onClick={handleAdminAccess}
          >
            Admin Access
          </Button>
        </div>
      )}
    </div>
  );
};

export default Index;
