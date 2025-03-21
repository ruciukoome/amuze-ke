
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle, Edit, Save } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";

// Mock data for editable features - in a real app these would be stored in your database
const featuresList = [
  {
    id: "hero",
    name: "Hero Section",
    description: "The main banner at the top of the home page",
    content: {
      title: "Summer Forest Camp",
      subtitle: "Connect with Nature, Discover Yourself"
    }
  },
  {
    id: "about",
    name: "About Section",
    description: "Information about the camp philosophy",
    content: {
      title: "Our Camp Philosophy",
      text: "We believe in the power of nature to transform, teach, and inspire young minds."
    }
  },
  {
    id: "programs",
    name: "Programs Highlights",
    description: "Featured camp programs displayed on the home page",
    content: {
      title: "Our Programs",
      subtitle: "Discover our range of age-appropriate wilderness adventures"
    }
  },
  {
    id: "testimonials",
    name: "Testimonials",
    description: "Parent and camper testimonials",
    content: {
      title: "What Parents Say",
      subtitle: "Hear from families who've experienced our camp"
    }
  }
];

const FeaturesManagement: React.FC = () => {
  const [features, setFeatures] = useState(featuresList);
  const [editingFeature, setEditingFeature] = useState<any | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleEdit = (feature: any) => {
    setEditingFeature({ ...feature });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!editingFeature) return;

    // Update the features list
    setFeatures(features.map(f => 
      f.id === editingFeature.id ? editingFeature : f
    ));

    // Close the dialog
    setDialogOpen(false);

    // Show success message
    toast({
      title: "Feature Updated",
      description: `${editingFeature.name} has been updated successfully.`,
      duration: 3000,
    });

    // In a real app, you would save this to your database
    console.log("Updated feature:", editingFeature);
  };

  const handleChange = (field: string, value: string) => {
    if (!editingFeature) return;

    if (field.includes('.')) {
      // Handle nested fields like "content.title"
      const [parent, child] = field.split('.');
      setEditingFeature({
        ...editingFeature,
        [parent]: {
          ...editingFeature[parent],
          [child]: value
        }
      });
    } else {
      // Handle top-level fields
      setEditingFeature({
        ...editingFeature,
        [field]: value
      });
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Website Features Management</CardTitle>
          <CardDescription>
            Edit the content of various sections that appear on your website
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {features.map((feature) => (
              <div key={feature.id} className="p-4 border rounded-md">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-medium">{feature.name}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                    <div className="mt-2">
                      {Object.entries(feature.content).map(([key, value]) => (
                        <p key={key} className="text-sm">
                          <span className="font-medium">{key}: </span>
                          {String(value).substring(0, 50)}
                          {String(value).length > 50 && '...'}
                        </p>
                      ))}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleEdit(feature)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit {editingFeature?.name}</DialogTitle>
            <DialogDescription>
              Make changes to the content of this section
            </DialogDescription>
          </DialogHeader>

          {editingFeature && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Section Name</Label>
                <Input
                  id="name"
                  value={editingFeature.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={editingFeature.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                />
              </div>

              {editingFeature.content && Object.entries(editingFeature.content).map(([key, value]) => (
                <div key={key} className="space-y-2">
                  <Label htmlFor={key}>{key.charAt(0).toUpperCase() + key.slice(1)}</Label>
                  {String(value).length > 100 ? (
                    <Textarea
                      id={key}
                      value={String(value)}
                      onChange={(e) => handleChange(`content.${key}`, e.target.value)}
                      rows={3}
                    />
                  ) : (
                    <Input
                      id={key}
                      value={String(value)}
                      onChange={(e) => handleChange(`content.${key}`, e.target.value)}
                    />
                  )}
                </div>
              ))}

              <div className="flex items-center p-2 bg-amber-50 text-amber-800 rounded-md">
                <AlertCircle className="h-4 w-4 mr-2" />
                <p className="text-xs">
                  Changes will be reflected immediately on the website. Make sure the content is correct.
                </p>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FeaturesManagement;
