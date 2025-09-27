import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HomeschoolingForm from '@/components/forms/HomeschoolingForm';
import { ArrowLeft, Calendar, Users, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

const SummerCamps = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-forest-50 to-earth-50">
      <Navbar />
      
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8">
              <Link 
                to="/" 
                className="inline-flex items-center gap-2 text-forest-600 hover:text-forest-700 font-medium"
              >
                <ArrowLeft size={20} />
                Back to Home
              </Link>
            </div>
            
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold text-forest-800 mb-4">
                Homeschooling Outdoor Experiences
              </h1>
              <p className="text-lg text-forest-600 max-w-3xl mx-auto">
                Structured integration of physical education and nature immersion. Sports modules include mini athletics, relay races, and cooperative games to build physical literacy.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-12 mb-16">
              <div className="space-y-8">
                <div className="glass-card p-8">
                  <h2 className="text-2xl font-bold text-forest-800 mb-6">Program Packages</h2>
                  
                  <div className="space-y-6">
                    <div className="border-l-4 border-forest-500 pl-4">
                      <h3 className="font-semibold text-forest-700 mb-2">1-Day Discovery</h3>
                      <p className="text-sm text-forest-600 mb-2">
                        10:00 Nature Circle | 10:15 Guided Lesson | 11:15 Journaling | 12:30 Project Build | 1:30 Math-in-Nature | 2:30 Reflection
                      </p>
                      <p className="text-xs text-forest-500">Skills: Observation, Sports, Teamwork, Journaling</p>
                    </div>
                    
                    <div className="border-l-4 border-earth-500 pl-4">
                      <h3 className="font-semibold text-forest-700 mb-2">Weekly Pod Plan (4-Weeks)</h3>
                      <p className="text-sm text-forest-600 mb-2">
                        Week 1 – Ecology, Week 2 – Navigation, Week 3 – Survival, Week 4 – Showcase
                      </p>
                      <p className="text-xs text-forest-500">Skills: Progressive Learning, Leadership, Presentation Skills</p>
                    </div>
                    
                    <div className="border-l-4 border-sky-500 pl-4">
                      <h3 className="font-semibold text-forest-700 mb-2">Project-Based Module (5 Days)</h3>
                      <p className="text-sm text-forest-600 mb-2">
                        Day 1 – Research, Day 2 – Build, Day 3 – Field Study, Day 4 – Prepare Presentation, Day 5 – Present
                      </p>
                      <p className="text-xs text-forest-500">Skills: Research, Collaboration, Critical Thinking</p>
                    </div>
                    
                    <div className="border-l-4 border-gray-400 pl-4">
                      <h3 className="font-semibold text-forest-700 mb-2">Rainy Day Activities</h3>
                      <p className="text-sm text-forest-600 mb-2">
                        Nature crafts, mapping indoors, nature storytime
                      </p>
                      <p className="text-xs text-forest-500">Skills: Adaptability, Sensory Play</p>
                    </div>
                  </div>
                </div>

                <div className="glass-card p-6">
                  <h3 className="text-xl font-bold text-forest-800 mb-4 flex items-center gap-2">
                    <MapPin className="text-forest-600" size={20} />
                    Program Highlights
                  </h3>
                  <ul className="space-y-2 text-forest-600">
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-forest-500 rounded-full"></div>
                      STEM integration with hands-on learning
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-earth-500 rounded-full"></div>
                      History and multi-subject curriculum alignment
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-sky-500 rounded-full"></div>
                      Nature-based physical education
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-forest-500 rounded-full"></div>
                      Small group learning environments
                    </li>
                  </ul>
                </div>
              </div>

              <div>
                <HomeschoolingForm />
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default SummerCamps;