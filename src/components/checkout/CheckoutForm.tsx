import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useCart } from '@/hooks/useCart';
import { useToast } from '@/hooks/use-toast';
import { Store, Truck, MapPin, Clock } from 'lucide-react';
import { z } from 'zod';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { StripePayment } from './StripePayment';

const stripePromise = loadStripe('pk_test_51QWGbYLUqNXE2rNQBSy2mYXxZmZ5zVXJCxMZc7HYx0XJLmV8Z9Q1tJH7W2Z6nZ0Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1Z2Z3Z4Z5Z6Z7Z8Z9Z0Z1');

// Input validation schema for security
const checkoutSchema = z.object({
  customerName: z.string().trim().min(1, "Name is required").max(100, "Name too long"),
  customerEmail: z.string().trim().email("Invalid email").max(255, "Email too long"),
  customerPhone: z.string().trim().min(1, "Phone is required").max(20, "Phone too long"),
  customerWhatsapp: z.string().trim().max(20, "WhatsApp too long").optional(),
  deliveryAddress: z.string().trim().max(500, "Address too long").optional(),
  notes: z.string().trim().max(1000, "Notes too long").optional(),
});

interface DeliveryOption {
  id: string;
  type: 'collection' | 'delivery';
  name: string;
  price: number;
  description: string;
}

interface CheckoutFormProps {
  onOrderComplete: (orderId: string) => void;
}

