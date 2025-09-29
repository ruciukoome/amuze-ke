import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import FlipCard from './shared/FlipCard';
import { GraduationCap, MapPin, Users } from 'lucide-react';
import schoolsImage from '@/assets/schools.jpg';
import adventureImage from '@/assets/adventure.jpg';

const schoolExperienceSchema = z.object({
  schoolName: z.string().min(1, 'School name is required').max(200),
  numberOfKids: z.string().min(1, 'Number of kids is required'),
  numberOfAdults: z.string().min(1, 'Number of adults is required'),
  ageRange: z.string().min(1, 'Age range is required'),
  package: z.enum(['day-trip', 'sleep-away', 'after-school-club', 'physical-education']),
  location: z.string().min(1, 'Location is required'),
  numberOfStudents: z.string().min(1, 'Number of students is required'),
  numberOfTeachers: z.string().min(1, 'Number of teachers is required'),
  transport: z.boolean().default(false),
  catering: z.boolean().default(false),
  specialNeeds: z.string().max(500).optional(),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone number is required').max(20),
  consent: z.boolean().refine(val => val === true, 'Consent is required')
});

type SchoolExperienceFormData = z.infer<typeof schoolExperienceSchema>;

const SchoolExperienceForm = () => {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<SchoolExperienceFormData>({
    resolver: zodResolver(schoolExperienceSchema),
    defaultValues: {
      transport: false,
      catering: false,
      consent: false
    }
  });

  const onSubmit = async (data: SchoolExperienceFormData) => {
    try {
      console.log('School Experience form submission:', data);
      toast.success('Registration submitted successfully! We will contact you soon.');
    } catch (error) {
      toast.error('Failed to submit registration. Please try again.');
    }
  };

  const programs = [
    {
      id: 'global-learning',
      title: 'Global Learning Adventures',
      image: schoolsImage,
      description: 'Forest-Based Curriculum Days: Ecology, conservation, and citizen science. Adventure Sleep-Aways (3–5 Days): Mount Kenya, Coast, Mara, Chalbi, Western circuits.',
      features: ['Curriculum Tie-in', 'Reflection Journals', 'International Standards']
    },
    {
      id: 'community-programs',
      title: 'Community School Programs',
      image: adventureImage,
      description: 'Affordable Day Trips: Forest ecology walks, tree planting, group games. Life Skills Immersion Days: Fireless cooking, navigation, ropes & survival challenges.',
      features: ['Affordable Packages', 'Life Skills Focus', 'Practical Learning']
    }
  ];

  const createFrontContent = (program: typeof programs[0]) => (
    <div className="space-y-4">
      <h3 className="text-2xl font-bold">{program.title}</h3>
      <div className="flex items-center gap-2 text-sm">
        <GraduationCap className="w-4 h-4" />
        <span>School Programs</span>
      </div>
      <p className="text-sm leading-relaxed opacity-90">{program.description}</p>
      <div className="flex flex-wrap gap-2">
        {program.features.map((feature, index) => (
          <span key={index} className="text-xs bg-white/20 rounded-full px-3 py-1">
            {feature}
          </span>
        ))}
      </div>
      <p className="text-xs opacity-75 mt-4">Hover to register →</p>
    </div>
  );

  const createBackContent = (program: typeof programs[0]) => (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-primary mb-4">{program.title} Registration</h3>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label htmlFor="schoolName" className="text-sm">School Name *</Label>
          <Input
            id="schoolName"
            {...register('schoolName')}
            className="mt-1"
          />
          {errors.schoolName && (
            <p className="text-destructive text-xs mt-1">{errors.schoolName.message}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="numberOfKids" className="text-sm">Number of Kids *</Label>
            <Input
              id="numberOfKids"
              {...register('numberOfKids')}
              type="number"
              className="mt-1"
            />
            {errors.numberOfKids && (
              <p className="text-destructive text-xs mt-1">{errors.numberOfKids.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="numberOfAdults" className="text-sm">Number of Adults *</Label>
            <Input
              id="numberOfAdults"
              {...register('numberOfAdults')}
              type="number"
              className="mt-1"
            />
            {errors.numberOfAdults && (
              <p className="text-destructive text-xs mt-1">{errors.numberOfAdults.message}</p>
            )}
          </div>
        </div>

        <div>
          <Label htmlFor="ageRange" className="text-sm">Age Range *</Label>
          <Input
            id="ageRange"
            {...register('ageRange')}
            placeholder="e.g., 8-12 years"
            className="mt-1"
          />
          {errors.ageRange && (
            <p className="text-destructive text-xs mt-1">{errors.ageRange.message}</p>
          )}
        </div>

        <div>
          <Label className="text-sm">Package *</Label>
          <Select onValueChange={(value) => setValue('package', value as any)}>
            <SelectTrigger className="mt-1">
              <SelectValue placeholder="Select package" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day-trip">Day Trip</SelectItem>
              <SelectItem value="sleep-away">Sleep-Away</SelectItem>
              <SelectItem value="after-school-club">After-School Club</SelectItem>
              <SelectItem value="physical-education">Physical Education</SelectItem>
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
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="numberOfStudents" className="text-sm">Students *</Label>
            <Input
              id="numberOfStudents"
              {...register('numberOfStudents')}
              type="number"
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="numberOfTeachers" className="text-sm">Teachers *</Label>
            <Input
              id="numberOfTeachers"
              {...register('numberOfTeachers')}
              type="number"
              className="mt-1"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center space-x-2">
            <Checkbox id="transport" {...register('transport')} />
            <Label htmlFor="transport" className="text-xs">Transport</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="catering" {...register('catering')} />
            <Label htmlFor="catering" className="text-xs">Catering</Label>
          </div>
        </div>

        <div>
          <Label htmlFor="specialNeeds" className="text-sm">Special Needs (Optional)</Label>
          <Textarea
            id="specialNeeds"
            {...register('specialNeeds')}
            placeholder="Describe any special needs"
            className="mt-1 min-h-[50px] text-xs"
          />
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
            I consent to the school participating in the program *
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
            School Experience Packages
          </h1>
          <p className="text-lg text-muted-foreground max-w-4xl mx-auto">
            Designed to complement curriculum with immersive experiential learning. 
            International schools receive curriculum tie-in and reflection journals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {programs.map((program) => (
            <FlipCard
              key={program.id}
              imageUrl={program.image}
              imageAlt={program.title}
              frontContent={createFrontContent(program)}
              backContent={createBackContent(program)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default SchoolExperienceForm;