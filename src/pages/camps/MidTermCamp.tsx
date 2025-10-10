import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Link, useParams } from 'react-router-dom';
import { Calendar, MapPin, Users } from 'lucide-react';
import dailyActivitiesImage from '@/assets/daily-activities.jpg';

const MidTermCamp = () => {
  const { period } = useParams<{ period: string }>();
  
  const getPeriodDetails = () => {
    switch(period) {
      case 'feb-march':
        return { title: 'Feb/March Mid-Term Camp', duration: 'February/March break' };
      case 'may-june':
        return { title: 'May/June Mid-Term Camp', duration: 'May/June break' };
      case 'october':
        return { title: 'October Mid-Term Camp', duration: 'October break' };
      default:
        return { title: 'Mid-Term Camp', duration: 'Mid-term break' };
    }
  };

  const details = getPeriodDetails();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-20">
        {/* Hero Section */}
        <section className="relative h-[400px] overflow-hidden">
          <img 
            src={dailyActivitiesImage} 
            alt={details.title} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-900/80 to-forest-600/60 flex items-center">
            <div className="container mx-auto px-4">
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">{details.title}</h1>
              <p className="text-xl text-white/90 max-w-2xl">
                Make the most of your mid-term break with exciting outdoor adventures
              </p>
            </div>
          </div>
        </section>

        {/* Content Section */}
        <section className="py-16 container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-start">
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-forest-900">About Mid-Term Camp</h2>
              <p className="text-gray-700 leading-relaxed">
                Our mid-term camps provide the perfect break from routine with engaging outdoor activities, 
                nature exploration, and fun learning experiences. A great way to recharge during the school term!
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Calendar className="text-forest-600 mt-1" size={20} />
                  <div>
                    <h3 className="font-semibold text-gray-900">Duration</h3>
                    <p className="text-gray-600">3-day program during {details.duration}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Users className="text-forest-600 mt-1" size={20} />
                  <div>
                    <h3 className="font-semibold text-gray-900">Age Group</h3>
                    <p className="text-gray-600">Ages 5-14 years</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <MapPin className="text-forest-600 mt-1" size={20} />
                  <div>
                    <h3 className="font-semibold text-gray-900">Location</h3>
                    <p className="text-gray-600">Amuse Kenya Outdoor Center</p>
                  </div>
                </div>
              </div>

              <div className="pt-6">
                <Link to="/register">
                  <Button size="lg" className="bg-forest-600 hover:bg-forest-700">
                    Register Now
                  </Button>
                </Link>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-forest-900">Camp Highlights</h3>
              <ul className="space-y-3">
                {[
                  'Nature walks and outdoor games',
                  'Team building activities',
                  'Creative workshops',
                  'Environmental education',
                  'Sports and physical activities',
                  'Art and craft sessions',
                  'Healthy snacks and meals',
                  'Qualified and caring supervision'
                ].map((highlight, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-forest-600 font-bold">•</span>
                    <span className="text-gray-700">{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
      
      <Footer />
    </div>
  );
};

export default MidTermCamp;