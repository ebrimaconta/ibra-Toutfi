import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { 
  Users, 
  ShoppingBag, 
  TrendingUp, 
  Package,
  CheckCircle,
  XCircle,
  Eye,
  Search
} from 'lucide-react';
import { OrderManagement } from '@/components/admin/OrderManagement';
import { MerchantManagement } from '@/components/admin/MerchantManagement';
import { PlatformAnalytics } from '@/components/admin/PlatformAnalytics';

export default function SuperAdminDashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Check if user is super admin
  const { data: isAdmin, isLoading: checkingAdmin } = useQuery({
    queryKey: ['is-admin', user?.id],
    queryFn: async () => {
      if (!user?.id) return false;
      
      const { data, error } = await supabase
        .from('admin_roles')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      if (error) return false;
      return !!data;
    },
    enabled: !!user?.id,
  });

  // Fetch dashboard stats
  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const [merchantsResult, productsResult, ordersResult] = await Promise.all([
        supabase.from('profiles').select('*').eq('is_merchant', true),
        supabase.from('products').select('*'),
        supabase.from('orders').select('*')
      ]);

      return {
        merchants: merchantsResult.data || [],
        products: productsResult.data || [],
        orders: ordersResult.data || [],
        pendingMerchants: merchantsResult.data?.filter(m => !m.merchant_approved) || []
      };
    },
    enabled: !!isAdmin,
  });

  // Fetch pending merchant applications
  const { data: pendingMerchants, isLoading: loadingMerchants, refetch: refetchMerchants } = useQuery({
    queryKey: ['pending-merchants'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('is_merchant', true)
        .eq('merchant_approved', false);
      
      if (error) throw error;
      return data;
    },
    enabled: !!isAdmin,
  });

  useEffect(() => {
    if (!checkingAdmin && !isAdmin && user) {
      navigate('/');
      toast({
        title: "Access Denied",
        description: "You don't have admin privileges.",
        variant: "destructive",
      });
    }
  }, [isAdmin, checkingAdmin, user, navigate, toast]);

  const handleApproveMerchant = async (merchantId: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ merchant_approved: true })
        .eq('id', merchantId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Merchant approved successfully",
      });
      
      refetchMerchants();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to approve merchant",
        variant: "destructive",
      });
    }
  };

  const handleRejectMerchant = async (merchantId: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', merchantId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Merchant application rejected",
      });
      
      refetchMerchants();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reject merchant",
        variant: "destructive",
      });
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (checkingAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <img 
              src="/src/assets/toutfix-logo.jpg" 
              alt="Toutfix" 
              className="h-10 w-auto"
            />
            <div>
              <h1 className="text-2xl font-bold">Super Admin Dashboard</h1>
              <p className="text-sm text-muted-foreground">Toutfix Management</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleSignOut}>
            Sign Out
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Merchants</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.merchants.length || 0}</div>
              <p className="text-xs text-muted-foreground">
                {stats?.pendingMerchants.length || 0} pending approval
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.products.length || 0}</div>
              <p className="text-xs text-muted-foreground">
                {stats?.products.filter(p => p.is_active).length || 0} active
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
              <ShoppingBag className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.orders.length || 0}</div>
              <p className="text-xs text-muted-foreground">
                All time orders
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenue</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                £{stats?.orders.reduce((sum, order) => sum + Number(order.total || 0), 0).toFixed(2) || '0.00'}
              </div>
              <p className="text-xs text-muted-foreground">
                Total revenue
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="analytics" className="space-y-6">
          <TabsList>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="merchants">All Merchants</TabsTrigger>
            <TabsTrigger value="approvals">Pending Approvals</TabsTrigger>
          </TabsList>

          <TabsContent value="analytics">
            <PlatformAnalytics />
          </TabsContent>

          <TabsContent value="orders">
            <OrderManagement />
          </TabsContent>

          <TabsContent value="merchants">
            <MerchantManagement />
          </TabsContent>

          <TabsContent value="approvals">
            <Card>
              <CardHeader>
                <CardTitle>Pending Merchant Applications</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingMerchants ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : pendingMerchants?.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">
                    No pending merchant applications
                  </p>
                ) : (
                  <div className="space-y-4">
                    {pendingMerchants?.map((merchant) => (
                      <div key={merchant.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h3 className="font-semibold">{merchant.business_name || merchant.full_name}</h3>
                          <p className="text-sm text-muted-foreground">{merchant.email}</p>
                          <div className="flex gap-2 mt-2">
                            {merchant.phone && (
                              <Badge variant="outline">Phone: {merchant.phone}</Badge>
                            )}
                            {merchant.whatsapp && (
                              <Badge variant="outline">WhatsApp: {merchant.whatsapp}</Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleApproveMerchant(merchant.id)}
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleRejectMerchant(merchant.id)}
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}