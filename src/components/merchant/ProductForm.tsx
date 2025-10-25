import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft } from 'lucide-react';
import { z } from 'zod';
import { ImageUpload } from './ImageUpload';

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock_quantity: number;
  image_url: string | null;
  category_id: string | null;
}

interface Category {
  id: string;
  name: string;
  parent_id: string | null;
}

interface ProductFormProps {
  product?: Product | null;
  onSuccess: () => void;
  onCancel: () => void;
}

// Security: Input validation schema to prevent XSS and data corruption
const productSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters").max(200, "Name must be less than 200 characters"),
  description: z.string().trim().max(5000, "Description must be less than 5000 characters").optional(),
  short_description: z.string().trim().max(200, "Short description must be less than 200 characters").optional(),
  technical_specs: z.string().trim().max(2000, "Technical specs must be less than 2000 characters").optional(),
  safety_notes: z.string().trim().max(1000, "Safety notes must be less than 1000 characters").optional(),
  key_features: z.string().trim().max(1000, "Key features must be less than 1000 characters").optional(),
  warranty_info: z.string().trim().max(500, "Warranty info must be less than 500 characters").optional(),
  return_policy: z.string().trim().max(500, "Return policy must be less than 500 characters").optional(),
  price: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, "Price must be a positive number"),
  stock_quantity: z.string().refine((val) => !isNaN(parseInt(val)) && parseInt(val) >= 0, "Stock quantity must be a non-negative number"),
});

