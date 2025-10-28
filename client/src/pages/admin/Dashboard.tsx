import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Store, Users, DollarSign, ShoppingBag } from "lucide-react";
import type { Restaurant, User } from "@shared/schema";

export default function AdminDashboard() {
  const { data: restaurants, isLoading: restaurantsLoading } = useQuery<Restaurant[]>({
    queryKey: ["/api/admin/restaurants"],
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/admin/stats"],
  });

  const metrics = [
    {
      title: "Total Restaurants",
      value: restaurants?.length || "0",
      icon: Store,
      color: "bg-blue-500",
    },
    {
      title: "Active Users",
      value: stats?.activeUsers || "0",
      icon: Users,
      color: "bg-green-500",
    },
    {
      title: "Total Revenue",
      value: stats?.totalRevenue || "₹0.00",
      icon: DollarSign,
      color: "bg-purple-500",
    },
    {
      title: "Total Orders",
      value: stats?.totalOrders || "0",
      icon: ShoppingBag,
      color: "bg-amber-500",
    },
  ];

  if (restaurantsLoading || statsLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="font-display font-semibold text-3xl mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Platform overview and management</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <Card key={index} className="hover-elevate" data-testid={`card-metric-${index}`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {metric.title}
                </CardTitle>
                <div className={`w-10 h-10 rounded-lg ${metric.color} flex items-center justify-center`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-display font-semibold" data-testid={`text-value-${index}`}>
                  {metric.value}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-display text-xl">Recent Restaurants</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {restaurants?.slice(0, 5).map((restaurant) => (
              <div
                key={restaurant.id}
                className="flex items-center justify-between p-4 rounded-lg border border-border hover-elevate"
                data-testid={`restaurant-${restaurant.id}`}
              >
                <div>
                  <h3 className="font-medium">{restaurant.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {restaurant.cuisineType || "No cuisine type"}
                  </p>
                </div>
                <Badge variant={restaurant.isActive ? "default" : "secondary"}>
                  {restaurant.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            ))}
            {(!restaurants || restaurants.length === 0) && (
              <p className="text-sm text-muted-foreground text-center py-8">
                No restaurants yet
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
