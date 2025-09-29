import React from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HomeschoolingProgram from '@/components/forms/HomeschoolingProgram';
import LittleForestProgram from '@/components/forms/LittleForestProgram';
import NotFound from '@/pages/NotFound';

const ProgramDetail = () => {
  const { programId } = useParams();

  const renderProgram = () => {
    switch (programId) {
      case 'homeschooling':
        return <HomeschoolingProgram />;
      case 'little-forest':
        return <LittleForestProgram />;
      case 'school-experience':
        return <div className="text-center py-16">School Experience Program - Coming Soon</div>;
      case 'team-building':
        return <div className="text-center py-16">Team Building Program - Coming Soon</div>;
      case 'kenyan-experiences':
        return <div className="text-center py-16">Kenyan Experiences Program - Coming Soon</div>;
      case 'day-camps':
        return <div className="text-center py-16">Day Camps Program - Coming Soon</div>;
      default:
        return <NotFound />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-20">
        {renderProgram()}
      </div>
      
      <Footer />
    </div>
  );
};

export default ProgramDetail;