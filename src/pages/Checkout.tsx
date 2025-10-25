import { useNavigate } from 'react-router-dom';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

const Checkout = () => {
  const navigate = useNavigate();

  const handleOrderComplete = (orderId: string) => {
    navigate(`/order-confirmation/${orderId}`);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Button 
        variant="ghost" 
        onClick={() => navigate('/')}
        className="mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Shop
      </Button>

      <CheckoutForm onOrderComplete={handleOrderComplete} />
    </div>
  );
};

export default Checkout;