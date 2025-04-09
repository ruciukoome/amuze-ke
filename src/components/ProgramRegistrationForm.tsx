import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from "zod";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAvailablePrograms } from "@/services/calendarService";
import { getProgram, addRegistration } from "@/services/dataService";

// Define schemas for form validation
const childSchema = z.object({
  childName: z.string().min(1, "Child's name is required"),
  childAge: z.string().min(1, "Age is required"),
  timeSlot: z.enum(["morning", "afternoon", "fullDay"], {
    required_error: "Please select a time slot",
  }),
  programId: z.string().min(1, "Program selection is required"),
});

const formSchema = z.object({
  parentName: z.string().min(1, "Parent name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  children: z.array(childSchema).min(1, "At least one child must be registered"),
  paymentMethod: z.enum(["card", "mpesa"], {
    required_error: "Please select a payment method",
  }),
});

type FormValues = z.infer<typeof formSchema>;

interface ProgramRegistrationFormProps {
  programId?: string;
}

const ProgramRegistrationForm: React.FC<ProgramRegistrationFormProps> = ({ programId: initialProgramId }) => {
  const navigate = useNavigate();
  const [availablePrograms, setAvailablePrograms] = useState<any[]>([]);
  
  useEffect(() => {
    // Load available programs from calendar events
    const programs = getAvailablePrograms();
    setAvailablePrograms(programs);
  }, []);
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      parentName: "",
      email: "",
      phone: "",
      children: [{ 
        childName: "", 
        childAge: "", 
        timeSlot: "fullDay",
        programId: initialProgramId || "" 
      }],
      paymentMethod: "mpesa",
    },
  });
  
  // Use field array from react-hook-form for the children array
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "children",
  });

  // Calculate total amount based on selected program and time slots
  const calculateTotal = (data: FormValues) => {
    return data.children.reduce((total, child) => {
      // Find the program for this child
      const program = availablePrograms.find(p => p.id === child.programId);
      if (!program) return total;
      
      // Apply rates based on time slot (these are just example rates)
      switch(child.timeSlot) {
        case 'morning':
          return total + 1500;
        case 'afternoon':
          return total + 1500;
        case 'fullDay':
          return total + 2500;
        default:
          return total;
      }
    }, 0);
  };

  const onSubmit = (data: FormValues) => {
    try {
      const totalAmount = calculateTotal(data);
      
      const children = data.children.map(child => {
        // Get the program for this child
        const selectedProgram = availablePrograms.find(p => p.id === child.programId);
        
        // Calculate amount based on time slot
        let amount = 0;
        switch(child.timeSlot) {
          case 'morning':
            amount = 1500;
            break;
          case 'afternoon':
            amount = 1500;
            break;
          case 'fullDay':
            amount = 2500;
            break;
        }
        
        return {
          childName: child.childName,
          childAge: child.childAge,
          timeSlot: child.timeSlot,
          programId: child.programId,
          programName: selectedProgram ? selectedProgram.title : '',
          amount
        };
      });
      
      // Use the first child's programId as the main programId for the registration
      // This maintains backward compatibility with the Registration interface
      const registration = {
        parentName: data.parentName,
        email: data.email,
        phone: data.phone,
        programId: children.length > 0 ? children[0].programId : undefined,  // Use first child's programId or undefined
        children,
        totalAmount,
        paymentMethod: data.paymentMethod,
        paymentStatus: 'pending' as 'pending'
      };
      
      addRegistration(registration);
      
      toast({
        title: "Registration Successful",
        description: "Your registration has been submitted successfully.",
      });
      
      navigate('/');
    } catch (error: any) {
      toast({
        title: "Registration Failed",
        description: error.message || "An error occurred during registration.",
        variant: "destructive",
      });
    }
  };

  // Add child field
  const addChildField = () => {
    append({ 
      childName: "", 
      childAge: "", 
      timeSlot: "fullDay",
      programId: ""  
    });
  };

  // Remove child field
  const removeChildField = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  if (availablePrograms.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Program Registration</CardTitle>
            <CardDescription>
              There are currently no available programs for registration. Please check back later.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/')}>Return to Home</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Program Registration</CardTitle>
          <CardDescription>
            Complete this form to register your child/children for our programs.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Parent/Guardian Information</h3>
                
                <FormField
                  control={form.control}
                  name="parentName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Your full name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                          <Input placeholder="your.email@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="Your phone number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium">Children Information</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addChildField}
                  >
                    Add Another Child
                  </Button>
                </div>
                
                {fields.map((field, index) => (
                  <div key={field.id} className="p-4 border rounded-md">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-medium">Child {index + 1}</h4>
                      {fields.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeChildField(index)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <FormField
                        control={form.control}
                        name={`children.${index}.childName`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Child's Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Child's full name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name={`children.${index}.childAge`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Child's Age</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., 8" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={form.control}
                      name={`children.${index}.programId`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Select Program</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a program" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {availablePrograms.map(program => (
                                <SelectItem key={program.id} value={program.id}>
                                  {program.title} - {program.date}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="mt-4">
                      <FormField
                        control={form.control}
                        name={`children.${index}.timeSlot`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Time Slot</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select time slot" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="morning">
                                  Half Day (Morning) - 1,500 KES
                                </SelectItem>
                                <SelectItem value="afternoon">
                                  Half Day (Afternoon) - 1,500 KES
                                </SelectItem>
                                <SelectItem value="fullDay">
                                  Full Day - 2,500 KES
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Payment Information</h3>
                
                <FormField
                  control={form.control}
                  name="paymentMethod"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Payment Method</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select payment method" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="card">Credit/Debit Card</SelectItem>
                          <SelectItem value="mpesa">M-Pesa</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit" className="w-full">
                Complete Registration
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProgramRegistrationForm;
