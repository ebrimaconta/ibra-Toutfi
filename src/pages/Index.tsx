import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { ProductGrid } from '@/components/products/ProductGrid';
import { CategoryFilter } from '@/components/products/CategoryFilter';
import { ProductFilters } from '@/components/products/ProductFilters';
import { CartSidebar } from '@/components/cart/CartSidebar';
import { DummyProducts } from '@/components/products/DummyProducts';
import { HeroCarousel } from '@/components/home/HeroCarousel';
import { ScrollToTop } from '@/components/ui/scroll-to-top';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ShoppingCart, Minus, Plus, Search } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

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

const Index = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(1000);
  
  const { addItem } = useCart();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleProductSelect = (product: Product) => {
    setSelectedProduct(product);
    setQuantity(1);
  };

  const handleAddToCart = () => {
    if (!selectedProduct) return;

    if (selectedProduct.stock_quantity <= 0) {
      toast({
        title: "Out of Stock",
        description: "This product is currently out of stock.",
        variant: "destructive",
      });
      return;
    }

    for (let i = 0; i < quantity; i++) {
      addItem({
        id: selectedProduct.id,
        name: selectedProduct.name,
        price: selectedProduct.price,
        image_url: selectedProduct.image_url || '/placeholder.svg',
      });
    }

    toast({
      title: "Added to Cart",
      description: `${quantity} x ${selectedProduct.name} added to your cart.`,
    });

    setSelectedProduct(null);
  };

  const handleViewProduct = (product: Product) => {
    navigate(`/product/${product.id}`);
  };

  const handleCheckout = () => {
    navigate('/checkout');
  };

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Header 
        onCartClick={() => setCartOpen(true)}
        onSearchChange={setSearchQuery}
        searchQuery={searchQuery}
        onCategorySelect={setSelectedCategory}
        selectedCategory={selectedCategory}
      />
      
      <main>
        {/* Category Filter Section - Now ABOVE Hero */}
        <section className="sticky top-[64px] z-40 bg-background border-b shadow-sm">
          <CategoryFilter 
            selectedCategory={selectedCategory}
            onCategorySelect={setSelectedCategory}
          />
        </section>

        {/* Hero Carousel - Now BELOW Categories */}
        <section className="border-b">
          <div className="container mx-auto px-4 py-6">
            <HeroCarousel />
          </div>
        </section>

        {/* Mobile Search */}
        <section className="sm:hidden border-b bg-background">
          <div className="container mx-auto px-4 py-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search products..."
                className="pl-10 h-12 text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </section>
        
        {/* Products Section */}
        <section className="section-alternate products-section">
          <div className="container mx-auto px-4 py-8">
            <DummyProducts />
            
            <div className="flex gap-6">
              <aside className="hidden lg:block w-64 flex-shrink-0">
                <ProductFilters 
                  onPriceRangeChange={(min, max) => {
                    setMinPrice(min);
                    setMaxPrice(max);
                  }}
                  minPrice={minPrice}
                  maxPrice={maxPrice}
                />
              </aside>
              
              <div className="flex-1">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl md:text-2xl font-bold">All Products</h2>
                  {/* Mobile filters only */}
                  <div className="lg:hidden">
                    <ProductFilters 
                      onPriceRangeChange={(min, max) => {
                        setMinPrice(min);
                        setMaxPrice(max);
                      }}
                      minPrice={minPrice}
                      maxPrice={maxPrice}
                    />
                  </div>
                </div>
                
                <ProductGrid 
                  searchQuery={searchQuery || undefined}
                  categoryId={selectedCategory || undefined}
                  minPrice={minPrice}
                  maxPrice={maxPrice}
                />
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="bg-background border-t">
          <div className="container mx-auto px-4 py-16">
            <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="h-8 w-8 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">1. Browse Products</h3>
                <p className="text-muted-foreground">
                  Search through our extensive catalog of construction materials and tools
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <ShoppingCart className="h-8 w-8 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">2. Add to Cart</h3>
                <p className="text-muted-foreground">
                  Select the products you need and add them to your shopping cart
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Badge className="h-8 w-8 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">3. Checkout</h3>
                <p className="text-muted-foreground">
                  Complete your order with delivery or collection options
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <CartSidebar 
        open={cartOpen}
        onOpenChange={setCartOpen}
        onCheckout={handleCheckout}
      />

      <BottomNav 
        onCategoriesClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onCartClick={() => setCartOpen(true)}
      />

      <ScrollToTop />

      {/* Product Quick View Dialog */}
      <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
        <DialogContent className="max-w-2xl">
          {selectedProduct && (
            <>
              <DialogHeader>
                <DialogTitle className="break-words pr-8">{selectedProduct.name}</DialogTitle>
              </DialogHeader>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="aspect-square overflow-hidden rounded-lg">
                  <img
                    src={selectedProduct.image_url || '/placeholder.svg'}
                    alt={selectedProduct.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                
                <div className="space-y-4">
                  {selectedProduct.categories && (
                    <Badge variant="secondary">
                      {selectedProduct.categories.name}
                    </Badge>
                  )}
                  
                  <div>
                    <p className="text-2xl font-bold text-primary">£{selectedProduct.price}</p>
                    <p className="text-muted-foreground mt-2 break-words whitespace-pre-wrap">{selectedProduct.description}</p>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Stock:</span>
                    {selectedProduct.stock_quantity > 0 ? (
                      <Badge variant="outline" className="text-green-600">
                        {selectedProduct.stock_quantity} available
                      </Badge>
                    ) : (
                      <Badge variant="destructive">Out of Stock</Badge>
                    )}
                  </div>
                  
                  {selectedProduct.stock_quantity > 0 && (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Quantity:</span>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            disabled={quantity <= 1}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-12 text-center">{quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setQuantity(Math.min(selectedProduct.stock_quantity, quantity + 1))}
                            disabled={quantity >= selectedProduct.stock_quantity}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Button onClick={handleAddToCart} className="w-full">
                          <ShoppingCart className="w-4 h-4 mr-2" />
                          Add to Cart - £{(selectedProduct.price * quantity).toFixed(2)}
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => handleViewProduct(selectedProduct)}
                          className="w-full"
                        >
                          View Full Details
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Index;
