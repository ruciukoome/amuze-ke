
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { addRegistration, getProgram, saveToLocalStorage } from '@/services/dataService';
import { 
  ArrowLeft, 
  CreditCard, 
  Phone, 
  Plus, 
  Trash2, 
  CheckCircle2 
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";

type TimeSlotType = 'morning' | 'afternoon' | 'fullDay';
type PaymentMethodType = 'mpesa' | 'card';

type ChildFormData = {
  childName: string;
  childAge: string;
  timeSlot: TimeSlotType;
}

type ParentFormData = {
  parentName: string;
  email: string;
  phone: string;
}

const DEFAULT_RATES = {
  halfDayMorning: 1500,
  halfDayAfternoon: 1500,
  fullDay: 2500
};

const ProgramRegistration = () => {
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  
  const programId = queryParams.get('programId');
  const timeSlotParam = queryParams.get('timeSlot') || 'fullDay';
  const defaultTimeSlot: TimeSlotType = (
    timeSlotParam === 'morning' || 
    timeSlotParam === 'afternoon' || 
    timeSlotParam === 'fullDay'
  ) ? timeSlotParam as TimeSlotType : 'fullDay';
  
  const [program, setProgram] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('mpesa');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const [parentFormData, setParentFormData] = useState<ParentFormData>({
    parentName: '',
    email: '',
    phone: '',
  });

  const [childrenFormData, setChildrenFormData] = useState<ChildFormData[]>([
    { childName: '', childAge: '', timeSlot: defaultTimeSlot }
  ]);
  
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    cardholderName: '',
    expiryDate: '',
    cvv: '',
  });
  
  useEffect(() => {
    const fetchProgramDetails = () => {
      if (programId) {
        const programData = getProgram(programId);
        console.log('Program data fetched:', programData);
        
        if (programData) {
          if (!programData.rates) {
            programData.rates = DEFAULT_RATES;
            console.log('Added default rates to program:', programData);
          }
          setProgram(programData);
        } else {
          toast({
            title: "Program not found",
            description: "The selected program could not be found.",
            variant: "destructive",
          });
          navigate('/');
        }
      } else {
        navigate('/');
      }
      setIsLoading(false);
    };
    
    fetchProgramDetails();
  }, [programId, navigate, toast]);
  
  const handleParentInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setParentFormData({
      ...parentFormData,
      [name]: value,
    });
  };

  const handleChildInputChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const updatedChildren = [...childrenFormData];
    updatedChildren[index] = {
      ...updatedChildren[index],
      [name]: value
    };
    setChildrenFormData(updatedChildren);
  };

  const handleTimeSlotChange = (index: number, value: TimeSlotType) => {
    const updatedChildren = [...childrenFormData];
    updatedChildren[index] = {
      ...updatedChildren[index],
      timeSlot: value
    };
    setChildrenFormData(updatedChildren);
  };
  
  const handleCardInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCardDetails({
      ...cardDetails,
      [name]: value,
    });
  };

  const addChild = () => {
    setChildrenFormData([
      ...childrenFormData,
      { childName: '', childAge: '', timeSlot: defaultTimeSlot }
    ]);
  };

  const removeChild = (index: number) => {
    if (childrenFormData.length > 1) {
      const updatedChildren = [...childrenFormData];
      updatedChildren.splice(index, 1);
      setChildrenFormData(updatedChildren);
    } else {
      toast({
        title: "Cannot remove",
        description: "You must register at least one child.",
        variant: "destructive",
      });
    }
  };
  
  const calculateChildAmount = (timeSlot: TimeSlotType) => {
    const rates = program?.rates || DEFAULT_RATES;
    
    switch (timeSlot) {
      case 'morning':
        return rates.halfDayMorning;
      case 'afternoon':
        return rates.halfDayAfternoon;
      case 'fullDay':
      default:
        return rates.fullDay;
    }
  };

  const calculateTotalAmount = () => {
    if (!program) return 0;
    
    return childrenFormData.reduce((total, child) => {
      return total + calculateChildAmount(child.timeSlot);
    }, 0);
  };
  
  const getTimeSlotText = (timeSlot: TimeSlotType) => {
    switch (timeSlot) {
      case 'morning':
        return 'Morning (9am - 12:30pm)';
      case 'afternoon':
        return 'Afternoon (12pm - 3pm)';
      case 'fullDay':
      default:
        return 'Full Day (9am - 3pm)';
    }
  };
  
  const handlePaymentMethodChange = (value: string) => {
    if (value === 'mpesa' || value === 'card') {
      setPaymentMethod(value as PaymentMethodType);
    }
  };

  const validateForm = () => {
    if (!parentFormData.parentName || !parentFormData.email || !parentFormData.phone) {
      toast({
        title: "Missing parent information",
        description: "Please fill in all the parent/guardian fields.",
        variant: "destructive",
      });
      return false;
    }

    for (let i = 0; i < childrenFormData.length; i++) {
      const child = childrenFormData[i];
      if (!child.childName || !child.childAge) {
        toast({
          title: "Missing child information",
          description: `Please fill in all fields for Child ${i + 1}.`,
          variant: "destructive",
        });
        return false;
      }
    }

    return true;
  };

  const proceedToConfirmation = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      // Show confirmation dialog
      setIsDialogOpen(true);
    }
  };

  const confirmRegistration = () => {
    setIsDialogOpen(false);
    setCurrentStep(2);
    window.scrollTo(0, 0);
  };

  const goBackToForm = () => {
    setCurrentStep(1);
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      if (paymentMethod === 'card') {
        if (!cardDetails.cardNumber || !cardDetails.cardholderName || !cardDetails.expiryDate || !cardDetails.cvv) {
          toast({
            title: "Missing card information",
            description: "Please fill in all the card details.",
            variant: "destructive",
          });
          setIsSubmitting(false);
          return;
        }
      }
      
      setTimeout(() => {
        try {
          const childrenData = childrenFormData.map(child => ({
            childName: child.childName,
            childAge: child.childAge,
            timeSlot: child.timeSlot,
            amount: calculateChildAmount(child.timeSlot)
          }));

          const registration = addRegistration({
            parentName: parentFormData.parentName,
            email: parentFormData.email,
            phone: parentFormData.phone,
            programId: programId || '',
            children: childrenData,
            totalAmount: calculateTotalAmount(),
            paymentMethod: paymentMethod,
            paymentStatus: 'completed',
          });
          
          saveToLocalStorage();
          
          toast({
            title: "Registration Successful!",
            description: `Thank you for registering for the ${program.title} program. ${paymentMethod === 'mpesa' ? 'Check your phone for M-Pesa payment prompt.' : 'Your payment has been processed.'}`,
            variant: "default",
          });
          
          setTimeout(() => {
            navigate('/');
          }, 3000);
        } catch (error: any) {
          console.error('Registration error:', error);
          if (error.message && error.message.includes('phone number is already registered')) {
            toast({
              title: "Registration Failed",
              description: error.message,
              variant: "destructive",
            });
          } else {
            toast({
              title: "Registration Failed",
              description: "There was an error during registration. Please try again.",
              variant: "destructive",
            });
          }
        } finally {
          setIsSubmitting(false);
        }
      }, 2000);
    } catch (error) {
      console.error('Error during registration:', error);
      toast({
        title: "Registration Failed",
        description: "There was an error during registration. Please try again.",
        variant: "destructive",
      });
      setIsSubmitting(false);
    }
  };
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-forest-600"></div>
      </div>
    );
  }
  
  if (!program) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Program Not Found</h2>
          <p className="text-gray-600 mb-6">The program you are looking for could not be found.</p>
          <Button onClick={() => navigate('/')}>Return to Home</Button>
        </div>
      </div>
    );
  }
  
  if (!program.rates) {
    console.error('Program rates are missing:', program);
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Program Configuration Error</h2>
          <p className="text-gray-600 mb-6">Sorry, there is an issue with the program rates. Please contact support.</p>
          <Button onClick={() => navigate('/')}>Return to Home</Button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-4xl">
        <Button 
          variant="ghost" 
          className="mb-6" 
          onClick={() => navigate('/')}
        >
          <ArrowLeft size={18} className="mr-2" />
          Back to Home
        </Button>
        
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="px-6 py-8 border-b">
            <h1 className="text-3xl font-bold text-gray-900">Program Registration</h1>
            <div className="mt-2 flex items-center">
              <div className={`w-3 h-3 rounded-full ${program.colorAccent === 'accent-forest' ? 'bg-forest-500' : program.colorAccent === 'accent-earth' ? 'bg-earth-500' : 'bg-sky-500'} mr-2`}></div>
              <p className="text-xl font-medium text-gray-700">{program.title}</p>
              <span className="mx-2 text-gray-400">•</span>
              <p className="text-gray-600">{program.ageRange}</p>
            </div>
          </div>
          
          <div className="px-6 py-4 border-b bg-gray-50">
            <div className="flex items-center justify-center">
              <div className={`flex flex-col items-center ${currentStep === 1 ? 'text-forest-600' : 'text-gray-500'}`}>
                <div className={`flex items-center justify-center w-8 h-8 rounded-full ${currentStep === 1 ? 'bg-forest-100 border-2 border-forest-500' : 'bg-gray-200'} mb-1`}>
                  <span className="text-sm font-semibold">1</span>
                </div>
                <span className="text-xs">Registration</span>
              </div>
              <div className={`w-16 h-[2px] mx-2 ${currentStep > 1 ? 'bg-forest-500' : 'bg-gray-200'}`}></div>
              <div className={`flex flex-col items-center ${currentStep === 2 ? 'text-forest-600' : 'text-gray-500'}`}>
                <div className={`flex items-center justify-center w-8 h-8 rounded-full ${currentStep === 2 ? 'bg-forest-100 border-2 border-forest-500' : 'bg-gray-200'} mb-1`}>
                  <span className="text-sm font-semibold">2</span>
                </div>
                <span className="text-xs">Confirmation</span>
              </div>
              <div className={`w-16 h-[2px] mx-2 bg-gray-200`}></div>
              <div className="flex flex-col items-center text-gray-500">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-200 mb-1">
                  <span className="text-sm font-semibold">3</span>
                </div>
                <span className="text-xs">Payment</span>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            {currentStep === 1 ? (
              <form onSubmit={proceedToConfirmation}>
                <div className="mb-8">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Parent/Guardian Information</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <Label htmlFor="parentName">Parent/Guardian Name</Label>
                      <Input 
                        id="parentName" 
                        name="parentName" 
                        value={parentFormData.parentName} 
                        onChange={handleParentInputChange} 
                        placeholder="Enter your full name" 
                        required 
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="email">Email Address</Label>
                      <Input 
                        id="email" 
                        name="email" 
                        type="email" 
                        value={parentFormData.email} 
                        onChange={handleParentInputChange} 
                        placeholder="yourname@example.com" 
                        required 
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <Phone size={16} className="text-gray-400" />
                        </div>
                        <Input 
                          id="phone" 
                          name="phone" 
                          type="tel" 
                          value={parentFormData.phone} 
                          onChange={handleParentInputChange} 
                          placeholder="e.g., 0712345678" 
                          className="pl-10" 
                          required 
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">This will be used for M-Pesa payments (if selected)</p>
                    </div>
                  </div>
                  
                  <h2 className="text-xl font-semibold text-gray-900 mb-4 mt-10 border-t pt-8">Children Information</h2>
                  <p className="text-sm text-gray-500 mb-6">Please enter information for each child you are registering</p>
                  
                  {childrenFormData.map((child, index) => (
                    <div 
                      key={index} 
                      className="mb-8 p-5 border rounded-lg bg-gray-50 relative"
                    >
                      <div className="absolute top-4 right-4 flex items-center">
                        <span className="text-sm font-medium bg-forest-100 text-forest-700 px-3 py-1 rounded-full mr-2">
                          Child {index + 1}
                        </span>
                        {childrenFormData.length > 1 && (
                          <Button 
                            type="button"
                            size="icon"
                            variant="destructive"
                            className="h-8 w-8"
                            onClick={() => removeChild(index)}
                          >
                            <Trash2 size={16} />
                          </Button>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        <div>
                          <Label htmlFor={`childName-${index}`}>Child's Name</Label>
                          <Input 
                            id={`childName-${index}`} 
                            name="childName" 
                            value={child.childName} 
                            onChange={(e) => handleChildInputChange(index, e)} 
                            placeholder="Enter child's full name" 
                            required 
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor={`childAge-${index}`}>Child's Age</Label>
                          <Input 
                            id={`childAge-${index}`} 
                            name="childAge" 
                            type="number" 
                            min="5" 
                            max="15" 
                            value={child.childAge} 
                            onChange={(e) => handleChildInputChange(index, e)} 
                            placeholder="e.g., 8" 
                            required 
                          />
                        </div>
                        
                        <div className="md:col-span-2">
                          <Label>Time Option</Label>
                          <RadioGroup 
                            value={child.timeSlot} 
                            onValueChange={(value) => handleTimeSlotChange(index, value as TimeSlotType)}
                            className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2"
                          >
                            {program && program.rates && (
                              <>
                                <Label 
                                  htmlFor={`morning-${index}`} 
                                  className="flex items-start p-4 border rounded-lg cursor-pointer hover:bg-gray-100"
                                >
                                  <RadioGroupItem id={`morning-${index}`} value="morning" className="mt-1" />
                                  <div className="ml-3">
                                    <p className="font-medium">Morning</p>
                                    <p className="text-sm text-gray-500">9am - 12:30pm</p>
                                    <p className="text-sm font-medium text-forest-600 mt-1">KSh {program.rates.halfDayMorning}</p>
                                  </div>
                                </Label>
                                
                                <Label 
                                  htmlFor={`afternoon-${index}`} 
                                  className="flex items-start p-4 border rounded-lg cursor-pointer hover:bg-gray-100"
                                >
                                  <RadioGroupItem id={`afternoon-${index}`} value="afternoon" className="mt-1" />
                                  <div className="ml-3">
                                    <p className="font-medium">Afternoon</p>
                                    <p className="text-sm text-gray-500">12pm - 3pm</p>
                                    <p className="text-sm font-medium text-forest-600 mt-1">KSh {program.rates.halfDayAfternoon}</p>
                                  </div>
                                </Label>
                                
                                <Label 
                                  htmlFor={`fullDay-${index}`} 
                                  className="flex items-start p-4 border rounded-lg cursor-pointer hover:bg-gray-100"
                                >
                                  <RadioGroupItem id={`fullDay-${index}`} value="fullDay" className="mt-1" />
                                  <div className="ml-3">
                                    <p className="font-medium">Full Day</p>
                                    <p className="text-sm text-gray-500">9am - 3pm</p>
                                    <p className="text-sm font-medium text-forest-600 mt-1">KSh {program.rates.fullDay}</p>
                                  </div>
                                </Label>
                              </>
                            )}
                          </RadioGroup>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  <Button 
                    type="button"
                    variant="outline"
                    className="w-full py-6 border-dashed border-2 flex items-center justify-center gap-2 text-gray-600 hover:text-forest-700 hover:border-forest-500"
                    onClick={addChild}
                  >
                    <Plus size={18} />
                    Add Another Child
                  </Button>
                  
                  <div className="mt-10 pt-6 border-t flex justify-between">
                    <div>
                      <p className="text-gray-600">Total Amount:</p>
                      <p className="text-2xl font-bold text-forest-600">KSh {calculateTotalAmount()}</p>
                      <p className="text-xs text-gray-500">For {childrenFormData.length} {childrenFormData.length === 1 ? 'child' : 'children'}</p>
                    </div>
                    
                    <Button 
                      type="submit" 
                      className="w-[200px] h-12"
                    >
                      Proceed to Confirmation
                    </Button>
                  </div>
                </div>
              </form>
            ) : currentStep === 2 ? (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                  <CheckCircle2 className="mr-2 text-forest-500" size={24} />
                  Review Your Registration
                </h2>
                
                <div className="mb-6 p-5 border rounded-lg bg-gray-50">
                  <h3 className="font-semibold text-lg mb-2">Parent/Guardian Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Name</p>
                      <p className="font-medium">{parentFormData.parentName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium">{parentFormData.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Phone</p>
                      <p className="font-medium">{parentFormData.phone}</p>
                    </div>
                  </div>
                </div>
                
                <h3 className="font-semibold text-lg mb-3">Children Information</h3>
                <div className="space-y-4 mb-6">
                  {childrenFormData.map((child, index) => (
                    <div key={index} className="p-5 border rounded-lg">
                      <div className="flex justify-between items-center mb-3">
                        <h4 className="font-medium">Child {index + 1}: {child.childName}</h4>
                        <span className="text-sm px-3 py-1 bg-forest-100 text-forest-700 rounded-full">
                          Age: {child.childAge}
                        </span>
                      </div>
                      <div className="flex flex-wrap justify-between">
                        <div className="mb-2">
                          <p className="text-sm text-gray-500">Time Slot</p>
                          <p className="font-medium">{getTimeSlotText(child.timeSlot)}</p>
                        </div>
                        <div className="mb-2">
                          <p className="text-sm text-gray-500">Amount</p>
                          <p className="font-medium text-forest-600">KSh {calculateChildAmount(child.timeSlot)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="border-t pt-6 mt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Method</h3>
                  
                  <RadioGroup 
                    defaultValue="mpesa" 
                    value={paymentMethod} 
                    onValueChange={handlePaymentMethodChange} 
                    className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6"
                  >
                    <div>
                      <Label 
                        htmlFor="mpesa-option" 
                        className={`border rounded-lg p-4 flex items-start cursor-pointer ${paymentMethod === 'mpesa' ? 'border-forest-500 bg-forest-50' : 'border-gray-200'}`}
                      >
                        <RadioGroupItem id="mpesa-option" value="mpesa" className="mt-1" />
                        <div className="ml-3">
                          <h4 className="font-medium text-gray-900">M-Pesa</h4>
                          <p className="text-sm text-gray-500">Pay using M-Pesa, till number: 5003075</p>
                        </div>
                      </Label>
                    </div>
                    
                    <div>
                      <Label 
                        htmlFor="card-option" 
                        className={`border rounded-lg p-4 flex items-start cursor-pointer ${paymentMethod === 'card' ? 'border-forest-500 bg-forest-50' : 'border-gray-200'}`}
                      >
                        <RadioGroupItem id="card-option" value="card" className="mt-1" />
                        <div className="ml-3">
                          <h4 className="font-medium text-gray-900">Credit/Debit Card</h4>
                          <p className="text-sm text-gray-500">Pay with your credit or debit card</p>
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>
                  
                  {paymentMethod === 'card' && (
                    <div className="mb-6 border rounded-lg p-6 bg-gray-50">
                      <h4 className="font-medium text-gray-900 mb-4 flex items-center">
                        <CreditCard size={18} className="mr-2" />
                        Card Details
                      </h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                          <Label htmlFor="cardNumber">Card Number</Label>
                          <Input 
                            id="cardNumber" 
                            name="cardNumber" 
                            value={cardDetails.cardNumber} 
                            onChange={handleCardInputChange} 
                            placeholder="1234 5678 9012 3456" 
                          />
                        </div>
                        
                        <div className="md:col-span-2">
                          <Label htmlFor="cardholderName">Cardholder Name</Label>
                          <Input 
                            id="cardholderName" 
                            name="cardholderName" 
                            value={cardDetails.cardholderName} 
                            onChange={handleCardInputChange} 
                            placeholder="John Doe" 
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="expiryDate">Expiry Date</Label>
                          <Input 
                            id="expiryDate" 
                            name="expiryDate" 
                            value={cardDetails.expiryDate} 
                            onChange={handleCardInputChange} 
                            placeholder="MM/YY" 
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="cvv">CVV</Label>
                          <Input 
                            id="cvv" 
                            name="cvv" 
                            value={cardDetails.cvv} 
                            onChange={handleCardInputChange} 
                            placeholder="123" 
                          />
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex flex-col md:flex-row justify-between items-center pt-6 border-t">
                    <div className="mb-4 md:mb-0">
                      <p className="text-gray-600">Total Amount:</p>
                      <p className="text-2xl font-bold text-forest-600">KSh {calculateTotalAmount()}</p>
                      <p className="text-xs text-gray-500">For {childrenFormData.length} {childrenFormData.length === 1 ? 'child' : 'children'}</p>
                    </div>
                    
                    <div className="flex gap-3 w-full md:w-auto">
                      <Button 
                        type="button" 
                        variant="outline"
                        onClick={goBackToForm}
                        className="flex-1 md:flex-initial"
                      >
                        Back to Form
                      </Button>

                      <Button 
                        type="button" 
                        className="flex-1 md:flex-initial md:min-w-[200px]"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <div className="h-5 w-5 border-t-2 border-b-2 border-white rounded-full animate-spin mr-2"></div>
                            Processing...
                          </>
                        ) : (
                          `Complete Payment ${paymentMethod === 'mpesa' ? 'with M-Pesa' : 'with Card'}`
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
      
      {/* Confirmation Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Registration Confirmation</DialogTitle>
            <DialogDescription>
              Please review your registration details before proceeding.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <Card>
              <CardContent className="pt-6">
                <p className="font-medium">Program: {program?.title}</p>
                <p className="text-sm text-gray-600 mt-1">{program?.ageRange}</p>
                
                <div className="mt-4">
                  <p><strong>Children:</strong> {childrenFormData.length}</p>
                  <p><strong>Total Amount:</strong> KSh {calculateTotalAmount()}</p>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <DialogFooter className="sm:justify-between">
            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
              Make Changes
            </Button>
            <Button type="button" onClick={confirmRegistration}>
              Confirm & Continue
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProgramRegistration;
