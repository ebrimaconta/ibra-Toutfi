import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Package, Wrench, Droplet, Zap, PaintBucket, Trees, Lock, HardHat, ChevronDown } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  parent_id: string | null;
}

interface CategoryFilterProps {
  selectedCategory: string | null;
  onCategorySelect: (categoryId: string | null) => void;
}

export const CategoryFilter = ({ selectedCategory, onCategorySelect }: CategoryFilterProps) => {
  const navigate = useNavigate();
  const [openDropdown, setOpenDropdown] = React.useState<string | null>(null);
  
  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('parent_id, name');
      
      if (error) throw error;
      return data as Category[];
    },
  });

  const handleCategoryClick = (categoryId: string) => {
    navigate(`/category/${categoryId}`);
  };
  const mainCategories = categories?.filter(cat => cat.parent_id === null) || [];
  const subCategories = categories?.filter(cat => cat.parent_id !== null) || [];

  // Category icons mapping
  const getCategoryIcon = (categoryName: string) => {
    const iconMap: Record<string, any> = {
      'Building Materials': HardHat,
      'Bathrooms & Kitchens': Package,
      'Tools & Equipment': Wrench,
      'Plumbing & Heating': Droplet,
      'Electrical & Lighting': Zap,
      'Paint, Decorating & Interiors': PaintBucket,
      'Outdoor & Garden': Trees,
      'Hardware & Fixings': Lock,
    };
    const Icon = iconMap[categoryName] || Package;
    return <Icon className="h-8 w-8 mb-3" />;
  };

  if (isLoading) {
    return <div className="h-32 animate-pulse bg-muted rounded" />;
  }

  return (
    <div className="bg-background/95 backdrop-blur-sm hidden md:block">
      <div className="container mx-auto px-4 py-4">
        {/* Main Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 mb-4">
          {mainCategories.map((mainCategory) => {
            const subs = subCategories.filter(sub => sub.parent_id === mainCategory.id);
            const isMainCategorySelected = selectedCategory === mainCategory.id;
            const hasSelectedSubcategory = subs.some(sub => sub.id === selectedCategory);
            const isActive = isMainCategorySelected || hasSelectedSubcategory;
            
            return (
              <div 
                key={mainCategory.id} 
                className="group relative"
                onMouseEnter={() => setOpenDropdown(mainCategory.id)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <button
                  onClick={() => handleCategoryClick(mainCategory.id)}
                  className={`w-full aspect-square rounded-xl border-2 transition-all duration-300 hover:scale-105 hover:shadow-xl touch-manipulation ${
                    isActive 
                      ? 'border-primary bg-gradient-to-br from-primary/10 to-primary/5 shadow-lg shadow-primary/20' 
                      : 'border-border bg-gradient-to-br from-card to-muted/30 hover:border-primary/50 hover:shadow-lg'
                  }`}
                >
                  <div className="flex flex-col items-center justify-center text-center h-full p-3">
                    <div className={`transition-all duration-300 mb-2 ${isActive ? 'text-primary scale-110' : 'text-muted-foreground group-hover:text-primary group-hover:scale-110'}`}>
                      {getCategoryIcon(mainCategory.name)}
                    </div>
                    <span className={`text-xs font-semibold leading-tight line-clamp-2 text-center ${isActive ? 'text-primary' : 'text-foreground'}`}>
                      {mainCategory.name}
                    </span>
                  </div>
                </button>
                
                {/* Subcategories dropdown */}
                {subs.length > 0 && (
                  <div className="mt-2">
                    <div className="w-full text-xs text-muted-foreground flex items-center justify-center gap-1">
                      View subcategories
                      <ChevronDown className={`h-3 w-3 transition-transform ${openDropdown === mainCategory.id ? 'rotate-180' : ''}`} />
                    </div>
                    <div 
                      className={`absolute top-full left-0 right-0 mt-1 bg-background border-2 border-primary/20 rounded-xl shadow-2xl z-[60] p-2 min-w-[200px] transition-all duration-300 ${
                        openDropdown === mainCategory.id ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2'
                      }`}
                    >
                      {subs.map((subCategory) => (
                        <button
                          key={subCategory.id}
                          onClick={() => {
                            navigate(`/category/${subCategory.id}`);
                            setOpenDropdown(null);
                          }}
                          className={`w-full text-left text-sm px-3 py-2 rounded hover:bg-muted transition-colors truncate ${
                            selectedCategory === subCategory.id ? 'bg-muted font-medium' : ''
                          }`}
                        >
                          {subCategory.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* All Categories Button */}
        <div className="flex justify-center">
          <button
            onClick={() => onCategorySelect(null)}
            className={`px-8 py-2.5 rounded-full font-semibold transition-all duration-300 hover:scale-105 ${
              selectedCategory === null
                ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30'
                : 'bg-muted/80 hover:bg-muted text-muted-foreground hover:shadow-md'
            }`}
          >
            View All Products
          </button>
        </div>
      </div>
    </div>
  );
};