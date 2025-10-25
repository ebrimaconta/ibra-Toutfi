import { useState } from 'react';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import { Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { MerchantProducts } from '@/components/merchant/MerchantProducts';
import { MerchantOrders } from '@/components/merchant/MerchantOrders';
import { MerchantProfile } from '@/components/merchant/MerchantProfile';
import { MerchantLocations } from '@/components/merchant/MerchantLocations';
import { Package, BarChart3, Settings, AlertCircle, ShoppingCart, MapPin } from 'lucide-react';
import logoImage from '@/assets/toutfix-logo.jpg';

export default function MerchantDashboard() {
  const { user, signOut } = useAuth();
  const { profile, isLoading } = useProfile();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user || !profile?.is_merchant) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center space-x-4">
              <img 
                src={logoImage} 
                alt="Toutfix" 
                className="h-10 w-auto"
              />
              <div>
                <h1 className="text-xl font-bold">Merchant Dashboard</h1>
                <p className="text-sm text-muted-foreground">{profile.business_name || 'Your Business'}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Badge variant={profile.merchant_approved ? "default" : "secondary"}>
                {profile.merchant_approved ? "Approved" : "Pending Approval"}
              </Badge>
              <Button variant="outline" onClick={() => signOut()}>
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {!profile.merchant_approved && (
          <Card className="mb-8 border-orange-200 bg-orange-50">
            <CardContent className="flex items-center space-x-3 pt-6">
              <AlertCircle className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium text-orange-800">
                  Your merchant account is pending approval
                </p>
                <p className="text-sm text-orange-600">
                  You can set up your profile and products, but they won't be visible to customers until approved.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="products" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="products" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Products
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" />
              Orders
            </TabsTrigger>
            <TabsTrigger value="locations" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Locations
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Settings
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="products" className="mt-6">
            <MerchantProducts />
          </TabsContent>
          
          <TabsContent value="orders" className="mt-6">
            <MerchantOrders />
          </TabsContent>
          
          <TabsContent value="locations" className="mt-6">
            <MerchantLocations />
          </TabsContent>
          
          <TabsContent value="analytics" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Sales Analytics</CardTitle>
                <CardDescription>
                  View your sales performance and product metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-center py-8">
                  Analytics dashboard coming soon...
                </p>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="settings" className="mt-6">
            <MerchantProfile />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}