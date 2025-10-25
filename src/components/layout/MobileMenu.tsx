import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Menu, Package, Wrench, Droplet, Zap, PaintBucket, Trees, Lock, HardHat } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

interface Category {
  id: string;
  name: string;
  parent_id: string | null;
}

interface MobileMenuProps {
  onCategorySelect: (categoryId: string | null) => void;
  selectedCategory: string | null;
}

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
  return <Icon className="h-5 w-5" />;
};

export const MobileMenu = ({ onCategorySelect, selectedCategory }: MobileMenuProps) => {
  const [open, setOpen] = useState(false);
  
  const { data: categories } = useQuery({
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

  const mainCategories = categories?.filter(cat => cat.parent_id === null) || [];
  const subCategories = categories?.filter(cat => cat.parent_id !== null) || [];

  const handleCategoryClick = (categoryId: string | null) => {
    onCategorySelect(categoryId);
    setOpen(false); // Auto-close menu
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] sm:w-[400px]">
        <SheetHeader>
          <SheetTitle>Categories</SheetTitle>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-100px)] mt-6">
          <div className="space-y-2">
            <Button
              variant={selectedCategory === null ? "default" : "ghost"}
              className="w-full justify-start text-left h-auto py-3 touch-manipulation"
              onClick={() => handleCategoryClick(null)}
            >
              <Package className="h-5 w-5 mr-3" />
              <span className="font-medium">All Products</span>
            </Button>
            
            <Separator className="my-4" />
            
            {mainCategories.map((mainCategory) => {
              const subs = subCategories.filter(sub => sub.parent_id === mainCategory.id);
              const isMainSelected = selectedCategory === mainCategory.id;
              const hasSelectedSub = subs.some(sub => sub.id === selectedCategory);
              
              return (
                <div key={mainCategory.id} className="space-y-1">
                  <Button
                    variant={isMainSelected || hasSelectedSub ? "default" : "ghost"}
                    className="w-full justify-start text-left h-auto py-3 touch-manipulation"
                    onClick={() => handleCategoryClick(mainCategory.id)}
                  >
                    <span className="mr-3">{getCategoryIcon(mainCategory.name)}</span>
                    <span className="font-medium">{mainCategory.name}</span>
                  </Button>
                  
                  {subs.length > 0 && (
                    <div className="ml-8 space-y-1 mt-1">
                      {subs.map((subCategory) => (
                        <Button
                          key={subCategory.id}
                          variant={selectedCategory === subCategory.id ? "secondary" : "ghost"}
                          className="w-full justify-start text-left text-sm py-2 touch-manipulation"
                          onClick={() => handleCategoryClick(subCategory.id)}
                        >
                          {subCategory.name}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};