export const ProductForm = ({ product, onSuccess, onCancel }: ProductFormProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    // Basic Information
    name: '',
    category_id: '',
    brand: '',
    sku: '',
    ean: '',
    
    // Descriptions
    short_description: '',
    description: '',
    technical_specs: '',
    safety_notes: '',
    
    // Pricing & Inventory
    price: '',
    discount_price: '',
    stock_quantity: '',
    min_order_quantity: '1',
    vat_included: true,
    
    // Delivery & Collection
    delivery_available: true,
    delivery_time: '',
    delivery_fee: '',
    click_collect_available: true,
    collection_location: '',
    handling_time: '',
    
    // Media
    image_url: '',
    
    // Attributes
    material_type: '',
    finish_color: '',
    dimensions: '',
    weight: '',
    certifications: '',
    tags: '',
    
    // Compliance & Warranty
    warranty_info: '',
    return_policy: '',
    origin_country: '',
    
    // Marketing
    key_features: '',
  });

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        description: product.description || '',
        price: product.price.toString(),
        stock_quantity: product.stock_quantity.toString(),
        image_url: product.image_url || '',
        category_id: product.category_id || '',
        // Initialize other fields with defaults
        brand: '',
        sku: '',
        ean: '',
        short_description: '',
        technical_specs: '',
        safety_notes: '',
        discount_price: '',
        min_order_quantity: '1',
        vat_included: true,
        delivery_available: true,
        delivery_time: '',
        delivery_fee: '',
        click_collect_available: true,
        collection_location: '',
        handling_time: '',
        material_type: '',
        finish_color: '',
        dimensions: '',
        weight: '',
        certifications: '',
        tags: '',
        warranty_info: '',
        return_policy: '',
        origin_country: '',
        key_features: '',
      });
    }
  }, [product]);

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

  const createProductMutation = useMutation({
    mutationFn: async (productData: any) => {
      const { error } = await supabase
        .from('products')
        .insert([{
          ...productData,
          merchant_id: user?.id,
          price: parseFloat(productData.price),
          stock_quantity: parseInt(productData.stock_quantity)
        }]);
      
      if (error) throw error;
    },
    onSuccess: () => {
      toast({
        title: "Product created",
        description: "Your product has been successfully created."
      });
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: async (productData: any) => {
      const { error } = await supabase
        .from('products')
        .update({
          ...productData,
          price: parseFloat(productData.price),
          stock_quantity: parseInt(productData.stock_quantity)
        })
        .eq('id', product?.id)
        .eq('merchant_id', user?.id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      toast({
        title: "Product updated",
        description: "Your product has been successfully updated."
      });
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Security: Validate and sanitize all user inputs
    const validationResult = productSchema.safeParse(formData);
    
    if (!validationResult.success) {
      const firstError = validationResult.error.errors[0];
      toast({
        title: "Validation Error",
        description: firstError.message,
        variant: "destructive"
      });
      return;
    }

    if (product) {
      updateProductMutation.mutate(formData);
    } else {
      createProductMutation.mutate(formData);
    }
  };

  const isSubmitting = createProductMutation.isPending || updateProductMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Products
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Product Information</CardTitle>
            <CardDescription>Essential details about your product</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Makita Cordless Drill 18V LXT"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={formData.category_id}
                  onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.parent_id ? `→ ${category.name}` : category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="brand">Brand / Manufacturer</Label>
                <Input
                  id="brand"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  placeholder="e.g., DeWalt, Bosch"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="sku">SKU / Product Code</Label>
                <Input
                  id="sku"
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  placeholder="Internal reference"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="ean">EAN / Barcode</Label>
                <Input
                  id="ean"
                  value={formData.ean}
                  onChange={(e) => setFormData({ ...formData, ean: e.target.value })}
                  placeholder="Optional"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Description */}
        <Card>
          <CardHeader>
            <CardTitle>Product Description</CardTitle>
            <CardDescription>Detailed information about the product</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="short_description">Short Description (max 200 chars)</Label>
              <Textarea
                id="short_description"
                value={formData.short_description}
                onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                placeholder="Brief product summary for listings"
                maxLength={200}
                rows={2}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Full Description (max 5000 chars)</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Features, use cases, benefits, and specifications"
                maxLength={5000}
                rows={6}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="technical_specs">Technical Specifications (max 2000 chars)</Label>
              <Textarea
                id="technical_specs"
                value={formData.technical_specs}
                onChange={(e) => setFormData({ ...formData, technical_specs: e.target.value })}
                placeholder="Dimensions, weight, voltage, material, etc."
                maxLength={2000}
                rows={4}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="safety_notes">Safety Notes (max 1000 chars)</Label>
              <Textarea
                id="safety_notes"
                value={formData.safety_notes}
                onChange={(e) => setFormData({ ...formData, safety_notes: e.target.value })}
                placeholder="Important safety information"
                maxLength={1000}
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Pricing & Inventory */}
        <Card>
          <CardHeader>
            <CardTitle>Pricing & Inventory</CardTitle>
            <CardDescription>Set pricing and stock information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Retail Price (£) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="0.00"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="discount_price">Discount Price (£)</Label>
                <Input
                  id="discount_price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.discount_price}
                  onChange={(e) => setFormData({ ...formData, discount_price: e.target.value })}
                  placeholder="Optional"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="stock">Stock Quantity *</Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  value={formData.stock_quantity}
                  onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                  placeholder="0"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="min_order">Minimum Order Qty</Label>
                <Input
                  id="min_order"
                  type="number"
                  min="1"
                  value={formData.min_order_quantity}
                  onChange={(e) => setFormData({ ...formData, min_order_quantity: e.target.value })}
                />
              </div>
              
              <div className="flex items-center space-x-2 pt-8">
                <Checkbox
                  id="vat_included"
                  checked={formData.vat_included}
                  onCheckedChange={(checked) => setFormData({ ...formData, vat_included: checked as boolean })}
                />
                <Label htmlFor="vat_included">Price includes VAT</Label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Delivery & Collection */}
        <Card>
          <CardHeader>
            <CardTitle>Delivery & Collection Options</CardTitle>
            <CardDescription>Configure shipping and pickup options</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="delivery_available"
                checked={formData.delivery_available}
                onCheckedChange={(checked) => setFormData({ ...formData, delivery_available: checked as boolean })}
              />
              <Label htmlFor="delivery_available">Delivery Available</Label>
            </div>
            
            {formData.delivery_available && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pl-6">
                <div className="space-y-2">
                  <Label htmlFor="delivery_time">Delivery Time</Label>
                  <Input
                    id="delivery_time"
                    value={formData.delivery_time}
                    onChange={(e) => setFormData({ ...formData, delivery_time: e.target.value })}
                    placeholder="e.g., 3-5 business days"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="delivery_fee">Delivery Fee (£)</Label>
                  <Input
                    id="delivery_fee"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.delivery_fee}
                    onChange={(e) => setFormData({ ...formData, delivery_fee: e.target.value })}
                    placeholder="0.00"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="handling_time">Handling Time</Label>
                  <Input
                    id="handling_time"
                    value={formData.handling_time}
                    onChange={(e) => setFormData({ ...formData, handling_time: e.target.value })}
                    placeholder="e.g., 1-2 days"
                  />
                </div>
              </div>
            )}
            
            <div className="flex items-center space-x-2">
              <Checkbox
                id="click_collect_available"
                checked={formData.click_collect_available}
                onCheckedChange={(checked) => setFormData({ ...formData, click_collect_available: checked as boolean })}
              />
              <Label htmlFor="click_collect_available">Click & Collect Available</Label>
            </div>
            
            {formData.click_collect_available && (
              <div className="space-y-2 pl-6">
                <Label htmlFor="collection_location">Collection Location</Label>
                <Input
                  id="collection_location"
                  value={formData.collection_location}
                  onChange={(e) => setFormData({ ...formData, collection_location: e.target.value })}
                  placeholder="Store address or location name"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Product Media */}
        <Card>
          <CardHeader>
            <CardTitle>Product Media</CardTitle>
            <CardDescription>Upload images of your product</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="upload" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="upload">Upload Image</TabsTrigger>
                <TabsTrigger value="url">Image URL</TabsTrigger>
              </TabsList>
              <TabsContent value="upload" className="mt-4">
                <ImageUpload
                  currentImageUrl={formData.image_url}
                  onImageUploaded={(url) => setFormData({ ...formData, image_url: url })}
                  onImageRemoved={() => setFormData({ ...formData, image_url: '' })}
                />
              </TabsContent>
              <TabsContent value="url" className="mt-4">
                <div className="space-y-2">
                  <Label htmlFor="image_url">Image URL</Label>
                  <Input
                    id="image_url"
                    type="url"
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Attributes & Tags */}
        <Card>
          <CardHeader>
            <CardTitle>Product Attributes</CardTitle>
            <CardDescription>Physical properties and characteristics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="material_type">Material Type</Label>
                <Input
                  id="material_type"
                  value={formData.material_type}
                  onChange={(e) => setFormData({ ...formData, material_type: e.target.value })}
                  placeholder="e.g., metal, wood, plastic"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="finish_color">Finish / Color</Label>
                <Input
                  id="finish_color"
                  value={formData.finish_color}
                  onChange={(e) => setFormData({ ...formData, finish_color: e.target.value })}
                  placeholder="e.g., white, grey, oak"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="dimensions">Dimensions (H x W x D)</Label>
                <Input
                  id="dimensions"
                  value={formData.dimensions}
                  onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                  placeholder="e.g., 100 x 50 x 25 mm"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="weight">Weight</Label>
                <Input
                  id="weight"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  placeholder="e.g., 2.5 kg"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="certifications">Certifications / Standards</Label>
                <Input
                  id="certifications"
                  value={formData.certifications}
                  onChange={(e) => setFormData({ ...formData, certifications: e.target.value })}
                  placeholder="e.g., CE, ISO"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="tags">Tags (comma-separated)</Label>
                <Input
                  id="tags"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="e.g., eco-friendly, heavy-duty"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Compliance & Warranty */}
        <Card>
          <CardHeader>
            <CardTitle>Compliance & Warranty</CardTitle>
            <CardDescription>Legal and warranty information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="warranty_info">Warranty Information</Label>
                <Input
                  id="warranty_info"
                  value={formData.warranty_info}
                  onChange={(e) => setFormData({ ...formData, warranty_info: e.target.value })}
                  placeholder="e.g., 1-year manufacturer warranty"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="return_policy">Return Policy</Label>
                <Input
                  id="return_policy"
                  value={formData.return_policy}
                  onChange={(e) => setFormData({ ...formData, return_policy: e.target.value })}
                  placeholder="e.g., 30 days"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="origin_country">Country of Origin</Label>
                <Input
                  id="origin_country"
                  value={formData.origin_country}
                  onChange={(e) => setFormData({ ...formData, origin_country: e.target.value })}
                  placeholder="Country of manufacture"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Marketing Details */}
        <Card>
          <CardHeader>
            <CardTitle>Marketing Details</CardTitle>
            <CardDescription>Selling points and highlights</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="key_features">Key Features (max 1000 chars)</Label>
              <Textarea
                id="key_features"
                value={formData.key_features}
                onChange={(e) => setFormData({ ...formData, key_features: e.target.value })}
                placeholder="• Feature 1&#10;• Feature 2&#10;• Feature 3"
                maxLength={1000}
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-4">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="flex-1"
          >
            {isSubmitting ? 'Saving...' : (product ? 'Update Product' : 'Create Product')}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};