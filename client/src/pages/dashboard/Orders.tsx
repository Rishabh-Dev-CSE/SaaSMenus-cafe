import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Clock, CheckCircle2, ChefHat, Utensils } from "lucide-react";
import type { OrderWithItems } from "@shared/schema";

export default function Orders() {
  const { toast } = useToast();
  const [wsConnected, setWsConnected] = useState(false);

  const { data: orders, isLoading } = useQuery<OrderWithItems[]>({
    queryKey: ["/api/orders"],
  });

  const updateOrderMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: number; status: string }) => {
      await apiRequest("PATCH", `/api/orders/${orderId}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Order updated",
        description: "Order status has been updated successfully.",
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

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      setWsConnected(true);
      console.log("WebSocket connected");
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "order_update") {
        queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      }
    };

    ws.onclose = () => {
      setWsConnected(false);
      console.log("WebSocket disconnected");
    };

    return () => {
      ws.close();
    };
  }, []);

  const getOrdersByStatus = (status: string) => {
    return orders?.filter((order) => order.status === status) || [];
  };

  const statusConfig = {
    pending: {
      title: "Pending",
      icon: Clock,
      color: "bg-amber-500",
      nextStatus: "preparing",
      nextLabel: "Start Preparing",
    },
    preparing: {
      title: "Preparing",
      icon: ChefHat,
      color: "bg-blue-500",
      nextStatus: "ready",
      nextLabel: "Mark Ready",
    },
    ready: {
      title: "Ready",
      icon: CheckCircle2,
      color: "bg-green-500",
      nextStatus: "served",
      nextLabel: "Mark Served",
    },
    served: {
      title: "Served",
      icon: Utensils,
      color: "bg-gray-500",
      nextStatus: null,
      nextLabel: null,
    },
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-semibold text-3xl mb-2">Order Management</h1>
          <p className="text-muted-foreground">
            Real-time order tracking and management
            {wsConnected && (
              <Badge variant="outline" className="ml-2">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse" />
                Live
              </Badge>
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
        {(["pending", "preparing", "ready", "served"] as const).map((status) => {
          const config = statusConfig[status];
          const statusOrders = getOrdersByStatus(status);
          const Icon = config.icon;

          return (
            <div key={status} className="space-y-4">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-lg ${config.color} flex items-center justify-center`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <h2 className="font-display font-semibold text-xl">{config.title}</h2>
                <Badge variant="secondary">{statusOrders.length}</Badge>
              </div>

              <div className="space-y-3" data-testid={`column-${status}`}>
                {statusOrders.map((order) => (
                  <Card
                    key={order.id}
                    className="hover-elevate"
                    data-testid={`order-card-${order.id}`}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <CardTitle className="font-display text-2xl" data-testid={`text-table-${order.id}`}>
                            Table {order.tableNumber}
                          </CardTitle>
                          <p className="text-xs text-muted-foreground mt-1">
                            Order #{order.id} • {new Date(order.createdAt!).toLocaleTimeString()}
                          </p>
                        </div>
                        <Badge variant="outline" className={config.color.replace('bg-', 'text-')}>
                          {config.title}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        {order.items?.map((item) => (
                          <div key={item.id} className="flex justify-between text-sm">
                            <span className="text-muted-foreground">
                              {item.quantity}x {item.menuItemName}
                            </span>
                            <span className="font-medium">
                              ₹{parseFloat(item.subtotal).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="border-t border-border pt-3">
                        <div className="flex justify-between font-semibold">
                          <span>Total</span>
                          <span data-testid={`text-total-${order.id}`}>
                            ₹{parseFloat(order.total).toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {config.nextStatus && (
                        <Button
                          className="w-full"
                          onClick={() =>
                            updateOrderMutation.mutate({
                              orderId: order.id,
                              status: config.nextStatus!,
                            })
                          }
                          disabled={updateOrderMutation.isPending}
                          data-testid={`button-update-${order.id}`}
                        >
                          {config.nextLabel}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}

                {statusOrders.length === 0 && (
                  <Card className="border-dashed">
                    <CardContent className="p-8 text-center">
                      <Icon className="h-12 w-12 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">No {status} orders</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
