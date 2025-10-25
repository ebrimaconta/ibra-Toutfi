import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, ArrowLeft } from 'lucide-react';

const OrderConfirmation = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: async () => {
      if (!id) throw new Error('Order ID is required');
      
      // Get access token for guest orders
      const accessToken = localStorage.getItem(`order_token_${id}`);
      
      // Build query with access token filter for guest orders
      let query = supabase
        .from('orders')
        .select(`
          *,
          delivery_options(name, type, price),
          order_items(
            *,
            products(name, price, image_url)
          )
        `)
        .eq('id', id);
      
      // Add access token filter for guest orders
      if (accessToken) {
        query = query.eq('access_token', accessToken);
      }
      
      const { data, error } = await query.single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/2" />
            <div className="h-64 bg-muted rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-muted-foreground mb-4">Order not found</p>
          <Button onClick={() => navigate('/')}>Back to Shop</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/')}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Continue Shopping
        </Button>

        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl">Order Confirmed!</CardTitle>
            <CardDescription>
              Thank you for your order. We'll send you a WhatsApp confirmation shortly.
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Order Details */}
            <div className="space-y-2">
              <h3 className="font-semibold">Order Details</h3>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>Order ID: {order.id}</p>
                <p>Date: {new Date(order.created_at).toLocaleDateString()}</p>
                <p>Status: <Badge variant="outline">{order.status}</Badge></p>
              </div>
            </div>

            {/* Customer Information */}
            <div className="space-y-2">
              <h3 className="font-semibold">Customer Information</h3>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>Name: {order.customer_name}</p>
                <p>Email: {order.customer_email}</p>
                <p>Phone: {order.customer_phone}</p>
                {order.customer_whatsapp && (
                  <p>WhatsApp: {order.customer_whatsapp}</p>
                )}
              </div>
            </div>

            {/* Delivery Information */}
            <div className="space-y-2">
              <h3 className="font-semibold">Delivery Information</h3>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>Method: {order.delivery_options?.name}</p>
                {order.delivery_address && (
                  <p>Address: {order.delivery_address}</p>
                )}
                <p>Fee: {order.delivery_fee === 0 ? 'FREE' : `£${order.delivery_fee}`}</p>
              </div>
            </div>

            {/* Order Items */}
            <div className="space-y-2">
              <h3 className="font-semibold">Order Items</h3>
              <div className="space-y-2">
                {order.order_items?.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between py-2 border-b">
                    <div className="flex items-center space-x-3">
                      <img
                        src={item.products?.image_url || '/placeholder.svg'}
                        alt={item.products?.name}
                        className="w-12 h-12 rounded object-cover"
                      />
                      <div>
                        <p className="font-medium">{item.products?.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Qty: {item.quantity} × £{item.unit_price}
                        </p>
                      </div>
                    </div>
                    <p className="font-semibold">£{item.total_price}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Total */}
            <div className="space-y-2 pt-4 border-t">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>£{order.subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery:</span>
                <span>{order.delivery_fee === 0 ? 'FREE' : `£${order.delivery_fee}`}</span>
              </div>
              <div className="flex justify-between text-lg font-semibold">
                <span>Total:</span>
                <span>£{order.total}</span>
              </div>
            </div>

            {order.notes && (
              <div className="space-y-2">
                <h3 className="font-semibold">Order Notes</h3>
                <p className="text-sm text-muted-foreground">{order.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OrderConfirmation;