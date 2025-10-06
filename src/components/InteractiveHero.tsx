import React, { useState, useEffect } from 'react';
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, ArrowDown } from 'lucide-react';
import { cmsService } from '@/services/cmsService';
import adventureImage from '@/assets/adventure.jpg';
import schoolsImage from '@/assets/schools.jpg';
import campingImage from '@/assets/camping.jpg';
import birthdayImage from '@/assets/birthday.jpg';

const defaultSlides = [
  {
    id: 1,
    title: "Mountain Biking",
    subtitle: "Experience the thrill of mountain biking through scenic trails",
    description: "Exhilarating", 
    image: adventureImage,
    buttonText: "Book Now",
    badge: "Outdoor Adventure"
  },
  {
    id: 2,
    title: "Orienteering",
    subtitle: "Master the art of navigation while exploring the great outdoors",
    description: "Challenging",
    image: schoolsImage,
    buttonText: "Learn More",
    badge: "Navigation Skills"
  },
  {
    id: 3,
    title: "Obstacle Course",
    subtitle: "Test your strength, agility, and determination on our exciting obstacle courses",
    description: "Thrilling",
    image: campingImage,
    buttonText: "Take the Challenge",
    badge: "Physical Adventure"
  },
  {
    id: 4,
    title: "Little Explorer",
    subtitle: "Nurturing sensory exploration and early development for children aged three and below",
    description: "Nurturing",
    image: birthdayImage,
    buttonText: "Explore Program",
    badge: "Ages 0-3",
    link: "/programs/little-forest"
  }
];

const InteractiveHero = () => {
  const [slides, setSlides] = useState(defaultSlides);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const loadSlides = async () => {
      const cmsSlides = await cmsService.getHeroSlides();
      if (cmsSlides.length > 0) {
        setSlides(cmsSlides.map((item, index) => ({
          id: index + 1,
          title: item.title,
          subtitle: item.metadata?.subtitle || '',
          description: item.content || item.title,
          image: item.metadata?.imageUrl || adventureImage,
          buttonText: item.metadata?.buttonText || 'Book Now',
          badge: item.metadata?.badge || '',
          link: item.metadata?.link
        })));
      }
    };
    loadSlides();
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    
    const interval = setInterval(() => {
      if (!isTransitioning) {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [isTransitioning, isPaused, slides.length]);

  const nextSlide = () => {
    if (!isTransitioning) {
      setIsTransitioning(true);
      setCurrentSlide((prev) => (prev + 1) % slides.length);
      setIsPaused(true);
      setTimeout(() => {
        setIsTransitioning(false);
      }, 700);
    }
  };

  const prevSlide = () => {
    if (!isTransitioning) {
      setIsTransitioning(true);
      setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
      setIsPaused(true);
      setTimeout(() => {
        setIsTransitioning(false);
      }, 700);
    }
  };

  const goToSlide = (index: number) => {
    if (index !== currentSlide && !isTransitioning) {
      setIsTransitioning(true);
      setCurrentSlide(index);
      setIsPaused(true);
      setTimeout(() => {
        setIsTransitioning(false);
      }, 700);
    }
  };

  const handleRegisterClick = () => {
    const currentSlideData = slides[currentSlide];
    if (currentSlideData.link) {
      window.location.href = currentSlideData.link;
    } else {
      const contactSection = document.getElementById('contact');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const scrollToNextSection = () => {
    const heroHeight = window.innerHeight;
    window.scrollTo({
      top: heroHeight,
      behavior: 'smooth'
    });
  };

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={cn(
            "absolute inset-0 w-full h-full transition-all duration-700 ease-in-out",
            index === currentSlide 
              ? "opacity-100 scale-100 z-10" 
              : "opacity-0 scale-105 z-0 pointer-events-none"
          )}
        >
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${slide.image})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
          </div>

          <div className="relative h-full flex flex-col justify-center items-center text-white px-6 md:px-12 z-20">
            <div className={cn(
              "text-center max-w-5xl mx-auto transition-all duration-700 delay-100",
              isLoaded && index === currentSlide
                ? "translate-y-0 opacity-100"
                : "translate-y-8 opacity-0"
            )}>
              {slide.badge && (
                <div className="inline-block mb-6">
                  <span className="bg-white/20 backdrop-blur-sm border border-white/30 px-6 py-2 rounded-full text-sm font-medium">
                    {slide.badge}
                  </span>
                </div>
              )}

              <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 tracking-tight">
                {slide.title}
              </h1>
              
              <p className="text-xl md:text-2xl lg:text-3xl mb-4 text-white/90 max-w-3xl mx-auto leading-relaxed">
                {slide.subtitle}
              </p>

              <p className="text-lg md:text-xl mb-10 text-white/70 italic">
                {slide.description}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button 
                  onClick={handleRegisterClick}
                  className="px-8 py-4 bg-white text-gray-900 rounded-full font-semibold text-lg hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg"
                >
                  {slide.buttonText}
                </button>
                <button 
                  onClick={scrollToNextSection}
                  className="px-8 py-4 bg-white/10 backdrop-blur-sm border-2 border-white text-white rounded-full font-semibold text-lg hover:bg-white/20 transition-all"
                >
                  Learn More
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}

      <div className="hidden lg:flex absolute bottom-32 left-1/2 transform -translate-x-1/2 gap-4 z-30 max-w-6xl">
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            onClick={() => goToSlide(index)}
            className={cn(
              "relative group overflow-hidden rounded-lg transition-all duration-300 border-2",
              index === currentSlide
                ? "border-white w-32 h-24 opacity-100"
                : "border-white/30 w-24 h-20 opacity-70 hover:opacity-100 hover:border-white/60"
            )}
          >
            <img 
              src={slide.image} 
              alt={slide.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-1 left-1 right-1 text-white text-xs font-medium line-clamp-1">
              {slide.title}
            </div>
          </button>
        ))}
      </div>

      <button
        onClick={prevSlide}
        className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-30 bg-white/10 backdrop-blur-sm border border-white/30 text-white p-3 md:p-4 rounded-full hover:bg-white/20 transition-all group"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-6 h-6 md:w-8 md:h-8 group-hover:-translate-x-1 transition-transform" />
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-30 bg-white/10 backdrop-blur-sm border border-white/30 text-white p-3 md:p-4 rounded-full hover:bg-white/20 transition-all group"
        aria-label="Next slide"
      >
        <ChevronRight className="w-6 h-6 md:w-8 md:h-8 group-hover:translate-x-1 transition-transform" />
      </button>

      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-3 z-30">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={cn(
              "transition-all duration-300 rounded-full",
              index === currentSlide
                ? "w-12 h-3 bg-white"
                : "w-3 h-3 bg-white/50 hover:bg-white/75"
            )}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      <button
        onClick={scrollToNextSection}
        className="absolute bottom-8 right-8 z-30 bg-white/10 backdrop-blur-sm border border-white/30 text-white p-3 rounded-full hover:bg-white/20 transition-all animate-bounce"
        aria-label="Scroll to next section"
      >
        <ArrowDown className="w-6 h-6" />
      </button>
    </div>
  );
};

export default InteractiveHero;