export const CheckoutForm = ({ onOrderComplete }: CheckoutFormProps) => {
  const { items, totalPrice, clearCart } = useCart();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    customerWhatsapp: '',
    customerEmail: '',
    deliveryAddress: '',
    notes: '',
    deliveryOptionId: '',
  });

  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  const { data: deliveryOptions } = useQuery({
    queryKey: ['delivery-options'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('delivery_options')
        .select('*')
        .eq('is_active', true)
        .order('price');
      
      if (error) throw error;
      return data as DeliveryOption[];
    },
  });

  const createOrderMutation = useMutation({
    mutationFn: async () => {
      // Validate input data for security
      const validationResult = checkoutSchema.safeParse({
        customerName: formData.customerName,
        customerEmail: formData.customerEmail,
        customerPhone: formData.customerPhone,
        customerWhatsapp: formData.customerWhatsapp || undefined,
        deliveryAddress: formData.deliveryAddress || undefined,
        notes: formData.notes || undefined,
      });

      if (!validationResult.success) {
        throw new Error(validationResult.error.errors[0].message);
      }

      const selectedDeliveryOption = deliveryOptions?.find(
        option => option.id === formData.deliveryOptionId
      );

      if (!selectedDeliveryOption) {
        throw new Error('Please select a delivery option');
      }

      const subtotal = totalPrice;
      const deliveryFee = selectedDeliveryOption.price;
      const total = subtotal + deliveryFee;

      // Get current user (if authenticated)
      const { data: { user } } = await supabase.auth.getUser();

      // Generate access token for guest orders
      const accessToken = !user ? crypto.randomUUID() : null;

      // Create order with user_id for authenticated users
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user?.id || null,
          access_token: accessToken,
          customer_name: validationResult.data.customerName,
          customer_phone: validationResult.data.customerPhone,
          customer_whatsapp: validationResult.data.customerWhatsapp || null,
          customer_email: validationResult.data.customerEmail,
          delivery_option_id: formData.deliveryOptionId,
          delivery_address: selectedDeliveryOption.type === 'delivery' ? validationResult.data.deliveryAddress : null,
          subtotal,
          delivery_fee: deliveryFee,
          total,
          notes: validationResult.data.notes || null,
          status: 'pending',
          payment_status: 'pending',
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // Store access token for guest orders
      if (accessToken && order.id) {
        localStorage.setItem(`order_token_${order.id}`, accessToken);
      }

      // Create order items
      const orderItems = items.map(item => ({
        order_id: order.id,
        product_id: item.id,
        quantity: item.quantity,
        unit_price: item.price,
        total_price: item.price * item.quantity,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      return order;
    },
    onSuccess: async (order) => {
      setOrderId(order.id);
      
      // Create payment intent
      const { data, error } = await supabase.functions.invoke('create-payment-intent', {
        body: {
          amount: order.total,
          currency: 'gbp',
          metadata: {
            order_id: order.id,
          },
        },
      });

      if (error || !data?.clientSecret) {
        toast({
          title: "Payment Setup Failed",
          description: "Unable to setup payment. Please try again.",
          variant: "destructive",
        });
        return;
      }

      setClientSecret(data.clientSecret);
      setShowPayment(true);
    },
    onError: (error) => {
      toast({
        title: "Order Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handlePaymentSuccess = async (paymentIntentId: string) => {
    if (!orderId) return;

    // Update order with payment info
    const { error } = await supabase
      .from('orders')
      .update({
        payment_id: paymentIntentId,
        payment_status: 'completed',
      })
      .eq('id', orderId);

    if (error) {
      toast({
        title: "Error",
        description: "Payment successful but order update failed",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Payment Successful!",
      description: "Your order has been confirmed. You will receive a WhatsApp confirmation soon.",
    });
    clearCart();
    onOrderComplete(orderId);
  };

  const handlePaymentError = (error: string) => {
    toast({
      title: "Payment Failed",
      description: error,
      variant: "destructive",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.customerName || !formData.customerPhone || !formData.customerEmail || !formData.deliveryOptionId) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const selectedOption = deliveryOptions?.find(option => option.id === formData.deliveryOptionId);
    if (selectedOption?.type === 'delivery' && !formData.deliveryAddress) {
      toast({
        title: "Missing Delivery Address",
        description: "Please provide a delivery address.",
        variant: "destructive",
      });
      return;
    }

    createOrderMutation.mutate();
  };

  const selectedDeliveryOption = deliveryOptions?.find(
    option => option.id === formData.deliveryOptionId
  );

  const finalTotal = totalPrice + (selectedDeliveryOption?.price || 0);

  if (items.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Your cart is empty</p>
      </div>
    );
  }

  // Show payment form after order is created
  if (showPayment && clientSecret) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Complete Payment</CardTitle>
            <CardDescription>Total: £{finalTotal.toFixed(2)}</CardDescription>
          </CardHeader>
          <CardContent>
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <StripePayment 
                amount={finalTotal}
                onPaymentSuccess={handlePaymentSuccess}
                onPaymentError={handlePaymentError}
              />
            </Elements>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Checkout</CardTitle>
          <CardDescription>Complete your order details</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Customer Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Customer Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="customerName">Full Name *</Label>
                  <Input
                    id="customerName"
                    value={formData.customerName}
                    onChange={(e) => setFormData(prev => ({ ...prev, customerName: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerEmail">Email *</Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    value={formData.customerEmail}
                    onChange={(e) => setFormData(prev => ({ ...prev, customerEmail: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerPhone">Phone Number *</Label>
                  <Input
                    id="customerPhone"
                    type="tel"
                    value={formData.customerPhone}
                    onChange={(e) => setFormData(prev => ({ ...prev, customerPhone: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerWhatsapp">WhatsApp (Optional)</Label>
                  <Input
                    id="customerWhatsapp"
                    type="tel"
                    value={formData.customerWhatsapp}
                    onChange={(e) => setFormData(prev => ({ ...prev, customerWhatsapp: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Delivery Options */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Delivery Options</h3>
              <RadioGroup
                value={formData.deliveryOptionId}
                onValueChange={(value) => setFormData(prev => ({ ...prev, deliveryOptionId: value }))}
              >
                {deliveryOptions?.map((option) => (
                  <div 
                    key={option.id} 
                    className={`relative p-4 border-2 rounded-lg transition-all cursor-pointer hover:border-primary/50 ${
                      formData.deliveryOptionId === option.id ? 'border-primary bg-primary/5' : 'border-border'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <RadioGroupItem value={option.id} id={option.id} className="mt-1" />
                      <div className="flex-1">
                        <Label htmlFor={option.id} className="cursor-pointer">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3">
                              <div className={`mt-1 p-2 rounded-lg ${
                                option.type === 'collection' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                              }`}>
                                {option.type === 'collection' ? <Store className="w-5 h-5" /> : <Truck className="w-5 h-5" />}
                              </div>
                              <div>
                                <p className="font-semibold text-base">{option.name}</p>
                                <p className="text-sm text-muted-foreground mt-1">{option.description}</p>
                                {option.type === 'delivery' && (
                                  <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                                    <Clock className="w-3 h-3" />
                                    <span>Estimated delivery: 3-5 working days</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-lg">
                                {option.price === 0 ? (
                                  <span className="text-green-600">FREE</span>
                                ) : (
                                  `£${option.price}`
                                )}
                              </p>
                            </div>
                          </div>
                        </Label>
                      </div>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>

            {/* Store Pickup Information */}
            {selectedDeliveryOption?.type === 'collection' && (
              <Alert>
                <MapPin className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-2">
                    <p className="font-semibold">Pickup Location:</p>
                    <p className="text-sm">
                      Toutfix UK Store<br />
                      123 High Street<br />
                      London, SW1A 1AA<br />
                      United Kingdom
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      <strong>Opening Hours:</strong><br />
                      Monday - Friday: 9:00 AM - 6:00 PM<br />
                      Saturday: 10:00 AM - 4:00 PM<br />
                      Sunday: Closed
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      We'll send you a confirmation when your order is ready for collection.
                    </p>
                  </div>
                </AlertDescription>
              </Alert>
            )}

            {/* Delivery Address */}
            {selectedDeliveryOption?.type === 'delivery' && (
              <div className="space-y-2">
                <Label htmlFor="deliveryAddress">Delivery Address *</Label>
                <Textarea
                  id="deliveryAddress"
                  value={formData.deliveryAddress}
                  onChange={(e) => setFormData(prev => ({ ...prev, deliveryAddress: e.target.value }))}
                  placeholder="Please provide your full delivery address"
                  required
                />
              </div>
            )}

            {/* Order Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Order Notes (Optional)</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Any special instructions or notes"
              />
            </div>

            <Separator />

            {/* Order Summary */}
            <div className="space-y-2">
              <h3 className="text-lg font-medium">Order Summary</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>£{totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery:</span>
                  <span>{selectedDeliveryOption?.price === 0 ? 'FREE' : `£${selectedDeliveryOption?.price || 0}`}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total:</span>
                  <span>£{finalTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              size="lg"
              disabled={createOrderMutation.isPending}
            >
              {createOrderMutation.isPending ? 'Creating Order...' : 'Continue to Payment'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};