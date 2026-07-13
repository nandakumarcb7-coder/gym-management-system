import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { useToast } from '../hooks/use-toast';
import { Package, ShoppingBag, AlertTriangle } from 'lucide-react';
import { Badge } from '../components/ui/badge';

export function Supplements() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      if (response.data.success) {
        setProducts(response.data.data);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch inventory', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await api.delete(`/products/${id}`);
      setProducts(products.filter(p => p.id !== id));
      toast({ title: 'Removed', description: 'Product removed', variant: 'destructive' });
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete product', variant: 'destructive' });
    }
  };

  if (loading) return <div className="p-8 text-center">Loading inventory...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Supplements & Store</h2>
        <p className="text-muted-foreground">Manage your gym's inventory and supplement sales.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Inventory List</CardTitle>
          <CardDescription>Monitor stock levels and pricing.</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Desktop Table View */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product Name</TableHead>
                  <TableHead>Stock Level</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-10">
                      <Package className="mx-auto h-10 w-10 mb-2 opacity-20" />
                      No products in inventory.
                    </TableCell>
                  </TableRow>
                ) : (
                  products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="flex items-center">
                          <ShoppingBag className="h-4 w-4 mr-2 opacity-50" />
                          <span className="font-medium">{product.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          {product.stock < 5 && <AlertTriangle className="h-3 w-3 mr-1 text-orange-500" />}
                          <Badge variant={product.stock < 5 ? "destructive" : "secondary"}>
                            {product.stock} in stock
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="font-bold">₹{Number(product.price).toLocaleString()}</TableCell>
                      <TableCell className="text-right">
                        <button
                          onClick={() => deleteProduct(product.id)}
                          className="text-destructive hover:underline font-medium text-sm"
                        >
                          Delete
                        </button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card List View */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {products.length === 0 ? (
              <div className="py-10 text-center text-muted-foreground flex flex-col items-center justify-center">
                <Package className="mx-auto h-10 w-10 mb-2 opacity-20" />
                No products in inventory.
              </div>
            ) : (
              products.map((product) => (
                <div key={product.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors space-y-3 bg-card shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <ShoppingBag className="h-4 w-4 mr-2 text-primary opacity-70" />
                      <span className="font-bold text-foreground text-sm">{product.name}</span>
                    </div>
                    {product.stock < 5 && <AlertTriangle className="h-4 w-4 text-orange-500 animate-pulse" />}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-dashed text-xs">
                    <span className="text-muted-foreground">Stock Level:</span>
                    <Badge variant={product.stock < 5 ? "destructive" : "secondary"}>
                      {product.stock} in stock
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-muted-foreground text-xs">Price:</span>
                    <span className="font-bold text-sm text-foreground">₹{Number(product.price).toLocaleString()}</span>
                  </div>

                  <div className="flex justify-end pt-2 border-t">
                    <button
                      onClick={() => deleteProduct(product.id)}
                      className="text-destructive hover:underline font-semibold text-xs mt-1"
                    >
                      Delete Product
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
