import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users } from 'lucide-react';
import adventureImage from '@/assets/adventure.jpg';

const SummerCamp = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-20">
        {/* Hero Section */}
        <section className="relative h-[400px] overflow-hidden">
          <img 
            src={adventureImage} 
            alt="Summer Camp" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-900/80 to-forest-600/60 flex items-center">
            <div className="container mx-auto px-4">
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">Summer Camp</h1>
              <p className="text-xl text-white/90 max-w-2xl">
                An epic summer adventure filled with outdoor activities and unforgettable memories
              </p>
            </div>
          </div>
        </section>

        {/* Content Section */}
        <section className="py-16 container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-start">
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-forest-900">About Summer Camp</h2>
              <p className="text-gray-700 leading-relaxed">
                Experience the ultimate summer adventure with our comprehensive outdoor program. 
                From nature exploration to exciting team challenges, every day brings new discoveries and friendships.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Calendar className="text-forest-600 mt-1" size={20} />
                  <div>
                    <h3 className="font-semibold text-gray-900">Duration</h3>
                    <p className="text-gray-600">2-week program during summer holidays</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Users className="text-forest-600 mt-1" size={20} />
                  <div>
                    <h3 className="font-semibold text-gray-900">Age Group</h3>
                    <p className="text-gray-600">Ages 7-16 years</p>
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
                  'Rock climbing and rappelling',
                  'Kayaking and water sports',
                  'Nature trails and bird watching',
                  'Leadership development programs',
                  'Creative arts and performances',
                  'Science experiments in nature',
                  'Overnight camping experiences',
                  'Cultural exchange activities'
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

export default SummerCamp;