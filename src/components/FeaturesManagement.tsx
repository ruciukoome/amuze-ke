
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/use-toast";
import { Label } from "@/components/ui/label";
import { saveToLocalStorage } from "@/services/dataService";

const FeaturesManagement = () => {
  const [featureStates, setFeatureStates] = useState({
    galleryEnabled: true,
    testimonialsEnabled: true,
    blogEnabled: false,
    showRecruitment: false,
  });

  useEffect(() => {
    // Load feature states from localStorage
    const savedGalleryState = localStorage.getItem('galleryEnabled');
    const savedTestimonialsState = localStorage.getItem('testimonialsEnabled');
    const savedBlogState = localStorage.getItem('blogEnabled');
    const savedRecruitmentState = localStorage.getItem('showRecruitment');

    setFeatureStates({
      galleryEnabled: savedGalleryState !== null ? JSON.parse(savedGalleryState) : true,
      testimonialsEnabled: savedTestimonialsState !== null ? JSON.parse(savedTestimonialsState) : true,
      blogEnabled: savedBlogState !== null ? JSON.parse(savedBlogState) : false,
      showRecruitment: savedRecruitmentState !== null ? JSON.parse(savedRecruitmentState) : false,
    });
  }, []);

  const handleFeatureToggle = (feature, value) => {
    setFeatureStates(prev => ({ ...prev, [feature]: value }));
    localStorage.setItem(feature, JSON.stringify(value));
    saveToLocalStorage(); // Save all data changes

    toast({
      title: `${value ? 'Enabled' : 'Disabled'} ${getFeatureDisplayName(feature)}`,
      description: `The ${getFeatureDisplayName(feature).toLowerCase()} feature has been ${value ? 'enabled' : 'disabled'}.`,
      duration: 3000,
    });
  };

  const getFeatureDisplayName = (feature) => {
    switch(feature) {
      case 'galleryEnabled': return 'Gallery';
      case 'testimonialsEnabled': return 'Testimonials';
      case 'blogEnabled': return 'Blog';
      case 'showRecruitment': return 'Recruitment Section';
      default: return feature;
    }
  };

  const features = [
    { id: 'galleryEnabled', name: 'Photo Gallery', description: 'Enable or disable the photo gallery on the website.' },
    { id: 'testimonialsEnabled', name: 'Testimonials Section', description: 'Show or hide testimonials from parents and participants.' },
    { id: 'blogEnabled', name: 'Blog', description: 'Enable or disable the blog section (coming soon).' },
    { id: 'showRecruitment', name: 'Recruitment Section', description: 'Show or hide the "Join Our Team" recruitment section.' },
  ];

  return (
    <div className="p-4 border rounded-md">
      <CardHeader className="px-0 pt-0">
        <CardTitle>Feature Management</CardTitle>
        <CardDescription>
          Enable or disable features on the website
        </CardDescription>
      </CardHeader>
      
      <CardContent className="px-0 pb-0">
        <div className="space-y-4">
          {features.map((feature) => (
            <Card key={feature.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h4 className="font-medium">{feature.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Label htmlFor={feature.id}>
                      {featureStates[feature.id] ? 'Enabled' : 'Disabled'}
                    </Label>
                    <Switch
                      id={feature.id}
                      checked={featureStates[feature.id]}
                      onCheckedChange={(value) => handleFeatureToggle(feature.id, value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </div>
  );
};

export default FeaturesManagement;
