import React, { useState } from 'react';
import { Card } from '@/components/ui/card';

interface FlipCardProps {
  frontContent: React.ReactNode;
  backContent: React.ReactNode;
  imageUrl: string;
  imageAlt: string;
  className?: string;
}

const FlipCard: React.FC<FlipCardProps> = ({
  frontContent,
  backContent,
  imageUrl,
  imageAlt,
  className = ""
}) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div className={`relative w-full h-[600px] perspective-1000 ${className}`}>
      <div 
        className={`relative w-full h-full transition-transform duration-700 transform-style-3d cursor-pointer ${
          isFlipped ? 'rotate-y-180' : ''
        }`}
        onMouseEnter={() => setIsFlipped(true)}
        onMouseLeave={() => setIsFlipped(false)}
        onClick={() => setIsFlipped(!isFlipped)} // For mobile
      >
        {/* Front of card */}
        <Card className="absolute inset-0 w-full h-full backface-hidden overflow-hidden shadow-lg">
          <div className="relative w-full h-full">
            <img 
              src={imageUrl} 
              alt={imageAlt}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end">
              <div className="p-6 text-white w-full">
                {frontContent}
              </div>
            </div>
          </div>
        </Card>

        {/* Back of card */}
        <Card className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 overflow-hidden shadow-lg">
          <div className="h-full overflow-y-auto p-6">
            {backContent}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default FlipCard;