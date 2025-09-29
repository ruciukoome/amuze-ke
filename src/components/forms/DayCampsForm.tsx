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
import { Sun, Clock, MapPin } from 'lucide-react';
import dailyActivitiesImage from '@/assets/daily-activities.jpg';
import campingImage from '@/assets/camping.jpg';
import adventureImage from '@/assets/adventure.jpg';

const dayCampsSchema = z.object({
  parentName: z.string().min(1, 'Parent name is required').max(100),
  childName: z.string().min(1, 'Child name is required').max(100),
  ageRange: z.string().min(1, 'Age range is required'),
  campLocation: z.string().min(1, 'Camp location is required'),
  dates: z.string().min(1, 'Dates are required'),
  emergencyContact: z.string().min(1, 'Emergency contact is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone number is required').max(20),
  consent: z.boolean().refine(val => val === true, 'Consent is required')
});

type DayCampsFormData = z.infer<typeof dayCampsSchema>;

const DayCampsForm = () => {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<DayCampsFormData>({
    resolver: zodResolver(dayCampsSchema),
    defaultValues: {
      consent: false
    }
  });

  const onSubmit = async (data: DayCampsFormData) => {
    try {
      console.log('Day Camps form submission:', data);
      toast.success('Registration submitted successfully! We will contact you soon.');
    } catch (error) {
      toast.error('Failed to submit registration. Please try again.');
    }
  };

  const ageGroups = [
    {
      id: '3-below',
      title: 'Ages 3 & Below',
      image: dailyActivitiesImage,
      location: 'Karura Gate F, Tigoni',
      schedule: '9:30 Songs • 10:00 Walk • 10:45 Snack • 11:15 Craft • 12:00 Story • 12:30 Close',
      skills: ['Sensory', 'Language', 'Motor Skills']
    },
    {
      id: '4-6',
      title: 'Ages 4-6',
      image: campingImage,
      location: 'Karura Gate F, Tigoni',
      schedule: '9:30 Warmup • 10:00 Bushcraft Basics • 11:30 Snack • 12:00 Games • 1:00 Creative Craft',
      skills: ['Confidence', 'Social Play', 'Curiosity']
    },
    {
      id: '7-10',
      title: 'Ages 7-10',
      image: adventureImage,
      location: 'Karura Gate F',
      schedule: '8:30 Safety Brief • 9:00 Rope Course • 10:30 Orienteering • 12:00 Lunch • 2:00 Group Game',
      skills: ['Survival Basics', 'Teamwork']
    },
    {
      id: '11-13',
      title: 'Ages 11-13',
      image: campingImage,
      location: 'Karura Gate A, Ngong',
      schedule: '8:30 Navigation Skills • 10:30 Survival Task • 1:00 Leadership Challenge • 3:30 Reflection',
      skills: ['Leadership', 'Resilience']
    },
    {
      id: '14-17',
      title: 'Ages 14-17',
      image: adventureImage,
      location: 'Karura Gate A, Ngong',
      schedule: '8:00 Expedition Simulation • 11:00 River Crossing • 2:00 Team Strategy Game',
      skills: ['Problem-Solving', 'Decision Making']
    }
  ];

  const createFrontContent = (group: typeof ageGroups[0]) => (
    <div className="space-y-4">
      <h3 className="text-2xl font-bold">{group.title}</h3>
      <div className="flex items-center gap-2 text-sm">
        <MapPin className="w-4 h-4" />
        <span>{group.location}</span>
      </div>
      <div className="space-y-2 text-xs">
        <p className="font-medium">Sample Day Schedule:</p>
        <p className="leading-relaxed opacity-90">{group.schedule}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {group.skills.map((skill, index) => (
          <span key={index} className="text-xs bg-white/20 rounded-full px-3 py-1">
            {skill}
          </span>
        ))}
      </div>
      <p className="text-xs opacity-75 mt-4">Hover to register →</p>
    </div>
  );

  const createBackContent = (group: typeof ageGroups[0]) => (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-primary mb-4">{group.title} Camp Registration</h3>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label htmlFor="parentName" className="text-sm">Parent Name *</Label>
          <Input
            id="parentName"
            {...register('parentName')}
            className="mt-1"
          />
          {errors.parentName && (
            <p className="text-destructive text-xs mt-1">{errors.parentName.message}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="childName" className="text-sm">Child Name *</Label>
            <Input
              id="childName"
              {...register('childName')}
              className="mt-1"
            />
            {errors.childName && (
              <p className="text-destructive text-xs mt-1">{errors.childName.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="ageRange" className="text-sm">Age Range *</Label>
            <Input
              id="ageRange"
              {...register('ageRange')}
              placeholder={group.title}
              className="mt-1"
            />
            {errors.ageRange && (
              <p className="text-destructive text-xs mt-1">{errors.ageRange.message}</p>
            )}
          </div>
        </div>

        <div>
          <Label className="text-sm">Camp Location *</Label>
          <Select onValueChange={(value) => setValue('campLocation', value)}>
            <SelectTrigger className="mt-1">
              <SelectValue placeholder={group.location} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="karura-f">Karura Gate F</SelectItem>
              <SelectItem value="karura-a">Karura Gate A</SelectItem>
              <SelectItem value="ngong">Ngong</SelectItem>
              <SelectItem value="tigoni">Tigoni</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="dates" className="text-sm">Preferred Dates *</Label>
          <Input
            id="dates"
            {...register('dates')}
            placeholder="Select dates"
            className="mt-1"
          />
          {errors.dates && (
            <p className="text-destructive text-xs mt-1">{errors.dates.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="emergencyContact" className="text-sm">Emergency Contact *</Label>
          <Input
            id="emergencyContact"
            {...register('emergencyContact')}
            placeholder="Name and phone number"
            className="mt-1"
          />
          {errors.emergencyContact && (
            <p className="text-destructive text-xs mt-1">{errors.emergencyContact.message}</p>
          )}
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
            I consent to my child participating in the day camp program *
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
            Day Camps (Nairobi Circuit)
          </h1>
          <p className="text-lg text-muted-foreground max-w-4xl mx-auto">
            Structured daily experiences to build confidence, friendships, and life skills 
            while reinforcing our mission of enriching kids through nature.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {ageGroups.map((group) => (
            <FlipCard
              key={group.id}
              imageUrl={group.image}
              imageAlt={group.title}
              frontContent={createFrontContent(group)}
              backContent={createBackContent(group)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default DayCampsForm;