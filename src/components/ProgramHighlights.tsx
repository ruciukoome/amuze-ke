
import React, { useEffect, useRef, useState } from 'react';
import { cn } from "@/lib/utils";
import { TreePine, TentTree, Bird, MapPin, Clock, CreditCard } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getPrograms } from "@/services/dataService";
import { Link } from 'react-router-dom';

const ProgramHighlights = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [programs, setPrograms] = useState([
    {
      title: "Little Explorers",
      ageRange: "Ages 5-7",
      description: "A gentle introduction to forest life through guided sensory activities, nature art, and short trail walks designed for our youngest adventurers.",
      icon: <TreePine size={24} />,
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
      title: "Junior Rangers",
      ageRange: "Ages 8-11",
      description: "Develop outdoor skills through shelter building, wildlife tracking, and forest navigation while fostering teamwork and independence.",
      icon: <TentTree size={24} />,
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
      title: "Forest Guardians",
      ageRange: "Ages 12-15",
      description: "Deepen ecological understanding through conservation projects, biodiversity surveys, and overnight camping experiences.",
      icon: <Bird size={24} />,
      colorAccent: "accent-sky",
      startDate: "August 3, 2024",
      duration: "3 Weeks",
      rates: {
        halfDayMorning: 1500,
        halfDayAfternoon: 1500,
        fullDay: 2500
      }
    }
  ]);
  
  useEffect(() => {
    // Get programs from our data service
    const fetchPrograms = () => {
      try {
        const programsData = getPrograms();
        if (programsData && programsData.length > 0) {
          const mappedPrograms = programsData.map(program => {
            let icon;
            switch (program.iconType) {
              case 'TreePine':
                icon = <TreePine size={24} />;
                break;
              case 'TentTree':
                icon = <TentTree size={24} />;
                break;
              case 'Bird':
                icon = <Bird size={24} />;
                break;
              default:
                icon = <TreePine size={24} />;
            }
            
            return {
              ...program,
              icon
            };
          });
          
          setPrograms(mappedPrograms);
        }
      } catch (error) {
        console.error('Error fetching programs:', error);
      }
    };
    
    fetchPrograms();
    
    // Animation observer setup - Fixed to ensure content remains visible
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-fade-in-up');
            // Ensure elements stay visible after animation
            if (entry.target instanceof HTMLElement) {
              setTimeout(() => {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
              }, 700); // Set timeout to match animation duration
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    
    const childElements = sectionRef.current?.querySelectorAll('.program-card');
    childElements?.forEach((el) => observer.observe(el));
    
    return () => {
      childElements?.forEach((el) => observer.unobserve(el));
    };
  }, []);
  
  return (
    <section id="programs" ref={sectionRef} className="py-24 px-4 bg-earth-50">
      <div className="container mx-auto">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <span className="inline-block text-earth-700 bg-earth-100 px-3 py-1 rounded-full text-sm font-medium mb-4">
            Our Programs
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 text-balance">
            Adventure Awaits at Every Age
          </h2>
          <p className="text-lg text-gray-700 leading-relaxed">
            Each program is thoughtfully designed to meet the developmental needs of different age groups, providing the perfect balance of adventure, learning, and fun.
          </p>
        </div>
        
        <Tabs defaultValue="all" className="w-full mb-8">
          <div className="flex justify-center">
            <TabsList>
              <TabsTrigger value="all">All Programs</TabsTrigger>
              <TabsTrigger value="little">Ages 5-7</TabsTrigger>
              <TabsTrigger value="junior">Ages 8-11</TabsTrigger>
              <TabsTrigger value="forest">Ages 12-15</TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="all">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
              {programs.map((program, index) => (
                <ProgramCard key={index} program={program} index={index} />
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="little">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
              {programs.filter(p => p.ageRange === "Ages 5-7").map((program, index) => (
                <ProgramCard key={index} program={program} index={index} />
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="junior">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
              {programs.filter(p => p.ageRange === "Ages 8-11").map((program, index) => (
                <ProgramCard key={index} program={program} index={index} />
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="forest">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
              {programs.filter(p => p.ageRange === "Ages 12-15").map((program, index) => (
                <ProgramCard key={index} program={program} index={index} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
        
        <div className="mt-16 text-center">
          <Link 
            to="/register" 
            className="inline-block bg-earth-600 hover:bg-earth-700 text-white px-8 py-3 rounded-lg font-medium transition-colors duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-1 transition-transform"
          >
            Register for a Program
          </Link>
        </div>
      </div>
    </section>
  );
};

// Extract program card to its own component
const ProgramCard = ({ program, index }: { program: any; index: number }) => {
  return (
    <div 
      className={cn(
        "program-card opacity-0 glass-card rounded-xl overflow-hidden accent-border-left shadow-md hover:shadow-lg transition-all duration-300",
        program.colorAccent
      )}
      style={{ animationDelay: `${0.2 * (index + 1)}s` }}
    >
      <div className="p-6">
        <div className="flex items-center mb-4">
          <div className={cn(
            "p-2 rounded-md mr-3",
            program.colorAccent === "accent-forest" ? "bg-forest-100 text-forest-700" : 
            program.colorAccent === "accent-earth" ? "bg-earth-100 text-earth-700" : 
            "bg-sky-100 text-sky-700"
          )}>
            {program.icon}
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900">{program.title}</h3>
            <p className="text-sm text-gray-600">{program.ageRange}</p>
          </div>
        </div>
        
        <p className="text-gray-700 mb-6 leading-relaxed">
          {program.description}
        </p>

        {/* Program Rates Section */}
        <div className="mb-6 bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
            <CreditCard size={16} className="mr-1" />
            Program Rates (KSh)
          </h4>
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between items-center">
              <span className="flex items-center">
                <Clock size={14} className="mr-1" />
                Morning (9AM - 12:30PM)
              </span>
              <span className="font-medium">{program.rates?.halfDayMorning.toLocaleString()}</span>
            </li>
            <li className="flex justify-between items-center">
              <span className="flex items-center">
                <Clock size={14} className="mr-1" />
                Afternoon (12PM - 3PM)
              </span>
              <span className="font-medium">{program.rates?.halfDayAfternoon.toLocaleString()}</span>
            </li>
            <li className="flex justify-between items-center bg-gray-100 p-1 rounded">
              <span className="flex items-center">
                <Clock size={14} className="mr-1" />
                Full Day (9AM - 3PM)
              </span>
              <span className="font-semibold">{program.rates?.fullDay.toLocaleString()}</span>
            </li>
          </ul>
        </div>
        
        <div className="border-t border-gray-200 pt-4 mt-auto">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center text-gray-700">
              <MapPin size={16} className="mr-1" />
              <span>Karura Forest</span>
            </div>
            <span className="text-gray-700">{program.duration}</span>
          </div>
          <div className="mt-4 flex justify-between items-center">
            <span className="text-sm text-gray-600">Starts: {program.startDate}</span>
            <Link 
              to="/register" 
              state={{ programId: program.id }}
              className={cn(
                "inline-flex items-center text-sm font-medium rounded-lg px-3 py-1.5 transition-colors duration-300",
                program.colorAccent === "accent-forest" ? "bg-forest-100 text-forest-700 hover:bg-forest-200" : 
                program.colorAccent === "accent-earth" ? "bg-earth-100 text-earth-700 hover:bg-earth-200" : 
                "bg-sky-100 text-sky-700 hover:bg-sky-200"
              )}
            >
              Register
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgramHighlights;
