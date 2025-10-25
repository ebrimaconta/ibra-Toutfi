import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { SlidersHorizontal, MapPin, Package } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface ProductFiltersProps {
  onPriceRangeChange: (min: number, max: number) => void;
  minPrice: number;
  maxPrice: number;
  onLocationChange?: (location: string | null) => void;
  onAvailabilityChange?: (availability: string | null) => void;
  selectedLocation?: string | null;
  selectedAvailability?: string | null;
}

export const ProductFilters = ({ 
  onPriceRangeChange, 
  minPrice, 
  maxPrice,
  onLocationChange,
  onAvailabilityChange,
  selectedLocation,
  selectedAvailability
}: ProductFiltersProps) => {
  const [priceRange, setPriceRange] = useState([minPrice, maxPrice]);

  // Fetch merchant locations
  const { data: locations } = useQuery({
    queryKey: ['merchant-locations'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('business_name, city, country')
        .eq('is_merchant', true)
        .eq('merchant_approved', true)
        .not('city', 'is', null);
      
      if (error) throw error;
      
      // Extract unique locations
      const uniqueLocations = Array.from(
        new Set(data.map(m => `${m.city}, ${m.country}`))
      );
      return uniqueLocations;
    },
  });

  const handlePriceChange = (values: number[]) => {
    setPriceRange(values);
    onPriceRangeChange(values[0], values[1]);
  };

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Price Range */}
      <div>
        <Label className="mb-3 block font-semibold">Price Range</Label>
        <Slider
          min={0}
          max={1000}
          step={10}
          value={priceRange}
          onValueChange={handlePriceChange}
          className="mb-2"
        />
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>£{priceRange[0]}</span>
          <span>£{priceRange[1]}</span>
        </div>
      </div>

      {/* Availability */}
      {onAvailabilityChange && (
        <div>
          <Label className="mb-3 block font-semibold flex items-center gap-2">
            <Package className="h-4 w-4" />
            Availability
          </Label>
          <RadioGroup value={selectedAvailability || 'all'} onValueChange={(value) => onAvailabilityChange(value === 'all' ? null : value)}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="all" id="avail-all" />
              <Label htmlFor="avail-all" className="cursor-pointer">All Options</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="delivery" id="avail-delivery" />
              <Label htmlFor="avail-delivery" className="cursor-pointer">Delivery</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="collect" id="avail-collect" />
              <Label htmlFor="avail-collect" className="cursor-pointer">Click & Collect</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="both" id="avail-both" />
              <Label htmlFor="avail-both" className="cursor-pointer">Both</Label>
            </div>
          </RadioGroup>
        </div>
      )}

      {/* Location */}
      {onLocationChange && locations && locations.length > 0 && (
        <div>
          <Label className="mb-3 block font-semibold flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Click & Collect Locations
          </Label>
          <RadioGroup value={selectedLocation || 'all'} onValueChange={(value) => onLocationChange(value === 'all' ? null : value)}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="all" id="loc-all" />
              <Label htmlFor="loc-all" className="cursor-pointer">All Locations</Label>
            </div>
            {locations.slice(0, 10).map((location, index) => (
              <div key={index} className="flex items-center space-x-2">
                <RadioGroupItem value={location} id={`loc-${index}`} />
                <Label htmlFor={`loc-${index}`} className="cursor-pointer">{location}</Label>
              </div>
            ))}
          </RadioGroup>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Filters */}
      <div className="hidden lg:block bg-card border rounded-lg p-6">
        <h3 className="font-semibold mb-6 text-lg">Filters</h3>
        <FilterContent />
      </div>

      {/* Mobile Filters */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="sm" className="lg:hidden">
            <SlidersHorizontal className="h-4 w-4 mr-2" />
            Filters
          </Button>
        </SheetTrigger>
        <SheetContent side="right" className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
          </SheetHeader>
          <div className="mt-6">
            <FilterContent />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
};
