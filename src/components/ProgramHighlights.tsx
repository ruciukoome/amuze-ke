
import React, { useEffect, useRef, useState } from 'react';
import { cn } from "@/lib/utils";
import { TreePine, TentTree, Bird, MapPin, Clock, CreditCard } from 'lucide-react';

interface Program {
  id: string;
  title: string;
  ageRange: string;
  description: string;
  iconType: string;
  colorAccent: string;
  startDate: string;
  duration: string;
  rates: {
    halfDayMorning: number;
    halfDayAfternoon: number;
    fullDay: number;
  };
}

const PROGRAMS = [
  {
    id: '1',
    title: "Little Explorers",
    ageRange: "Ages 5-7",
    description: "A gentle introduction to forest life through guided sensory activities, nature art, and short trail walks designed for our youngest adventurers.",
    iconType: "TreePine",
    colorAccent: "accent-forest",
    startDate: "June 15, 2024",
    duration: "1 Week",
    rates: {
      halfDayMorning: 1500,
      halfDayAfternoon: 1500,
      fullDay: 2500
    }
  },
  {
    id: '2',
    title: "Junior Rangers",
    ageRange: "Ages 8-11",
    description: "Develop outdoor skills through shelter building, wildlife tracking, and forest navigation while fostering teamwork and independence.",
    iconType: "TentTree",
    colorAccent: "accent-earth",
    startDate: "July 8, 2024",
    duration: "2 Weeks",
    rates: {
      halfDayMorning: 1500,
      halfDayAfternoon: 1500,
      fullDay: 2500
    }
  },
  {
    id: '3',
    title: "Forest Guardians",
    ageRange: "Ages 12-15",
    description: "Deepen ecological understanding through conservation projects, biodiversity surveys, and overnight camping experiences.",
    iconType: "Bird",
    colorAccent: "accent-sky",
    startDate: "August 3, 2024",
    duration: "3 Weeks",
    rates: {
      halfDayMorning: 1500,
      halfDayAfternoon: 1500,
      fullDay: 2500
    }
  }
];

const ProgramCard: React.FC<{ program: Program; observerRef: React.RefObject<IntersectionObserver> }> = ({ program, observerRef }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (cardRef.current && observerRef.current) {
      observerRef.current.observe(cardRef.current);
    }
    
    return () => {
      if (cardRef.current && observerRef.current) {
        observerRef.current.unobserve(cardRef.current);
      }
    };
  }, [observerRef]);
  
  const getIcon = () => {
    switch (program.iconType) {
      case 'TreePine':
        return <TreePine className="w-8 h-8" />;
      case 'TentTree':
        return <TentTree className="w-8 h-8" />;
      case 'Bird':
        return <Bird className="w-8 h-8" />;
      default:
        return <TreePine className="w-8 h-8" />;
    }
  };
  
  const accentClass = () => {
    switch (program.colorAccent) {
      case 'accent-forest':
        return 'bg-green-100 text-green-800';
      case 'accent-earth':
        return 'bg-amber-100 text-amber-800';
      case 'accent-sky':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-green-100 text-green-800';
    }
  };
  
  return (
    <div 
      ref={cardRef}
      className="opacity-0 bg-white border rounded-lg shadow-sm transition-all duration-300 hover:shadow-md overflow-hidden"
    >
      <div className={cn("p-4 flex items-center gap-3", accentClass())}>
        {getIcon()}
        <div>
          <h3 className="font-bold text-lg">{program.title}</h3>
          <p className="text-sm">{program.ageRange}</p>
        </div>
      </div>
      
      <div className="p-4">
        <p className="text-gray-700 mb-4">{program.description}</p>
        
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span>Forest Camp Location</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>{program.startDate} • {program.duration}</span>
          </div>
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            <span>Ksh. {program.rates.fullDay.toLocaleString()} (Full Day)</span>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t flex justify-end">
          <a 
            href="/register" 
            className="px-4 py-2 bg-green-700 text-white rounded hover:bg-green-800 transition-colors"
          >
            Register Now
          </a>
        </div>
      </div>
    </div>
  );
};

const ProgramHighlights: React.FC = () => {
  const [programs, setPrograms] = useState<Program[]>(PROGRAMS);
  const observerRef = useRef<IntersectionObserver | null>(null);
  
  useEffect(() => {
    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (entry.target instanceof Element) {
            entry.target.classList.add('animate-fade-in-up');
            
            if (entry.target instanceof HTMLElement) {
              setTimeout(() => {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
              }, 100);
            }
          }
          
          observerRef.current?.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    
    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);
  
  return (
    <section id="programs" className="py-16 bg-gradient-to-b from-green-50 to-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Our Programs</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Discover our range of age-appropriate wilderness adventures designed to nurture connection, confidence, and curiosity in the natural world.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {programs.map(program => (
            <ProgramCard key={program.id} program={program} observerRef={observerRef} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProgramHighlights;
