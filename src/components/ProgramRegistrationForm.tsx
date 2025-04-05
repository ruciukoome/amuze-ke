
import React, { useState } from 'react';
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
import { getProgram, addRegistration } from "@/services/dataService";

// Define schemas for form validation
const childSchema = z.object({
  childName: z.string().min(1, "Child's name is required"),
  childAge: z.string().min(1, "Age is required"),
  timeSlot: z.enum(["morning", "afternoon", "fullDay"], {
    required_error: "Please select a time slot",
  }),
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
  programId: string;
}

const ProgramRegistrationForm: React.FC<ProgramRegistrationFormProps> = ({ programId }) => {
  const navigate = useNavigate();
  const program = getProgram(programId);
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      parentName: "",
      email: "",
      phone: "",
      children: [{ childName: "", childAge: "", timeSlot: "fullDay" }],
      paymentMethod: "mpesa",
    },
  });
  
  // Use field array from react-hook-form for the children array
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "children",
  });

  // Calculate total amount based on selected time slots
  const calculateTotal = (data: FormValues) => {
    if (!program) return 0;
    
    return data.children.reduce((total, child) => {
      switch(child.timeSlot) {
        case 'morning':
          return total + program.rates.halfDayMorning;
        case 'afternoon':
          return total + program.rates.halfDayAfternoon;
        case 'fullDay':
          return total + program.rates.fullDay;
        default:
          return total;
      }
    }, 0);
  };

  const onSubmit = (data: FormValues) => {
    try {
      const totalAmount = calculateTotal(data);
      
      const children = data.children.map(child => ({
        childName: child.childName,
        childAge: child.childAge,
        timeSlot: child.timeSlot,
        // Add amount for each child
        amount: child.timeSlot === 'morning' 
          ? program?.rates.halfDayMorning 
          : child.timeSlot === 'afternoon'
            ? program?.rates.halfDayAfternoon
            : program?.rates.fullDay
      }));
      
      const registration = {
        parentName: data.parentName,
        email: data.email,
        phone: data.phone,
        programId,
        children,
        totalAmount,
        paymentMethod: data.paymentMethod,
        // Explicitly set to 'pending' to match the expected type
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
    append({ childName: "", childAge: "", timeSlot: "fullDay" });
  };

  // Remove child field
  const removeChildField = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  if (!program) {
    return <div className="text-center p-8">Program not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Register for {program.title}</CardTitle>
          <CardDescription>
            Complete this form to register your child/children for {program.title} ({program.ageRange}).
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
                      name={`children.${index}.timeSlot`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Time Slot</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select time slot" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="morning">
                                Half Day (Morning) - {program.rates.halfDayMorning} KES
                              </SelectItem>
                              <SelectItem value="afternoon">
                                Half Day (Afternoon) - {program.rates.halfDayAfternoon} KES
                              </SelectItem>
                              <SelectItem value="fullDay">
                                Full Day - {program.rates.fullDay} KES
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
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
