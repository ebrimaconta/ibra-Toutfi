import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, Eye, Star } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import placeholderImage from '@/assets/product-placeholder.jpg';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  stock_quantity: number;
  categories?: {
    name: string;
  };
}

interface ProductCardProps {
  product: Product;
  onViewDetails?: (product: Product) => void;
}

export const ProductCard = ({ product, onViewDetails }: ProductCardProps) => {
  const { addItem } = useCart();
  const { toast } = useToast();

  const { data: avgRating } = useQuery({
    queryKey: ['productRating', product.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reviews')
        .select('rating')
        .eq('product_id', product.id);

      if (error || !data || data.length === 0) return null;
      
      const sum = data.reduce((acc, r) => acc + r.rating, 0);
      return {
        average: sum / data.length,
        count: data.length,
      };
    },
  });

  const handleAddToCart = () => {
    if (product.stock_quantity <= 0) {
      toast({
        title: "Out of Stock",
        description: "This product is currently out of stock.",
        variant: "destructive",
      });
      return;
    }

    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image_url: product.image_url || placeholderImage,
    });

    toast({
      title: "Added to Cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  const handleViewDetails = () => {
    if (onViewDetails) {
      onViewDetails(product);
    }
  };

  return (
    <Card className="group overflow-hidden transition-all duration-200 hover:shadow-lg h-full flex flex-col">
      <div className="relative aspect-square overflow-hidden">
        <img
          src={product.image_url || placeholderImage}
          alt={product.name}
          className="h-full w-full object-cover transition-all duration-200 group-hover:scale-105"
        />
        {product.stock_quantity <= 0 && (
          <Badge 
            variant="destructive" 
            className="absolute top-2 left-2 text-xs md:text-sm"
          >
            Out of Stock
          </Badge>
        )}
        {product.categories && (
          <Badge 
            variant="secondary" 
            className="absolute top-2 right-2 text-xs md:text-sm"
          >
            {product.categories.name}
          </Badge>
        )}
      </div>
      
      <CardContent className="p-3 md:p-4 flex-1">
        <h3 className="font-semibold text-base md:text-lg line-clamp-2 mb-2">{product.name}</h3>
        <p className="text-muted-foreground text-xs md:text-sm line-clamp-2 mb-3">{product.description}</p>
        
        {avgRating && (
          <div className="flex items-center gap-1 mb-2">
            <Star className="h-3 w-3 md:h-4 md:w-4 fill-yellow-400 text-yellow-400" />
            <span className="font-medium text-sm">{avgRating.average.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">({avgRating.count})</span>
          </div>
        )}
        
        <div className="flex items-center justify-between">
          <span className="text-xl md:text-2xl font-bold text-primary">£{product.price}</span>
          {product.stock_quantity > 0 && product.stock_quantity <= 5 && (
            <Badge variant="outline" className="text-xs">
              Only {product.stock_quantity} left
            </Badge>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="p-3 md:p-4 pt-0 gap-2 flex flex-col sm:flex-row">
        <Button 
          variant="outline" 
          size="default"
          className="w-full sm:flex-1 h-10 md:h-9 touch-manipulation"
          onClick={handleViewDetails}
        >
          <Eye className="w-4 h-4 mr-2" />
          View
        </Button>
        <Button 
          size="default"
          className="w-full sm:flex-1 h-10 md:h-9 touch-manipulation"
          onClick={handleAddToCart}
          disabled={product.stock_quantity <= 0}
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          Add to Cart
        </Button>
      </CardFooter>
    </Card>
  );
};