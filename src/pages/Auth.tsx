import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Mail, Lock, User } from 'lucide-react';
import logoImage from '@/assets/toutfix-logo.jpg';

export default function Auth() {
  const navigate = useNavigate();
  const { signIn, signUp, user, loading } = useAuth();
  const { toast } = useToast();
  
  const [signInForm, setSignInForm] = useState({
    email: '',
    password: ''
  });
  
  const [signUpForm, setSignUpForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    isMerchant: false,
    businessName: '',
    phone: '',
    city: '',
    country: 'United Kingdom',
    address: '',
    postcode: '',
    vatNumber: '',
    companyRegistrationNumber: '',
    companyEmail: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (!loading && user) {
      navigate('/');
    }
  }, [user, loading, navigate]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signInForm.email || !signInForm.password) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    const { error } = await signIn(signInForm.email, signInForm.password);
    
    if (error) {
      toast({
        title: "Sign In Failed",
        description: error.message,
        variant: "destructive"
      });
    } else {
      toast({
        title: "Welcome back!",
        description: "You've successfully signed in."
      });
      navigate('/');
    }
    setIsSubmitting(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!signUpForm.fullName || !signUpForm.email || !signUpForm.password) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    if (signUpForm.isMerchant && (!signUpForm.businessName || !signUpForm.vatNumber || !signUpForm.companyRegistrationNumber || !signUpForm.companyEmail)) {
      toast({
        title: "Error",
        description: "All business registration fields are required for merchant accounts",
        variant: "destructive"
      });
      return;
    }

    if (signUpForm.password !== signUpForm.confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords don't match",
        variant: "destructive"
      });
      return;
    }

    if (signUpForm.password.length < 6) {
      toast({
        title: "Error",
        description: "Password must be at least 6 characters",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    
    const userData = signUpForm.isMerchant ? {
      is_merchant: true,
      business_name: signUpForm.businessName,
      phone: signUpForm.phone,
      city: signUpForm.city,
      country: signUpForm.country,
      address: signUpForm.address,
      postcode: signUpForm.postcode,
      vat_number: signUpForm.vatNumber,
      company_registration_number: signUpForm.companyRegistrationNumber,
      company_email: signUpForm.companyEmail
    } : {};

    const { error } = await signUp(signUpForm.email, signUpForm.password, signUpForm.fullName, userData);
    
    if (error) {
      if (error.message.includes('User already registered')) {
        toast({
          title: "Account exists",
          description: "This email is already registered. Please sign in instead.",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Sign Up Failed",
          description: error.message,
          variant: "destructive"
        });
      }
    } else {
      toast({
        title: "Account Created!",
        description: signUpForm.isMerchant 
          ? "Your merchant account has been created. Please check your email to verify your account. Your merchant status will be reviewed shortly."
          : "Please check your email to verify your account."
      });
    }
    setIsSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-construction-stone/20 to-construction-yellow/10 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-4">
            <ArrowLeft className="h-4 w-4" />
            Back to Toutfix
          </Link>
          
          <div className="flex justify-center">
            <img 
              src={logoImage} 
              alt="Toutfix" 
              className="h-16 w-auto"
            />
          </div>
          
          <div>
            <h1 className="text-2xl font-bold text-construction-grey">Welcome to Toutfix</h1>
            <p className="text-muted-foreground">Your one-stop construction marketplace</p>
          </div>
        </div>

        {/* Auth Form */}
        <Card>
          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>
            
            <TabsContent value="signin">
              <CardHeader>
                <CardTitle>Sign In</CardTitle>
                <CardDescription>
                  Enter your credentials to access your account
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signin-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signin-email"
                        type="email"
                        placeholder="your@email.com"
                        className="pl-9"
                        value={signInForm.email}
                        onChange={(e) => setSignInForm({ ...signInForm, email: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signin-password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signin-password"
                        type="password"
                        placeholder="••••••••"
                        className="pl-9"
                        value={signInForm.password}
                        onChange={(e) => setSignInForm({ ...signInForm, password: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Signing In..." : "Sign In"}
                  </Button>
                </form>
              </CardContent>
            </TabsContent>
            
            <TabsContent value="signup">
              <CardHeader>
                <CardTitle>Create Account</CardTitle>
                <CardDescription>
                  Join Toutfix to access exclusive construction supplies
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-name">Full Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signup-name"
                        type="text"
                        placeholder="John Smith"
                        className="pl-9"
                        value={signUpForm.fullName}
                        onChange={(e) => setSignUpForm({ ...signUpForm, fullName: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signup-email"
                        type="email"
                        placeholder="your@email.com"
                        className="pl-9"
                        value={signUpForm.email}
                        onChange={(e) => setSignUpForm({ ...signUpForm, email: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signup-password"
                        type="password"
                        placeholder="••••••••"
                        className="pl-9"
                        value={signUpForm.password}
                        onChange={(e) => setSignUpForm({ ...signUpForm, password: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="confirm-password"
                        type="password"
                        placeholder="••••••••"
                        className="pl-9"
                        value={signUpForm.confirmPassword}
                        onChange={(e) => setSignUpForm({ ...signUpForm, confirmPassword: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  
                  {/* Merchant Registration Option */}
                  <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="is-merchant"
                        checked={signUpForm.isMerchant}
                        onChange={(e) => setSignUpForm({ ...signUpForm, isMerchant: e.target.checked })}
                        className="rounded border-gray-300"
                      />
                      <Label htmlFor="is-merchant" className="font-medium">
                        Register as a Business/Merchant
                      </Label>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Check this box if you want to sell products on Toutfix
                    </p>
                    
                    {signUpForm.isMerchant && (
                      <div className="space-y-4 pt-4 border-t">
                        <div className="space-y-2">
                          <Label htmlFor="business-name">Business Name *</Label>
                          <Input
                            id="business-name"
                            value={signUpForm.businessName}
                            onChange={(e) => setSignUpForm({ ...signUpForm, businessName: e.target.value })}
                            placeholder="Your business name"
                            required={signUpForm.isMerchant}
                          />
                        </div>

                        {/* Business Registration Details */}
                        <div className="space-y-4 pt-4 border-t">
                          <h4 className="font-medium text-sm">Business Registration Details</h4>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="vat-number">VAT Number *</Label>
                              <Input
                                id="vat-number"
                                value={signUpForm.vatNumber}
                                onChange={(e) => setSignUpForm({ ...signUpForm, vatNumber: e.target.value })}
                                placeholder="GB123456789"
                                required={signUpForm.isMerchant}
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor="company-reg-number">Company Registration Number *</Label>
                              <Input
                                id="company-reg-number"
                                value={signUpForm.companyRegistrationNumber}
                                onChange={(e) => setSignUpForm({ ...signUpForm, companyRegistrationNumber: e.target.value })}
                                placeholder="12345678"
                                required={signUpForm.isMerchant}
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="company-email">Company Email Address *</Label>
                            <Input
                              id="company-email"
                              type="email"
                              value={signUpForm.companyEmail}
                              onChange={(e) => setSignUpForm({ ...signUpForm, companyEmail: e.target.value })}
                              placeholder="info@yourcompany.com"
                              required={signUpForm.isMerchant}
                            />
                          </div>
                        </div>
                        
                        <div className="space-y-2 pt-4 border-t">
                          <Label htmlFor="phone">Phone Number</Label>
                          <Input
                            id="phone"
                            type="tel"
                            value={signUpForm.phone}
                            onChange={(e) => setSignUpForm({ ...signUpForm, phone: e.target.value })}
                            placeholder="+44 7xxx xxx xxx"
                          />
                        </div>

                        <div className="space-y-4 pt-4 border-t">
                          <h4 className="font-medium text-sm">Click & Collect Location</h4>
                          <p className="text-xs text-muted-foreground">
                            Provide your business location for customer collections
                          </p>
                          
                          <div className="space-y-2">
                            <Label htmlFor="address">Street Address</Label>
                            <Input
                              id="address"
                              value={signUpForm.address}
                              onChange={(e) => setSignUpForm({ ...signUpForm, address: e.target.value })}
                              placeholder="123 High Street"
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="city">City</Label>
                              <Input
                                id="city"
                                value={signUpForm.city}
                                onChange={(e) => setSignUpForm({ ...signUpForm, city: e.target.value })}
                                placeholder="London"
                              />
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="postcode">Postcode</Label>
                              <Input
                                id="postcode"
                                value={signUpForm.postcode}
                                onChange={(e) => setSignUpForm({ ...signUpForm, postcode: e.target.value })}
                                placeholder="SW1A 1AA"
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="country">Country</Label>
                            <Input
                              id="country"
                              value={signUpForm.country}
                              onChange={(e) => setSignUpForm({ ...signUpForm, country: e.target.value })}
                              placeholder="United Kingdom"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Creating Account..." : "Create Account"}
                  </Button>
                </form>
              </CardContent>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
}