import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import FlipCard from './shared/FlipCard';
import { PartyPopper, Users, Target } from 'lucide-react';
import birthdayImage from '@/assets/birthday.jpg';
import adventureImage from '@/assets/adventure.jpg';
import campingImage from '@/assets/camping.jpg';

const teamBuildingSchema = z.object({
  occasion: z.enum(['birthday', 'family', 'corporate']),
  adultsNumber: z.string().min(1, 'Number of adults is required'),
  childrenNumber: z.string().min(1, 'Number of children is required'),
  package: z.enum(['adventure', 'bushcraft', 'nature-carnival']),
  location: z.string().min(1, 'Location is required'),
  decor: z.boolean().default(false),
  catering: z.boolean().default(false),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone number is required').max(20),
  consent: z.boolean().refine(val => val === true, 'Consent is required')
});

type TeamBuildingFormData = z.infer<typeof teamBuildingSchema>;

const TeamBuildingForm = () => {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<TeamBuildingFormData>({
    resolver: zodResolver(teamBuildingSchema),
    defaultValues: {
      decor: false,
      catering: false,
      consent: false
    }
  });

  const onSubmit = async (data: TeamBuildingFormData) => {
    try {
      console.log('Team Building form submission:', data);
      toast.success('Registration submitted successfully! We will contact you soon.');
    } catch (error) {
      toast.error('Failed to submit registration. Please try again.');
    }
  };

  const packages = [
    {
      id: 'adventure',
      title: 'Adventure Party',
      image: birthdayImage,
      description: 'Arrival Icebreaker • Obstacle Challenge • Water Game • Treasure Hunt • Cake & Awards • Closing Circle',
      features: ['Team Communication', 'Problem-Solving', '90% Fun + 10% Reflection']
    },
    {
      id: 'bushcraft',
      title: 'Bushcraft Bash',
      image: campingImage,
      description: 'Fire-making challenges, shelter building, navigation skills, and outdoor cooking activities.',
      features: ['Survival Skills', 'Leadership', 'Outdoor Confidence']
    },
    {
      id: 'nature-carnival',
      title: 'Nature Carnival',
      image: adventureImage,
      description: 'Nature games, eco-friendly activities, wildlife exploration, and environmental challenges.',
      features: ['Environmental Awareness', 'Teamwork', 'Creative Problem-Solving']
    }
  ];

  const createFrontContent = (pkg: typeof packages[0]) => (
    <div className="space-y-4">
      <h3 className="text-2xl font-bold">{pkg.title}</h3>
      <div className="flex items-center gap-2 text-sm">
        <PartyPopper className="w-4 h-4" />
        <span>Team Building & Parties</span>
      </div>
      <p className="text-sm leading-relaxed opacity-90">{pkg.description}</p>
      <div className="flex flex-wrap gap-2">
        {pkg.features.map((feature, index) => (
          <span key={index} className="text-xs bg-white/20 rounded-full px-3 py-1">
            {feature}
          </span>
        ))}
      </div>
      <p className="text-xs opacity-75 mt-4">Hover to register →</p>
    </div>
  );

  const createBackContent = (pkg: typeof packages[0]) => (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-primary mb-4">{pkg.title} Registration</h3>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label className="text-sm">Occasion *</Label>
          <Select onValueChange={(value) => setValue('occasion', value as any)}>
            <SelectTrigger className="mt-1">
              <SelectValue placeholder="Select occasion" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="birthday">Birthday</SelectItem>
              <SelectItem value="family">Family</SelectItem>
              <SelectItem value="corporate">Corporate</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="adultsNumber" className="text-sm">Adults *</Label>
            <Input
              id="adultsNumber"
              {...register('adultsNumber')}
              type="number"
              placeholder="Number"
              className="mt-1"
            />
            {errors.adultsNumber && (
              <p className="text-destructive text-xs mt-1">{errors.adultsNumber.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="childrenNumber" className="text-sm">Children *</Label>
            <Input
              id="childrenNumber"
              {...register('childrenNumber')}
              type="number"
              placeholder="Number"
              className="mt-1"
            />
            {errors.childrenNumber && (
              <p className="text-destructive text-xs mt-1">{errors.childrenNumber.message}</p>
            )}
          </div>
        </div>

        <div>
          <Label className="text-sm">Package *</Label>
          <Select onValueChange={(value) => setValue('package', value as any)}>
            <SelectTrigger className="mt-1">
              <SelectValue placeholder={pkg.title} />
            </SelectTrigger>
            <SelectContent>
              {packages.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-sm">Location *</Label>
          <Select onValueChange={(value) => setValue('location', value)}>
            <SelectTrigger className="mt-1">
              <SelectValue placeholder="Select location" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="karura">Karura</SelectItem>
              <SelectItem value="other">Other Location</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-sm">Add-Ons</Label>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <div className="flex items-center space-x-2">
              <Checkbox id="decor" {...register('decor')} />
              <Label htmlFor="decor" className="text-xs">Decoration</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="catering" {...register('catering')} />
              <Label htmlFor="catering" className="text-xs">Catering</Label>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="email" className="text-sm">Email *</Label>
            <Input
              id="email"
              type="email"
              {...register('email')}
              className="mt-1"
            />
            {errors.email && (
              <p className="text-destructive text-xs mt-1">{errors.email.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="phone" className="text-sm">Phone *</Label>
            <Input
              id="phone"
              {...register('phone')}
              className="mt-1"
            />
            {errors.phone && (
              <p className="text-destructive text-xs mt-1">{errors.phone.message}</p>
            )}
          </div>
        </div>

        <div className="flex items-start space-x-2">
          <Checkbox
            id="consent"
            {...register('consent')}
            className="mt-1"
          />
          <Label htmlFor="consent" className="text-xs leading-relaxed">
            I consent to participating in the program and understand the activities involved *
          </Label>
        </div>
        {errors.consent && (
          <p className="text-destructive text-xs mt-1">{errors.consent.message}</p>
        )}

        <Button 
          type="submit" 
          className="w-full"
          size="sm"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Registration'}
        </Button>
      </form>
    </div>
  );

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-primary mb-6">
            Team Building & Parties
          </h1>
          <p className="text-lg text-muted-foreground max-w-4xl mx-auto">
            Create safe, fun, memory-filled experiences with measurable outcomes. 
            Each package is 90% fun + 10% reflection.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {packages.map((pkg) => (
            <FlipCard
              key={pkg.id}
              imageUrl={pkg.image}
              imageAlt={pkg.title}
              frontContent={createFrontContent(pkg)}
              backContent={createBackContent(pkg)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default TeamBuildingForm;