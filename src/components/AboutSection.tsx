
import React, { useEffect, useRef } from 'react';
import { LifeBuoy, TreeDeciduous, Heart, Users } from 'lucide-react';

const AboutSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  
  useEffect(() => {
    const handleIntersection = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-scale-in');
        } else {
          // Only set styles on HTMLElements, not generic Elements
          if (entry.target instanceof HTMLElement && entry.target.classList.contains('animate-scale-in')) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'scale(1)';
          }
        }
      });
    };
    
    const observer = new IntersectionObserver(handleIntersection, { 
      threshold: 0.1,
      rootMargin: '0px 0px -10% 0px'
    });
    
    const childElements = sectionRef.current?.querySelectorAll('.fade-in-element');
    childElements?.forEach((el) => {
      observer.observe(el);
    });
    
    return () => {
      if (childElements) {
        childElements.forEach((el) => observer.unobserve(el));
      }
    };
  }, []);
  
  const features = [
    {
      icon: <TreeDeciduous size={32} className="text-forest-500" />,
      title: "Nature Connection",
      description: "Children build a deep relationship with the natural world through guided exploration and sensory experiences."
    },
    {
      icon: <LifeBuoy size={32} className="text-forest-500" />,
      title: "Skill Building",
      description: "Hands-on activities that develop practical outdoor skills, confidence, and self-reliance."
    },
    {
      icon: <Users size={32} className="text-forest-500" />,
      title: "Community Growth",
      description: "Collaborative projects and team challenges that foster cooperation and meaningful friendships."
    },
    {
      icon: <Heart size={32} className="text-forest-500" />,
      title: "Personal Development",
      description: "Nurturing environment where children discover their strengths and build emotional resilience."
    }
  ];
  
  return (
    <section id="about" ref={sectionRef} className="py-24 px-4 bg-gradient-to-b from-white to-forest-50">
      <div className="container mx-auto">
        <div className="max-w-3xl mx-auto text-center mb-16 fade-in-element opacity-0">
          <span className="inline-block text-forest-700 bg-forest-100 px-3 py-1 rounded-full text-sm font-medium mb-4">
            Our Mission
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 text-balance">
            Connecting Children with Nature
          </h2>
          <p className="text-lg text-gray-700 leading-relaxed">
            At Karura Kids Camp, we believe every child deserves to experience the wonder of the natural world. Our programs are designed to foster curiosity, confidence, and a lifelong connection to nature in the heart of Karura Forest.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="fade-in-element opacity-0 glass-card rounded-xl p-8 hover:shadow-lg transition-shadow duration-300"
              style={{ animationDelay: `${0.1 * (index + 1)}s` }}
            >
              <div className="flex items-start">
                <div className="bg-forest-100 p-3 rounded-lg mr-4">
                  {feature.icon}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-700">{feature.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-20 bg-forest-700 rounded-2xl overflow-hidden shadow-xl fade-in-element opacity-0">
          <div className="flex flex-col md:flex-row">
            <div className="w-full md:w-1/2 bg-forest-800 p-8 md:p-12 flex items-center">
              <div>
                <h3 className="text-3xl font-bold text-white mb-4">Our Story</h3>
                <p className="text-forest-50 mb-6 leading-relaxed">
                  Founded in 2018 by a group of passionate environmental educators, Karura Kids Camp was born from a simple vision: to connect children with the natural wonders of Karura Forest, one of Nairobi's most precious ecological treasures.
                </p>
                <p className="text-forest-50 leading-relaxed">
                  What began as small weekend nature walks has grown into a comprehensive program that has touched the lives of over 5,000 children, instilling in them a deep appreciation for nature and environmental stewardship.
                </p>
              </div>
            </div>
            <div className="w-full md:w-1/2 relative min-h-[300px]">
              <div className="image-blur-placeholder"></div>
              <img 
                src="https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07" 
                alt="Children exploring nature" 
                className="w-full h-full object-cover lazy-image"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
