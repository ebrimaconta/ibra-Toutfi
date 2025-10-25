import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { ProductCard } from '@/components/products/ProductCard';
import { ProductFilters } from '@/components/products/ProductFilters';
import { CartSidebar } from '@/components/cart/CartSidebar';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  description: string | null;
  parent_id: string | null;
}

const Category = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(1000);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [selectedAvailability, setSelectedAvailability] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);

  // Fetch category details
  const { data: category, isLoading: categoryLoading } = useQuery({
    queryKey: ['category', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data as Category;
    },
    enabled: !!id,
  });

  // Fetch subcategories
  const { data: subcategories } = useQuery({
    queryKey: ['subcategories', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('parent_id', id)
        .eq('is_active', true);
      
      if (error) throw error;
      return data as Category[];
    },
    enabled: !!id,
  });

  // Fetch products
  const { data: products, isLoading: productsLoading } = useQuery({
    queryKey: ['category-products', id, selectedSubcategory, minPrice, maxPrice, searchQuery],
    queryFn: async () => {
      let query = supabase
        .from('products')
        .select('*, categories(name)')
        .eq('is_active', true)
        .gte('price', minPrice)
        .lte('price', maxPrice);

      if (selectedSubcategory) {
        query = query.eq('category_id', selectedSubcategory);
      } else {
        query = query.eq('category_id', id);
      }

      if (searchQuery) {
        query = query.ilike('name', `%${searchQuery}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (categoryLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header 
          onCartClick={() => setCartOpen(true)}
          onSearchChange={setSearchQuery}
          searchQuery={searchQuery}
          onCategorySelect={() => {}}
          selectedCategory={null}
        />
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-12 w-64 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-80" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Header 
        onCartClick={() => setCartOpen(true)}
        onSearchChange={setSearchQuery}
        searchQuery={searchQuery}
        onCategorySelect={() => {}}
        selectedCategory={id || null}
      />

      <main className="container mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/')}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>
        </div>

        {/* Category Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{category?.name}</h1>
          {category?.description && (
            <p className="text-muted-foreground">{category.description}</p>
          )}
        </div>

        {/* Subcategories */}
        {subcategories && subcategories.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Shop by Subcategory</h2>
            <div className="flex flex-wrap gap-2">
              <Badge
                variant={selectedSubcategory === null ? 'default' : 'outline'}
                className="cursor-pointer px-4 py-2"
                onClick={() => setSelectedSubcategory(null)}
              >
                All Products
              </Badge>
              {subcategories.map((subcat) => (
                <Badge
                  key={subcat.id}
                  variant={selectedSubcategory === subcat.id ? 'default' : 'outline'}
                  className="cursor-pointer px-4 py-2"
                  onClick={() => setSelectedSubcategory(subcat.id)}
                >
                  {subcat.name}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Products Section */}
        <div className="flex gap-6">
          {/* Left Filters */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <ProductFilters
              onPriceRangeChange={(min, max) => {
                setMinPrice(min);
                setMaxPrice(max);
              }}
              minPrice={minPrice}
              maxPrice={maxPrice}
              onLocationChange={setSelectedLocation}
              onAvailabilityChange={setSelectedAvailability}
              selectedLocation={selectedLocation}
              selectedAvailability={selectedAvailability}
            />
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <p className="text-muted-foreground">
                {products?.length || 0} products found
              </p>
              {/* Mobile filters only */}
              <div className="lg:hidden">
                <ProductFilters
                  onPriceRangeChange={(min, max) => {
                    setMinPrice(min);
                    setMaxPrice(max);
                  }}
                  minPrice={minPrice}
                  maxPrice={maxPrice}
                  onLocationChange={setSelectedLocation}
                  onAvailabilityChange={setSelectedAvailability}
                  selectedLocation={selectedLocation}
                  selectedAvailability={selectedAvailability}
                />
              </div>
            </div>

            {productsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <Skeleton key={i} className="h-80" />
                ))}
              </div>
            ) : products && products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No products found in this category.</p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => navigate('/')}
                >
                  Browse All Products
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>

      <CartSidebar 
        open={cartOpen}
        onOpenChange={setCartOpen}
        onCheckout={handleCheckout}
      />

      <BottomNav 
        onCategoriesClick={() => navigate('/')}
        onCartClick={() => setCartOpen(true)}
      />
    </div>
  );
};

export default Category;
