import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Package, Plus } from 'lucide-react';

const dummyProducts = [
  // Building Materials - Sheet Materials
  {
    name: "18mm Marine Plywood Sheet 2440x1220mm",
    description: "High-quality marine grade plywood, water resistant. Perfect for outdoor and wet area applications.",
    price: 45.99,
    stock_quantity: 50,
    category_name: "Sheet Materials",
    image_url: "https://images.unsplash.com/photo-1601821765780-754fa98637c1?w=500&h=500&fit=crop"
  },
  {
    name: "12mm MDF Sheet 2440x1220mm",
    description: "Medium density fibreboard, smooth surface for painting. Ideal for furniture and shelving.",
    price: 28.99,
    stock_quantity: 65,
    category_name: "Sheet Materials",
    image_url: "https://images.unsplash.com/photo-1601821765780-754fa98637c1?w=500&h=500&fit=crop"
  },
  {
    name: "6mm Hardboard Sheet 2440x1220mm",
    description: "Smooth one side hardboard. Great for backing panels and drawer bottoms.",
    price: 14.99,
    stock_quantity: 90,
    category_name: "Sheet Materials",
    image_url: "https://images.unsplash.com/photo-1601821765780-754fa98637c1?w=500&h=500&fit=crop"
  },

  // Building Materials - Timber & Joinery
  {
    name: "C16 Treated Timber 47x100mm x 3.6m",
    description: "Pressure treated construction timber. Ideal for structural framing and outdoor projects.",
    price: 12.99,
    stock_quantity: 120,
    category_name: "Timber & Joinery",
    image_url: "https://images.unsplash.com/photo-1596461200799-7d5ab8f0e925?w=500&h=500&fit=crop"
  },
  {
    name: "22mm x 150mm Decking Board 4.8m",
    description: "Pressure treated softwood decking. Anti-slip grooved surface.",
    price: 18.99,
    stock_quantity: 80,
    category_name: "Timber & Joinery",
    image_url: "https://images.unsplash.com/photo-1596461200799-7d5ab8f0e925?w=500&h=500&fit=crop"
  },
  {
    name: "PAR Pine 21x44mm x 2.4m",
    description: "Planed all round pine timber. Smooth finish, ready for staining.",
    price: 7.99,
    stock_quantity: 150,
    category_name: "Timber & Joinery",
    image_url: "https://images.unsplash.com/photo-1596461200799-7d5ab8f0e925?w=500&h=500&fit=crop"
  },

  // Building Materials - Insulation
  {
    name: "100mm Loft Insulation Roll 8.3m²",
    description: "Glass mineral wool insulation. Thermal conductivity 0.044 W/mK. Easy to install.",
    price: 24.99,
    stock_quantity: 85,
    category_name: "Insulation",
    image_url: "https://images.unsplash.com/photo-1581094271901-8022df4466f9?w=500&h=500&fit=crop"
  },
  {
    name: "50mm Celotex Insulation Board 2400x1200mm",
    description: "High performance PIR insulation board. Low thermal conductivity.",
    price: 42.99,
    stock_quantity: 60,
    category_name: "Insulation",
    image_url: "https://images.unsplash.com/photo-1581094271901-8022df4466f9?w=500&h=500&fit=crop"
  },

  // Bathrooms & Kitchens - Bathroom Suites
  {
    name: "Complete Bathroom Suite - Modern White",
    description: "Complete 4-piece suite including toilet, basin, pedestal and P-shaped bath with screen.",
    price: 699.99,
    stock_quantity: 15,
    category_name: "Bathroom Suites",
    image_url: "https://images.unsplash.com/photo-1620626011761-996317b8d101?w=500&h=500&fit=crop"
  },
  {
    name: "Close Coupled Toilet - Soft Close Seat",
    description: "Modern back-to-wall toilet with dual flush and soft-close seat.",
    price: 159.99,
    stock_quantity: 35,
    category_name: "Bathroom Suites",
    image_url: "https://images.unsplash.com/photo-1620626011761-996317b8d101?w=500&h=500&fit=crop"
  },
  {
    name: "Wall Hung Basin with Tap 550mm",
    description: "Contemporary ceramic basin with chrome mixer tap included.",
    price: 89.99,
    stock_quantity: 42,
    category_name: "Bathroom Suites",
    image_url: "https://images.unsplash.com/photo-1620626011761-996317b8d101?w=500&h=500&fit=crop"
  },

  // Bathrooms & Kitchens - Baths & Showers
  {
    name: "Quadrant Shower Enclosure 900x900mm",
    description: "Easy-clean glass shower enclosure with chrome frame and sliding doors. Includes tray.",
    price: 389.99,
    stock_quantity: 22,
    category_name: "Baths & Showers",
    image_url: "https://images.unsplash.com/photo-1584622781564-1d987d7611da?w=500&h=500&fit=crop"
  },
  {
    name: "1700mm Single Ended Bath - Acrylic",
    description: "Standard single ended bath with reinforced base. Includes leg set.",
    price: 179.99,
    stock_quantity: 28,
    category_name: "Baths & Showers",
    image_url: "https://images.unsplash.com/photo-1584622781564-1d987d7611da?w=500&h=500&fit=crop"
  },
  {
    name: "Thermostatic Mixer Shower Bar Kit",
    description: "Chrome bar shower with thermostatic valve. Anti-scald protection.",
    price: 129.99,
    stock_quantity: 45,
    category_name: "Baths & Showers",
    image_url: "https://images.unsplash.com/photo-1584622781564-1d987d7611da?w=500&h=500&fit=crop"
  },

  // Bathrooms & Kitchens - Kitchen Units
  {
    name: "Kitchen Base Unit - White Gloss 600mm",
    description: "Soft-close door, adjustable legs, pre-assembled. Modern handleless design.",
    price: 129.99,
    stock_quantity: 45,
    category_name: "Kitchen Units & Worktops",
    image_url: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500&h=500&fit=crop"
  },
  {
    name: "Laminate Worktop 3m - Oak Effect",
    description: "40mm thick postformed worktop. Water-resistant with square edge.",
    price: 79.99,
    stock_quantity: 35,
    category_name: "Kitchen Units & Worktops",
    image_url: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500&h=500&fit=crop"
  },
  {
    name: "Wall Unit - White Gloss 600mm",
    description: "Single door wall unit with soft-close hinges. Includes fixings.",
    price: 89.99,
    stock_quantity: 50,
    category_name: "Kitchen Units & Worktops",
    image_url: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500&h=500&fit=crop"
  },

  // Tools & Equipment - Power Tools
  {
    name: "Makita 18V Combi Drill Kit",
    description: "Cordless combi drill with 2x 5.0Ah batteries, charger and case. Variable speed control.",
    price: 199.99,
    stock_quantity: 30,
    category_name: "Power Tools",
    image_url: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=500&h=500&fit=crop"
  },
  {
    name: "Circular Saw 1200W with Guide Rail",
    description: "240V electric circular saw. Includes 48-tooth blade and guide rail system.",
    price: 89.99,
    stock_quantity: 25,
    category_name: "Power Tools",
    image_url: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=500&h=500&fit=crop"
  },
  {
    name: "Jigsaw 650W Variable Speed",
    description: "Corded jigsaw with tool-less blade change. Includes case and assorted blades.",
    price: 54.99,
    stock_quantity: 40,
    category_name: "Power Tools",
    image_url: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=500&h=500&fit=crop"
  },

  // Tools & Equipment - Tool Storage
  {
    name: "Stanley FatMax Tool Bag 18\"",
    description: "Heavy-duty tool bag with multiple pockets. Water-resistant base and reinforced handle.",
    price: 34.99,
    stock_quantity: 60,
    category_name: "Tool Storage",
    image_url: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=500&h=500&fit=crop"
  },
  {
    name: "Mobile Work Center with Drawers",
    description: "Rolling tool chest with 7 drawers. Lockable with ball-bearing slides.",
    price: 299.99,
    stock_quantity: 12,
    category_name: "Tool Storage",
    image_url: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=500&h=500&fit=crop"
  },

  // Tools & Equipment - Measuring & Levels  
  {
    name: "Dewalt Laser Level Self-Levelling",
    description: "Cross-line laser level with horizontal and vertical lines. Range up to 15m.",
    price: 89.99,
    stock_quantity: 25,
    category_name: "Measuring & Levels",
    image_url: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=500&h=500&fit=crop"
  },
  {
    name: "5m Tape Measure - Metric & Imperial",
    description: "Professional tape measure with magnetic hook and belt clip.",
    price: 12.99,
    stock_quantity: 100,
    category_name: "Measuring & Levels",
    image_url: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=500&h=500&fit=crop"
  },

  // Plumbing & Heating - Pipes & Fittings
  {
    name: "15mm Copper Pipe 3m Length",
    description: "Table X copper pipe suitable for hot and cold water systems. BS EN 1057 compliant.",
    price: 8.99,
    stock_quantity: 200,
    category_name: "Pipes & Fittings",
    image_url: "https://images.unsplash.com/photo-1607400201889-565b1ee75f8e?w=500&h=500&fit=crop"
  },
  {
    name: "22mm Push-Fit Elbow Fittings Pack of 10",
    description: "Easy push-fit elbows for copper and plastic pipe. No tools required.",
    price: 15.99,
    stock_quantity: 85,
    category_name: "Pipes & Fittings",
    image_url: "https://images.unsplash.com/photo-1607400201889-565b1ee75f8e?w=500&h=500&fit=crop"
  },
  {
    name: "Plastic Waste Pipe 40mm x 3m",
    description: "White solvent weld waste pipe. UV resistant for outdoor use.",
    price: 6.99,
    stock_quantity: 120,
    category_name: "Pipes & Fittings",
    image_url: "https://images.unsplash.com/photo-1607400201889-565b1ee75f8e?w=500&h=500&fit=crop"
  },

  // Plumbing & Heating - Radiators
  {
    name: "White Column Radiator 600x1200mm",
    description: "Triple panel column radiator. Output 3500 BTU. Includes brackets and fittings.",
    price: 159.99,
    stock_quantity: 35,
    category_name: "Radiators & Towel Rails",
    image_url: "https://images.unsplash.com/photo-1607400201889-565b1ee75f8e?w=500&h=500&fit=crop"
  },
  {
    name: "Chrome Heated Towel Rail 1200x500mm",
    description: "Modern ladder-style towel radiator. 500W output with dual fuel option.",
    price: 189.99,
    stock_quantity: 28,
    category_name: "Radiators & Towel Rails",
    image_url: "https://images.unsplash.com/photo-1607400201889-565b1ee75f8e?w=500&h=500&fit=crop"
  },

  // Electrical & Lighting - Cables & Fittings
  {
    name: "2.5mm² Twin & Earth Cable 100m",
    description: "Grey PVC insulated cable for ring main circuits. BS 6004 standard.",
    price: 89.99,
    stock_quantity: 40,
    category_name: "Cables & Fittings",
    image_url: "https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=500&h=500&fit=crop"
  },
  {
    name: "Double Socket Outlet - White 13A",
    description: "Twin switched socket with USB charging ports. Includes mounting box.",
    price: 8.99,
    stock_quantity: 150,
    category_name: "Cables & Fittings",
    image_url: "https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=500&h=500&fit=crop"
  },

  // Electrical & Lighting - Lighting
  {
    name: "LED Downlight Pack of 10 - White",
    description: "5W GU10 LED bulbs, warm white 3000K. Energy efficient, 50,000 hour lifespan.",
    price: 29.99,
    stock_quantity: 100,
    category_name: "Lighting",
    image_url: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=500&h=500&fit=crop"
  },
  {
    name: "LED Strip Lights 5m Kit - Cool White",
    description: "Flexible LED strip with remote control. Self-adhesive backing.",
    price: 24.99,
    stock_quantity: 75,
    category_name: "Lighting",
    image_url: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=500&h=500&fit=crop"
  },
  {
    name: "Pendant Light Shade - Grey Fabric",
    description: "Modern drum shade, 30cm diameter. Easy fit with bulb holder.",
    price: 19.99,
    stock_quantity: 55,
    category_name: "Lighting",
    image_url: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=500&h=500&fit=crop"
  },

  // Paint, Decorating & Interiors - Paint
  {
    name: "Dulux Trade Vinyl Matt 10L - Brilliant White",
    description: "Professional quality emulsion. Excellent opacity and coverage. Low odour formula.",
    price: 49.99,
    stock_quantity: 75,
    category_name: "Paint & Primers",
    image_url: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=500&h=500&fit=crop"
  },
  {
    name: "Johnstone's Trade Silk Emulsion 5L - Magnolia",
    description: "Mid-sheen finish paint. Scrubbable and durable.",
    price: 32.99,
    stock_quantity: 60,
    category_name: "Paint & Primers",
    image_url: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=500&h=500&fit=crop"
  },
  {
    name: "Masonry Paint 10L - Sandstone",
    description: "Weatherproof exterior paint. Breathable with 15-year guarantee.",
    price: 54.99,
    stock_quantity: 45,
    category_name: "Paint & Primers",
    image_url: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=500&h=500&fit=crop"
  },

  // Paint, Decorating & Interiors - Flooring
  {
    name: "Oak Effect Laminate Flooring 8mm",
    description: "AC4 rated, water-resistant. Click-lock system. Per pack covers 2.22m².",
    price: 18.99,
    stock_quantity: 150,
    category_name: "Flooring",
    image_url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&h=500&fit=crop"
  },
  {
    name: "Grey Stone Effect Vinyl Flooring",
    description: "Luxury vinyl plank. Water-resistant with 5mm foam underlay.",
    price: 22.99,
    stock_quantity: 95,
    category_name: "Flooring",
    image_url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&h=500&fit=crop"
  },
  {
    name: "Carpet Gripper Rods Pack of 10",
    description: "Standard gripper strips for carpet installation. 1.5m lengths.",
    price: 12.99,
    stock_quantity: 110,
    category_name: "Flooring",
    image_url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&h=500&fit=crop"
  },

  // Paint, Decorating & Interiors - Doors & Furniture
  {
    name: "Pine Internal Door 762x1981mm",
    description: "6-panel solid pine door. Ready to paint or stain. Pre-hung option available.",
    price: 79.99,
    stock_quantity: 40,
    category_name: "Doors & Furniture",
    image_url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500&h=500&fit=crop"
  },
  {
    name: "White Fire Door FD30 - 838x1981mm",
    description: "30-minute fire rated door with intumescent strips. Solid core.",
    price: 129.99,
    stock_quantity: 25,
    category_name: "Doors & Furniture",
    image_url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500&h=500&fit=crop"
  },

  // Outdoor & Garden - Fencing & Decking
  {
    name: "Pressure Treated Fence Panel 6x6ft",
    description: "Overlap style fence panel. 15-year anti-rot guarantee. Easy to install.",
    price: 29.99,
    stock_quantity: 80,
    category_name: "Fencing/Decking/Landscaping",
    image_url: "https://images.unsplash.com/photo-1585328923641-9ac6c5f8f948?w=500&h=500&fit=crop"
  },
  {
    name: "Concrete Fence Post 100x100mm x 2.4m",
    description: "Slotted concrete fence post with cap. Weatherproof and durable.",
    price: 19.99,
    stock_quantity: 95,
    category_name: "Fencing/Decking/Landscaping",
    image_url: "https://images.unsplash.com/photo-1585328923641-9ac6c5f8f948?w=500&h=500&fit=crop"
  },
  {
    name: "Composite Decking Board 3.6m - Grey",
    description: "Low maintenance composite decking. Anti-slip, fade-resistant.",
    price: 45.99,
    stock_quantity: 55,
    category_name: "Fencing/Decking/Landscaping",
    image_url: "https://images.unsplash.com/photo-1585328923641-9ac6c5f8f948?w=500&h=500&fit=crop"
  },

  // Outdoor & Garden - Garden Buildings
  {
    name: "Wooden Garden Shed 8x6ft",
    description: "Apex roof shed with double doors. Pressure treated timber. Floor included.",
    price: 449.99,
    stock_quantity: 12,
    category_name: "Garden Buildings",
    image_url: "https://images.unsplash.com/photo-1585328923641-9ac6c5f8f948?w=500&h=500&fit=crop"
  },
  {
    name: "Metal Storage Box 4x2ft - Green",
    description: "Weatherproof outdoor storage. Lockable with lift-up lid.",
    price: 89.99,
    stock_quantity: 28,
    category_name: "Garden Buildings",
    image_url: "https://images.unsplash.com/photo-1585328923641-9ac6c5f8f948?w=500&h=500&fit=crop"
  },

  // Hardware & Fixings
  {
    name: "Woodscrews Assortment Pack 1000pcs",
    description: "Mixed sizes yellow zinc plated screws. Includes storage case with dividers.",
    price: 19.99,
    stock_quantity: 120,
    category_name: "Nails/Screws/Fixings",
    image_url: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=500&h=500&fit=crop"
  },
  {
    name: "Masonry Bolts M10 x 100mm Pack of 50",
    description: "Zinc plated sleeve anchors for concrete and brick. Pre-assembled.",
    price: 16.99,
    stock_quantity: 85,
    category_name: "Nails/Screws/Fixings",
    image_url: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=500&h=500&fit=crop"
  },
  {
    name: "No More Nails Adhesive 310ml",
    description: "Strong instant grab adhesive. Interior and exterior use. Paintable when dry.",
    price: 6.99,
    stock_quantity: 200,
    category_name: "Adhesives & Sealants",
    image_url: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=500&h=500&fit=crop"
  },
  {
    name: "Silicone Sealant Clear 310ml",
    description: "Waterproof sanitary sealant. Mould resistant for kitchens and bathrooms.",
    price: 4.99,
    stock_quantity: 150,
    category_name: "Adhesives & Sealants",
    image_url: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=500&h=500&fit=crop"
  }
];

