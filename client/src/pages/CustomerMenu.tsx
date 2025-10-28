import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ShoppingCart, Plus, Minus, X, Leaf, Drumstick, CheckCircle2 } from "lucide-react";
import type { MenuCategoryWithItems, MenuItem, Restaurant } from "@shared/schema";

export default function CustomerMenu() {
  const [, params] = useRoute("/menu/:restaurantId/:tableId");
  const restaurantId = params?.restaurantId;
  const tableId = params?.tableId;

  const { toast } = useToast();
  const [cart, setCart] = useState<Map<number, { item: MenuItem; quantity: number }>>(new Map());
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  const { data: restaurant, isLoading: restaurantLoading } = useQuery<Restaurant>({
    queryKey: ["/api/restaurants", restaurantId],
    enabled: !!restaurantId,
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery<MenuCategoryWithItems[]>({
    queryKey: ["/api/restaurants", restaurantId, "menu"],
    enabled: !!restaurantId,
  });

  const { data: table } = useQuery({
    queryKey: ["/api/restaurants", restaurantId, "tables", tableId],
    enabled: !!restaurantId && !!tableId,
  });

  const cartTotal = useMemo(() => {
    let total = 0;
    cart.forEach(({ item, quantity }) => {
      total += parseFloat(item.price) * quantity;
    });
    return total;
  }, [cart]);

  const cartItemCount = useMemo(() => {
    let count = 0;
    cart.forEach(({ quantity }) => {
      count += quantity;
    });
    return count;
  }, [cart]);

  const addToCart = (item: MenuItem) => {
    const current = cart.get(item.id);
    const newCart = new Map(cart);
    if (current) {
      newCart.set(item.id, { item, quantity: current.quantity + 1 });
    } else {
      newCart.set(item.id, { item, quantity: 1 });
    }
    setCart(newCart);
  };

  const updateQuantity = (itemId: number, delta: number) => {
    const current = cart.get(itemId);
    if (!current) return;

    const newCart = new Map(cart);
    const newQuantity = current.quantity + delta;
    
    if (newQuantity <= 0) {
      newCart.delete(itemId);
    } else {
      newCart.set(itemId, { ...current, quantity: newQuantity });
    }
    setCart(newCart);
  };

  const filteredCategories = useMemo(() => {
    if (!categories) return [];
    if (!selectedCategory) return categories;
    return categories.filter(cat => cat.id === selectedCategory);
  }, [categories, selectedCategory]);

  const createOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      const response = await apiRequest("POST", "/api/orders", orderData);
      return response;
    },
    onSuccess: (data) => {
      setOrderPlaced(true);
      setCart(new Map());
      toast({
        title: "Order placed successfully!",
        description: "Your order has been sent to the kitchen.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleCheckout = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const orderData = {
      restaurantId: parseInt(restaurantId!),
      tableId: parseInt(tableId!),
      customerName: formData.get("customerName"),
      customerPhone: formData.get("customerPhone"),
      specialInstructions: formData.get("specialInstructions"),
      items: Array.from(cart.values()).map(({ item, quantity }) => ({
        menuItemId: item.id,
        quantity,
      })),
    };

    createOrderMutation.mutate(orderData);
  };

  if (restaurantLoading || categoriesLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
          <Skeleton className="h-48 w-full rounded-lg" />
          <Skeleton className="h-12 w-full" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-64 w-full rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-display font-semibold text-2xl mb-2">Restaurant not found</h2>
          <p className="text-muted-foreground">Please check your QR code and try again.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Hero Section */}
      <div className="relative h-48 bg-gradient-to-br from-primary/20 to-accent/20">
        {restaurant.coverImageUrl && (
          <img
            src={restaurant.coverImageUrl}
            alt={restaurant.name}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <div className="max-w-2xl mx-auto">
            <h1 className="font-display font-semibold text-3xl mb-2" data-testid="text-restaurant-name">
              {restaurant.name}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              {restaurant.cuisineType && (
                <Badge variant="secondary" className="bg-white/20 text-white border-0">
                  {restaurant.cuisineType}
                </Badge>
              )}
              {table && (
                <Badge variant="secondary" className="bg-white/20 text-white border-0" data-testid="badge-table">
                  Table {table.tableNumber}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            <Button
              variant={selectedCategory === null ? "default" : "outline"}
              size="sm"
              className="flex-shrink-0"
              onClick={() => setSelectedCategory(null)}
              data-testid="button-category-all"
            >
              All
            </Button>
            {categories?.map(category => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                size="sm"
                className="flex-shrink-0"
                onClick={() => setSelectedCategory(category.id)}
                data-testid={`button-category-${category.id}`}
              >
                {category.name}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="space-y-8">
          {filteredCategories?.map(category => (
            <div key={category.id} data-testid={`category-${category.id}`}>
              <h2 className="font-display font-medium text-2xl mb-4">{category.name}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {category.items?.filter(item => item.isAvailable).map(item => (
                  <Card key={item.id} className="overflow-hidden hover-elevate" data-testid={`card-item-${item.id}`}>
                    <div className="relative">
                      <div className="aspect-[4/3] bg-gradient-to-br from-muted to-accent/10">
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <Button
                        size="icon"
                        className="absolute bottom-2 right-2"
                        onClick={() => addToCart(item)}
                        data-testid={`button-add-${item.id}`}
                      >
                        <Plus className="h-5 w-5" />
                      </Button>
                      {item.isVegetarian ? (
                        <div className="absolute top-2 left-2 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                          <Leaf className="h-4 w-4 text-white" />
                        </div>
                      ) : (
                        <div className="absolute top-2 left-2 w-6 h-6 rounded-full bg-red-500 flex items-center justify-center">
                          <Drumstick className="h-4 w-4 text-white" />
                        </div>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-display font-medium text-lg mb-1" data-testid={`text-item-name-${item.id}`}>
                        {item.name}
                      </h3>
                      {item.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                          {item.description}
                        </p>
                      )}
                      <p className="font-display font-semibold text-xl text-primary" data-testid={`text-price-${item.id}`}>
                        ₹{parseFloat(item.price).toFixed(2)}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating Cart Button */}
      {cartItemCount > 0 && (
        <div className="fixed bottom-6 left-0 right-0 z-50 px-4">
          <div className="max-w-2xl mx-auto">
            <Button
              size="lg"
              className="w-full h-14 text-lg shadow-lg"
              onClick={() => setShowCart(true)}
              data-testid="button-view-cart"
            >
              <ShoppingCart className="mr-2 h-5 w-5" />
              View Cart ({cartItemCount} items) • ₹{cartTotal.toFixed(2)}
            </Button>
          </div>
        </div>
      )}

      {/* Cart Overlay */}
      {showCart && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setShowCart(false)}>
          <div
            className="absolute bottom-0 left-0 right-0 bg-background rounded-t-2xl max-h-[80vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display font-semibold text-2xl" data-testid="text-cart-title">
                  Your Order
                </h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowCart(false)}
                  data-testid="button-close-cart"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <div className="space-y-4 mb-6">
                {Array.from(cart.values()).map(({ item, quantity }) => (
                  <div key={item.id} className="flex items-start gap-4" data-testid={`cart-item-${item.id}`}>
                    <div className="flex-1">
                      <h3 className="font-medium">{item.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        ₹{parseFloat(item.price).toFixed(2)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8"
                        onClick={() => updateQuantity(item.id, -1)}
                        data-testid={`button-decrease-${item.id}`}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-8 text-center font-medium" data-testid={`text-quantity-${item.id}`}>
                        {quantity}
                      </span>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8"
                        onClick={() => updateQuantity(item.id, 1)}
                        data-testid={`button-increase-${item.id}`}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="font-semibold w-20 text-right" data-testid={`text-subtotal-${item.id}`}>
                      ₹{(parseFloat(item.price) * quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4 space-y-2 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span data-testid="text-subtotal">₹{cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax (5%)</span>
                  <span data-testid="text-tax">₹{(cartTotal * 0.05).toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-display font-semibold text-lg pt-2">
                  <span>Total</span>
                  <span data-testid="text-total">₹{(cartTotal * 1.05).toFixed(2)}</span>
                </div>
              </div>

              <Button
                size="lg"
                className="w-full h-12"
                onClick={() => {
                  setShowCart(false);
                  setShowCheckout(true);
                }}
                data-testid="button-checkout"
              >
                Proceed to Checkout
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Overlay */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setShowCheckout(false)}>
          <div
            className="absolute bottom-0 left-0 right-0 bg-background rounded-t-2xl max-h-[80vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display font-semibold text-2xl">Complete Your Order</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowCheckout(false)}
                  data-testid="button-close-checkout"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <form onSubmit={handleCheckout} className="space-y-4">
                <div>
                  <Label htmlFor="customerName">Your Name</Label>
                  <Input
                    id="customerName"
                    name="customerName"
                    placeholder="John Doe"
                    required
                    data-testid="input-customer-name"
                  />
                </div>

                <div>
                  <Label htmlFor="customerPhone">Phone Number</Label>
                  <Input
                    id="customerPhone"
                    name="customerPhone"
                    type="tel"
                    placeholder="+91 1234567890"
                    required
                    data-testid="input-customer-phone"
                  />
                </div>

                <div>
                  <Label htmlFor="specialInstructions">Special Instructions (Optional)</Label>
                  <Textarea
                    id="specialInstructions"
                    name="specialInstructions"
                    placeholder="e.g., Extra spicy, No onions"
                    rows={3}
                    data-testid="input-special-instructions"
                  />
                </div>

                <div className="border-t border-border pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>₹{cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax (5%)</span>
                    <span>₹{(cartTotal * 0.05).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-display font-semibold text-lg pt-2">
                    <span>Total</span>
                    <span>₹{(cartTotal * 1.05).toFixed(2)}</span>
                  </div>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full h-12"
                  disabled={createOrderMutation.isPending}
                  data-testid="button-place-order"
                >
                  {createOrderMutation.isPending ? "Placing Order..." : "Place Order"}
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Order Success Overlay */}
      {orderPlaced && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="h-10 w-10 text-white" />
              </div>
              <h2 className="font-display font-semibold text-2xl mb-2">Order Placed Successfully!</h2>
              <p className="text-muted-foreground mb-6">
                Your order has been sent to the kitchen. We'll notify you when it's ready.
              </p>
              <Button
                size="lg"
                className="w-full"
                onClick={() => {
                  setOrderPlaced(false);
                  setShowCheckout(false);
                }}
                data-testid="button-order-success"
              >
                Continue Browsing
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
