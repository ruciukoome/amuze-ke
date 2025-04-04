
import React, { useState } from 'react';
import { cn } from "@/lib/utils";
import { Mail, Phone, MapPin, Send, MessageSquare, Plus, Trash2 } from 'lucide-react';
import { useToast } from "@/components/ui/use-toast";
import { useNavigate } from 'react-router-dom';
import { getPrograms } from '@/services/dataService';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const ContactForm = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    parentName: '',
    email: '',
    phone: '',
    program: '1', // Default to first program
    message: ''
  });
  
  const [childrenData, setChildrenData] = useState([
    { childName: '', childAge: '', timeSlot: 'fullDay' }
  ]);
  
  const [commentFormData, setCommentFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCommentSubmitting, setIsCommentSubmitting] = useState(false);
  
  const programs = getPrograms();
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleChildChange = (index, e) => {
    const { name, value } = e.target;
    const updatedChildren = [...childrenData];
    updatedChildren[index] = {
      ...updatedChildren[index],
      [name]: value
    };
    setChildrenData(updatedChildren);
  };

  const handleChildTimeSlotChange = (index, value) => {
    const updatedChildren = [...childrenData];
    updatedChildren[index] = {
      ...updatedChildren[index],
      timeSlot: value
    };
    setChildrenData(updatedChildren);
  };
  
  const handleCommentChange = (e) => {
    const { name, value } = e.target;
    setCommentFormData(prev => ({ ...prev, [name]: value }));
  };

  const addChild = () => {
    setChildrenData([
      ...childrenData,
      { childName: '', childAge: '', timeSlot: 'fullDay' }
    ]);
  };

  const removeChild = (index) => {
    if (childrenData.length > 1) {
      const updatedChildren = [...childrenData];
      updatedChildren.splice(index, 1);
      setChildrenData(updatedChildren);
    } else {
      toast({
        title: "Cannot remove",
        description: "You must register at least one child.",
        variant: "destructive",
      });
    }
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Validate phone
    if (!formData.phone || formData.phone.length < 10) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid phone number.",
        variant: "destructive",
      });
      setIsSubmitting(false);
      return;
    }

    // Validate all children
    for (let i = 0; i < childrenData.length; i++) {
      const child = childrenData[i];
      if (!child.childName || !child.childAge) {
        toast({
          title: "Missing child information",
          description: `Please fill in all fields for Child ${i + 1}.`,
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }
    }
    
    // Forward to registration page with the selected program
    navigate(`/register?programId=${formData.program}`);
  };
  
  const handleCommentSubmit = (e) => {
    e.preventDefault();
    setIsCommentSubmitting(true);
    
    // Validate email
    if (!commentFormData.email || !commentFormData.email.includes('@')) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      setIsCommentSubmitting(false);
      return;
    }
    
    // Simulate comment submission
    setTimeout(() => {
      toast({
        title: "Comment Received!",
        description: "Thank you for your feedback. We'll get back to you soon.",
      });
      
      // Reset form
      setCommentFormData({
        name: '',
        email: '',
        message: ''
      });
      
      setIsCommentSubmitting(false);
    }, 1000);
  };
  
  return (
    <section id="contact" className="py-24 px-4 bg-earth-50 relative overflow-hidden">
      {/* Background Element */}
      <div className="absolute top-0 right-0 w-1/3 h-full bg-earth-100 -skew-x-12 transform translate-x-1/2 z-0"></div>
      
      <div className="container mx-auto relative z-10">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <span className="inline-block text-earth-700 bg-earth-100 px-3 py-1 rounded-full text-sm font-medium mb-4">
            Get in Touch
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 text-balance">
            Register or Leave a Comment
          </h2>
          <p className="text-lg text-gray-700 leading-relaxed">
            Join our program or share your thoughts with us. We'd love to hear from you!
          </p>
        </div>
        
        <div className="flex flex-col md:flex-row gap-8 max-w-6xl mx-auto">
          {/* Contact Information */}
          <div className="w-full md:w-2/5 bg-forest-700 text-white rounded-xl shadow-xl overflow-hidden">
            <div className="p-8 h-full flex flex-col">
              <h3 className="text-2xl font-bold mb-6">Contact Information</h3>
              
              <div className="space-y-6 mb-8">
                <div className="flex items-start">
                  <div className="bg-white/10 p-2 rounded mr-4">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <h4 className="font-medium">Location</h4>
                    <p className="text-forest-100">Karura Forest, Limuru Road<br />Nairobi, Kenya</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="bg-white/10 p-2 rounded mr-4">
                    <Mail size={20} />
                  </div>
                  <div>
                    <h4 className="font-medium">Email Us</h4>
                    <p className="text-forest-100">info@karurakidscamp.com</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="bg-white/10 p-2 rounded mr-4">
                    <Phone size={20} />
                  </div>
                  <div>
                    <h4 className="font-medium">Call Us</h4>
                    <p className="text-forest-100">+254 712 345 678</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-auto">
                <h4 className="font-medium mb-2">Camp Hours</h4>
                <p className="text-forest-100">Monday - Friday: 8:00 AM - 4:00 PM</p>
              </div>
            </div>
          </div>
          
          {/* Tabs for Registration and Comments */}
          <div className="w-full md:w-3/5">
            <Tabs defaultValue="register" className="w-full">
              <TabsList className="w-full mb-6 bg-white">
                <TabsTrigger value="register" className="flex-1">
                  Register
                </TabsTrigger>
                <TabsTrigger value="comment" className="flex-1">
                  Leave a Comment
                </TabsTrigger>
              </TabsList>
              
              {/* Registration Form Tab */}
              <TabsContent value="register">
                <div className="glass-card rounded-xl shadow-lg p-8">
                  <form onSubmit={handleSubmit}>
                    <div className="mb-8">
                      <h3 className="font-semibold text-lg mb-4">Parent/Guardian Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                          <label htmlFor="parentName" className="block text-gray-700 font-medium mb-2">Parent/Guardian Name</label>
                          <input
                            type="text"
                            id="parentName"
                            name="parentName"
                            value={formData.parentName}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-forest-500 focus:border-forest-500 outline-none transition-all"
                            placeholder="Your Name"
                          />
                        </div>
                        <div>
                          <label htmlFor="email" className="block text-gray-700 font-medium mb-2">Email Address</label>
                          <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-forest-500 focus:border-forest-500 outline-none transition-all"
                            placeholder="your.email@example.com"
                          />
                        </div>
                        <div>
                          <label htmlFor="phone" className="block text-gray-700 font-medium mb-2">Phone Number</label>
                          <input
                            type="tel"
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-forest-500 focus:border-forest-500 outline-none transition-all"
                            placeholder="Your Phone Number"
                          />
                        </div>
                        <div>
                          <label htmlFor="program" className="block text-gray-700 font-medium mb-2">Select Program</label>
                          <select
                            id="program"
                            name="program"
                            value={formData.program}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-forest-500 focus:border-forest-500 outline-none transition-all appearance-none bg-white"
                          >
                            {programs.map(program => (
                              <option key={program.id} value={program.id}>
                                {program.title} ({program.ageRange})
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="mb-6">
                      <h3 className="font-semibold text-lg mb-4">Children Information</h3>
                      
                      {childrenData.map((child, index) => (
                        <div key={index} className="mb-6 p-4 border rounded-lg bg-gray-50 relative">
                          <div className="absolute top-3 right-3 flex items-center">
                            <span className="text-sm font-medium bg-forest-100 text-forest-700 px-3 py-1 rounded-full mr-2">
                              Child {index + 1}
                            </span>
                            {childrenData.length > 1 && (
                              <button 
                                type="button"
                                className="text-red-500 hover:text-red-700"
                                onClick={() => removeChild(index)}
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            <div>
                              <label htmlFor={`childName-${index}`} className="block text-gray-700 font-medium mb-2">Child's Name</label>
                              <input
                                type="text"
                                id={`childName-${index}`}
                                name="childName"
                                value={child.childName}
                                onChange={(e) => handleChildChange(index, e)}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-forest-500 focus:border-forest-500 outline-none transition-all"
                                placeholder="Child's Name"
                              />
                            </div>
                            <div>
                              <label htmlFor={`childAge-${index}`} className="block text-gray-700 font-medium mb-2">Child's Age</label>
                              <input
                                type="number"
                                id={`childAge-${index}`}
                                name="childAge"
                                min="5"
                                max="15"
                                value={child.childAge}
                                onChange={(e) => handleChildChange(index, e)}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-forest-500 focus:border-forest-500 outline-none transition-all"
                                placeholder="Child's Age"
                              />
                            </div>
                          </div>
                          
                          <div className="mt-4">
                            <label className="block text-gray-700 font-medium mb-2">Time Option</label>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <label className={`flex items-center p-3 border rounded-lg cursor-pointer ${child.timeSlot === 'morning' ? 'border-forest-500 bg-forest-50' : ''}`}>
                                <input
                                  type="radio"
                                  name={`timeSlot-${index}`}
                                  value="morning"
                                  checked={child.timeSlot === 'morning'}
                                  onChange={() => handleChildTimeSlotChange(index, 'morning')}
                                  className="mr-2"
                                />
                                <div>
                                  <p className="font-medium">Morning</p>
                                  <p className="text-xs text-gray-500">9am-12:30pm</p>
                                </div>
                              </label>
                              <label className={`flex items-center p-3 border rounded-lg cursor-pointer ${child.timeSlot === 'afternoon' ? 'border-forest-500 bg-forest-50' : ''}`}>
                                <input
                                  type="radio"
                                  name={`timeSlot-${index}`}
                                  value="afternoon"
                                  checked={child.timeSlot === 'afternoon'}
                                  onChange={() => handleChildTimeSlotChange(index, 'afternoon')}
                                  className="mr-2"
                                />
                                <div>
                                  <p className="font-medium">Afternoon</p>
                                  <p className="text-xs text-gray-500">12pm-3pm</p>
                                </div>
                              </label>
                              <label className={`flex items-center p-3 border rounded-lg cursor-pointer ${child.timeSlot === 'fullDay' ? 'border-forest-500 bg-forest-50' : ''}`}>
                                <input
                                  type="radio"
                                  name={`timeSlot-${index}`}
                                  value="fullDay"
                                  checked={child.timeSlot === 'fullDay'}
                                  onChange={() => handleChildTimeSlotChange(index, 'fullDay')}
                                  className="mr-2"
                                />
                                <div>
                                  <p className="font-medium">Full Day</p>
                                  <p className="text-xs text-gray-500">9am-3pm</p>
                                </div>
                              </label>
                            </div>
                          </div>
                        </div>
                      ))}
                      
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full py-2 mt-2 flex items-center justify-center gap-2"
                        onClick={addChild}
                      >
                        <Plus size={18} />
                        Add Another Child
                      </Button>
                    </div>
                    
                    <div className="mb-6">
                      <label htmlFor="message" className="block text-gray-700 font-medium mb-2">Additional Information</label>
                      <textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        rows={4}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-forest-500 focus:border-forest-500 outline-none transition-all resize-none"
                        placeholder="Any allergies, special needs, or questions?"
                      ></textarea>
                    </div>
                    
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={cn(
                        "w-full py-3 px-4 rounded-lg font-medium transition-all duration-300 flex items-center justify-center gap-2",
                        isSubmitting
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-forest-600 hover:bg-forest-700 text-white shadow-md hover:shadow-lg"
                      )}
                    >
                      {isSubmitting ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Processing...
                        </>
                      ) : (
                        <>
                          Proceed to Registration
                          <Send size={18} />
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </TabsContent>
              
              {/* Comment Form Tab */}
              <TabsContent value="comment">
                <div className="glass-card rounded-xl shadow-lg p-8">
                  <form onSubmit={handleCommentSubmit}>
                    <div className="space-y-6">
                      <div>
                        <label htmlFor="comment-name" className="block text-gray-700 font-medium mb-2">Your Name</label>
                        <input
                          type="text"
                          id="comment-name"
                          name="name"
                          value={commentFormData.name}
                          onChange={handleCommentChange}
                          required
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-forest-500 focus:border-forest-500 outline-none transition-all"
                          placeholder="Your Name"
                        />
                      </div>
                      
                      <div>
                        <label htmlFor="comment-email" className="block text-gray-700 font-medium mb-2">Email Address</label>
                        <input
                          type="email"
                          id="comment-email"
                          name="email"
                          value={commentFormData.email}
                          onChange={handleCommentChange}
                          required
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-forest-500 focus:border-forest-500 outline-none transition-all"
                          placeholder="your.email@example.com"
                        />
                      </div>
                      
                      <div>
                        <label htmlFor="comment-message" className="block text-gray-700 font-medium mb-2">Your Comment</label>
                        <Textarea
                          id="comment-message"
                          name="message"
                          value={commentFormData.message}
                          onChange={handleCommentChange}
                          required
                          placeholder="Share your thoughts, questions, or feedback with us..."
                          className="min-h-[150px] resize-none"
                        />
                      </div>
                      
                      <button
                        type="submit"
                        disabled={isCommentSubmitting}
                        className={cn(
                          "w-full py-3 px-4 rounded-lg font-medium transition-all duration-300 flex items-center justify-center gap-2",
                          isCommentSubmitting
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-earth-600 hover:bg-earth-700 text-white shadow-md hover:shadow-lg"
                        )}
                      >
                        {isCommentSubmitting ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Submitting...
                          </>
                        ) : (
                          <>
                            Submit Comment
                            <MessageSquare size={18} />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactForm;
