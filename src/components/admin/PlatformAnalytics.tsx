import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TrendingUp, 
  DollarSign, 
  ShoppingCart, 
  Users,
  Package,
  Activity,
  Calendar
} from 'lucide-react';
import { format, subDays, startOfDay } from 'date-fns';

interface AnalyticsData {
  totalRevenue: number;
  totalOrders: number;
  totalMerchants: number;
  totalProducts: number;
  recentOrders: any[];
  revenueByDay: { date: string; revenue: number }[];
  topProducts: { name: string; sales: number; revenue: number }[];
  merchantPerformance: { name: string; orders: number; revenue: number }[];
}

export function PlatformAnalytics() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['platform-analytics'],
    queryFn: async () => {
      const thirtyDaysAgo = startOfDay(subDays(new Date(), 30));

      // Fetch all data in parallel
      const [ordersResult, productsResult, merchantsResult] = await Promise.all([
        supabase
          .from('orders')
          .select(`
            *,
            order_items (
              *,
              products (
                name,
                merchant_id,
                profiles:merchant_id (
                  business_name,
                  full_name
                )
              )
            )
          `)
          .gte('created_at', thirtyDaysAgo.toISOString()),
        supabase.from('products').select('*'),
        supabase.from('profiles').select('*').eq('is_merchant', true).eq('merchant_approved', true)
      ]);

      const orders = ordersResult.data || [];
      const products = productsResult.data || [];
      const merchants = merchantsResult.data || [];

      // Calculate total revenue
      const totalRevenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);

      // Revenue by day (last 30 days)
      const revenueByDay: { [key: string]: number } = {};
      orders.forEach(order => {
        const date = format(new Date(order.created_at), 'MMM dd');
        revenueByDay[date] = (revenueByDay[date] || 0) + Number(order.total || 0);
      });

      // Top products by sales
      const productSales: { [key: string]: { name: string; sales: number; revenue: number } } = {};
      orders.forEach(order => {
        order.order_items?.forEach((item: any) => {
          const productName = item.products?.name || 'Unknown Product';
          if (!productSales[productName]) {
            productSales[productName] = { name: productName, sales: 0, revenue: 0 };
          }
          productSales[productName].sales += item.quantity;
          productSales[productName].revenue += Number(item.total_price || 0);
        });
      });

      const topProducts = Object.values(productSales)
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10);

      // Merchant performance
      const merchantPerformance: { [key: string]: { name: string; orders: number; revenue: number } } = {};
      orders.forEach(order => {
        order.order_items?.forEach((item: any) => {
          const merchantName = item.products?.profiles?.business_name || 
                              item.products?.profiles?.full_name || 
                              'Unknown Merchant';
          if (!merchantPerformance[merchantName]) {
            merchantPerformance[merchantName] = { name: merchantName, orders: 0, revenue: 0 };
          }
          merchantPerformance[merchantName].revenue += Number(item.total_price || 0);
        });
      });

      // Count unique orders per merchant
      orders.forEach(order => {
        const merchantNames = new Set<string>();
        order.order_items?.forEach((item: any) => {
          const merchantName = item.products?.profiles?.business_name || 
                              item.products?.profiles?.full_name || 
                              'Unknown Merchant';
          merchantNames.add(merchantName);
        });
        merchantNames.forEach(name => {
          if (merchantPerformance[name]) {
            merchantPerformance[name].orders += 1;
          }
        });
      });

      const sortedMerchantPerformance = Object.values(merchantPerformance)
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10);

      return {
        totalRevenue,
        totalOrders: orders.length,
        totalMerchants: merchants.length,
        totalProducts: products.length,
        recentOrders: orders.slice(0, 5),
        revenueByDay: Object.entries(revenueByDay).map(([date, revenue]) => ({ date, revenue })),
        topProducts,
        merchantPerformance: sortedMerchantPerformance
      } as AnalyticsData;
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue (30d)</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">£{analytics?.totalRevenue.toFixed(2) || '0.00'}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <TrendingUp className="inline h-3 w-3 mr-1" />
              Last 30 days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders (30d)</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.totalOrders || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <Activity className="inline h-3 w-3 mr-1" />
              Last 30 days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Merchants</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.totalMerchants || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Approved merchants</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.totalProducts || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Listed products</p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="revenue" className="space-y-4">
        <TabsList>
          <TabsTrigger value="revenue">Revenue Trend</TabsTrigger>
          <TabsTrigger value="products">Top Products</TabsTrigger>
          <TabsTrigger value="merchants">Merchant Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Revenue by Day (Last 30 Days)</CardTitle>
              <CardDescription>Daily revenue breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {analytics?.revenueByDay.slice(-14).map((day) => (
                  <div key={day.date} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{day.date}</span>
                    </div>
                    <span className="font-semibold">£{day.revenue.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top 10 Products by Revenue</CardTitle>
              <CardDescription>Best performing products in the last 30 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analytics?.topProducts.map((product, index) => (
                  <div key={product.name} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.sales} units sold</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">£{product.revenue.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">revenue</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="merchants" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top 10 Merchants by Revenue</CardTitle>
              <CardDescription>Best performing merchants in the last 30 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analytics?.merchantPerformance.map((merchant, index) => (
                  <div key={merchant.name} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium">{merchant.name}</p>
                        <p className="text-xs text-muted-foreground">{merchant.orders} orders</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">£{merchant.revenue.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">revenue</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
