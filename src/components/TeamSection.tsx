
import React, { useState, useEffect, useRef } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Mail, Phone, Leaf, Trophy, Heart, Users, Briefcase, Users2 } from 'lucide-react';
import { useInView } from '@/hooks/useInView';
import { Button } from '@/components/ui/button';
import { useLocalStorage } from '@/hooks/useLocalStorage';

interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  specialization: string;
  icon: string;
}

const TeamSection = () => {
  const [loadedImages, setLoadedImages] = useState<number[]>([]);
  const [showRecruitment, setShowRecruitment] = useState<boolean>(false);
  const [showAllTeam, setShowAllTeam] = useState<boolean>(false);
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, threshold: 0.1 });
  
  const [content] = useLocalStorage<any[]>('site-content', []);
  const [teamMembers] = useLocalStorage<TeamMember[]>('team-members', []);
  const [siteImages] = useLocalStorage<any[]>('site-images', []);
  
  useEffect(() => {
    console.log("Team members from local storage:", teamMembers);
  }, [teamMembers]);
  
  const headingContent = content.find(item => item.section === 'team' && item.key === 'heading')?.content || 
    "Meet The Nature Enthusiasts";
    
  const subheadingContent = content.find(item => item.section === 'team' && item.key === 'subheading')?.content || 
    "Our dedicated team brings diverse expertise and a shared passion for connecting children with the natural world at Amuse.Ke.";

  const getTeamMemberImage = (defaultImage: string, memberName: string) => {
    const teamImage = siteImages.find(img => 
      img.section === 'team' && 
      img.alt.toLowerCase().includes(memberName.toLowerCase())
    );
    return teamImage ? teamImage.url : defaultImage;
  };
  
  // Don't slice the team members to ensure all members are displayed
  const displayedMembers = teamMembers;
  const remainingMembers = [];

  const handleImageLoad = (index: number) => {
    setLoadedImages(prev => [...prev, index]);
  };

  useEffect(() => {
    const savedRecruitmentState = localStorage.getItem('showRecruitment');
    if (savedRecruitmentState !== null) {
      setShowRecruitment(JSON.parse(savedRecruitmentState));
    }
  }, []);

  useEffect(() => {
    if (isInView) {
      const fadeElements = sectionRef.current?.querySelectorAll('.fade-in-element');
      fadeElements?.forEach((el, index) => {
        setTimeout(() => {
          if (el instanceof HTMLElement) {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
          }
        }, 150 * index);
      });
    }
  }, [isInView]);

  const renderIcon = (iconName: string) => {
    const iconProps = { className: "h-4 w-4 text-forest-500" };
    
    switch(iconName) {
      case 'Trophy':
        return <Trophy {...iconProps} />;
      case 'Heart':
        return <Heart {...iconProps} />;
      case 'Briefcase':
        return <Briefcase {...iconProps} />;
      case 'Leaf':
        return <Leaf {...iconProps} />;
      case 'Users':
        return <Users {...iconProps} />;
      default:
        return <Trophy {...iconProps} />;
    }
  };

  return (
    <section 
      id="team" 
      ref={sectionRef}
      className="py-24 px-4 bg-gradient-to-b from-white to-forest-50"
    >
      <div className="container mx-auto">
        <div className="max-w-3xl mx-auto text-center mb-16 fade-in-element opacity-0 transform translate-y-10 transition-all duration-700">
          <span className="inline-block text-forest-700 bg-forest-100 px-3 py-1 rounded-full text-sm font-medium mb-4">
            Our Team
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            {headingContent}
          </h2>
          <p className="text-lg text-gray-700 leading-relaxed">
            {subheadingContent}
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {displayedMembers.length > 0 ? (
            displayedMembers.map((member, index) => (
              <Card 
                key={member.id || index} 
                className="fade-in-element opacity-0 transform translate-y-10 hover:shadow-lg transition-all duration-700"
                style={{ transitionDelay: `${0.1 * (index + 1)}s` }}
              >
                <div className="relative overflow-hidden aspect-square">
                  <div 
                    className={`w-full h-full bg-gray-200 absolute top-0 left-0 transition-opacity duration-500 ${
                      loadedImages.includes(index) ? 'opacity-0' : 'opacity-100'
                    }`}
                  ></div>
                  <img 
                    src={member.image} 
                    alt={member.name} 
                    className="w-full h-full object-cover transition-opacity duration-500"
                    style={{ opacity: loadedImages.includes(index) ? 1 : 0 }}
                    onLoad={() => handleImageLoad(index)}
                    onError={(e) => {
                      // Fallback for broken images
                      const target = e.target as HTMLImageElement;
                      target.src = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d';
                      handleImageLoad(index);
                    }}
                  />
                </div>
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{member.name}</h3>
                  <p className="text-forest-600 font-medium mb-3">{member.role}</p>
                  <p className="text-gray-600 text-sm mb-4">{member.bio}</p>
                  
                  <div className="flex items-center text-sm text-gray-700 mb-4">
                    {renderIcon(member.icon)}
                    <span className="ml-2">{member.specialization}</span>
                  </div>
                  
                  <div className="flex space-x-3 mt-4">
                    <button className="text-gray-600 hover:text-forest-600 transition-colors">
                      <Mail className="h-4 w-4" />
                    </button>
                    <button className="text-gray-600 hover:text-forest-600 transition-colors">
                      <Phone className="h-4 w-4" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-full text-center py-8 text-gray-500">
              No team members have been added yet.
            </div>
          )}
        </div>
        
        {remainingMembers.length > 0 && (
          <div className="text-center mt-12">
            <Button 
              variant="outline" 
              className="border-forest-500 text-forest-700 hover:bg-forest-50"
              onClick={() => setShowAllTeam(!showAllTeam)}
            >
              {showAllTeam ? "Show Less" : "View All Team Members"}
            </Button>
          </div>
        )}
        
        {showAllTeam && remainingMembers.length > 0 && (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {remainingMembers.map((member, index) => (
              <Card 
                key={member.id || index} 
                className="fade-in-element opacity-0 transform translate-y-10 hover:shadow-lg transition-all duration-700"
                style={{ transitionDelay: `${0.1 * (index + 1)}s` }}
              >
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{member.name}</h3>
                  <p className="text-forest-600 font-medium mb-3">{member.role}</p>
                  <p className="text-gray-600 text-sm">{member.bio}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        
        {showRecruitment && (
          <div className="mt-20 bg-forest-100 rounded-2xl p-8 md:p-12 fade-in-element opacity-0 transform translate-y-10 transition-all duration-700" style={{ transitionDelay: '0.5s' }}>
            <div className="text-center mb-8">
              <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Join Our Team</h3>
              <p className="text-gray-700 max-w-2xl mx-auto">
                Are you passionate about nature and working with children? We're always looking for enthusiastic individuals to join our growing team at Amuse.Ke.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <a 
                href="#contact" 
                className="bg-forest-500 hover:bg-forest-600 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-300 text-center"
              >
                Contact Us
              </a>
              <a 
                href="#" 
                className="bg-white hover:bg-gray-50 text-forest-700 border border-forest-200 px-6 py-3 rounded-lg font-medium transition-colors duration-300 text-center"
              >
                View Openings
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default TeamSection;
