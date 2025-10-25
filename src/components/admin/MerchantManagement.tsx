import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Search, Eye, Ban, Trash2, CheckCircle, XCircle, Store } from 'lucide-react';
import { format } from 'date-fns';

interface Merchant {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  business_name: string | null;
  phone: string | null;
  whatsapp: string | null;
  is_merchant: boolean;
  merchant_approved: boolean;
  created_at: string;
  updated_at: string;
}

interface MerchantStats {
  totalProducts: number;
  activeProducts: number;
  totalOrders: number;
  totalRevenue: number;
}

export function MerchantManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMerchant, setSelectedMerchant] = useState<Merchant | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [merchantToDelete, setMerchantToDelete] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all merchants
  const { data: merchants, isLoading } = useQuery({
    queryKey: ['all-merchants'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('is_merchant', true)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as Merchant[];
    },
  });

  // Fetch merchant stats
  const { data: merchantStats } = useQuery({
    queryKey: ['merchant-stats', selectedMerchant?.user_id],
    queryFn: async () => {
      if (!selectedMerchant?.user_id) return null;
      
      const [productsResult, ordersResult] = await Promise.all([
        supabase
          .from('products')
          .select('*')
          .eq('merchant_id', selectedMerchant.user_id),
        supabase
          .from('orders')
          .select(`
            *,
            order_items!inner (
              products!inner (
                merchant_id
              )
            )
          `)
      ]);

      const products = productsResult.data || [];
      const merchantOrders = ordersResult.data?.filter(order =>
        order.order_items?.some((item: any) => 
          item.products?.merchant_id === selectedMerchant.user_id
        )
      ) || [];

      return {
        totalProducts: products.length,
        activeProducts: products.filter(p => p.is_active).length,
        totalOrders: merchantOrders.length,
        totalRevenue: merchantOrders.reduce((sum, order) => sum + Number(order.total || 0), 0)
      } as MerchantStats;
    },
    enabled: !!selectedMerchant?.user_id,
  });

  // Toggle merchant approval
  const toggleApprovalMutation = useMutation({
    mutationFn: async ({ merchantId, currentStatus }: { merchantId: string; currentStatus: boolean }) => {
      const { error } = await supabase
        .from('profiles')
        .update({ merchant_approved: !currentStatus })
        .eq('id', merchantId);
      
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['all-merchants'] });
      toast({
        title: 'Success',
        description: `Merchant ${variables.currentStatus ? 'suspended' : 'approved'} successfully`,
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to update merchant status',
        variant: 'destructive',
      });
    },
  });

  // Delete merchant
  const deleteMerchantMutation = useMutation({
    mutationFn: async (merchantId: string) => {
      // First, deactivate all products
      await supabase
        .from('products')
        .update({ is_active: false })
        .eq('merchant_id', merchantId);

      // Then delete the merchant profile
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', merchantId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-merchants'] });
      toast({
        title: 'Success',
        description: 'Merchant removed successfully',
      });
      setDeleteDialogOpen(false);
      setMerchantToDelete(null);
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to remove merchant',
        variant: 'destructive',
      });
    },
  });

  // Filter merchants
  const filteredMerchants = merchants?.filter((merchant) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      merchant.full_name?.toLowerCase().includes(searchLower) ||
      merchant.email?.toLowerCase().includes(searchLower) ||
      merchant.business_name?.toLowerCase().includes(searchLower)
    );
  });

  const handleViewDetails = (merchant: Merchant) => {
    setSelectedMerchant(merchant);
    setShowDetails(true);
  };

  const handleToggleApproval = (merchantId: string, currentStatus: boolean) => {
    toggleApprovalMutation.mutate({ merchantId, currentStatus });
  };

  const handleDeleteClick = (merchantId: string) => {
    setMerchantToDelete(merchantId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (merchantToDelete) {
      deleteMerchantMutation.mutate(merchantToDelete);
    }
  };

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
    <>
      <Card>
        <CardHeader>
          <CardTitle>Merchant Management</CardTitle>
          <div className="flex items-center gap-4 mt-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or business name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredMerchants?.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">
              No merchants found
            </p>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Merchant</TableHead>
                    <TableHead>Business Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMerchants?.map((merchant) => (
                    <TableRow key={merchant.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{merchant.full_name || 'N/A'}</div>
                          <div className="text-sm text-muted-foreground">{merchant.email}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Store className="h-4 w-4 text-muted-foreground" />
                          {merchant.business_name || 'N/A'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {merchant.phone && <div>📱 {merchant.phone}</div>}
                          {merchant.whatsapp && <div>💬 {merchant.whatsapp}</div>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={merchant.merchant_approved ? 'default' : 'secondary'}>
                          {merchant.merchant_approved ? 'Approved' : 'Pending'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {format(new Date(merchant.created_at), 'MMM dd, yyyy')}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewDetails(merchant)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant={merchant.merchant_approved ? 'outline' : 'default'}
                            size="sm"
                            onClick={() => handleToggleApproval(merchant.id, merchant.merchant_approved)}
                          >
                            {merchant.merchant_approved ? (
                              <Ban className="h-4 w-4" />
                            ) : (
                              <CheckCircle className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteClick(merchant.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Merchant Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Merchant Details</DialogTitle>
            <DialogDescription>
              Comprehensive information about this merchant
            </DialogDescription>
          </DialogHeader>
          
          {selectedMerchant && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div>
                <h3 className="font-semibold mb-3">Basic Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Full Name:</span>
                    <p className="font-medium">{selectedMerchant.full_name || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Business Name:</span>
                    <p className="font-medium">{selectedMerchant.business_name || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Email:</span>
                    <p className="font-medium">{selectedMerchant.email}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Phone:</span>
                    <p className="font-medium">{selectedMerchant.phone || 'N/A'}</p>
                  </div>
                  {selectedMerchant.whatsapp && (
                    <div>
                      <span className="text-muted-foreground">WhatsApp:</span>
                      <p className="font-medium">{selectedMerchant.whatsapp}</p>
                    </div>
                  )}
                  <div>
                    <span className="text-muted-foreground">Status:</span>
                    <Badge variant={selectedMerchant.merchant_approved ? 'default' : 'secondary'}>
                      {selectedMerchant.merchant_approved ? 'Approved' : 'Pending'}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Stats */}
              {merchantStats && (
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Performance Stats</h3>
                  <div className="grid grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <div className="text-2xl font-bold">{merchantStats.totalProducts}</div>
                      <div className="text-xs text-muted-foreground">Total Products</div>
                    </div>
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <div className="text-2xl font-bold">{merchantStats.activeProducts}</div>
                      <div className="text-xs text-muted-foreground">Active Products</div>
                    </div>
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <div className="text-2xl font-bold">{merchantStats.totalOrders}</div>
                      <div className="text-xs text-muted-foreground">Total Orders</div>
                    </div>
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <div className="text-2xl font-bold">£{merchantStats.totalRevenue.toFixed(2)}</div>
                      <div className="text-xs text-muted-foreground">Revenue</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Dates */}
              <div className="border-t pt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Joined:</span>
                  <p className="font-medium">{format(new Date(selectedMerchant.created_at), 'PPP')}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Last Updated:</span>
                  <p className="font-medium">{format(new Date(selectedMerchant.updated_at), 'PPP')}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the merchant's
              account and deactivate all their products. Orders will be preserved for records.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Merchant
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
