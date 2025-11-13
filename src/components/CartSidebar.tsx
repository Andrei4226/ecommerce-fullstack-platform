import { X, Minus, Plus, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useEffect, useState } from 'react';

interface CartSidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function CartSidebar({ open, onClose }: CartSidebarProps) {
  const { items, removeFromCart, updateQuantity, total } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [eurRate, setEurRate] = useState(0); 
  const [ronRate, setRonRate] = useState(0);
  const [isRateLoading, setIsRateLoading] = useState(false);

  const totalEUR = total * eurRate; 
  const totalRON = total * ronRate;

  const handleCheckout = () => {
    navigate(isAuthenticated ? '/checkout' : '/login');
    onClose();
  };
  
  useEffect(() => {
    if (!open) return;

    const loadRates = async () => {
      setIsRateLoading(true);
      try {
        const response = await fetch('http://localhost:3001/api/currency/rates'); 
        if (!response.ok) throw new Error('Failed to load rates');
        
        const data = await response.json();

        if (data.rates && data.rates.EUR) {
            setEurRate(data.rates.EUR); 
        }
        if (data.rates && data.rates.RON) {
            setRonRate(data.rates.RON);
        }
      } catch (error) {
        console.error("Error loading currency rates:", error);
      } finally {
          setIsRateLoading(false);
      }
    };
    loadRates();
  }, [open]);

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            Cart ({items.length})
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4">
            <ShoppingBag className="w-16 h-16 text-gray-300" />
            <div className="text-center">
              <p className="font-medium text-gray-900">Your cart is empty</p>
              <p className="text-sm text-gray-500 mt-1">Add some products to get started</p>
            </div>
            <Button onClick={onClose}>Continue Shopping</Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto py-4">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="flex gap-4 pb-4 mb-4 border-b">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-20 h-20 object-cover rounded"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm truncate">{product.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">${product.price.toFixed(2)}</p>
                    
                    <div className="flex items-center gap-2 mt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      <span className="text-sm w-8 text-center">{quantity}</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        disabled={quantity >= product.inventory}
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeFromCart(product.id)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-3">
              <div className="flex justify-between items-center text-lg font-semibold">
                <span>Total (USD):</span>
                <span>${total.toFixed(2)}</span>
              </div>
              
              {isRateLoading ? (
                  <p className="text-sm text-muted-foreground text-right">Loading rates...</p>
              ) : (
                  <>
                      {eurRate > 0 && (
                          <div className="flex justify-between items-center text-sm text-muted-foreground">
                              <span>Total (EUR):</span>
                              <span className="font-medium">&euro;{totalEUR.toFixed(2)}</span>
                          </div>
                      )}
                      
                      {ronRate > 0 && (
                          <div className="flex justify-between items-center text-sm text-muted-foreground">
                              <span>Total (RON):</span>
                              <span className="font-medium">{totalRON.toFixed(2)} lei</span>
                          </div>
                      )}
                      
                      {eurRate === 0 && ronRate === 0 && (
                          <p className="text-sm text-destructive text-right">Rates not available.</p>
                      )}
                  </>
              )}
              
              <Button className="w-full" onClick={handleCheckout}>
                {isAuthenticated ? 'Proceed to Checkout' : 'Login to Checkout'}
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}