export const DummyProducts = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true);
      
      if (error) throw error;
      return data;
    },
  });

  const { data: existingProducts } = useQuery({
    queryKey: ['dummy-products-check'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('name');
      
      if (error) throw error;
      return data;
    },
  });

  const createProductsMutation = useMutation({
    mutationFn: async () => {
      if (!categories || categories.length === 0) {
        throw new Error('No categories available');
      }

      const productsToCreate = [];
      
      for (const product of dummyProducts) {
        const category = categories.find(c => c.name === product.category_name);
        if (category) {
          productsToCreate.push({
            name: product.name,
            description: product.description,
            price: product.price,
            stock_quantity: product.stock_quantity,
            category_id: category.id,
            image_url: product.image_url,
            is_active: true,
            merchant_id: null // These are marketplace demo products
          });
        }
      }

      const { data, error } = await supabase
        .from('products')
        .insert(productsToCreate)
        .select();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: `Created ${data.length} dummy products for testing`,
      });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const hasExistingProducts = existingProducts && existingProducts.length > 0;
  const canCreateProducts = categories && categories.length > 0 && !hasExistingProducts;

  return (
    <Card className="mb-8 border-2 bg-gradient-to-r from-primary/10 to-primary/5">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Package className="h-6 w-6 text-primary" />
              {hasExistingProducts && (
                <CardTitle className="text-2xl">Browse from our range of {existingProducts.length}+ quality construction products</CardTitle>
              )}
              {!hasExistingProducts && (
                <CardTitle className="text-2xl">Construction Products Status</CardTitle>
              )}
            </div>
            {hasExistingProducts && (
              <p className="text-muted-foreground text-sm">
                Shop from trusted merchants across the UK with delivery or click & collect options
              </p>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {hasExistingProducts ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-3 bg-background rounded-lg">
              <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Package className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-primary">{existingProducts.length}+</p>
                <p className="text-sm text-muted-foreground">Products Available</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-background rounded-lg">
              <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                <span className="text-xl">🏪</span>
              </div>
              <div>
                <p className="text-2xl font-bold text-primary">UK Wide</p>
                <p className="text-sm text-muted-foreground">Coverage</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-background rounded-lg">
              <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                <span className="text-xl">✓</span>
              </div>
              <div>
                <p className="text-2xl font-bold text-primary">Quality</p>
                <p className="text-sm text-muted-foreground">Verified Suppliers</p>
              </div>
            </div>
          </div>
        ) : !categories || categories.length === 0 ? (
          <p className="text-muted-foreground">
            Waiting for categories to be created...
          </p>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Add construction products to get started with your marketplace
            </p>
            <Button
              onClick={() => createProductsMutation.mutate()}
              disabled={createProductsMutation.isPending || !canCreateProducts}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              {createProductsMutation.isPending 
                ? 'Creating Products...' 
                : 'Add Construction Products'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};